import { Eye, EyeOff, HelpCircle } from 'lucide-react';
import { useState, type ReactNode } from 'react';

interface CheckpointCardProps {
  index: number;
  prompt: ReactNode;
  solution: ReactNode;
}

export function CheckpointCard({ index, prompt, solution }: CheckpointCardProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
      <div className="flex items-start gap-2.5">
        <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
        <div className="min-w-0 flex-1">
          <div className="mb-1 text-xs font-semibold text-amber-900 dark:text-amber-300">
            Quick Check {index}
          </div>
          <div className="text-sm leading-relaxed text-zinc-800 dark:text-slate-200">{prompt}</div>
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100/70 dark:border-amber-800 dark:bg-night-surface dark:text-amber-300 dark:hover:bg-amber-950/60"
          >
            {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {revealed ? 'Hide answer' : 'Show answer'}
          </button>
          {revealed && (
            <div className="mt-3 rounded-lg border border-amber-200/80 bg-white p-3.5 text-sm leading-relaxed text-zinc-700 dark:border-amber-900/40 dark:bg-night-surface dark:text-slate-300">
              {solution}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
