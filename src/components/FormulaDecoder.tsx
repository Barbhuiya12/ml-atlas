import { MathTex } from './MathTex';

export interface FormulaRow {
  symbol: string;
  meaning: string;
  example: string;
}

export function FormulaDecoder({
  title = 'Read the formula like a sentence',
  rows,
}: {
  title?: string;
  rows: FormulaRow[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface dark:border-night-line dark:bg-night-surface">
      <div className="border-b border-line bg-subtle/50 px-4 py-2 text-xs font-semibold text-ink dark:border-night-line dark:bg-night-subtle/50 dark:text-slate-200">
        {title}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line/70 text-[11px] uppercase tracking-wide text-muted dark:border-night-line dark:text-slate-400">
            <tr>
              <th className="px-3.5 py-2 font-medium">Symbol</th>
              <th className="px-3.5 py-2 font-medium">In plain English</th>
              <th className="px-3.5 py-2 font-medium">Example</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60 dark:divide-night-line">
            {rows.map((row, i) => (
              <tr key={i}>
                <td className="whitespace-nowrap px-3.5 py-2.5">
                  <MathTex tex={row.symbol} />
                </td>
                <td className="px-3.5 py-2.5 text-zinc-700 dark:text-slate-300">{row.meaning}</td>
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted dark:text-slate-400">
                  {row.example}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
