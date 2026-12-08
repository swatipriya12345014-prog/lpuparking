import type { ThemePreference } from '@/types/parking';

const STORAGE_KEY = 'color-scheme';

export function getStoredThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

export function getResolvedTheme(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function applyThemePreference(pref: ThemePreference): void {
  try {
    if (pref === 'system') {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, pref);
    }
  } catch {
    // Ignore storage access errors
  }

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  }
  const resolved = getResolvedTheme(pref);
  document.documentElement.classList.toggle('dark', resolved === 'dark');
}

export function toggleThemeQuick(): ThemePreference {
  const currentPref = getStoredThemePreference();
  const currentlyRendered = getResolvedTheme(currentPref);
  const systemTheme = getResolvedTheme('system');
  const target: 'light' | 'dark' = currentlyRendered === 'dark' ? 'light' : 'dark';

  // Per Modern Web Guidance: if target matches system preference, remove stored override
  const nextPref: ThemePreference = target === systemTheme ? 'system' : target;
  applyThemePreference(nextPref);
  return nextPref;
}
