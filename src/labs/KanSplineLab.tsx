import { useMemo, useState } from 'react';
import { bsplineBasis, evaluateBSpline, uniformClampedKnots } from '../lib/mathEngine';
import { useApp } from '../lib/progressContext';

export function KanSplineLab() {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  const [ctrl, setCtrl] = useState<number[]>([-0.6, 0.8, -0.4, 0.9, -0.2, 0.5]);
  const degree = 3;

  const knots = useMemo(() => uniformClampedKnots(ctrl.length, degree), [ctrl.length]);

  const { curvePath, basisPaths } = useMemo(() => {
    const N = 80;
    const pts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const y = evaluateBSpline(ctrl, degree, t, knots);
      pts.push(`${i === 0 ? 'M' : 'L'} ${(24 + t * 272).toFixed(1)} ${(95 - y * 60).toFixed(1)}`);
    }
    const bPaths = ctrl.map((_, k) => {
      const p: string[] = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const b = bsplineBasis(k, degree, t, knots);
        p.push(`${i === 0 ? 'M' : 'L'} ${(24 + t * 272).toFixed(1)} ${(165 - b * 50).toFixed(1)}`);
      }
      return p.join(' ');
    });
    return { curvePath: pts.join(' '), basisPaths: bPaths };
  }, [ctrl, knots]);

  return (
    <div className="space-y-4">
      <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
        <svg viewBox="0 0 320 185" className="h-auto w-full max-w-[350px]">
          <line x1={24} y1={95} x2={296} y2={95} stroke={isDark ? '#334155' : '#e6e1d6'} />
          {/* Basis hills */}
          {basisPaths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#94a3b8" strokeOpacity={0.55} strokeWidth={1.2} />
          ))}
          {/* Combined B-spline curve */}
          <path d={curvePath} fill="none" stroke="#1d4ed8" strokeWidth={2.8} />
          {/* Control point dots */}
          {ctrl.map((val, i) => (
            <circle
              key={i}
              cx={24 + (i / (ctrl.length - 1)) * 272}
              cy={95 - val * 60}
              r={4.8}
              fill="#ea580c"
              stroke="#fff"
              strokeWidth={1.5}
            />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        {ctrl.map((val, i) => (
          <label key={i} className="space-y-0.5">
            <div className="flex justify-between font-mono text-[10px]">
              <span className="text-muted">Knot {i + 1}</span>
              <span>{val.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-1}
              max={1}
              step={0.1}
              value={val}
              onChange={(e) => {
                const next = [...ctrl];
                next[i] = Number(e.target.value);
                setCtrl(next);
              }}
              className="w-full accent-orange-600"
            />
          </label>
        ))}
      </div>

      <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
        Instead of fixed ReLU bends on nodes, <strong>KAN</strong> learns smooth B-spline curves directly on every connection! Moving one orange knob only reshapes its local bump.
      </div>
    </div>
  );
}
