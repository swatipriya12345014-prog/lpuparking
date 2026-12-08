import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CarFront, Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ModalDialog } from '@/components/ui/Dialog';
import { Badge } from '@/components/ui/Badge';

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, loginDemoQuick, requestPasswordReset, googleLoginEnabled, mode } =
    useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password, rememberMe);
      showToast({
        type: 'success',
        title: 'Welcome back!',
        description: 'You are now signed in to Where Did I Park?',
      });
      navigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setError(msg);
      showToast({ type: 'error', title: 'Login failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await loginDemoQuick();
      showToast({
        type: 'success',
        title: 'Demo Session Active',
        description: 'Signed in as Aarav Sharma (Demo Account).',
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Google Login Unavailable',
        description: err instanceof Error ? err.message : 'Configure Supabase & Google OAuth first.',
      });
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetStatus(null);
    try {
      const msg = await requestPasswordReset(resetEmail.trim());
      setResetStatus(msg);
    } catch (err) {
      setResetStatus(err instanceof Error ? err.message : 'Password reset failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicNavbar />

      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-electric-600 text-white shadow-sm">
            <CarFront className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Sign in to your account
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Access your active parking location and history.
          </p>
        </div>

        <Card>
          <CardContent className="space-y-5">
            {mode === 'demo' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="amber">Demo Mode</Badge>
                  <span className="font-mono text-[11px]">demo@wheredidipark.app</span>
                </div>
                <p className="mt-1.5">
                  Supabase credentials are not configured, so Demo Mode is active with Express file
                  persistence.
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-2.5 w-full"
                  onClick={handleDemoLogin}
                  disabled={submitting}
                >
                  <Sparkles className="h-3.5 w-3.5 text-electric-600" />
                  Continue with Demo Account
                </Button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Email address
                </label>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  required
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setForgotOpen(true);
                    }}
                    className="text-xs font-semibold text-electric-600 hover:underline dark:text-blue-400"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-electric-600"
                />
                <label
                  htmlFor="remember-me"
                  className="text-sm text-slate-600 dark:text-slate-300"
                >
                  Remember me on this device
                </label>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Login'}
              </Button>
            </form>

            {googleLoginEnabled && (
              <>
                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                  <span className="mx-3 shrink text-xs font-semibold uppercase text-slate-400">
                    Or
                  </span>
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                </div>
                <Button variant="secondary" className="w-full" onClick={handleGoogleLogin}>
                  Continue with Google
                </Button>
              </>
            )}

            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="font-semibold text-electric-600 hover:underline">
                Create account
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>

      <ModalDialog
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        subtitle="Enter your account email to receive reset instructions."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Email address
            </label>
            <Input
              id="reset-email"
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@university.edu"
            />
          </div>
          {resetStatus && (
            <div className="rounded-xl bg-blue-50 p-3 text-xs text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
              {resetStatus}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setForgotOpen(false)}>
              Close
            </Button>
            <Button type="submit">
              <KeyRound className="h-4 w-4" />
              Send Reset Link
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
