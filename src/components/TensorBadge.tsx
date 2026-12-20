import { useSymbolLink } from './MathTex';

interface TensorBadgeProps {
  name?: string;
  shape: string;
  symbol?: string;
  tone?: 'neutral' | 'indigo' | 'teal' | 'amber' | 'rose';
}

const TONES = {
  neutral:
    'border-line bg-subtle text-zinc-700 dark:border-night-line dark:bg-night-subtle dark:text-slate-200',
  indigo:
    'border-indigo-200 bg-indigo-50/90 text-indigo-800 dark:border-indigo-800/80 dark:bg-indigo-950/50 dark:text-indigo-300',
  teal: 'border-teal-200 bg-teal-50/90 text-teal-800 dark:border-teal-800/80 dark:bg-teal-950/50 dark:text-teal-300',
  amber:
    'border-amber-200 bg-amber-50/90 text-amber-800 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-300',
  rose: 'border-rose-200 bg-rose-50/90 text-rose-800 dark:border-rose-800/80 dark:bg-rose-950/50 dark:text-rose-300',
};

export function TensorBadge({ name, shape, symbol, tone = 'neutral' }: TensorBadgeProps) {
  const { activeSymbol, setActiveSymbol } = useSymbolLink();
  const isActive = Boolean(symbol && activeSymbol === symbol);

  return (
    <span
      onMouseEnter={() => symbol && setActiveSymbol(symbol)}
      onMouseLeave={() => symbol && setActiveSymbol(null)}
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium tracking-tight transition ${
        TONES[tone]
      } ${isActive ? 'ring-2 ring-accent/60 dark:ring-accent-light' : ''}`}
    >
      {name && <span className="font-semibold">{name}:</span>}
      <span>{shape}</span>
    </span>
  );
}
