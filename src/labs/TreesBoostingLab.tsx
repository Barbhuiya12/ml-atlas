import { useMemo, useState } from 'react';

const DATA_1D = [
  { x: 1, label: 0 }, { x: 2, label: 0 }, { x: 3, label: 0 },
  { x: 4, label: 1 }, { x: 5, label: 0 }, { x: 6, label: 1 },
  { x: 7, label: 1 }, { x: 8, label: 1 }, { x: 9, label: 1 },
];

const BOOST_X = [0, 1, 2, 3, 4, 5, 6, 7];
const BOOST_Y = [1.0, 1.2, 2.8, 3.1, 2.9, 1.4, 1.0, 0.9];

function gini(labels: number[]): number {
  if (labels.length === 0) return 0;
  const p1 = labels.filter((v) => v === 1).length / labels.length;
  const p0 = 1 - p1;
  return 1 - p0 * p0 - p1 * p1;
}

export function TreesBoostingLab({ mode }: { mode: 'trees' | 'boosting' }) {
  const [split, setSplit] = useState(4.5);
  const [rounds, setRounds] = useState(3);

  const treeStats = useMemo(() => {
    const left = DATA_1D.filter((d) => d.x < split).map((d) => d.label);
    const right = DATA_1D.filter((d) => d.x >= split).map((d) => d.label);
    const gParent = gini(DATA_1D.map((d) => d.label));
    const gWeighted =
      (left.length / DATA_1D.length) * gini(left) + (right.length / DATA_1D.length) * gini(right);
    return { left, right, gParent, gWeighted, gain: gParent - gWeighted };
  }, [split]);

  // Real stage-wise gradient boosting with depth-1 decision stumps
  const boost = useMemo(() => {
    const mean = BOOST_Y.reduce((a, b) => a + b, 0) / BOOST_Y.length;
    const preds = BOOST_Y.map(() => mean);
    const lr = 0.45;
    for (let r = 0; r < rounds; r++) {
      const resid = BOOST_Y.map((y, i) => y - preds[i]);
      let bestErr = Infinity;
      let bestCut = 1;
      let bestL = 0;
      let bestR = 0;
      for (let cut = 0.5; cut <= 6.5; cut += 1) {
        const lIdx = BOOST_X.map((x, i) => (x < cut ? i : -1)).filter((i) => i >= 0);
        const rIdx = BOOST_X.map((x, i) => (x >= cut ? i : -1)).filter((i) => i >= 0);
        const lMean = lIdx.reduce((s, i) => s + resid[i], 0) / lIdx.length;
        const rMean = rIdx.reduce((s, i) => s + resid[i], 0) / rIdx.length;
        const err =
          lIdx.reduce((s, i) => s + (resid[i] - lMean) ** 2, 0) +
          rIdx.reduce((s, i) => s + (resid[i] - rMean) ** 2, 0);
        if (err < bestErr) {
          bestErr = err;
          bestCut = cut;
          bestL = lMean;
          bestR = rMean;
        }
      }
      for (let i = 0; i < BOOST_X.length; i++) {
        preds[i] += lr * (BOOST_X[i] < bestCut ? bestL : bestR);
      }
    }
    const mse = BOOST_Y.reduce((s, y, i) => s + (y - preds[i]) ** 2, 0) / BOOST_Y.length;
    return { preds, mse };
  }, [rounds]);

  if (mode === 'trees') {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-paper p-4 dark:border-night-line dark:bg-night">
          <div className="relative h-24">
            <div className="absolute inset-x-0 top-12 h-0.5 bg-stone-300 dark:bg-slate-700" />
            <div
              className="absolute bottom-2 top-2 w-0.5 bg-blue-700"
              style={{ left: `${((split - 0.5) / 9) * 100}%` }}
            />
            {DATA_1D.map((d) => (
              <div
                key={d.x}
                className="absolute top-9 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-xs"
                style={{
                  left: `${((d.x - 0.5) / 9) * 100}%`,
                  backgroundColor: d.label === 1 ? '#1d4ed8' : '#ea580c',
                }}
              >
                {d.x}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-muted">
            <span>Left group ({treeStats.left.length}): impurity {gini(treeStats.left).toFixed(2)}</span>
            <span>Right group ({treeStats.right.length}): impurity {gini(treeStats.right).toFixed(2)}</span>
          </div>
        </div>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Split rule: x &lt; {split.toFixed(1)}</span>
            <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
              Purity gain: +{treeStats.gain.toFixed(3)}
            </span>
          </div>
          <input type="range" min={1.5} max={8.5} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Slide the blue cut line to separate orange and blue dots cleanly. Lower Gini impurity means cleaner groups — best split here is around <strong>x &lt; 3.5</strong> or <strong>x &lt; 5.5</strong>!
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
        <svg viewBox="0 0 320 185" className="h-auto w-full max-w-[350px]">
          <line x1={25} y1={160} x2={300} y2={160} stroke="#cbd5e1" />
          {/* Residual lines */}
          {BOOST_X.map((x, i) => {
            const px = 40 + x * 34;
            const py = 160 - BOOST_Y[i] * 38;
            const pr = 160 - boost.preds[i] * 38;
            return <line key={i} x1={px} y1={py} x2={px} y2={pr} stroke="#ea580c" strokeDasharray="3 2" strokeWidth={1.5} />;
          })}
          {/* Prediction step curve */}
          <polyline
            points={BOOST_X.map((x, i) => `${40 + x * 34},${160 - boost.preds[i] * 38}`).join(' ')}
            fill="none"
            stroke="#1d4ed8"
            strokeWidth={2.5}
          />
          {/* True points */}
          {BOOST_X.map((x, i) => (
            <circle key={i} cx={40 + x * 34} cy={160 - BOOST_Y[i] * 38} r={4.8} fill="#047857" stroke="#fff" strokeWidth={1.4} />
          ))}
        </svg>
      </div>

      <label className="block space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-muted">Boosting rounds (tiny trees added)</span>
          <span className="font-mono font-semibold">{rounds} · error {boost.mse.toFixed(3)}</span>
        </div>
        <input type="range" min={0} max={12} step={1} value={rounds} onChange={(e) => setRounds(Number(e.target.value))} className="w-full accent-blue-700" />
      </label>

      <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
        Round 0 starts with just the flat average. Each new tiny tree fixes the remaining orange mistakes — watch the blue line hug the green dots tighter every round!
      </div>
    </div>
  );
}
