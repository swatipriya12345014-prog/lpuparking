import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { isSupabaseFrontendConfigured, supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types/parking';

const DEMO_TOKEN_KEY = 'wdip_demo_token';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  mode: 'supabase' | 'demo';
  googleLoginEnabled: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signup: (fullName: string, email: string, password: string) => Promise<{ needsConfirmation?: boolean }>;
  loginWithGoogle: () => Promise<void>;
  loginDemoQuick: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<string>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<UserProfile>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredDemoToken(): string | null {
  try {
    return localStorage.getItem(DEMO_TOKEN_KEY) || sessionStorage.getItem(DEMO_TOKEN_KEY);
  } catch {
    return null;
  }
}

function storeDemoToken(token: string | null, rememberMe = true): void {
  try {
    localStorage.removeItem(DEMO_TOKEN_KEY);
    sessionStorage.removeItem(DEMO_TOKEN_KEY);
    if (token) {
      if (rememberMe) localStorage.setItem(DEMO_TOKEN_KEY, token);
      else sessionStorage.setItem(DEMO_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage error
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'supabase' | 'demo'>(
    isSupabaseFrontendConfigured ? 'supabase' : 'demo'
  );

  const loadProfileWithToken = useCallback(async (accessToken: string) => {
    const { profile } = await api.getProfile(accessToken);
    setUser(profile);
    setToken(accessToken);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const health = await api.health().catch(() => null);
        if (active && health) {
          setMode(health.mode);
        }

        if (supabase && isSupabaseFrontendConfigured) {
          const { data } = await supabase.auth.getSession();
          if (active && data.session?.access_token) {
            await loadProfileWithToken(data.session.access_token);
          }
        } else {
          const savedDemoToken = readStoredDemoToken();
          if (active && savedDemoToken) {
            try {
              await loadProfileWithToken(savedDemoToken);
            } catch {
              storeDemoToken(null);
            }
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    init();

    if (supabase && isSupabaseFrontendConfigured) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.access_token) {
          try {
            await loadProfileWithToken(session.access_token);
          } catch {
            setUser(null);
            setToken(null);
          }
        } else {
          setUser(null);
          setToken(null);
        }
      });
      return () => {
        active = false;
        listener.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, [loadProfileWithToken]);

  const login = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      if (supabase && isSupabaseFrontendConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message);
        if (!data.session?.access_token) {
          throw new Error('Sign in succeeded but no session was returned.');
        }
        await loadProfileWithToken(data.session.access_token);
        return;
      }

      const res = await api.demoLogin(email, password);
      storeDemoToken(res.token, rememberMe);
      setToken(res.token);
      setUser(res.user);
    },
    [loadProfileWithToken]
  );

  const signup = useCallback(
    async (fullName: string, email: string, password: string) => {
      if (supabase && isSupabaseFrontendConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw new Error(error.message);
        if (data.session?.access_token) {
          await loadProfileWithToken(data.session.access_token);
          return { needsConfirmation: false };
        }
        return { needsConfirmation: true };
      }

      const res = await api.demoSignup(fullName, email, password);
      storeDemoToken(res.token, true);
      setToken(res.token);
      setUser(res.user);
      return { needsConfirmation: false };
    },
    [loadProfileWithToken]
  );

  const loginWithGoogle = useCallback(async () => {
    if (!supabase || !isSupabaseFrontendConfigured) {
      throw new Error(
        'Google Sign-In requires Supabase credentials and Google OAuth configuration.'
      );
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (error) throw new Error(error.message);
  }, []);

  const loginDemoQuick = useCallback(async () => {
    const res = await api.demoLogin('demo@wheredidipark.app', 'demo1234');
    storeDemoToken(res.token, true);
    setToken(res.token);
    setUser(res.user);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    if (supabase && isSupabaseFrontendConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw new Error(error.message);
      return 'Password reset instructions have been sent to your email address.';
    }
    return 'Demo Mode active: Use demo@wheredidipark.app (any 4+ character password) or create a new demo account.';
  }, []);

  const logout = useCallback(async () => {
    if (supabase && isSupabaseFrontendConfigured) {
      await supabase.auth.signOut();
    }
    storeDemoToken(null);
    setUser(null);
    setToken(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    await loadProfileWithToken(token);
  }, [token, loadProfileWithToken]);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!token) throw new Error('Not authenticated');
      const { profile } = await api.updateProfile(token, patch);
      setUser(profile);
      return profile;
    },
    [token]
  );

  const deleteAccount = useCallback(async () => {
    if (!token) throw new Error('Not authenticated');
    await api.deleteAccount(token);
    await logout();
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        mode,
        googleLoginEnabled: isSupabaseFrontendConfigured,
        login,
        signup,
        loginWithGoogle,
        loginDemoQuick,
        requestPasswordReset,
        logout,
        refreshProfile,
        updateProfile,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
