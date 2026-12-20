import type { UserProgress } from '../types/module';

const STORAGE_KEY = 'ml-atlas:progress:v1';
const THEME_KEY = 'ml-atlas:theme';

const DEFAULT_PROGRESS: UserProgress = {
  completedModules: [],
  bookmarks: [],
  completedProofs: [],
  presets: {},
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      completedProofs: Array.isArray(parsed.completedProofs) ? parsed.completedProofs : [],
      presets: parsed.presets && typeof parsed.presets === 'object' ? parsed.presets : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function getInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme: 'light' | 'dark'): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors.
  }
}
