export type ThemePreference = 'system' | 'dark' | 'light';
export type ResolvedTheme = 'dark' | 'light';

const STORAGE_KEY = 'jsontom-theme';

export function getThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'dark' || stored === 'light' || stored === 'system') {
    return stored;
  }
  return 'system';
}

export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === 'dark' || pref === 'light') return pref;
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function applyThemePreference(pref: ThemePreference): ResolvedTheme {
  const resolved = resolveTheme(pref);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, pref);
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themePref = pref;
    window.dispatchEvent(
      new CustomEvent('jsontom:theme-change', { detail: { pref, resolved } })
    );
  }
  return resolved;
}

export function subscribeSystemTheme(callback: (resolved: ResolvedTheme) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const mql = window.matchMedia('(prefers-color-scheme: light)');
  const onChange = () => {
    const pref = getThemePreference();
    if (pref === 'system') {
      const resolved = resolveTheme('system');
      document.documentElement.dataset.theme = resolved;
      callback(resolved);
    }
  };
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}
