import { useMemo, useState } from 'react';
import { solveLinearSystem } from '../lib/mathEngine';
import { useApp } from '../lib/progressContext';

export function RegressionRegularizationLab({ mode }: { mode: 'ols' | 'regularization' }) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  // OLS state
  const [degree, setDegree] = useState(2);
  const [noise, setNoise] = useState(0.22);

  // Regularization state
  const [regType, setRegType] = useState<'ridge' | 'lasso' | 'elastic'>('lasso');
  const [lambda, setLambda] = useState(0.85);
  const [alphaMix, setAlphaMix] = useState(0.5);

  const ols = useMemo(() => {
    const xs = [-1.0, -0.75, -0.5, -0.25, 0.0, 0.25, 0.5, 0.75, 1.0];
    const offsets = [0.6, -0.8, 0.4, 0.9, -0.5, -0.7, 0.8, -0.4, 0.3];
    const pts = xs.map((x, i) => ({ x, y: 0.9 * x * x - 0.3 * x - 0.2 + noise * offsets[i] }));

    const d = Math.min(degree, pts.length - 1);
    const cols = d + 1;
    const XtX: number[][] = Array.from({ length: cols }, () => Array(cols).fill(0));
    const Xty: number[] = Array(cols).fill(0);

    for (const p of pts) {
      const phi = Array.from({ length: cols }, (_, k) => Math.pow(p.x, k));
      for (let i = 0; i < cols; i++) {
        Xty[i] += phi[i] * p.y;
        for (let j = 0; j < cols; j++) XtX[i][j] += phi[i] * phi[j];
      }
    }
    for (let i = 0; i < cols; i++) XtX[i][i] += 1e-6;
    const w = solveLinearSystem(XtX, Xty);
    const evalPoly = (x: number) => w.reduce((s, wi, k) => s + wi * Math.pow(x, k), 0);

    const trainMse = pts.reduce((s, p) => s + (evalPoly(p.x) - p.y) ** 2, 0) / pts.length;
    const testGrid = Array.from({ length: 40 }, (_, i) => -1 + (2 * i) / 39);
    const testMse =
      testGrid.reduce((s, x) => s + (evalPoly(x) - (0.9 * x * x - 0.3 * x - 0.2)) ** 2, 0) /
      testGrid.length;

    const curve = Array.from({ length: 65 }, (_, i) => {
      const x = -1.05 + (2.1 * i) / 64;
      const y = Math.max(-1.4, Math.min(1.6, evalPoly(x)));
      return `${i === 0 ? 'M' : 'L'} ${(160 + x * 130).toFixed(1)} ${(125 - y * 70).toFixed(1)}`;
    }).join(' ');

    return { pts, w, trainMse, testMse, curve, evalPoly };
  }, [degree, noise]);

  // Ridge vs Lasso coordinate descent on 2D quadratic centered at OLS optimum (1.4, 0.35)
  const reg = useMemo(() => {
    const wOls: [number, number] = [1.4, 0.35];
    const soft = (z: number, g: number) => (z > g ? z - g : z < -g ? z + g : 0);

    let w1 = wOls[0];
    let w2 = wOls[1];
    if (regType === 'ridge') {
      w1 = wOls[0] / (1 + lambda);
      w2 = wOls[1] / (1 + lambda * 1.4);
    } else if (regType === 'lasso') {
      w1 = soft(wOls[0], lambda * 0.7);
      w2 = soft(wOls[1], lambda * 0.7);
    } else {
      const l1 = lambda * alphaMix * 0.7;
      const l2 = lambda * (1 - alphaMix);
      w1 = soft(wOls[0], l1) / (1 + l2);
      w2 = soft(wOls[1], l1) / (1 + l2 * 1.4);
    }

    const rBudget = Math.max(0.25, Math.sqrt(w1 * w1 + w2 * w2));
    const l1Budget = Math.max(0.25, Math.abs(w1) + Math.abs(w2));
    return { wOls, w1, w2, rBudget, l1Budget };
  }, [regType, lambda, alphaMix]);

  if (mode === 'ols') {
    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
          <svg viewBox="0 0 320 205" className="h-auto w-full max-w-[350px]">
            <line x1={20} y1={125} x2={300} y2={125} stroke={isDark ? '#334155' : '#e6e1d6'} />
            <line x1={160} y1={12} x2={160} y2={195} stroke={isDark ? '#334155' : '#e6e1d6'} />
            {/* True smooth curve */}
            <path
              d={Array.from({ length: 50 }, (_, i) => {
                const x = -1 + (2 * i) / 49;
                const y = 0.9 * x * x - 0.3 * x - 0.2;
                return `${i === 0 ? 'M' : 'L'} ${(160 + x * 130).toFixed(1)} ${(125 - y * 70).toFixed(1)}`;
              }).join(' ')}
              fill="none"
              stroke="#047857"
              strokeDasharray="4 3"
              strokeWidth={1.6}
            />
            {/* Residual vertical lines */}
            {ols.pts.map((p, i) => (
              <line
                key={i}
                x1={160 + p.x * 130}
                y1={125 - p.y * 70}
                x2={160 + p.x * 130}
                y2={125 - Math.max(-1.4, Math.min(1.6, ols.evalPoly(p.x))) * 70}
                stroke="#ea580c"
                strokeOpacity={0.55}
                strokeWidth={1.4}
              />
            ))}
            {/* Fitted polynomial */}
            <path d={ols.curve} fill="none" stroke="#1d4ed8" strokeWidth={2.4} />
            {ols.pts.map((p, i) => (
              <circle
                key={i}
                cx={160 + p.x * 130}
                cy={125 - p.y * 70}
                r={4.2}
                fill="#1d4ed8"
                stroke="#fff"
                strokeWidth={1.3}
              />
            ))}
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Curve flexibility (degree)</span>
              <span className="font-mono font-semibold">{degree}</span>
            </div>
            <input type="range" min={1} max={7} step={1} value={degree} onChange={(e) => setDegree(Number(e.target.value))} className="w-full accent-blue-700" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">Data noise</span>
              <span className="font-mono">{noise.toFixed(2)}</span>
            </div>
            <input type="range" min={0} max={0.5} step={0.02} value={noise} onChange={(e) => setNoise(Number(e.target.value))} className="w-full accent-orange-600" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Training error (bias)</div>
            <div className="font-semibold text-accent dark:text-accent-light">{ols.trainMse.toFixed(3)}</div>
          </div>
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">True-curve error (test)</div>
            <div className="font-semibold text-orange-700 dark:text-orange-400">{ols.testMse.toFixed(3)}</div>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          {degree === 1 && 'Too stiff (high bias / underfitting): a straight line cannot bend with the green true curve.'}
          {degree >= 2 && degree <= 3 && 'Just right! Balanced flexibility tracks the real green pattern without chasing noise.'}
          {degree >= 4 && 'Too wiggly (high variance / overfitting): training error drops to ~0 while true test error climbs!'}
        </div>
      </div>
    );
  }

  // Regularization geometry mode
  const S = 72;
  const cx = 140;
  const cy = 120;
  const tx = (w: number) => cx + w * S;
  const ty = (w: number) => cy - w * S;

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
        {(['ridge', 'lasso', 'elastic'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setRegType(k)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium capitalize transition ${
              regType === k ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'
            }`}
          >
            {k === 'ridge' ? 'Ridge (L2)' : k === 'lasso' ? 'Lasso (L1)' : 'Elastic Net'}
          </button>
        ))}
      </div>

      <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
        <svg viewBox="0 0 280 240" className="h-auto w-full max-w-[310px]">
          <line x1={15} y1={cy} x2={265} y2={cy} stroke={isDark ? '#334155' : '#e6e1d6'} />
          <line x1={cx} y1={15} x2={cx} y2={225} stroke={isDark ? '#334155' : '#e6e1d6'} />

          {/* Error contour ellipses centered at OLS optimum */}
          {[0.35, 0.7, 1.05, 1.4].map((r, i) => (
            <ellipse
              key={i}
              cx={tx(reg.wOls[0])}
              cy={ty(reg.wOls[1])}
              rx={r * S * 0.7}
              ry={r * S * 0.45}
              transform={`rotate(-20 ${tx(reg.wOls[0])} ${ty(reg.wOls[1])})`}
              fill="none"
              stroke={isDark ? '#475569' : '#d6d3d1'}
              strokeDasharray="3 3"
            />
          ))}

          {/* Constraint shape */}
          {regType === 'ridge' && (
            <circle cx={cx} cy={cy} r={reg.rBudget * S} fill="#1d4ed8" fillOpacity={0.14} stroke="#1d4ed8" strokeWidth={2} />
          )}
          {regType === 'lasso' && (
            <polygon
              points={`${cx},${cy - reg.l1Budget * S} ${cx + reg.l1Budget * S},${cy} ${cx},${cy + reg.l1Budget * S} ${cx - reg.l1Budget * S},${cy}`}
              fill="#ea580c"
              fillOpacity={0.14}
              stroke="#ea580c"
              strokeWidth={2}
            />
          )}
          {regType === 'elastic' && (
            <path
              d={`M ${cx} ${cy - reg.rBudget * S} Q ${cx + reg.rBudget * S * 0.72} ${cy - reg.rBudget * S * 0.72} ${cx + reg.rBudget * S} ${cy} Q ${cx + reg.rBudget * S * 0.72} ${cy + reg.rBudget * S * 0.72} ${cx} ${cy + reg.rBudget * S} Q ${cx - reg.rBudget * S * 0.72} ${cy + reg.rBudget * S * 0.72} ${cx - reg.rBudget * S} ${cy} Q ${cx - reg.rBudget * S * 0.72} ${cy - reg.rBudget * S * 0.72} ${cx} ${cy - reg.rBudget * S}`}
              fill="#047857"
              fillOpacity={0.14}
              stroke="#047857"
              strokeWidth={2}
            />
          )}

          {/* Unregularized OLS dot */}
          <circle cx={tx(reg.wOls[0])} cy={ty(reg.wOls[1])} r={4.5} fill="#78716c" />
          <text x={tx(reg.wOls[0]) - 18} y={ty(reg.wOls[1]) - 9} fontSize={9.5} fill={isDark ? '#cbd5e1' : '#57534e'}>OLS</text>

          {/* Regularized solution dot */}
          <circle cx={tx(reg.w1)} cy={ty(reg.w2)} r={5.5} fill="#1d4ed8" stroke="#fff" strokeWidth={1.6} />
        </svg>
      </div>

      <div className="space-y-2 text-xs">
        <label className="block space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">Penalty strength (λ)</span>
            <span className="font-mono">{lambda.toFixed(2)}</span>
          </div>
          <input type="range" min={0} max={1.6} step={0.05} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>
        {regType === 'elastic' && (
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-muted">L1 vs L2 mix (α)</span>
              <span className="font-mono">{Math.round(alphaMix * 100)}% L1</span>
            </div>
            <input type="range" min={0} max={1} step={0.05} value={alphaMix} onChange={(e) => setAlphaMix(Number(e.target.value))} className="w-full accent-emerald-700" />
          </label>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
        <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
          <div className="font-sans text-[10px] text-muted">Weight w₁</div>
          <div className="font-semibold">{reg.w1.toFixed(2)}</div>
        </div>
        <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
          <div className="font-sans text-[10px] text-muted">Weight w₂</div>
          <div className={`font-semibold ${reg.w2 === 0 ? 'text-orange-700 dark:text-orange-400' : ''}`}>
            {reg.w2.toFixed(2)} {reg.w2 === 0 ? '(zeroed!)' : ''}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
        {regType === 'ridge' && 'Ridge uses a smooth circle: weights shrink smoothly toward 0, but almost never hit exact 0.'}
        {regType === 'lasso' && (reg.w2 === 0 ? 'Sharp diamond corner hit! Lasso set w₂ to exact ZERO — automatically selecting only useful features.' : 'Slide λ slightly higher to watch the diamond corner snap w₂ to exact zero!')}
        {regType === 'elastic' && 'Elastic Net blends the sharp corner (feature selection) with smooth rounding (keeps grouped features together).'}
      </div>
    </div>
  );
}
