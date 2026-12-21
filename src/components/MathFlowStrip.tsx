import { ArrowRight } from 'lucide-react';
import { MathTex } from './MathTex';

export interface MathFlowStep {
  step: string;
  formula?: string;
  shape?: string;
  note: string;
}

export function MathFlowStrip({
  title = 'How the math flows step by step',
  steps,
}: {
  title?: string;
  steps: MathFlowStep[];
}) {
  return (
    <div className="my-4 rounded-xl border border-line bg-subtle/40 p-3.5 dark:border-night-line dark:bg-night-subtle/40">
      <div className="mb-2.5 text-xs font-semibold text-ink dark:text-slate-100">{title}</div>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-stretch">
        {steps.map((s, idx) => (
          <div key={idx} className="flex items-center gap-2 sm:flex-1 sm:min-w-[130px]">
            <div className="flex h-full w-full flex-col justify-between rounded-lg border border-line bg-surface p-2.5 shadow-xs dark:border-night-line dark:bg-night-surface">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-accent dark:text-accent-light">
                    {idx + 1}. {s.step}
                  </span>
                  {s.shape && (
                    <span className="rounded bg-subtle px-1 py-0.5 font-mono text-[9px] text-muted dark:bg-night-subtle dark:text-slate-400">
                      {s.shape}
                    </span>
                  )}
                </div>
                {s.formula && (
                  <div className="my-1 overflow-x-auto overflow-y-hidden py-0.5 text-xs text-ink dark:text-slate-100">
                    <MathTex tex={s.formula} />
                  </div>
                )}
              </div>
              <div className="text-[11px] leading-snug text-muted dark:text-slate-400">{s.note}</div>
            </div>
            {idx < steps.length - 1 && (
              <ArrowRight className="hidden h-3.5 w-3.5 shrink-0 text-muted/70 sm:block" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
