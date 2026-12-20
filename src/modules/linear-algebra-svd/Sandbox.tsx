import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MathTex, useSymbolLink } from '../../components/MathTex';
import { TensorBadge } from '../../components/TensorBadge';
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

type LabMode = 'svd' | 'gram-schmidt' | 'eckart-young';

const SVD_PRESETS: { name: string; A: Mat }[] = [
  { name: 'Shear', A: [[1.2, 1.0], [0.0, 1.0]] },
  { name: 'Rot + Stretch', A: [[1.6, -0.7], [0.8, 1.1]] },
  { name: 'Symmetric PSD', A: [[1.8, 0.7], [0.7, 0.9]] },
  { name: 'Near-Singular', A: [[1.5, 1.35], [1.0, 0.98]] },
  { name: 'Reflection', A: [[-1.3, 0.4], [0.4, 1.1]] },
];

const RANK_MATRICES: { name: string; A: Mat }[] = [
  {
    name: 'Correlated Smooth',
    A: [
      [4.2, 2.5, 1.3, 0.6],
      [2.5, 3.6, 2.1, 1.0],
      [1.3, 2.1, 2.8, 1.6],
      [0.6, 1.0, 1.6, 2.0],
    ],
  },
  {
    name: 'Block Structure',
    A: [
      [3.5, 3.1, 0.2, 0.1],
      [3.1, 3.4, 0.1, 0.2],
      [0.2, 0.1, 2.2, 1.8],
      [0.1, 0.2, 1.8, 2.1],
    ],
  },
  {
    name: 'Full-Rank Isotropic',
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

function MatrixCard({ label, M, highlight }: { label: string; M: Mat; highlight?: boolean }) {
  return (
    <div
      className={`rounded-lg border px-2 py-1.5 text-center transition ${
        highlight
          ? 'symbol-highlight-active border-indigo-400'
          : 'border-line bg-subtle/40 dark:border-night-line dark:bg-night-subtle/50'
      }`}
    >
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted dark:text-slate-400">
        {label}
      </div>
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

  // SVD state
  const [A, setA] = useState<Mat>(SVD_PRESETS[1].A);
  const [stageT, setStageT] = useState(3); // 0=I, 1=V^T, 2=Sigma*V^T, 3=U*Sigma*V^T
  const [playing, setPlaying] = useState(false);
  const [dragCol, setDragCol] = useState<null | 0 | 1>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Gram-Schmidt state
  const [gsV1, setGsV1] = useState<[number, number]>([1.8, 0.7]);
  const [gsV2, setGsV2] = useState<[number, number]>([0.9, 1.65]);
  const [gsStep, setGsStep] = useState(3); // 0=inputs, 1=q1, 2=proj & r2, 3=q2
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
        const next = prev + dt * 0.65;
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

  // Piecewise linear stage interpolation: I -> Vt -> Sigma*Vt -> U*Sigma*Vt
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

  // Gram-Schmidt computation
  const gs = useMemo(() => gramSchmidt([gsV1, gsV2], true), [gsV1, gsV2]);
  const q1 = gs.q[0];
  const q2 = gs.q[1];
  const proj12 = gs.steps[1].projections[0]?.vector ?? [0, 0];
  const r2 = gs.steps[1].residual;
  const orthoErr = Math.abs(dot(q1, q2));

  // Eckart-Young computation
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
    return { ...decomp, Ak, empiricalErr, tailErr, maxAbs };
  }, [selectedMat, rankK]);

  const e1Mapped = matVec(M, [1, 0]);
  const e2Mapped = matVec(M, [0, 1]);
  const [pE1x, pE1y] = toPx(e1Mapped[0], e1Mapped[1]);
  const [pE2x, pE2y] = toPx(e2Mapped[0], e2Mapped[1]);

  const v1In = [svd.Vt[0][0], svd.Vt[0][1]];
  const v2In = [svd.Vt[1][0], svd.Vt[1][1]];
  const mv1 = matVec(M, v1In);
  const mv2 = matVec(M, v2In);

  const stageLabels = ['Identity I', 'Rotate Vᵀ', 'Stretch Σ', 'Rotate U'];
  const stageIdx = Math.min(3, Math.round(stageT));

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-subtle/60 p-1 dark:border-night-line dark:bg-night-subtle">
        {(
          [
            ['svd', 'SVD Geometry'],
            ['gram-schmidt', 'Gram-Schmidt'],
            ['eckart-young', 'Rank-k (Eckart-Young)'],
          ] as [LabMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setPlaying(false);
              setMode(id);
            }}
            className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              mode === id
                ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
                : 'text-muted hover:text-ink dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tensor Shape Badges */}
      <div className="flex flex-wrap items-center gap-1.5">
        {mode === 'eckart-young' ? (
          <>
            <TensorBadge name="A" shape="[4, 4]" symbol="A" tone="indigo" />
            <TensorBadge name="U" shape="[4, 4]" symbol="U" tone="teal" />
            <TensorBadge name="Σ" shape="[4]" symbol="Sigma" tone="amber" />
            <TensorBadge name="Vᵀ" shape="[4, 4]" symbol="Vt" tone="rose" />
            <TensorBadge name="A_k" shape={`rank ≤ ${rankK}`} tone="neutral" />
          </>
        ) : (
          <>
            <TensorBadge name="A" shape="[2, 2]" symbol="A" tone="indigo" />
            <TensorBadge name="U" shape="[2, 2]" symbol="U" tone="teal" />
            <TensorBadge name="Σ" shape="[2, 2]" symbol="Sigma" tone="amber" />
            <TensorBadge name="Vᵀ" shape="[2, 2]" symbol="Vt" tone="rose" />
          </>
        )}
      </div>

      {mode === 'svd' && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {SVD_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setA(p.A.map((r) => [...r]))}
                className="rounded-md border border-line bg-paper px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-subtle dark:text-slate-300"
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex justify-center rounded-xl border border-line bg-paper/70 p-2 dark:border-night-line dark:bg-night/60">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="h-auto w-full max-w-[340px] touch-none select-none"
              onPointerMove={handleSvgPointerMove}
              onPointerUp={() => setDragCol(null)}
              onPointerLeave={() => setDragCol(null)}
            >
              {/* Grid */}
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
                      className={g === 0 ? 'text-zinc-400 dark:text-slate-500' : 'text-zinc-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                    <line
                      x1={0}
                      y1={py}
                      x2={SIZE}
                      y2={py}
                      stroke="currentColor"
                      className={g === 0 ? 'text-zinc-400 dark:text-slate-500' : 'text-zinc-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                  </g>
                );
              })}

              {/* Unit reference circle */}
              <circle
                cx={HALF}
                cy={HALF}
                r={SCALE}
                fill="none"
                stroke="#94a3b8"
                strokeDasharray="4 4"
                strokeOpacity={0.55}
              />

              {/* Transformed parallelogram spanned by M e1, M e2 */}
              <polygon
                points={`${HALF},${HALF} ${pE1x},${pE1y} ${pE1x + pE2x - HALF},${pE1y + pE2y - HALF} ${pE2x},${pE2y}`}
                fill="#4f46e5"
                fillOpacity={0.1}
                stroke="#4f46e5"
                strokeOpacity={0.35}
                strokeWidth={1}
              />

              {/* Transformed unit circle -> ellipse */}
              <polygon
                points={unitCirclePoints}
                fill="#0f766e"
                fillOpacity={activeSymbol === 'Sigma' ? 0.16 : 0.08}
                stroke="#0f766e"
                strokeWidth={2.2}
              />

              {/* Singular axis arrows */}
              {[mv1, mv2].map((vec, i) => {
                const [tx, ty] = toPx(vec[0], vec[1]);
                return (
                  <line
                    key={i}
                    x1={HALF}
                    y1={HALF}
                    x2={tx}
                    y2={ty}
                    stroke={i === 0 ? '#d97706' : '#e11d48'}
                    strokeWidth={activeSymbol === 'U' || activeSymbol === 'Vt' ? 2.5 : 1.5}
                    strokeDasharray="5 3"
                  />
                );
              })}

              {/* Draggable basis columns a1, a2 */}
              <line x1={HALF} y1={HALF} x2={pE1x} y2={pE1y} stroke="#4f46e5" strokeWidth={2.5} />
              <line x1={HALF} y1={HALF} x2={pE2x} y2={pE2y} stroke="#0284c7" strokeWidth={2.5} />
              {stageT > 2.85 && (
                <>
                  <circle
                    cx={pE1x}
                    cy={pE1y}
                    r={7.5}
                    fill="#4f46e5"
                    stroke="#fff"
                    strokeWidth={2}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragCol(0);
                    }}
                  />
                  <circle
                    cx={pE2x}
                    cy={pE2y}
                    r={7.5}
                    fill="#0284c7"
                    stroke="#fff"
                    strokeWidth={2}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragCol(1);
                    }}
                  />
                  <text x={pE1x + 9} y={pE1y - 6} fontSize={11} fontWeight={700} fill="#4f46e5">
                    a₁
                  </text>
                  <text x={pE2x + 9} y={pE2y - 6} fontSize={11} fontWeight={700} fill="#0284c7">
                    a₂
                  </text>
                </>
              )}
            </svg>
          </div>

          {/* Playback controls */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink dark:text-slate-200">
                Stage: <span className="text-accent dark:text-accent-light">{stageLabels[stageIdx]}</span>
              </span>
              <span className="font-mono text-[11px] text-muted dark:text-slate-400">
                Drag a₁, a₂ at t = 3
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={0.01}
              value={stageT}
              onChange={(e) => {
                setPlaying(false);
                setStageT(Number(e.target.value));
              }}
              className="w-full accent-indigo-600"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (stageT >= 2.98) setStageT(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-800 dark:bg-accent-light dark:text-slate-950"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStageT((t) => (t >= 3 ? 0 : Math.min(3, Math.floor(t) + 1)));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium hover:bg-subtle dark:border-night-line dark:hover:bg-night-subtle"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setA(SVD_PRESETS[1].A.map((r) => [...r]));
                  setStageT(3);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium hover:bg-subtle dark:border-night-line dark:hover:bg-night-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Live factorization readouts */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <MatrixCard label="A" M={A} highlight={activeSymbol === 'A'} />
            <MatrixCard label="U (rot)" M={svd.U} highlight={activeSymbol === 'U'} />
            <MatrixCard label="Σ (scale)" M={Sigma} highlight={activeSymbol === 'Sigma'} />
            <MatrixCard label="Vᵀ (rot)" M={svd.Vt} highlight={activeSymbol === 'Vt'} />
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-subtle/40 px-3 py-2 text-center font-mono text-[11px] dark:border-night-line dark:bg-night-subtle/50">
            <div>
              <div className="text-[10px] uppercase text-muted">det(A)</div>
              <div className="font-semibold">{fmt(svd.det ?? 0, 3)}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-muted">κ(A) = σ₁/σ₂</div>
              <div className="font-semibold">{fmt(svd.conditionNumber, 2)}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-muted">rank(A)</div>
              <div className="font-semibold">{svd.rank} / 2</div>
            </div>
          </div>
        </>
      )}

      {mode === 'gram-schmidt' && (
        <>
          <div className="flex justify-center rounded-xl border border-line bg-paper/70 p-2 dark:border-night-line dark:bg-night/60">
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
                      className={g === 0 ? 'text-zinc-400 dark:text-slate-500' : 'text-zinc-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                    <line
                      x1={0}
                      y1={py}
                      x2={SIZE}
                      y2={py}
                      stroke="currentColor"
                      className={g === 0 ? 'text-zinc-400 dark:text-slate-500' : 'text-zinc-200 dark:text-slate-800'}
                      strokeWidth={g === 0 ? 1.2 : 0.8}
                    />
                  </g>
                );
              })}
              <circle cx={HALF} cy={HALF} r={SCALE} fill="none" stroke="#94a3b8" strokeDasharray="3 4" strokeOpacity={0.5} />

              {/* Input vectors */}
              <line x1={HALF} y1={HALF} x2={toPx(gsV1[0], gsV1[1])[0]} y2={toPx(gsV1[0], gsV1[1])[1]} stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 3" />
              <line x1={HALF} y1={HALF} x2={toPx(gsV2[0], gsV2[1])[0]} y2={toPx(gsV2[0], gsV2[1])[1]} stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 3" />

              {gsStep >= 1 && (
                <>
                  <line x1={HALF} y1={HALF} x2={toPx(q1[0], q1[1])[0]} y2={toPx(q1[0], q1[1])[1]} stroke="#0f766e" strokeWidth={3} />
                  <text x={toPx(q1[0], q1[1])[0] + 6} y={toPx(q1[0], q1[1])[1] + 12} fontSize={11} fontWeight={700} fill="#0f766e">
                    q₁
                  </text>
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
                  <line x1={HALF} y1={HALF} x2={toPx(r2[0], r2[1])[0]} y2={toPx(r2[0], r2[1])[1]} stroke="#e11d48" strokeWidth={2} />
                </>
              )}
              {gsStep >= 3 && (
                <>
                  <line x1={HALF} y1={HALF} x2={toPx(q2[0], q2[1])[0]} y2={toPx(q2[0], q2[1])[1]} stroke="#4f46e5" strokeWidth={3} />
                  <text x={toPx(q2[0], q2[1])[0] + 6} y={toPx(q2[0], q2[1])[1] - 4} fontSize={11} fontWeight={700} fill="#4f46e5">
                    q₂
                  </text>
                </>
              )}

              {/* Drag handles */}
              {[
                { v: gsV1, id: 1 as const, label: 'v₁' },
                { v: gsV2, id: 2 as const, label: 'v₂' },
              ].map(({ v, id, label }) => {
                const [px, py] = toPx(v[0], v[1]);
                return (
                  <g key={id}>
                    <circle
                      cx={px}
                      cy={py}
                      r={7}
                      fill={id === 1 ? '#0f766e' : '#4f46e5'}
                      stroke="#fff"
                      strokeWidth={2}
                      className="cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setGsDrag(id);
                      }}
                    />
                    <text x={px + 9} y={py - 6} fontSize={11} fontWeight={600} fill={id === 1 ? '#0f766e' : '#4f46e5'}>
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGsStep((s) => (s >= 3 ? 0 : s + 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white dark:bg-accent-light dark:text-slate-950"
            >
              <StepForward className="h-3.5 w-3.5" />
              Step ({gsStep}/3)
            </button>
            <button
              type="button"
              onClick={() => {
                setGsV1([1.8, 0.7]);
                setGsV2([0.9, 1.65]);
                setGsStep(3);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium dark:border-night-line"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <span className="ml-auto font-mono text-[11px] text-muted dark:text-slate-400">
              |q₁ᵀq₂| = {orthoErr.toExponential(1)}
            </span>
          </div>

          <div className="rounded-xl border border-line bg-subtle/40 px-3 py-2 text-xs text-zinc-700 dark:border-night-line dark:bg-night-subtle/50 dark:text-slate-300">
            {gsStep === 0 && 'Drag v₁ and v₂ freely, then step through orthonormalization.'}
            {gsStep === 1 && (
              <span>
                Normalized <MathTex tex="\mathbf{q}_1 = \mathbf{v}_1 / \|\mathbf{v}_1\|_2" />.
              </span>
            )}
            {gsStep === 2 && (
              <span>
                Removed projection <MathTex tex="\mathrm{proj}_{\mathbf{q}_1}(\mathbf{v}_2)" /> (amber) to obtain orthogonal residual <MathTex tex="\mathbf{r}_2" /> (rose).
              </span>
            )}
            {gsStep === 3 && (
              <span>
                Normalized residual to obtain unit vector <MathTex tex="\mathbf{q}_2 = \mathbf{r}_2 / \|\mathbf{r}_2\|_2" /> perpendicular to <MathTex tex="\mathbf{q}_1" />.
              </span>
            )}
          </div>
        </>
      )}

      {mode === 'eckart-young' && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {RANK_MATRICES.map((m, i) => (
              <button
                key={m.name}
                type="button"
                onClick={() => setMatIdx(i)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  matIdx === i
                    ? 'border-accent bg-accent/10 text-accent dark:border-accent-light dark:text-accent-light'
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
                Retained rank <strong className="font-mono">k = {rankK}</strong> / 4
              </span>
              <span className="font-mono text-[11px] text-muted">
                Energy retained:{' '}
                {fmt(
                  (ey.S.slice(0, rankK).reduce((s, v) => s + v * v, 0) /
                    ey.S.reduce((s, v) => s + v * v, 0)) *
                    100,
                  1
                )}
                %
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={rankK}
              onChange={(e) => setRankK(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          {/* Singular value bars */}
          <div className="rounded-xl border border-line bg-paper/70 p-3 dark:border-night-line dark:bg-night/60">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
              Singular Value Spectrum (σ₁ ≥ σ₂ ≥ σ₃ ≥ σ₄)
            </div>
            <div className="flex h-24 items-end gap-3 px-2">
              {ey.S.map((s, i) => {
                const kept = i < rankK;
                const h = Math.max(4, (s / ey.S[0]) * 78);
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <span className="font-mono text-[10px] text-muted">{fmt(s, 2)}</span>
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        kept ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-zinc-300 dark:bg-slate-700'
                      }`}
                      style={{ height: h }}
                    />
                    <span className="font-mono text-[10px]">σ{i + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Matrix comparison heatmaps */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { title: 'Original A', M: selectedMat.A },
              { title: `Rank-${rankK} Aₖ`, M: ey.Ak },
            ].map(({ title, M: mat }) => (
              <div key={title}>
                <div className="mb-1 text-center text-[11px] font-medium text-muted">{title}</div>
                <div className="grid grid-cols-4 gap-0.5 rounded-lg border border-line bg-line p-0.5 dark:border-night-line dark:bg-night-line">
                  {mat.flat().map((val, idx) => {
                    const alpha = Math.min(0.9, Math.abs(val) / ey.maxAbs);
                    const bg =
                      val >= 0
                        ? `rgba(79, 70, 229, ${alpha})`
                        : `rgba(190, 18, 60, ${alpha})`;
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

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-subtle/40 px-3 py-2 text-center font-mono text-[11px] dark:border-night-line dark:bg-night-subtle/50">
            <div>
              <div className="text-[10px] uppercase text-muted">Empirical ‖A − Aₖ‖F</div>
              <div className="font-semibold text-accent dark:text-accent-light">
                {fmt(ey.empiricalErr, 4)}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-muted">Exact √(Σᵢ&gt;ₖ σᵢ²)</div>
              <div className="font-semibold text-teal-700 dark:text-teal-400">
                {fmt(ey.tailErr, 4)}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
