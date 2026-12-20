import katex from 'katex';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface SymbolLinkContextValue {
  activeSymbol: string | null;
  setActiveSymbol: (sym: string | null) => void;
}

const SymbolLinkContext = createContext<SymbolLinkContextValue>({
  activeSymbol: null,
  setActiveSymbol: () => {},
});

export function SymbolLinkProvider({ children }: { children: ReactNode }) {
  const [activeSymbol, setActiveSymbol] = useState<string | null>(null);
  return (
    <SymbolLinkContext.Provider value={{ activeSymbol, setActiveSymbol }}>
      {children}
    </SymbolLinkContext.Provider>
  );
}

export function useSymbolLink(): SymbolLinkContextValue {
  return useContext(SymbolLinkContext);
}

interface MathTexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export function MathTex({ tex, display = false, className = '' }: MathTexProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  if (display) {
    return (
      <div
        className={`my-3 overflow-x-auto rounded-lg border border-line/70 bg-subtle/40 px-4 py-2.5 text-center dark:border-night-line dark:bg-night-subtle/50 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const COLOR_MAP = {
  indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  teal: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  amber: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  rose: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  sky: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
} as const;

interface SymbolChipProps {
  symbol: string;
  tex: string;
  label?: string;
  color?: keyof typeof COLOR_MAP;
}

export function SymbolChip({ symbol, tex, label, color = 'indigo' }: SymbolChipProps) {
  const { activeSymbol, setActiveSymbol } = useSymbolLink();
  const isActive = activeSymbol === symbol;

  return (
    <button
      type="button"
      onMouseEnter={() => setActiveSymbol(symbol)}
      onMouseLeave={() => setActiveSymbol(null)}
      onClick={() => setActiveSymbol(isActive ? null : symbol)}
      title={label ? `${label} — click or hover to highlight` : `Highlight ${symbol}`}
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 align-baseline text-sm transition ${COLOR_MAP[color]} ${
        isActive ? 'ring-2 ring-accent/60 dark:ring-accent-light/70' : 'hover:brightness-95 dark:hover:brightness-110'
      }`}
    >
      <MathTex tex={tex} />
      {label && <span className="font-sans text-[11px] opacity-80">{label}</span>}
    </button>
  );
}
