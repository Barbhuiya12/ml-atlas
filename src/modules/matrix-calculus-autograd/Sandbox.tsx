import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PlotlySurface } from '../../components/PlotlySurface';
import { TensorBadge } from '../../components/TensorBadge';
import {
  Value,
  buildTopo,
  checkGradient,
  jacobiEigenSymmetric,
  normL2,
  numericalGradient,
  numericalHessian,
  resetValueIds,
  solveLinearSystem,
  vecScale,
} from '../../lib/mathEngine';

type LabMode = 'autograd' | 'hessian';
type GraphPreset = 'neuron' | 'softmax' | 'saddle';
type SurfacePreset = 'bowl' | 'saddle' | 'rosenbrock';

interface BuiltGraph {
  root: Value;
  leaves: Value[];
  topo: Value[];
  evalScalar: (vals: number[]) => number;
  leafValues: number[];
}

function buildGraph(preset: GraphPreset, p1: number, p2: number, p3: number): BuiltGraph {
  resetValueIds();
  if (preset === 'neuron') {
    const x = new Value(p1, { label: 'x' });
    const w = new Value(p2, { label: 'w' });
    const b = new Value(p3, { label: 'b' });
    const wx = w.mul(x, 'wx');
    const z = wx.add(b, 'z');
    const a = z.tanh('a');
    const err = a.sub(0.6, 'err');
    const mse = err.pow(2, 'mse');
    const w2 = w.pow(2, 'w²');
    const reg = w2.mul(0.2, 'reg');
    const L = mse.add(reg, 'L');
    return {
      root: L,
      leaves: [x, w, b],
      topo: buildTopo(L),
      leafValues: [p1, p2, p3],
      evalScalar: ([xv, wv, bv]) => {
        const aVal = Math.tanh(wv * xv + bv);
        return (aVal - 0.6) ** 2 + 0.2 * wv * wv;
      },
    };
  }
  if (preset === 'softmax') {
    const z1 = new Value(p1, { label: 'z₁' });
    const z2 = new Value(p2, { label: 'z₂' });
    const e1 = z1.exp('e₁');
    const e2 = z2.exp('e₂');
    const sum = e1.add(e2, 'Σe');
    const prob1 = e1.div(sum, 'p₁');
    const lp = prob1.log('ln p₁');
    const L = lp.neg('L');
    return {
      root: L,
      leaves: [z1, z2],
      topo: buildTopo(L),
      leafValues: [p1, p2],
      evalScalar: ([a, b]) => {
        const ea = Math.exp(a);
        const eb = Math.exp(b);
        return -Math.log(Math.max(ea / (ea + eb), 1e-12));
      },
    };
  }
  const w1 = new Value(p1, { label: 'w₁' });
  const w2 = new Value(p2, { label: 'w₂' });
  const a = w1.pow(2, 'w₁²');
  const b = w2.pow(2, 'w₂²');
  const cross = w1.mul(w2, 'w₁w₂').mul(p3, 'c·w₁w₂');
  const L = a.sub(b, 'diff').add(cross, 'L');
  return {
    root: L,
    leaves: [w1, w2],
    topo: buildTopo(L),
    leafValues: [p1, p2],
    evalScalar: ([x, y]) => x * x - y * y + p3 * x * y,
  };
}

const SURFACES: Record<
  SurfacePreset,
  { name: string; fn: (w: number[]) => number; range: number; zCap: number }
> = {
  bowl: {
    name: 'Elliptic Bowl',
    fn: ([x, y]) => 0.8 * x * x + 0.5 * x * y + 2.4 * y * y,
    range: 2.2,
    zCap: 14,
  },
  saddle: {
    name: 'Hyperbolic Saddle',
    fn: ([x, y]) => x * x - y * y + 0.4 * x * y,
    range: 2.2,
    zCap: 7,
  },
  rosenbrock: {
    name: 'Rosenbrock Valley',
    fn: ([x, y]) => 0.25 * ((1 - x) ** 2 + 6 * (y - x * x) ** 2),
    range: 2.0,
    zCap: 12,
  },
};

function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '∞';
  return (Math.abs(n) < 1e-9 ? 0 : n).toFixed(digits);
}

function layoutDag(topo: Value[]): Map<string, { x: number; y: number; depth: number }> {
  const depthMap = new Map<string, number>();
  for (const node of topo) {
    if (node.parents.length === 0) {
      depthMap.set(node.id, 0);
    } else {
      const d = Math.max(...node.parents.map((p) => depthMap.get(p.id) ?? 0)) + 1;
      depthMap.set(node.id, d);
    }
  }
  const maxDepth = Math.max(1, ...Array.from(depthMap.values()));
  const byDepth = new Map<number, Value[]>();
  for (const node of topo) {
    const d = depthMap.get(node.id) ?? 0;
    const arr = byDepth.get(d) ?? [];
    arr.push(node);
    byDepth.set(d, arr);
  }
  const pos = new Map<string, { x: number; y: number; depth: number }>();
  const W = 540;
  const H = 260;
  for (const [d, nodes] of byDepth.entries()) {
    const x = 44 + (d / maxDepth) * (W - 88);
    nodes.forEach((n, idx) => {
      const y = ((idx + 1) / (nodes.length + 1)) * H;
      pos.set(n.id, { x, y, depth: d });
    });
  }
  return pos;
}

export function Sandbox() {
  const [mode, setMode] = useState<LabMode>('autograd');

  // Autograd state
  const [preset, setPreset] = useState<GraphPreset>('neuron');
  const [p1, setP1] = useState(1.1);
  const [p2, setP2] = useState(0.75);
  const [p3, setP3] = useState(-0.3);
  const [step, setStep] = useState(999);
  const [playing, setPlaying] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Hessian state
  const [surfaceKey, setSurfaceKey] = useState<SurfacePreset>('bowl');
  const [wPos, setWPos] = useState<[number, number]>([1.25, 0.9]);
  const [show3D, setShow3D] = useState(false);
  const [dragging, setDragging] = useState(false);
  const contourRef = useRef<SVGSVGElement | null>(null);

  const graphMeta = useMemo(() => {
    const base = buildGraph(preset, p1, p2, p3);
    const totalNodes = base.topo.length;
    const maxStep = totalNodes * 2;
    const clampedStep = Math.min(step, maxStep);
    const forwardDone = Math.min(totalNodes, clampedStep);
    const backwardDone = Math.max(0, clampedStep - totalNodes);

    // Run exact backward up to current step for step-by-step display.
    for (const n of base.topo) n.grad = 0;
    const activeBackNodes = new Set<string>();
    if (backwardDone > 0) {
      base.root.grad = 1;
      for (let i = 0; i < backwardDone; i++) {
        const idx = totalNodes - 1 - i;
        if (idx >= 0) {
          activeBackNodes.add(base.topo[idx].id);
          base.topo[idx].stepBackward();
        }
      }
    }

    // Full pass for finite-difference verification
    const full = buildGraph(preset, p1, p2, p3);
    full.root.backward();
    const analytical = full.leaves.map((l) => l.grad);
    const numerical = numericalGradient(full.evalScalar, full.leafValues);
    const check = checkGradient(analytical, numerical, 1e-6);

    return {
      ...base,
      totalNodes,
      maxStep,
      clampedStep,
      forwardDone,
      backwardDone,
      activeBackNodes,
      positions: layoutDag(base.topo),
      analytical,
      numerical,
      check,
    };
  }, [preset, p1, p2, p3, step]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= graphMeta.maxStep) {
          setPlaying(false);
          return graphMeta.maxStep;
        }
        return prev + 1;
      });
    }, 340);
    return () => clearInterval(id);
  }, [playing, graphMeta.maxStep]);

  const selectedNode = graphMeta.topo.find((n) => n.id === selectedNodeId) ?? graphMeta.root;

  // Hessian surface computations
  const surface = SURFACES[surfaceKey];
  const hessianData = useMemo(() => {
    const f = surface.fn;
    const fVal = f(wPos);
    const grad = numericalGradient(f, wPos);
    const H = numericalHessian(f, wPos);
    const { eigenvalues } = jacobiEigenSymmetric(H);
    let curvature = 'Indefinite / Saddle';
    let tone = 'text-amber-700 dark:text-amber-400';
    if (eigenvalues[0] > 1e-4 && eigenvalues[1] > 1e-4) {
      curvature = 'Positive Definite (Locally Convex)';
      tone = 'text-teal-700 dark:text-teal-400';
    } else if (eigenvalues[0] < -1e-4 && eigenvalues[1] < -1e-4) {
      curvature = 'Negative Definite (Concave)';
      tone = 'text-rose-700 dark:text-rose-400';
    }
    let newton: number[] | null = null;
    try {
      const raw = vecScale(solveLinearSystem(H, grad), -1);
      if (normL2(raw) < 10) newton = raw;
    } catch {
      newton = null;
    }
    return { fVal, grad, H, eigenvalues, curvature, tone, newton };
  }, [surface, wPos]);

  const plotlyGrid = useMemo(() => {
    const N = 28;
    const R = surface.range;
    const xs = Array.from({ length: N }, (_, i) => -R + (2 * R * i) / (N - 1));
    const ys = Array.from({ length: N }, (_, i) => -R + (2 * R * i) / (N - 1));
    const z = ys.map((y) => xs.map((x) => Math.min(surface.zCap, surface.fn([x, y]))));
    return { xs, ys, z };
  }, [surface]);

  // 2D contour cell grid (30x30)
  const contourCells = useMemo(() => {
    const N = 28;
    const R = surface.range;
    const vals: number[] = [];
    for (let j = 0; j < N; j++) {
      const y = R - ((j + 0.5) / N) * 2 * R;
      for (let i = 0; i < N; i++) {
        const x = -R + ((i + 0.5) / N) * 2 * R;
        vals.push(surface.fn([x, y]));
      }
    }
    const minV = Math.min(...vals);
    const maxV = Math.min(surface.zCap, Math.max(...vals));
    return { N, R, vals, minV, maxV: Math.max(minV + 1e-4, maxV) };
  }, [surface]);

  const updatePointFromEvent = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!contourRef.current) return;
    const rect = contourRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const R = surface.range;
    setWPos([Number((-R + nx * 2 * R).toFixed(2)), Number((R - ny * 2 * R).toFixed(2))]);
  };

  const CSIZE = 300;
  const toCPx = (x: number, y: number): [number, number] => [
    ((x + surface.range) / (2 * surface.range)) * CSIZE,
    ((surface.range - y) / (2 * surface.range)) * CSIZE,
  ];
  const [wx, wy] = toCPx(wPos[0], wPos[1]);
  const gNorm = Math.max(1e-6, normL2(hessianData.grad));
  const gScale = Math.min(0.65, gNorm * 0.22) / gNorm;
  const [gx, gy] = toCPx(wPos[0] - hessianData.grad[0] * gScale, wPos[1] - hessianData.grad[1] * gScale);
  const newtonEnd = hessianData.newton
    ? toCPx(
        wPos[0] + Math.max(-1.2, Math.min(1.2, hessianData.newton[0])),
        wPos[1] + Math.max(-1.2, Math.min(1.2, hessianData.newton[1]))
      )
    : null;

  return (
    <div className="space-y-4">
      {/* Mode toggle */}
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/60 p-1 dark:border-night-line dark:bg-night-subtle">
        <button
          type="button"
          onClick={() => setMode('autograd')}
          className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
            mode === 'autograd'
              ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
              : 'text-muted hover:text-ink dark:text-slate-400'
          }`}
        >
          Autograd DAG
        </button>
        <button
          type="button"
          onClick={() => setMode('hessian')}
          className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
            mode === 'hessian'
              ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
              : 'text-muted hover:text-ink dark:text-slate-400'
          }`}
        >
          Gradient &amp; Hessian
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {mode === 'autograd' ? (
          <>
            <TensorBadge name="vᵢ" shape="[1] primal" symbol="primal" tone="indigo" />
            <TensorBadge name="v̄ᵢ" shape="[1] adjoint" symbol="adjoint" tone="rose" />
            <TensorBadge name="∂L/∂w" shape={`[${graphMeta.leaves.length}]`} tone="teal" />
          </>
        ) : (
          <>
            <TensorBadge name="w" shape="[2]" symbol="w" tone="indigo" />
            <TensorBadge name="∇f(w)" shape="[2]" symbol="grad" tone="rose" />
            <TensorBadge name="H(w)" shape="[2, 2]" symbol="hessian" tone="amber" />
          </>
        )}
      </div>

      {mode === 'autograd' && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['neuron', 'Single Neuron MSE'],
                ['softmax', 'Softmax CE'],
                ['saddle', 'Coupled Saddle'],
              ] as [GraphPreset, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setPreset(k);
                  setSelectedNodeId(null);
                  setStep(999);
                }}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  preset === k
                    ? 'border-accent bg-accent/10 text-accent dark:border-accent-light dark:text-accent-light'
                    : 'border-line bg-paper text-zinc-700 dark:border-night-line dark:bg-night-subtle dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Interactive DAG SVG */}
          <div className="overflow-x-auto rounded-xl border border-line bg-paper/70 p-2 dark:border-night-line dark:bg-night/60">
            <svg viewBox="0 0 540 260" className="h-auto w-full min-w-[440px] select-none">
              <defs>
                <marker id="ag-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
                </marker>
              </defs>
              {/* Edges */}
              {graphMeta.topo.map((node) => {
                const target = graphMeta.positions.get(node.id);
                if (!target) return null;
                return node.parents.map((p) => {
                  const src = graphMeta.positions.get(p.id);
                  if (!src) return null;
                  const backActive = graphMeta.activeBackNodes.has(node.id);
                  const selectedEdge = selectedNode.id === node.id || selectedNode.id === p.id;
                  return (
                    <line
                      key={`${p.id}-${node.id}`}
                      x1={src.x + 22}
                      y1={src.y}
                      x2={target.x - 24}
                      y2={target.y}
                      stroke={backActive ? '#e11d48' : selectedEdge ? '#4f46e5' : '#94a3b8'}
                      strokeWidth={backActive || selectedEdge ? 2.1 : 1.2}
                      strokeOpacity={backActive ? 0.9 : 0.65}
                      markerEnd="url(#ag-arrow)"
                    />
                  );
                });
              })}

              {/* Nodes */}
              {graphMeta.topo.map((node, idx) => {
                const pos = graphMeta.positions.get(node.id);
                if (!pos) return null;
                const fwdVisible = idx < graphMeta.forwardDone;
                const backVisible = graphMeta.activeBackNodes.has(node.id);
                const isSelected = selectedNode.id === node.id;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    className="cursor-pointer"
                    onClick={() => setSelectedNodeId(node.id)}
                  >
                    <rect
                      x={-26}
                      y={-19}
                      width={52}
                      height={38}
                      rx={8}
                      fill={backVisible ? '#fff1f2' : fwdVisible ? '#eef2ff' : '#f4f4f5'}
                      stroke={isSelected ? '#3730a3' : backVisible ? '#e11d48' : fwdVisible ? '#6366f1' : '#a1a1aa'}
                      strokeWidth={isSelected ? 2.4 : 1.4}
                    />
                    <text y={-4} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#18181b" fontFamily="JetBrains Mono, monospace">
                      {node.label.length > 7 ? node.label.slice(0, 7) : node.label}
                    </text>
                    <text y={8} textAnchor="middle" fontSize={8} fill="#3730a3" fontFamily="JetBrains Mono, monospace">
                      {fwdVisible ? fmt(node.data, 2) : '—'}
                    </text>
                    <text y={16} textAnchor="middle" fontSize={7.5} fill="#be123c" fontFamily="JetBrains Mono, monospace">
                      {backVisible ? `g:${fmt(node.grad, 2)}` : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Playback controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (graphMeta.clampedStep >= graphMeta.maxStep) setStep(0);
                setPlaying((v) => !v);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white dark:bg-accent-light dark:text-slate-950"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep((s) => (s >= graphMeta.maxStep ? 0 : s + 1));
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium dark:border-night-line"
            >
              <StepForward className="h-3.5 w-3.5" />
              Step ({graphMeta.clampedStep}/{graphMeta.maxStep})
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium dark:border-night-line"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <span className="ml-auto rounded-md bg-subtle px-2 py-1 text-[11px] font-medium dark:bg-night-subtle">
              {graphMeta.clampedStep <= graphMeta.totalNodes
                ? 'Forward pass (vᵢ)'
                : 'Backward pass (v̄ᵢ)'}
            </span>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { label: preset === 'neuron' ? 'x' : preset === 'softmax' ? 'z₁' : 'w₁', val: p1, set: setP1 },
              { label: preset === 'neuron' ? 'w' : preset === 'softmax' ? 'z₂' : 'w₂', val: p2, set: setP2 },
              { label: preset === 'neuron' ? 'b' : preset === 'softmax' ? '—' : 'c', val: p3, set: setP3, disabled: preset === 'softmax' },
            ].map((s, idx) => (
              <label key={idx} className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span>{s.label}</span>
                  <span>{s.disabled ? '—' : fmt(s.val, 2)}</span>
                </div>
                <input
                  type="range"
                  min={-2}
                  max={2}
                  step={0.05}
                  disabled={s.disabled}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-indigo-600 disabled:opacity-40"
                />
              </label>
            ))}
          </div>

          {/* Selected Node Inspector */}
          <div className="rounded-xl border border-line bg-subtle/40 p-3 text-xs dark:border-night-line dark:bg-night-subtle/50">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
              <span>
                Node <strong>{selectedNode.label}</strong> (op: <code>{selectedNode.op}</code>)
              </span>
              <span>
                v = <strong className="text-indigo-700 dark:text-indigo-300">{fmt(selectedNode.data, 4)}</strong> ·{' '}
                v̄ = <strong className="text-rose-700 dark:text-rose-400">{fmt(selectedNode.grad, 4)}</strong>
              </span>
            </div>
            {selectedNode.localGrads.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] text-muted dark:text-slate-400">
                {selectedNode.localGrads.map((lg, i) => {
                  const parent = graphMeta.topo.find((n) => n.id === lg.parentId);
                  return (
                    <span key={i} className="rounded bg-surface px-1.5 py-0.5 font-mono dark:bg-night-surface">
                      ∂{selectedNode.label}/∂{parent?.label ?? lg.parentId} = {fmt(lg.localDeriv, 3)}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Finite-Difference Verification */}
          <div className="rounded-xl border border-teal-200/80 bg-teal-50/40 px-3 py-2 font-mono text-[11px] dark:border-teal-900/50 dark:bg-teal-950/20">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-teal-800 dark:text-teal-300">
                Autograd vs Central Finite-Diff Check
              </span>
              <span className={graphMeta.check.passed ? 'text-teal-700 dark:text-teal-400' : 'text-rose-600'}>
                {graphMeta.check.passed ? 'PASS' : 'DIFF'} · max |err| = {graphMeta.check.maxAbsError.toExponential(1)}
              </span>
            </div>
          </div>
        </>
      )}

      {mode === 'hessian' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SURFACES) as SurfacePreset[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSurfaceKey(k)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                    surfaceKey === k
                      ? 'border-accent bg-accent/10 text-accent dark:border-accent-light dark:text-accent-light'
                      : 'border-line bg-paper text-zinc-700 dark:border-night-line dark:bg-night-subtle dark:text-slate-300'
                  }`}
                >
                  {SURFACES[k].name}
                </button>
              ))}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-muted">
              <input
                type="checkbox"
                checked={show3D}
                onChange={(e) => setShow3D(e.target.checked)}
                className="accent-indigo-600"
              />
              3D Plotly view
            </label>
          </div>

          {!show3D ? (
            <div className="flex justify-center rounded-xl border border-line bg-paper/70 p-2 dark:border-night-line dark:bg-night/60">
              <svg
                ref={contourRef}
                viewBox={`0 0 ${CSIZE} ${CSIZE}`}
                className="h-auto w-full max-w-[320px] cursor-crosshair touch-none rounded-lg"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDragging(true);
                  updatePointFromEvent(e);
                }}
                onPointerMove={(e) => dragging && updatePointFromEvent(e)}
                onPointerUp={() => setDragging(false)}
                onPointerLeave={() => setDragging(false)}
              >
                {contourCells.vals.map((val, idx) => {
                  const i = idx % contourCells.N;
                  const j = Math.floor(idx / contourCells.N);
                  const norm = Math.max(0, Math.min(1, (val - contourCells.minV) / (contourCells.maxV - contourCells.minV)));
                  const hue = 230 - norm * 195;
                  const cell = CSIZE / contourCells.N;
                  return (
                    <rect
                      key={idx}
                      x={i * cell}
                      y={j * cell}
                      width={cell + 0.5}
                      height={cell + 0.5}
                      fill={`hsl(${hue}, 68%, ${88 - norm * 38}%)`}
                    />
                  );
                })}
                {/* Axes */}
                <line x1={CSIZE / 2} y1={0} x2={CSIZE / 2} y2={CSIZE} stroke="#ffffff" strokeOpacity={0.5} strokeDasharray="3 3" />
                <line x1={0} y1={CSIZE / 2} x2={CSIZE} y2={CSIZE / 2} stroke="#ffffff" strokeOpacity={0.5} strokeDasharray="3 3" />
                {/* Steepest descent -grad arrow */}
                <line x1={wx} y1={wy} x2={gx} y2={gy} stroke="#be123c" strokeWidth={2.5} />
                {/* Newton step -H^-1 grad */}
                {newtonEnd && (
                  <line x1={wx} y1={wy} x2={newtonEnd[0]} y2={newtonEnd[1]} stroke="#0f766e" strokeWidth={2.5} strokeDasharray="4 2" />
                )}
                <circle cx={wx} cy={wy} r={6} fill="#18181b" stroke="#fff" strokeWidth={2} />
              </svg>
            </div>
          ) : (
            <PlotlySurface
              x={plotlyGrid.xs}
              y={plotlyGrid.ys}
              z={plotlyGrid.z}
              marker={{ x: wPos[0], y: wPos[1], z: Math.min(surface.zCap, hessianData.fVal), label: 'w' }}
              title={surface.name}
              height={320}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
            <span>Click/drag landscape to move w = [{fmt(wPos[0], 2)}, {fmt(wPos[1], 2)}]</span>
            <span className="flex items-center gap-3">
              <span className="text-rose-700 dark:text-rose-400">― −∇f</span>
              <span className="text-teal-700 dark:text-teal-400">--- −H⁻¹∇f</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-subtle/40 p-2.5 font-mono text-[11px] dark:border-night-line dark:bg-night-subtle/50">
              <div className="mb-1 text-[10px] font-semibold uppercase text-muted">Hessian H(w)</div>
              <div className="grid grid-cols-2 gap-1 text-center">
                <span>{fmt(hessianData.H[0][0], 2)}</span>
                <span>{fmt(hessianData.H[0][1], 2)}</span>
                <span>{fmt(hessianData.H[1][0], 2)}</span>
                <span>{fmt(hessianData.H[1][1], 2)}</span>
              </div>
            </div>
            <div className="rounded-xl border border-line bg-subtle/40 p-2.5 font-mono text-[11px] dark:border-night-line dark:bg-night-subtle/50">
              <div className="mb-1 text-[10px] font-semibold uppercase text-muted">Curvature &amp; Spectrum</div>
              <div>λ = [{fmt(hessianData.eigenvalues[0], 2)}, {fmt(hessianData.eigenvalues[1], 2)}]</div>
              <div className={`mt-1 font-sans text-[11px] font-semibold ${hessianData.tone}`}>
                {hessianData.curvature}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
