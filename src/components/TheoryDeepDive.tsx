import { MathTex } from './MathTex';

export interface TheoryPiece {
  piece: string;
  tex?: string;
  why: string;
}

export function TheoryDeepDive({
  title = 'Why the formula is built this way',
  pieces,
}: {
  title?: string;
  pieces: TheoryPiece[];
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface dark:border-night-line dark:bg-night-surface">
      <div className="border-b border-line bg-subtle/50 px-4 py-2.5 text-xs font-semibold text-ink dark:border-night-line dark:bg-night-subtle/50 dark:text-slate-200">
        {title}
      </div>
      <ol className="divide-y divide-line/60 dark:divide-night-line">
        {pieces.map((item, i) => (
          <li key={item.piece} className="flex gap-3 px-4 py-3 text-xs leading-relaxed">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-[11px] font-semibold text-accent dark:bg-accent/20 dark:text-accent-light">
              {i + 1}
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink dark:text-white">{item.piece}</span>
                {item.tex && (
                  <span className="rounded bg-subtle px-1.5 py-0.5 text-[11px] dark:bg-night-subtle">
                    <MathTex tex={item.tex} />
                  </span>
                )}
              </div>
              <p className="text-zinc-700 dark:text-slate-300">{item.why}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
