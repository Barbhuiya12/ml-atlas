import { useMemo, useState } from 'react';
import { useApp } from '../lib/progressContext';

const LOG_PTS = [
  { x: -1.3, y: -0.9, c: 0 },
  { x: -1.0, y: -0.3, c: 0 },
  { x: -0.6, y: -0.8, c: 0 },
  { x: -0.8, y: 0.2, c: 0 },
  { x: 0.8, y: 0.9, c: 1 },
  { x: 1.1, y: 0.2, c: 1 },
  { x: 0.5, y: 0.7, c: 1 },
  { x: 1.2, y: 0.8, c: 1 },
];

const SVM_PTS = [
  { x: -0.9, y: -0.5, c: 0 },
  { x: -0.3, y: -0.8, c: 0 },
  { x: 0.4, y: -0.7, c: 0 },
  { x: 0.0, y: -0.2, c: 0 },
  { x: -1.2, y: 0.6, c: 1 },
  { x: 1.2, y: 0.5, c: 1 },
  { x: 0.0, y: 1.2, c: 1 },
  { x: -0.6, y: 0.9, c: 1 },
  { x: 0.7, y: 0.9, c: 1 },
];

const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));

export function ClassificationMarginLab({ mode }: { mode: 'logistic' | 'svm' }) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  // Logistic state
  const [slopeW, setSlopeW] = useState(2.2);
  const [angleDeg, setAngleDeg] = useState(35);
  const [bias, setBias] = useState(0);

  // SVM state
  const [kernel, setKernel] = useState<'linear' | 'rbf'>('rbf');
  const [gamma, setGamma] = useState(1.2);
  const [cMargin, setCMargin] = useState(1.0);

  const logistic = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const w1 = slopeW * Math.cos(rad);
    const w2 = slopeW * Math.sin(rad);
    let loss = 0;
    let correct = 0;
    for (const p of LOG_PTS) {
      const prob = sigmoid(w1 * p.x + w2 * p.y + bias);
      loss += -(p.c * Math.log(Math.max(1e-6, prob)) + (1 - p.c) * Math.log(Math.max(1e-6, 1 - prob)));
      if ((prob >= 0.5 ? 1 : 0) === p.c) correct++;
    }
    return { w1, w2, loss: loss / LOG_PTS.length, acc: (correct / LOG_PTS.length) * 100 };
  }, [slopeW, angleDeg, bias]);

  const svmField = useMemo(() => {
    const N = 22;
    const vals: number[] = [];
    for (let j = 0; j < N; j++) {
      const y = 1.6 - ((j + 0.5) / N) * 3.2;
      for (let i = 0; i < N; i++) {
        const x = -1.6 + ((i + 0.5) / N) * 3.2;
        if (kernel === 'linear') {
          vals.push((0.35 * x + 1.4 * y - 0.15) * cMargin);
        } else {
          let score = 0;
          for (const p of SVM_PTS) {
            const d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
            score += (p.c === 1 ? 1 : -1) * Math.exp(-gamma * d2);
          }
          vals.push(score * cMargin);
        }
      }
    }
    return { N, vals };
  }, [kernel, gamma, cMargin]);

  if (mode === 'logistic') {
    const N = 20;
    const cells: number[] = [];
    for (let j = 0; j < N; j++) {
      const y = 1.6 - ((j + 0.5) / N) * 3.2;
      for (let i = 0; i < N; i++) {
        const x = -1.6 + ((i + 0.5) / N) * 3.2;
        cells.push(sigmoid(logistic.w1 * x + logistic.w2 * y + bias));
      }
    }
    const S = 260;
    const toPx = (x: number, y: number) => [((x + 1.6) / 3.2) * S, ((1.6 - y) / 3.2) * S];

    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
          <svg viewBox={`0 0 ${S} ${S}`} className="h-auto w-full max-w-[290px] rounded-lg">
            {cells.map((p, idx) => {
              const i = idx % N;
              const j = Math.floor(idx / N);
              const size = S / N;
              const bg = p > 0.5 ? `rgba(29, 78, 216, ${(p - 0.5) * 0.65})` : `rgba(234, 88, 12, ${(0.5 - p) * 0.65})`;
              return <rect key={idx} x={i * size} y={j * size} width={size + 0.5} height={size + 0.5} fill={bg} />;
            })}
            {LOG_PTS.map((pt, i) => {
              const [px, py] = toPx(pt.x, pt.y);
              return (
                <circle key={i} cx={px} cy={py} r={6} fill={pt.c === 1 ? '#1d4ed8' : '#ea580c'} stroke="#fff" strokeWidth={1.8} />
              );
            })}
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Sharpness</span><span className="font-mono">{slopeW.toFixed(1)}</span></div>
            <input type="range" min={0.4} max={6} step={0.2} value={slopeW} onChange={(e) => setSlopeW(Number(e.target.value))} className="w-full accent-blue-700" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Angle</span><span className="font-mono">{angleDeg}°</span></div>
            <input type="range" min={-180} max={180} step={5} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} className="w-full accent-blue-700" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Shift</span><span className="font-mono">{bias.toFixed(1)}</span></div>
            <input type="range" min={-2} max={2} step={0.1} value={bias} onChange={(e) => setBias(Number(e.target.value))} className="w-full accent-orange-600" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Accuracy</div>
            <div className="font-semibold text-emerald-700 dark:text-emerald-400">{logistic.acc.toFixed(0)}%</div>
          </div>
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Cross-Entropy loss</div>
            <div className="font-semibold text-accent dark:text-accent-light">{logistic.loss.toFixed(3)}</div>
          </div>
        </div>
      </div>
    );
  }

  const S = 260;
  const toPx = (x: number, y: number) => [((x + 1.6) / 3.2) * S, ((1.6 - y) / 3.2) * S];
  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
        <button type="button" onClick={() => setKernel('linear')} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${kernel === 'linear' ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
          Straight Line (Linear)
        </button>
        <button type="button" onClick={() => setKernel('rbf')} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${kernel === 'rbf' ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
          Curved Bubble (RBF Kernel)
        </button>
      </div>

      <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
        <svg viewBox={`0 0 ${S} ${S}`} className="h-auto w-full max-w-[290px] rounded-lg">
          {svmField.vals.map((v, idx) => {
            const i = idx % svmField.N;
            const j = Math.floor(idx / svmField.N);
            const size = S / svmField.N;
            const inMargin = Math.abs(v) < 0.35;
            const bg = inMargin
              ? isDark ? 'rgba(250, 204, 21, 0.22)' : 'rgba(251, 191, 36, 0.28)'
              : v > 0
              ? 'rgba(29, 78, 216, 0.28)'
              : 'rgba(234, 88, 12, 0.28)';
            return <rect key={idx} x={i * size} y={j * size} width={size + 0.5} height={size + 0.5} fill={bg} />;
          })}
          {SVM_PTS.map((pt, i) => {
            const [px, py] = toPx(pt.x, pt.y);
            return (
              <circle key={i} cx={px} cy={py} r={5.8} fill={pt.c === 1 ? '#1d4ed8' : '#ea580c'} stroke="#fff" strokeWidth={1.8} />
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <label className="space-y-1">
          <div className="flex justify-between"><span className="text-muted">Bubble tightness (γ)</span><span className="font-mono">{gamma.toFixed(1)}</span></div>
          <input type="range" min={0.4} max={4} step={0.1} disabled={kernel === 'linear'} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} className="w-full accent-blue-700 disabled:opacity-40" />
        </label>
        <label className="space-y-1">
          <div className="flex justify-between"><span className="text-muted">Margin strictness (C)</span><span className="font-mono">{cMargin.toFixed(1)}</span></div>
          <input type="range" min={0.5} max={2.5} step={0.1} value={cMargin} onChange={(e) => setCMargin(Number(e.target.value))} className="w-full accent-amber-600" />
        </label>
      </div>

      <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
        {kernel === 'linear'
          ? 'A straight boundary cannot wrap around curved orange points. Switch to RBF Kernel to bend the yellow safety margin cleanly around them!'
          : 'The yellow band is the safety margin — the wider the street between orange and blue dots, the safer the predictions.'}
      </div>
    </div>
  );
}
