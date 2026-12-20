import { useMemo, useState } from 'react';
import { crossEntropy, entropy, klDivergence } from '../../lib/mathEngine';

type LabMode = 'entropy' | 'kl';

const LOG2 = Math.log(2);
const LABELS = ['Sunny', 'Cloudy', 'Rainy', 'Snowy'];
const COLORS = ['#ea580c', '#78716c', '#1d4ed8', '#047857'];

function normalize(vals: number[]): number[] {
  const s = vals.reduce((a, b) => a + b, 0);
  if (s <= 0) return vals.map(() => 1 / vals.length);
  return vals.map((v) => v / s);
}

function fmt(n: number, digits = 2): string {
  return (Math.abs(n) < 1e-9 ? 0 : n).toFixed(digits);
}

export function Sandbox() {
  const [mode, setMode] = useState<LabMode>('entropy');

  // Entropy weights
  const [rawW, setRawW] = useState<number[]>([50, 25, 12.5, 12.5]);

  // Cross-entropy / KL weights
  const [trueRaw, setTrueRaw] = useState<number[]>([80, 15, 5]);
  const [guessRaw, setGuessRaw] = useState<number[]>([30, 40, 30]);
  const [reverse, setReverse] = useState(false);

  const pEnt = useMemo(() => normalize(rawW), [rawW]);
  const hBits = useMemo(() => entropy(pEnt) / LOG2, [pEnt]);

  const pTrue = useMemo(() => normalize(trueRaw), [trueRaw]);
  const qGuess = useMemo(() => normalize(guessRaw), [guessRaw]);

  const metrics = useMemo(() => {
    const a = reverse ? qGuess : pTrue;
    const b = reverse ? pTrue : qGuess;
    const h = entropy(a) / LOG2;
    const kl = klDivergence(a, b) / LOG2;
    const ce = crossEntropy(a, b) / LOG2;
    return { h, kl, ce };
  }, [pTrue, qGuess, reverse]);

  const KL_LABELS = ['Cat', 'Dog', 'Bird'];
  const maxBar = Math.max(2.5, metrics.ce);

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
        <button
          type="button"
          onClick={() => setMode('entropy')}
          className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
            mode === 'entropy'
              ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
              : 'text-muted hover:text-ink dark:text-slate-400'
          }`}
        >
          1. Entropy (Surprise)
        </button>
        <button
          type="button"
          onClick={() => setMode('kl')}
          className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
            mode === 'kl'
              ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
              : 'text-muted hover:text-ink dark:text-slate-400'
          }`}
        >
          2. True vs Guess (KL)
        </button>
      </div>

      {mode === 'entropy' && (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-muted">Weather preset:</span>
            {[
              { name: 'Always Sunny', w: [100, 0, 0, 0] },
              { name: '50/50 Coin', w: [50, 50, 0, 0] },
              { name: 'Typical Week', w: [50, 25, 12.5, 12.5] },
              { name: 'Totally Random', w: [25, 25, 25, 25] },
            ].map((pr) => (
              <button
                key={pr.name}
                type="button"
                onClick={() => setRawW(pr.w)}
                className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-subtle dark:text-slate-200"
              >
                {pr.name}
              </button>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-line bg-paper p-4 dark:border-night-line dark:bg-night">
            {LABELS.map((label, i) => {
              const prob = pEnt[i];
              const surprise = prob > 1e-4 ? -Math.log2(prob) : 0;
              return (
                <div key={label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink dark:text-white">{label}</span>
                    <span className="font-mono text-[11px] text-muted dark:text-slate-400">
                      {fmt(prob * 100, 1)}% · surprise:{' '}
                      <strong className="text-ink dark:text-slate-100">
                        {prob > 1e-4 ? `${fmt(surprise, 2)} bits` : '—'}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={rawW[i]}
                      onChange={(e) => {
                        const next = [...rawW];
                        next[i] = Number(e.target.value);
                        setRawW(next);
                      }}
                      className="flex-1 accent-blue-700"
                    />
                    <div className="h-2.5 w-24 overflow-hidden rounded-full bg-stone-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${prob * 100}%`,
                          backgroundColor: COLORS[i],
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-3 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            Average surprise (Entropy):{' '}
            <strong className="font-mono text-sm">{fmt(hBits, 2)} bits</strong> out of max 2.00 bits.{' '}
            {hBits < 0.2
              ? 'Zero mystery! You can guess the weather right almost every single time.'
              : hBits < 1.2
              ? 'A little uncertain — roughly 1 yes/no question needed on average.'
              : 'Maximum mystery! All outcomes are likely, so guessing takes up to 2 yes/no questions.'}
          </div>
        </>
      )}

      {mode === 'kl' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { name: 'Perfect Match', t: [70, 20, 10], g: [70, 20, 10] },
                { name: 'Overconfident Miss', t: [85, 10, 5], g: [10, 80, 10] },
                { name: 'Cautious Guess', t: [80, 15, 5], g: [34, 33, 33] },
              ].map((pr) => (
                <button
                  key={pr.name}
                  type="button"
                  onClick={() => {
                    setTrueRaw(pr.t);
                    setGuessRaw(pr.g);
                  }}
                  className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-subtle dark:text-slate-200"
                >
                  {pr.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setReverse((v) => !v)}
              className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink dark:border-night-line dark:bg-night-subtle dark:text-slate-200"
            >
              {reverse ? 'Showing Reverse D_KL(q ‖ p)' : 'Showing Forward D_KL(p ‖ q)'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-paper p-3.5 text-xs dark:border-night-line dark:bg-night">
            <div className="space-y-2">
              <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                Reality (p)
              </div>
              {KL_LABELS.map((lbl, i) => (
                <label key={lbl} className="block space-y-0.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="font-sans text-muted">{lbl}</span>
                    <span>{fmt(pTrue[i] * 100, 0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={trueRaw[i]}
                    onChange={(e) => {
                      const next = [...trueRaw];
                      next[i] = Number(e.target.value);
                      setTrueRaw(next);
                    }}
                    className="w-full accent-emerald-700"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-orange-700 dark:text-orange-400">
                Model Guess (q)
              </div>
              {KL_LABELS.map((lbl, i) => (
                <label key={lbl} className="block space-y-0.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="font-sans text-muted">{lbl}</span>
                    <span>{fmt(qGuess[i] * 100, 0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={guessRaw[i]}
                    onChange={(e) => {
                      const next = [...guessRaw];
                      next[i] = Number(e.target.value);
                      setGuessRaw(next);
                    }}
                    className="w-full accent-orange-600"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Stacked Bar: Cross-Entropy = Entropy + KL */}
          <div className="space-y-2 rounded-xl border border-line bg-subtle/40 p-3.5 dark:border-night-line dark:bg-night-subtle/50">
            <div className="flex justify-between text-xs font-medium">
              <span>Cross-Entropy = Reality randomness + Extra mistake penalty</span>
              <span className="font-mono">{fmt(metrics.ce, 2)} bits</span>
            </div>
            <div className="flex h-6 w-full overflow-hidden rounded-lg bg-stone-200 dark:bg-slate-800">
              <div
                className="flex items-center justify-center bg-emerald-700 text-[10px] font-medium text-white transition-all"
                style={{ width: `${Math.min(100, (metrics.h / maxBar) * 100)}%` }}
              >
                {metrics.h > 0.35 ? `H: ${fmt(metrics.h, 2)}` : ''}
              </div>
              <div
                className="flex items-center justify-center bg-orange-600 text-[10px] font-medium text-white transition-all"
                style={{ width: `${Math.min(100, (metrics.kl / maxBar) * 100)}%` }}
              >
                {metrics.kl > 0.35 ? `KL: ${fmt(metrics.kl, 2)}` : ''}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-[11px] text-muted dark:text-slate-400">
              <span className="text-emerald-700 dark:text-emerald-400">
                ■ Unavoidable randomness H: <strong>{fmt(metrics.h, 2)} bits</strong>
              </span>
              <span className="text-orange-700 dark:text-orange-400">
                ■ Extra KL error gap: <strong>{fmt(metrics.kl, 2)} bits</strong>
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            {metrics.kl < 0.02
              ? 'Spot on! When the model guess matches reality, the extra KL error drops to zero.'
              : 'Click the Forward/Reverse button above — notice KL changes when you swap p and q! It is a one-way penalty, not a symmetric distance.'}
          </div>
        </>
      )}
    </div>
  );
}
