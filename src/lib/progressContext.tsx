import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { UserProgress } from '../types/module';
import { applyTheme, getInitialTheme, loadProgress, saveProgress } from './storage';

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  progress: UserProgress;
  toggleComplete: (slug: string) => void;
  toggleBookmark: (slug: string) => void;
  toggleProof: (proofId: string) => void;
  savePreset: (key: string, value: unknown) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getInitialTheme());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleComplete = useCallback((slug: string) => {
    setProgress((prev) => {
      const exists = prev.completedModules.includes(slug);
      return {
        ...prev,
        completedModules: exists
          ? prev.completedModules.filter((s) => s !== slug)
          : [...prev.completedModules, slug],
      };
    });
  }, []);

  const toggleBookmark = useCallback((slug: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.includes(slug);
      return {
        ...prev,
        bookmarks: exists ? prev.bookmarks.filter((s) => s !== slug) : [...prev.bookmarks, slug],
      };
    });
  }, []);

  const toggleProof = useCallback((proofId: string) => {
    setProgress((prev) => {
      const exists = prev.completedProofs.includes(proofId);
      return {
        ...prev,
        completedProofs: exists
          ? prev.completedProofs.filter((id) => id !== proofId)
          : [...prev.completedProofs, proofId],
      };
    });
  }, []);

  const savePreset = useCallback((key: string, value: unknown) => {
    setProgress((prev) => ({
      ...prev,
      presets: { ...prev.presets, [key]: value },
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        progress,
        toggleComplete,
        toggleBookmark,
        toggleProof,
        savePreset,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
