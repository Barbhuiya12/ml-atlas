import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../lib/progressContext';

type LabMode = 'race' | 'schedule';
type ValleyKey = 'canyon' | 'bowl' | 'banana';

const VALLEYS: Record<
  ValleyKey,
  {
    name: string;
    start: [number, number];
    range: number;
    zCap: number;
    fn: (p: [number, number]) => number;
    grad: (p: [number, number]) => [number, number];
  }
> = {
  canyon: {
    name: 'Narrow Canyon',
    start: [-2.0, 1.3],
    range: 2.5,
    zCap: 12,
    fn: ([x, y]) => 0.12 * x * x + 2.2 * y * y,
    grad: ([x, y]) => [0.24 * x, 4.4 * y],
  },
  bowl: {
    name: 'Tilted Bowl',
    start: [-1.9, 1.6],
    range: 2.5,
    zCap: 10,
    fn: ([x, y]) => 0.7 * x * x + 0.6 * x * y + 1.1 * y * y,
    grad: ([x, y]) => [1.4 * x + 0.6 * y, 0.6 * x + 2.2 * y],
  },
  banana: {
    name: 'Curved Valley',
    start: [-1.4, 1.4],
    range: 2.2,
    zCap: 16,
    fn: ([x, y]) => 0.18 * ((1 - x) ** 2 + 8 * (y - x * x) ** 2),
    grad: ([x, y]) => [
      0.18 * (-2 * (1 - x) - 32 * x * (y - x * x)),
      0.18 * (16 * (y - x * x)),
    ],
  },
};

function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '∞';
  return (Math.abs(n) < 1e-9 ? 0 : n).toFixed(digits);
}

function simulateRace(
  valley: (typeof VALLEYS)[ValleyKey],
  start: [number, number],
  lr: number,
  beta1: number,
  steps: number
) {
  const sgdPath: [number, number][] = [start];
  const momPath: [number, number][] = [start];
  const rmsPath: [number, number][] = [start];
  const adamPath: [number, number][] = [start];

  let sgd: [number, number] = [...start];
  let mom: [number, number] = [...start];
  let rms: [number, number] = [...start];
  let adam: [number, number] = [...start];

  let vMom: [number, number] = [0, 0];
  let sqRms: [number, number] = [0, 0];
  let mAdam: [number, number] = [0, 0];
  let vAdam: [number, number] = [0, 0];

  const beta2 = 0.99;
  const eps = 1e-8;
  const wd = 0.01;
  const clamp = (val: number) => Math.max(-4, Math.min(4, val));

  for (let t = 1; t <= steps; t++) {
    // 1. Plain SGD
    const g1 = valley.grad(sgd);
    sgd = [clamp(sgd[0] - lr * g1[0]), clamp(sgd[1] - lr * g1[1])];
    sgdPath.push(sgd);

    // 2. Momentum
    const g2 = valley.grad(mom);
    vMom = [beta1 * vMom[0] + (1 - beta1) * g2[0], beta1 * vMom[1] + (1 - beta1) * g2[1]];
    mom = [clamp(mom[0] - lr * vMom[0] * 2.2), clamp(mom[1] - lr * vMom[1] * 2.2)];
    momPath.push(mom);

    // 3. RMSProp
    const g3 = valley.grad(rms);
    sqRms = [0.9 * sqRms[0] + 0.1 * g3[0] * g3[0], 0.9 * sqRms[1] + 0.1 * g3[1] * g3[1]];
    rms = [
      clamp(rms[0] - (lr * g3[0]) / (Math.sqrt(sqRms[0]) + eps)),
      clamp(rms[1] - (lr * g3[1]) / (Math.sqrt(sqRms[1]) + eps)),
    ];
    rmsPath.push(rms);

    // 4. AdamW
    const g4 = valley.grad(adam);
    mAdam = [beta1 * mAdam[0] + (1 - beta1) * g4[0], beta1 * mAdam[1] + (1 - beta1) * g4[1]];
    vAdam = [beta2 * vAdam[0] + (1 - beta2) * g4[0] * g4[0], beta2 * vAdam[1] + (1 - beta2) * g4[1] * g4[1]];
    const mh0 = mAdam[0] / (1 - Math.pow(beta1, t));
    const mh1 = mAdam[1] / (1 - Math.pow(beta1, t));
    const vh0 = vAdam[0] / (1 - Math.pow(beta2, t));
    const vh1 = vAdam[1] / (1 - Math.pow(beta2, t));
    adam = [
      clamp(adam[0] * (1 - lr * wd) - (lr * mh0) / (Math.sqrt(vh0) + eps)),
      clamp(adam[1] * (1 - lr * wd) - (lr * mh1) / (Math.sqrt(vh1) + eps)),
    ];
    adamPath.push(adam);
  }

  return [
    { name: 'SGD', color: '#78716c', path: sgdPath },
    { name: 'Momentum', color: '#ea580c', path: momPath },
    { name: 'RMSProp', color: '#047857', path: rmsPath },
    { name: 'AdamW', color: '#1d4ed8', path: adamPath },
  ];
}

export function Sandbox() {
  const [mode, setMode] = useState<LabMode>('race');
  const { theme } = useApp();
  const isDark = theme === 'dark';

  // Race state
  const [valleyKey, setValleyKey] = useState<ValleyKey>('canyon');
  const [start, setStart] = useState<[number, number]>(VALLEYS.canyon.start);
  const [lr, setLr] = useState(0.18);
  const [beta1, setBeta1] = useState(0.85);
  const [step, setStep] = useState(40);
  const [playing, setPlaying] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Schedule state
  const [warmup, setWarmup] = useState(15);
  const [peakLr, setPeakLr] = useState(0.003);
  const [totalSteps, setTotalSteps] = useState(100);

  const MAX_STEPS = 50;
  const valley = VALLEYS[valleyKey];

  const racers = useMemo(
    () => simulateRace(valley, start, lr, beta1, MAX_STEPS),
    [valley, start, lr, beta1]
  );

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= MAX_STEPS) {
          setPlaying(false);
          return MAX_STEPS;
        }
        return prev + 1;
      });
    }, 90);
    return () => clearInterval(id);
  }, [playing]);

  const contour = useMemo(() => {
    const N = 28;
    const R = valley.range;
    const vals: number[] = [];
    for (let j = 0; j < N; j++) {
      const y = R - ((j + 0.5) / N) * 2 * R;
      for (let i = 0; i < N; i++) {
        const x = -R + ((i + 0.5) / N) * 2 * R;
        vals.push(valley.fn([x, y]));
      }
    }
    const minV = Math.min(...vals);
    const maxV = Math.min(valley.zCap, Math.max(...vals));
    return { N, R, vals, minV, maxV: Math.max(minV + 1e-4, maxV) };
  }, [valley]);

  const CSIZE = 310;
  const toPx = (x: number, y: number): [number, number] => [
    ((x + valley.range) / (2 * valley.range)) * CSIZE,
    ((valley.range - y) / (2 * valley.range)) * CSIZE,
  ];

  const handleClickStart = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const nx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    const R = valley.range;
    setStart([Number((-R + nx * 2 * R).toFixed(2)), Number((R - ny * 2 * R).toFixed(2))]);
  };

  // Schedule SVG curve
  const schedulePath = useMemo(() => {
    const pts: string[] = [];
    const minLr = peakLr * 0.08;
    for (let i = 0; i <= totalSteps; i++) {
      const val =
        i < warmup
          ? peakLr * (i / Math.max(1, warmup))
          : minLr +
            0.5 *
              (peakLr - minLr) *
              (1 + Math.cos(Math.PI * Math.min(1, (i - warmup) / Math.max(1, totalSteps - warmup))));
      const x = 32 + (i / totalSteps) * 276;
      const y = 148 - (val / Math.max(1e-6, peakLr)) * 116;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [warmup, peakLr, totalSteps]);

  const leaderboard = racers
    .map((r) => ({
      name: r.name,
      color: r.color,
      loss: valley.fn(r.path[Math.min(step, MAX_STEPS)]),
    }))
    .sort((a, b) => a.loss - b.loss);

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
        <button
          type="button"
          onClick={() => setMode('race')}
          className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
            mode === 'race'
              ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
              : 'text-muted hover:text-ink dark:text-slate-400'
          }`}
        >
          1. Optimizer Race
        </button>
        <button
          type="button"
          onClick={() => setMode('schedule')}
          className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
            mode === 'schedule'
              ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
              : 'text-muted hover:text-ink dark:text-slate-400'
          }`}
        >
          2. Warmup &amp; Cosine LR
        </button>
      </div>

      {mode === 'race' && (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-muted">Landscape:</span>
            {(Object.keys(VALLEYS) as ValleyKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setValleyKey(k);
                  setStart(VALLEYS[k].start);
                  setStep(40);
                }}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  valleyKey === k
                    ? 'border-accent bg-blue-50 text-accent dark:border-accent-light dark:bg-blue-950/50 dark:text-accent-light'
                    : 'border-line bg-paper text-zinc-700 dark:border-night-line dark:bg-night-subtle dark:text-slate-300'
                }`}
              >
                {VALLEYS[k].name}
              </button>
            ))}
          </div>

          <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${CSIZE} ${CSIZE}`}
              className="h-auto w-full max-w-[320px] cursor-crosshair rounded-lg"
              onClick={handleClickStart}
            >
              {contour.vals.map((val, idx) => {
                const i = idx % contour.N;
                const j = Math.floor(idx / contour.N);
                const norm = Math.max(
                  0,
                  Math.min(1, (val - contour.minV) / (contour.maxV - contour.minV))
                );
                const cell = CSIZE / contour.N;
                const lum = isDark ? 16 + norm * 32 : 95 - norm * 34;
                return (
                  <rect
                    key={idx}
                    x={i * cell}
                    y={j * cell}
                    width={cell + 0.5}
                    height={cell + 0.5}
                    fill={`hsl(216, ${isDark ? 35 : 40}%, ${lum}%)`}
                  />
                );
              })}
              {/* True minimum marker */}
              <circle
                cx={toPx(valleyKey === 'banana' ? 1 : 0, valleyKey === 'banana' ? 1 : 0)[0]}
                cy={toPx(valleyKey === 'banana' ? 1 : 0, valleyKey === 'banana' ? 1 : 0)[1]}
                r={5.5}
                fill="none"
                stroke="#047857"
                strokeWidth={2}
              />
              {/* Trails */}
              {racers.map((r) => {
                const slice = r.path.slice(0, step + 1);
                const pts = slice.map(([x, y]) => {
                  const [px, py] = toPx(x, y);
                  return `${px.toFixed(1)},${py.toFixed(1)}`;
                });
                const last = slice[slice.length - 1];
                const [lx, ly] = toPx(last[0], last[1]);
                return (
                  <g key={r.name}>
                    <polyline
                      points={pts.join(' ')}
                      fill="none"
                      stroke={r.color}
                      strokeWidth={2.2}
                      strokeOpacity={0.9}
                    />
                    <circle cx={lx} cy={ly} r={4.5} fill={r.color} stroke="#fff" strokeWidth={1.3} />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= MAX_STEPS) setStep(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white dark:bg-blue-600"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Race!'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s >= MAX_STEPS ? 0 : s + 2));
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium dark:border-night-line dark:bg-night-subtle"
            >
              <StepForward className="h-3.5 w-3.5" />
              Step ({step}/{MAX_STEPS})
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStart(valley.start);
                setStep(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium dark:border-night-line dark:bg-night-subtle"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <span className="ml-auto text-[11px] text-muted">Click map to move start</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Step size (η)</span>
                <span className="font-mono">{fmt(lr, 2)}</span>
              </div>
              <input
                type="range"
                min={0.02}
                max={0.42}
                step={0.01}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Momentum (β₁)</span>
                <span className="font-mono">{fmt(beta1, 2)}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={0.95}
                step={0.05}
                value={beta1}
                onChange={(e) => setBeta1(Number(e.target.value))}
                className="w-full accent-orange-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            {leaderboard.map((item, idx) => (
              <div
                key={item.name}
                className="rounded-lg border border-line bg-subtle/40 px-2.5 py-1.5 dark:border-night-line dark:bg-night-subtle/50"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                  {idx === 0 && <span className="ml-auto text-[10px] text-emerald-700">1st</span>}
                </div>
                <div className="font-mono text-[11px] text-muted dark:text-slate-400">
                  err: {fmt(item.loss, 3)}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            In the narrow canyon, plain <strong>SGD</strong> bounces back and forth off the steep
            walls. <strong>AdamW</strong> and <strong>RMSProp</strong> automatically shrink steep
            steps and boost flat steps so they glide straight toward the green target circle.
          </div>
        </>
      )}

      {mode === 'schedule' && (
        <>
          <div className="flex justify-center rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
            <svg viewBox="0 0 340 175" className="h-auto w-full max-w-[360px]">
              <line x1={32} y1={148} x2={308} y2={148} stroke={isDark ? '#475569' : '#d6d3d1'} />
              <line x1={32} y1={24} x2={32} y2={148} stroke={isDark ? '#475569' : '#d6d3d1'} />
              <line
                x1={32 + (warmup / totalSteps) * 276}
                y1={28}
                x2={32 + (warmup / totalSteps) * 276}
                y2={148}
                stroke="#ea580c"
                strokeDasharray="3 3"
              />
              <path d={schedulePath} fill="none" stroke="#1d4ed8" strokeWidth={2.6} />
              <text x={36} y={163} fontSize={9} fill={isDark ? '#94a3b8' : '#78716c'}>
                Start (0)
              </text>
              <text
                x={32 + (warmup / totalSteps) * 276}
                y={22}
                textAnchor="middle"
                fontSize={9}
                fill="#ea580c"
              >
                Warmup peak
              </text>
              <text x={306} y={163} textAnchor="end" fontSize={9} fill={isDark ? '#94a3b8' : '#78716c'}>
                Step {totalSteps}
              </text>
            </svg>
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Warmup steps</span>
                <span className="font-mono">{warmup}</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={warmup}
                onChange={(e) => setWarmup(Number(e.target.value))}
                className="w-full accent-orange-600"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Peak learning rate</span>
                <span className="font-mono">{peakLr.toFixed(4)}</span>
              </div>
              <input
                type="range"
                min={0.0005}
                max={0.01}
                step={0.0005}
                value={peakLr}
                onChange={(e) => setPeakLr(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Total training steps</span>
                <span className="font-mono">{totalSteps}</span>
              </div>
              <input
                type="range"
                min={50}
                max={200}
                step={10}
                value={totalSteps}
                onChange={(e) => setTotalSteps(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </label>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            Almost every modern Transformer warms up gently from 0 so early random gradients
            don&apos;t shock the weights, then glides smoothly downward with a cosine curve to
            settle cleanly at the bottom.
          </div>
        </>
      )}
    </div>
  );
}
