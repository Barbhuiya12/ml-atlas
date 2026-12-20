import { Calculator } from 'lucide-react';
import type { ReactNode } from 'react';

interface WorkedExampleStep {
  label: string;
  detail: ReactNode;
}

interface WorkedExampleProps {
  title: string;
  subtitle?: string;
  steps: WorkedExampleStep[];
  takeaway: ReactNode;
}

export function WorkedExample({ title, subtitle, steps, takeaway }: WorkedExampleProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-blue-200/80 bg-blue-50/35 dark:border-blue-900/50 dark:bg-blue-950/20">
      <div className="flex items-start gap-2.5 border-b border-blue-200/60 bg-blue-50/70 px-4 py-3 dark:border-blue-900/40 dark:bg-blue-950/35">
        <Calculator className="mt-0.5 h-4 w-4 shrink-0 text-accent dark:text-accent-light" />
        <div>
          <div className="text-sm font-semibold text-ink dark:text-white">{title}</div>
          {subtitle && (
            <div className="text-xs text-muted dark:text-slate-400">{subtitle}</div>
          )}
        </div>
      </div>
      <div className="space-y-2.5 px-4 py-3.5 text-sm leading-relaxed text-zinc-800 dark:text-slate-200">
        {steps.map((step, i) => (
          <div key={i} className="flex gap-2.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white font-mono text-[11px] font-semibold text-accent shadow-xs ring-1 ring-blue-200 dark:bg-night-surface dark:text-accent-light dark:ring-blue-900">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-ink dark:text-white">{step.label}: </span>
              <span>{step.detail}</span>
            </div>
          </div>
        ))}
        <div className="mt-2 rounded-lg border border-blue-200/70 bg-white/90 px-3 py-2 text-xs leading-relaxed text-zinc-700 dark:border-blue-900/40 dark:bg-night-surface dark:text-slate-300">
          <strong className="text-accent dark:text-accent-light">Plain-English takeaway:</strong>{' '}
          {takeaway}
        </div>
      </div>
    </div>
  );
}
