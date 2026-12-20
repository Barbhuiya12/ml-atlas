import { CheckCircle2, ChevronDown, ChevronRight, Circle } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useApp } from '../lib/progressContext';

interface ProofCardProps {
  id: string;
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function ProofCard({ id, title, subtitle, defaultOpen = false, children }: ProofCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const { progress, toggleProof } = useApp();
  const done = progress.completedProofs.includes(id);

  return (
    <div className="rounded-xl border border-line bg-surface transition dark:border-night-line dark:bg-night-surface">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex flex-1 items-center gap-2 text-left"
        >
          {open ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-accent dark:text-accent-light" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-muted dark:text-slate-400" />
          )}
          <div>
            <div className="text-sm font-semibold text-ink dark:text-slate-100">{title}</div>
            {subtitle && (
              <div className="text-xs text-muted dark:text-slate-400">{subtitle}</div>
            )}
          </div>
        </button>
        <button
          type="button"
          onClick={() => toggleProof(id)}
          title={done ? 'Marked as worked through' : 'Mark proof as understood'}
          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-muted hover:bg-subtle hover:text-ink dark:text-slate-400 dark:hover:bg-night-subtle dark:hover:text-slate-100"
        >
          {done ? (
            <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          ) : (
            <Circle className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">{done ? 'Done' : 'Check'}</span>
        </button>
      </div>
      {open && (
        <div className="border-t border-line/80 px-4 py-3.5 text-sm leading-relaxed text-zinc-700 dark:border-night-line dark:text-slate-300">
          {children}
        </div>
      )}
    </div>
  );
}
