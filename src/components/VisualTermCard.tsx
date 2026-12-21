import { ConceptVisual, type VisualId } from './ConceptVisuals';
import { MathTex } from './MathTex';

export interface VisualTerm {
  term: string;
  symbol?: string;
  visual: VisualId;
  plainMeaning: string;
  analogy: string;
  example: string;
}

export function VisualTermCard({ item }: { item: VisualTerm }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(24,24,27,0.03)] dark:border-night-line dark:bg-night-surface">
      <div className="h-[96px] border-b border-line/70 bg-subtle/40 px-2 py-1 dark:border-night-line dark:bg-night-subtle/40">
        <ConceptVisual id={item.visual} />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5 text-xs leading-relaxed">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink dark:text-white">{item.term}</span>
          {item.symbol && (
            <span className="rounded-md bg-subtle px-1.5 py-0.5 text-[11px] dark:bg-night-subtle">
              <MathTex tex={item.symbol} />
            </span>
          )}
        </div>
        <p className="text-zinc-700 dark:text-slate-300">{item.plainMeaning}</p>
        <p className="text-muted dark:text-slate-400">
          <span className="font-semibold text-ink/80 dark:text-slate-200">Think of it like:</span>{' '}
          {item.analogy}
        </p>
        <div className="mt-auto pt-1">
          <span className="inline-block rounded-md border border-line/70 bg-subtle/60 px-2 py-0.5 font-mono text-[10.5px] text-zinc-700 dark:border-night-line dark:bg-night-subtle/70 dark:text-slate-300">
            Example: {item.example}
          </span>
        </div>
      </div>
    </div>
  );
}

export function VisualTermSection({
  title = 'Every key term explained visually',
  terms,
}: {
  title?: string;
  terms: VisualTerm[];
}) {
  return (
    <section className="not-prose my-5 space-y-3">
      <h3 className="font-serif text-lg font-semibold text-ink dark:text-white">{title}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {terms.map((item) => (
          <VisualTermCard key={item.term} item={item} />
        ))}
      </div>
    </section>
  );
}
