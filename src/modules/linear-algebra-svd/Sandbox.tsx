import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSymbolLink } from '../../components/MathTex';
import {
  dot,
  frobeniusNorm,
  gramSchmidt,
  matMul,
  matSub,
  matVec,
  reconstructRankK,
  svd2x2,
  svdSymmetric,
  type Mat,
} from '../../lib/mathEngine';
import { useApp } from '../../lib/progressContext';

type LabMode = 'svd' | 'gram-schmidt' | 'eckart-young';

const SVD_PRESETS: { name: string; A: Mat }[] = [
  { name: 'Rotate + Stretch', A: [[1.6, -0.7], [0.8, 1.1]] },
  { name: 'Tilt (Shear)', A: [[1.2, 1.0], [0.0, 1.0]] },
  { name: 'Gentle Stretch', A: [[1.8, 0.4], [0.4, 0.9]] },
  { name: 'Flatten to a Line', A: [[1.5, 1.2], [1.0, 0.8]] },
  { name: 'Flip Mirror', A: [[-1.3, 0.4], [0.4, 1.1]] },
];

const RANK_MATRICES: { name: string; A: Mat }[] = [
  {
    name: 'Smooth Pattern',
    A: [
      [4.2, 2.5, 1.3, 0.6],
      [2.5, 3.6, 2.1, 1.0],
      [1.3, 2.1, 2.8, 1.6],
      [0.6, 1.0, 1.6, 2.0],
    ],
  },
  {
    name: 'Two Groups',
    A: [
      [3.5, 3.1, 0.2, 0.1],
      [3.1, 3.4, 0.1, 0.2],
      [0.2, 0.1, 2.2, 1.8],
      [0.1, 0.2, 1.8, 2.1],
    ],
  },
  {
    name: 'Balanced Grid',
    A: [
      [3.1, 0.5, -0.4, 0.2],
      [0.5, 2.8, 0.3, -0.5],
      [-0.4, 0.3, 2.6, 0.4],
      [0.2, -0.5, 0.4, 2.3],
    ],
  },
];

function lerpMat(A: Mat, B: Mat, t: number): Mat {
  return [
    [A[0][0] + (B[0][0] - A[0][0]) * t, A[0][1] + (B[0][1] - A[0][1]) * t],
    [A[1][0] + (B[1][0] - A[1][0]) * t, A[1][1] + (B[1][1] - A[1][1]) * t],
  ];
}

function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '∞';
  const rounded = Math.abs(n) < 1e-9 ? 0 : n;
  return rounded.toFixed(digits);
}

function MatrixCard({
  label,
  sublabel,
  M,
  highlight,
}: {
  label: string;
  sublabel: string;
  M: Mat;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-2 py-2 text-center transition ${
        highlight
          ? 'symbol-highlight-active border-accent'
          : 'border-line bg-subtle/40 dark:border-night-line dark:bg-night-subtle/50'
      }`}
    >
      <div className="text-[11px] font-semibold text-ink dark:text-slate-100">{label}</div>
      <div className="mb-1 text-[10px] text-muted dark:text-slate-400">{sublabel}</div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono text-[11px] text-ink dark:text-slate-100">
        <span>{fmt(M[0][0])}</span>
        <span>{fmt(M[0][1])}</span>
        <span>{fmt(M[1][0])}</span>
        <span>{fmt(M[1][1])}</span>
      </div>
    </div>
  );
}

const SIZE = 340;
const HALF = SIZE / 2;
const SCALE = 58;
const toPx = (x: number, y: number): [number, number] => [HALF + x * SCALE, HALF - y * SCALE];
const fromPx = (px: number, py: number): [number, number] => [
  Math.max(-2.6, Math.min(2.6, (px - HALF) / SCALE)),
  Math.max(-2.6, Math.min(2.6, (HALF - py) / SCALE)),
];

export function Sandbox() {
  const [mode, setMode] = useState<LabMode>('svd');
  const { activeSymbol } = useSymbolLink();
  const { theme } = useApp();
  const isDark = theme === 'dark';

  // SVD state
  const [A, setA] = useState<Mat>(SVD_PRESETS[0].A);
  const [stageT, setStageT] = useState(3);
  const [playing, setPlaying] = useState(false);
  const [dragCol, setDragCol] = useState<null | 0 | 1>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Gram-Schmidt state
  const [gsV1, setGsV1] = useState<[number, number]>([1.8, 0.7]);
  const [gsV2, setGsV2] = useState<[number, number]>([0.9, 1.65]);
  const [gsStep, setGsStep] = useState(3);
  const [gsDrag, setGsDrag] = useState<null | 1 | 2>(null);

  // Eckart-Young state
  const [matIdx, setMatIdx] = useState(0);
  const [rankK, setRankK] = useState(2);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setStageT((prev) => {
        const next = prev + dt * 0.6;
        if (next >= 3) {
          setPlaying(false);
          return 3;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const svd = useMemo(() => svd2x2(A), [A]);
  const Sigma: Mat = useMemo(
    () => [
      [svd.S[0], 0],
      [0, svd.S[1]],
    ],
    [svd.S]
  );

  const M = useMemo(() => {
    const I: Mat = [[1, 0], [0, 1]];
    const S_Vt = matMul(Sigma, svd.Vt);
    const U_S_Vt = matMul(svd.U, S_Vt);
    if (stageT <= 1) return lerpMat(I, svd.Vt, stageT);
    if (stageT <= 2) return lerpMat(svd.Vt, S_Vt, stageT - 1);
    return lerpMat(S_Vt, U_S_Vt, Math.min(1, stageT - 2));
  }, [Sigma, svd, stageT]);

  const unitCirclePoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 72; i++) {
      const theta = (i / 72) * Math.PI * 2;
      const [tx, ty] = matVec(M, [Math.cos(theta), Math.sin(theta)]);
      const [px, py] = toPx(tx, ty);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [M]);

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    if (dragCol === null && gsDrag === null) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * SIZE;
    const sy = ((e.clientY - rect.top) / rect.height) * SIZE;
    const [vx, vy] = fromPx(sx, sy);

    if (mode === 'svd' && dragCol !== null) {
      setA((prev) => {
        const next: Mat = [[...prev[0]], [...prev[1]]];
        next[0][dragCol] = Number(vx.toFixed(2));
        next[1][dragCol] = Number(vy.toFixed(2));
        return next;
      });
    } else if (mode === 'gram-schmidt' && gsDrag !== null) {
      if (gsDrag === 1) setGsV1([Number(vx.toFixed(2)), Number(vy.toFixed(2))]);
      if (gsDrag === 2) setGsV2([Number(vx.toFixed(2)), Number(vy.toFixed(2))]);
    }
  };

  // Gram-Schmidt
  const gs = useMemo(() => gramSchmidt([gsV1, gsV2], true), [gsV1, gsV2]);
  const q1 = gs.q[0];
  const q2 = gs.q[1];
  const proj12 = gs.steps[1].projections[0]?.vector ?? [0, 0];
  const r2 = gs.steps[1].residual;
  const orthoErr = Math.abs(dot(q1, q2));

  // Eckart-Young
  const selectedMat = RANK_MATRICES[matIdx];
  const ey = useMemo(() => {
    const decomp = svdSymmetric(selectedMat.A);
    const Ak = reconstructRankK(decomp.U, decomp.S, decomp.Vt, rankK);
    const empiricalErr = frobeniusNorm(matSub(selectedMat.A, Ak));
    const tailErr = Math.sqrt(decomp.S.slice(rankK).reduce((s, v) => s + v * v, 0));
    const maxAbs = Math.max(
      ...selectedMat.A.flat().map((v) => Math.abs(v)),
      ...Ak.flat().map((v) => Math.abs(v)),
      1
    );
    const totalEnergy = decomp.S.reduce((s, v) => s + v * v, 0);
    const keptPct = (decomp.S.slice(0, rankK).reduce((s, v) => s + v * v, 0) / totalEnergy) * 100;
    return { ...decomp, Ak, empiricalErr, tailErr, maxAbs, keptPct };
  }, [selectedMat, rankK]);

  const e1Mapped = matVec(M, [1, 0]);
  const e2Mapped = matVec(M, [0, 1]);
  const [pE1x, pE1y] = toPx(e1Mapped[0], e1Mapped[1]);
  const [pE2x, pE2y] = toPx(e2Mapped[0], e2Mapped[1]);

  const v1In = [svd.Vt[0][0], svd.Vt[0][1]];
  const v2In = [svd.Vt[1][0], svd.Vt[1][1]];
  const mv1 = matVec(M, v1In);
  const mv2 = matVec(M, v2In);

  // Plain-English live narrator
  let narratorText = '';
  if (stageT < 0.15) {
    narratorText = 'Start: a simple unit circle before the matrix touches it.';
  } else if (stageT <= 1.05) {
    narratorText = 'Step 1 of 3 (Vᵀ): Rotate the circle to line up the main stretch directions with the axes.';
  } else if (stageT <= 2.05) {
    narratorText = `Step 2 of 3 (Σ): Stretch sideways by ${fmt(svd.S[0])}× and vertically by ${fmt(svd.S[1])}×.`;
  } else if (svd.rank < 2) {
    narratorText = 'Squashed! Your two arrows sit on the same line, so the whole circle flattened into a 1D line (rank 1).';
  } else if ((svd.det ?? 0) < 0) {
    narratorText = `Final result (U): Turned the ellipse and flipped it like a mirror (area ×${fmt(Math.abs(svd.det ?? 0))}).`;
  } else {
    narratorText = `Final result (U): Rotated into place! Area grew by ${fmt(Math.abs(svd.det ?? 0))}×. Drag the blue or orange dots to experiment.`;
  }

  const primaryColor = isDark ? '#60a5fa' : '#1d4ed8';
  const secondColor = isDark ? '#fb923c' : '#ea580c';
  const ellipseColor = isDark ? '#34d399' : '#047857';
  const labelBg = isDark ? '#171a23' : '#fdfcf9';

  return (
    <div className="space-y-4">
      {/* Friendly Lab Tabs */}
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
        {(
          [
            ['svd', '1. Stretch & Rotate'],
            ['gram-schmidt', '2. Right Angles'],
            ['eckart-young', '3. Compress Matrix'],
          ] as [LabMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setPlaying(false);
              setMode(id);
            }}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              mode === id
                ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
                : 'text-muted hover:text-ink dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'svd' && (
        <>
          {/* Try This presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-muted dark:text-slate-400">
              Try a shape:
            </span>
            {SVD_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setA(p.A.map((r) => [...r]))}
                className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-subtle dark:text-slate-200 dark:hover:border-accent-light"
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="h-auto w-full max-w-[340px] touch-none select-none"
              onPointerMove={handleSvgPointerMove}
              onPointerUp={() => setDragCol(null)}
              onPointerLeave={() => setDragCol(null)}
            >
              {/* Soft grid */}
              {[-2, -1, 0, 1, 2].map((g) => {
                const [px] = toPx(g, 0);
                const [, py] = toPx(0, g);
                return (
                  <g key={g}>
                    <line
                      x1={px}
                      y1={0}
                      x2={px}
                      y2={SIZE}
                      stroke="currentColor"
                      className={g === 0 ? 'text-stone-400 dark:text-slate-600' : 'text-stone-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                    <line
                      x1={0}
                      y1={py}
                      x2={SIZE}
                      y2={py}
                      stroke="currentColor"
                      className={g === 0 ? 'text-stone-400 dark:text-slate-600' : 'text-stone-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                  </g>
                );
              })}

              {/* Original unit circle */}
              <circle
                cx={HALF}
                cy={HALF}
                r={SCALE}
                fill="none"
                stroke={isDark ? '#64748b' : '#a8a29e'}
                strokeDasharray="4 4"
                strokeWidth={1.2}
              />

              {/* Transformed grid square (shows area change) */}
              <polygon
                points={`${HALF},${HALF} ${pE1x},${pE1y} ${pE1x + pE2x - HALF},${pE1y + pE2y - HALF} ${pE2x},${pE2y}`}
                fill={primaryColor}
                fillOpacity={0.08}
                stroke={primaryColor}
                strokeOpacity={0.3}
                strokeWidth={1}
              />

              {/* Transformed ellipse */}
              <polygon
                points={unitCirclePoints}
                fill={ellipseColor}
                fillOpacity={activeSymbol === 'Sigma' ? 0.18 : 0.08}
                stroke={ellipseColor}
                strokeWidth={2.2}
              />

              {/* Principal stretch axes */}
              {[mv1, mv2].map((vec, i) => {
                const [tx, ty] = toPx(vec[0], vec[1]);
                return (
                  <line
                    key={i}
                    x1={HALF}
                    y1={HALF}
                    x2={tx}
                    y2={ty}
                    stroke={i === 0 ? '#b45309' : '#be123c'}
                    strokeWidth={activeSymbol === 'U' || activeSymbol === 'Vt' ? 2.4 : 1.4}
                    strokeDasharray="4 3"
                  />
                );
              })}

              {/* Draggable basis arrows */}
              <line x1={HALF} y1={HALF} x2={pE1x} y2={pE1y} stroke={primaryColor} strokeWidth={2.6} strokeLinecap="round" />
              <line x1={HALF} y1={HALF} x2={pE2x} y2={pE2y} stroke={secondColor} strokeWidth={2.6} strokeLinecap="round" />

              {stageT > 2.85 && (
                <>
                  <circle
                    cx={pE1x}
                    cy={pE1y}
                    r={8}
                    fill={primaryColor}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragCol(0);
                    }}
                  />
                  <g transform={`translate(${pE1x + 11}, ${pE1y - 10})`}>
                    <rect x={-3} y={-10} width={22} height={14} rx={4} fill={labelBg} fillOpacity={0.9} />
                    <text x={0} y={1} fontSize={11} fontWeight={700} fill={primaryColor} fontFamily="JetBrains Mono, monospace">
                      a₁
                    </text>
                  </g>

                  <circle
                    cx={pE2x}
                    cy={pE2y}
                    r={8}
                    fill={secondColor}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragCol(1);
                    }}
                  />
                  <g transform={`translate(${pE2x + 11}, ${pE2y - 10})`}>
                    <rect x={-3} y={-10} width={22} height={14} rx={4} fill={labelBg} fillOpacity={0.9} />
                    <text x={0} y={1} fontSize={11} fontWeight={700} fill={secondColor} fontFamily="JetBrains Mono, monospace">
                      a₂
                    </text>
                  </g>
                </>
              )}
            </svg>
          </div>

          {/* Live Plain-English Narrator */}
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            {narratorText}
          </div>

          {/* Playback slider & buttons */}
          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={3}
              step={0.01}
              value={stageT}
              aria-label="SVD animation step"
              onChange={(e) => {
                setPlaying(false);
                setStageT(Number(e.target.value));
              }}
              className="w-full accent-blue-700"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (stageT >= 2.98) setStageT(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play 3 steps'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStageT((t) => (t >= 3 ? 0 : Math.min(3, Math.floor(t) + 1)));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium hover:bg-subtle dark:border-night-line dark:bg-night-subtle"
              >
                <StepForward className="h-3.5 w-3.5" />
                Next step
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setA(SVD_PRESETS[0].A.map((r) => [...r]));
                  setStageT(3);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium hover:bg-subtle dark:border-night-line dark:bg-night-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Clean Matrix Breakdown */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <MatrixCard label="A" sublabel="Full move" M={A} highlight={activeSymbol === 'A'} />
            <MatrixCard label="U" sublabel="Final turn" M={svd.U} highlight={activeSymbol === 'U'} />
            <MatrixCard label="Σ" sublabel="Stretch" M={Sigma} highlight={activeSymbol === 'Sigma'} />
            <MatrixCard label="Vᵀ" sublabel="First turn" M={svd.Vt} highlight={activeSymbol === 'Vt'} />
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-subtle/40 px-3 py-2 text-center text-[11px] dark:border-night-line dark:bg-night-subtle/50">
            <div>
              <div className="text-[10px] text-muted dark:text-slate-400">Area factor (det)</div>
              <div className="font-mono font-semibold text-ink dark:text-white">{fmt(svd.det ?? 0, 2)}×</div>
            </div>
            <div>
              <div className="text-[10px] text-muted dark:text-slate-400">Stretch ratio (σ₁/σ₂)</div>
              <div className="font-mono font-semibold text-ink dark:text-white">{fmt(svd.conditionNumber, 2)}</div>
            </div>
            <div>
              <div className="text-[10px] text-muted dark:text-slate-400">Dimensions kept</div>
              <div className="font-mono font-semibold text-ink dark:text-white">{svd.rank}D of 2D</div>
            </div>
          </div>
        </>
      )}

      {mode === 'gram-schmidt' && (
        <>
          <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="h-auto w-full max-w-[340px] touch-none select-none"
              onPointerMove={handleSvgPointerMove}
              onPointerUp={() => setGsDrag(null)}
              onPointerLeave={() => setGsDrag(null)}
            >
              {[-2, -1, 0, 1, 2].map((g) => {
                const [px] = toPx(g, 0);
                const [, py] = toPx(0, g);
                return (
                  <g key={g}>
                    <line
                      x1={px}
                      y1={0}
                      x2={px}
                      y2={SIZE}
                      stroke="currentColor"
                      className={g === 0 ? 'text-stone-400 dark:text-slate-600' : 'text-stone-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                    <line
                      x1={0}
                      y1={py}
                      x2={SIZE}
                      y2={py}
                      stroke="currentColor"
                      className={g === 0 ? 'text-stone-400 dark:text-slate-600' : 'text-stone-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                  </g>
                );
              })}
              <circle cx={HALF} cy={HALF} r={SCALE} fill="none" stroke={isDark ? '#64748b' : '#a8a29e'} strokeDasharray="3 4" />

              <line x1={HALF} y1={HALF} x2={toPx(gsV1[0], gsV1[1])[0]} y2={toPx(gsV1[0], gsV1[1])[1]} stroke={isDark ? '#64748b' : '#94a3b8'} strokeWidth={2} strokeDasharray="4 3" />
              <line x1={HALF} y1={HALF} x2={toPx(gsV2[0], gsV2[1])[0]} y2={toPx(gsV2[0], gsV2[1])[1]} stroke={isDark ? '#64748b' : '#94a3b8'} strokeWidth={2} strokeDasharray="4 3" />

              {gsStep >= 1 && (
                <>
                  <line x1={HALF} y1={HALF} x2={toPx(q1[0], q1[1])[0]} y2={toPx(q1[0], q1[1])[1]} stroke={ellipseColor} strokeWidth={3} strokeLinecap="round" />
                  <g transform={`translate(${toPx(q1[0], q1[1])[0] + 6}, ${toPx(q1[0], q1[1])[1] + 15})`}>
                    <rect x={-3} y={-10} width={22} height={14} rx={4} fill={labelBg} fillOpacity={0.9} />
                    <text x={0} y={1} fontSize={11} fontWeight={700} fill={ellipseColor} fontFamily="JetBrains Mono, monospace">q₁</text>
                  </g>
                </>
              )}
              {gsStep >= 2 && (
                <>
                  <line x1={HALF} y1={HALF} x2={toPx(proj12[0], proj12[1])[0]} y2={toPx(proj12[0], proj12[1])[1]} stroke="#d97706" strokeWidth={2.4} />
                  <line
                    x1={toPx(proj12[0], proj12[1])[0]}
                    y1={toPx(proj12[0], proj12[1])[1]}
                    x2={toPx(gsV2[0], gsV2[1])[0]}
                    y2={toPx(gsV2[0], gsV2[1])[1]}
                    stroke="#be123c"
                    strokeWidth={1.8}
                    strokeDasharray="3 3"
                  />
                  <line x1={HALF} y1={HALF} x2={toPx(r2[0], r2[1])[0]} y2={toPx(r2[0], r2[1])[1]} stroke="#be123c" strokeWidth={2} />
                </>
              )}
              {gsStep >= 3 && (
                <>
                  <line x1={HALF} y1={HALF} x2={toPx(q2[0], q2[1])[0]} y2={toPx(q2[0], q2[1])[1]} stroke={primaryColor} strokeWidth={3} strokeLinecap="round" />
                  <g transform={`translate(${toPx(q2[0], q2[1])[0] + 8}, ${toPx(q2[0], q2[1])[1] - 4})`}>
                    <rect x={-3} y={-10} width={22} height={14} rx={4} fill={labelBg} fillOpacity={0.9} />
                    <text x={0} y={1} fontSize={11} fontWeight={700} fill={primaryColor} fontFamily="JetBrains Mono, monospace">q₂</text>
                  </g>
                </>
              )}

              {[
                { v: gsV1, id: 1 as const, label: 'v₁', color: ellipseColor },
                { v: gsV2, id: 2 as const, label: 'v₂', color: primaryColor },
              ].map(({ v, id, label, color }) => {
                const [px, py] = toPx(v[0], v[1]);
                return (
                  <g key={id}>
                    <circle
                      cx={px}
                      cy={py}
                      r={7.5}
                      fill={color}
                      stroke="#fff"
                      strokeWidth={2}
                      className="cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setGsDrag(id);
                      }}
                    />
                    <g transform={`translate(${px + 10}, ${py - 8})`}>
                      <rect x={-3} y={-10} width={22} height={14} rx={4} fill={labelBg} fillOpacity={0.9} />
                      <text x={0} y={1} fontSize={11} fontWeight={700} fill={color} fontFamily="JetBrains Mono, monospace">{label}</text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            {gsStep === 0 && 'Drag v₁ and v₂ anywhere, then click Next step to turn them into clean perpendicular unit arrows.'}
            {gsStep === 1 && 'Step 1: Shrink v₁ to length 1 so it sits cleanly on the dashed circle. Call it q₁.'}
            {gsStep === 2 && 'Step 2: Find the shadow of v₂ along q₁ (amber) and subtract it. What is left over (red) meets q₁ at 90°!'}
            {gsStep === 3 && 'Step 3: Shrink that leftover arrow to length 1. Now q₁ and q₂ form a crisp right-angle pair (dot product ≈ 0).'}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGsStep((s) => (s >= 3 ? 0 : s + 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white dark:bg-blue-600"
            >
              <StepForward className="h-3.5 w-3.5" />
              Next step ({gsStep}/3)
            </button>
            <button
              type="button"
              onClick={() => {
                setGsV1([1.8, 0.7]);
                setGsV2([0.9, 1.65]);
                setGsStep(3);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium dark:border-night-line dark:bg-night-subtle"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <span className="ml-auto font-mono text-[11px] text-muted dark:text-slate-400">
              q₁·q₂ = {orthoErr.toExponential(1)}
            </span>
          </div>
        </>
      )}

      {mode === 'eckart-young' && (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-muted dark:text-slate-400">
              Pick a grid:
            </span>
            {RANK_MATRICES.map((m, i) => (
              <button
                key={m.name}
                type="button"
                onClick={() => setMatIdx(i)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  matIdx === i
                    ? 'border-accent bg-blue-50 text-accent dark:border-accent-light dark:bg-blue-950/50 dark:text-accent-light'
                    : 'border-line bg-paper text-zinc-700 dark:border-night-line dark:bg-night-subtle dark:text-slate-300'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span>
                Keep top <strong>{rankK}</strong> of 4 layers
              </span>
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                {fmt(ey.keptPct, 1)}% of the pattern kept
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={rankK}
              aria-label="Number of singular values kept"
              onChange={(e) => setRankK(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </div>

          <div className="rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
            <div className="mb-2 text-[11px] font-medium text-muted dark:text-slate-400">
              Size of each layer (blue = kept, gray = dropped)
            </div>
            <div className="flex h-24 items-end gap-3 px-2">
              {ey.S.map((s, i) => {
                const kept = i < rankK;
                const h = Math.max(6, (s / ey.S[0]) * 74);
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <span className="font-mono text-[10px] text-muted">{fmt(s, 2)}</span>
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        kept ? 'bg-blue-700 dark:bg-blue-500' : 'bg-stone-300 dark:bg-slate-700'
                      }`}
                      style={{ height: h }}
                    />
                    <span className="text-[10px] text-muted">Layer {i + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { title: 'Original Grid (A)', M: selectedMat.A },
              { title: `Compressed (${rankK} layer${rankK > 1 ? 's' : ''})`, M: ey.Ak },
            ].map(({ title, M: mat }) => (
              <div key={title}>
                <div className="mb-1 text-center text-[11px] font-medium text-muted dark:text-slate-400">
                  {title}
                </div>
                <div className="grid grid-cols-4 gap-0.5 rounded-lg border border-line bg-line p-0.5 dark:border-night-line dark:bg-night-line">
                  {mat.flat().map((val, idx) => {
                    const alpha = Math.min(0.88, Math.abs(val) / ey.maxAbs);
                    const bg =
                      val >= 0
                        ? `rgba(29, 78, 216, ${alpha})`
                        : `rgba(234, 88, 12, ${alpha})`;
                    return (
                      <div
                        key={idx}
                        style={{ backgroundColor: bg }}
                        className={`flex h-9 items-center justify-center font-mono text-[10px] ${
                          alpha > 0.45 ? 'text-white' : 'text-ink dark:text-slate-100'
                        }`}
                      >
                        {fmt(val, 1)}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            Difference from original: <strong className="font-mono">{fmt(ey.empiricalErr, 3)}</strong>
            {' '}(matches the exact math shortcut <span className="font-mono">{fmt(ey.tailErr, 3)}</span> from the dropped layers).
          </div>
        </>
      )}
    </div>
  );
}
