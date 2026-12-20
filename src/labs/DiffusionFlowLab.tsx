import { useMemo, useState } from 'react';
import {
  createRng,
  ddpmForwardSample,
  linearBetaSchedule,
  otFlowInterpolate,
  sampleGaussian,
} from '../lib/mathEngine';
import { useApp } from '../lib/progressContext';

export function DiffusionFlowLab({
  mode,
}: {
  mode: 'vae-gan' | 'ddpm' | 'ddim-cfg' | 'dit' | 'flow' | 'meanflow' | 'swin-dit' | 'llada';
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const [tStep, setTStep] = useState(40); // 0..100
  const [cfgScale, setCfgScale] = useState(3.0);
  const [nfeSteps, setNfeSteps] = useState(4);
  const [klWeight, setKlWeight] = useState(0.5);
  const [maskStep, setMaskStep] = useState(2); // 0..4

  // Deterministic 2D ring dataset + noise
  const ring = useMemo(() => {
    const rng = createRng(123);
    return Array.from({ length: 48 }, (_, i) => {
      const ang = (i / 48) * Math.PI * 2;
      return {
        x0: [Math.cos(ang), Math.sin(ang)],
        eps: [sampleGaussian(rng) * 0.72, sampleGaussian(rng) * 0.72],
      };
    });
  }, []);

  if (mode === 'vae-gan') {
    const mu = 0.3;
    const sigma = 0.3 + klWeight * 0.7;
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-paper p-4 text-center dark:border-night-line dark:bg-night">
          <div className="mb-2 text-xs font-medium text-muted">
            Reparameterization trick: z = μ + σ · ε (keeps gradients flowing!)
          </div>
          <svg viewBox="0 0 300 120" className="mx-auto h-auto w-full max-w-[320px]">
            <line x1={20} y1={95} x2={280} y2={95} stroke="#cbd5e1" />
            {/* Standard bell prior N(0,1) */}
            <path d="M 30 95 Q 110 92 150 24 Q 190 92 270 95" fill="none" stroke="#78716c" strokeDasharray="4 3" strokeWidth={1.6} />
            {/* Learned encoder bell q(z|x) */}
            <path
              d={`M ${150 + mu * 45 - sigma * 90} 95 Q ${150 + mu * 45 - sigma * 25} ${95 - 55 / sigma} ${150 + mu * 45} ${Math.max(18, 95 - 70 / sigma)} Q ${150 + mu * 45 + sigma * 25} ${95 - 55 / sigma} ${150 + mu * 45 + sigma * 90} 95`}
              fill="#1d4ed8"
              fillOpacity={0.18}
              stroke="#1d4ed8"
              strokeWidth={2.2}
            />
          </svg>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">KL penalty weight (β)</span>
            <span className="font-mono">{klWeight.toFixed(2)}</span>
          </div>
          <input type="range" min={0.1} max={1.0} step={0.05} value={klWeight} onChange={(e) => setKlWeight(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Higher β pulls the blue latent bell curve closer to the dashed gray bell curve — cleaner sampling, slightly softer reconstructions!
        </div>
      </div>
    );
  }

  if (mode === 'ddpm') {
    const sched = useMemo(() => linearBetaSchedule(101, 1e-4, 0.05), []);
    const ab = sched.alphaBars[tStep];
    const sigWeight = Math.sqrt(ab);
    const noiseWeight = Math.sqrt(Math.max(0, 1 - ab));

    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
          <svg viewBox="0 0 280 220" className="h-auto w-full max-w-[300px]">
            <circle cx={140} cy={110} r={62} fill="none" stroke={isDark ? '#334155' : '#e6e1d6'} strokeDasharray="3 3" />
            {ring.map((p, i) => {
              const xt = ddpmForwardSample(p.x0, p.eps, ab);
              return (
                <circle key={i} cx={140 + xt[0] * 62} cy={110 - xt[1] * 62} r={3.8} fill={tStep < 50 ? '#1d4ed8' : '#ea580c'} fillOpacity={0.82} />
              );
            })}
          </svg>
        </div>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Noise step t (0 = clean data, 100 = pure static)</span>
            <span className="font-mono font-semibold">t = {tStep}</span>
          </div>
          <input type="range" min={0} max={100} value={tStep} onChange={(e) => setTStep(Number(e.target.value))} className="w-full accent-orange-600" />
        </label>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-blue-700 dark:text-blue-400">Signal kept √ᾱₜ: {(sigWeight * 100).toFixed(0)}%</span>
            <span className="text-orange-700 dark:text-orange-400">Noise added √(1−ᾱₜ): {(noiseWeight * 100).toFixed(0)}%</span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-slate-800">
            <div className="bg-blue-700 transition-all" style={{ width: `${(sigWeight / (sigWeight + noiseWeight)) * 100}%` }} />
            <div className="bg-orange-600 transition-all" style={{ width: `${(noiseWeight / (sigWeight + noiseWeight)) * 100}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Slide right to add Gaussian static step by step. Generation just learns the <strong>reverse direction</strong>: predict the orange noise and subtract it!
        </div>
      </div>
    );
  }

  if (mode === 'ddim-cfg') {
    const pull = Math.min(1, cfgScale / 7.5);
    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
          <svg viewBox="0 0 280 200" className="h-auto w-full max-w-[300px]">
            {/* Target prompt cluster */}
            <circle cx={200} cy={100} r={28} fill="#047857" fillOpacity={0.14} stroke="#047857" strokeDasharray="3 3" />
            <text x={200} y={142} textAnchor="middle" fontSize={10} fill="#047857">&ldquo;Cat&rdquo; cluster</text>
            {/* Unconditional generic cluster */}
            <circle cx={85} cy={100} r={34} fill="#78716c" fillOpacity={0.1} stroke="#78716c" strokeDasharray="3 3" />
            <text x={85} y={148} textAnchor="middle" fontSize={10} fill="#78716c">Generic average</text>
            {/* Guided sample arrow */}
            <line x1={85} y1={100} x2={85 + pull * 135} y2={100} stroke="#1d4ed8" strokeWidth={2.8} />
            <circle cx={85 + pull * 135} cy={100} r={6} fill="#ea580c" stroke="#fff" strokeWidth={1.6} />
          </svg>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">CFG guidance scale (w)</span>
            <span className="font-mono font-semibold">{cfgScale.toFixed(1)}</span>
          </div>
          <input type="range" min={0} max={9} step={0.5} value={cfgScale} onChange={(e) => setCfgScale(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          CFG steers samples away from the generic average and strongly toward your prompt! Too high (w &gt; 8) overshoots and oversaturates colors.
        </div>
      </div>
    );
  }

  if (mode === 'dit') {
    const gate = Math.min(1, tStep / 100);
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-paper p-4 dark:border-night-line dark:bg-night">
          <div className="mb-3 text-center text-xs font-semibold">adaLN-Zero Conditioning Block</div>
          <div className="flex items-center justify-between gap-2 text-center text-[11px]">
            <div className="flex-1 rounded-lg border border-blue-300 bg-blue-50 p-2 dark:border-blue-800 dark:bg-blue-950/40">
              <div className="font-semibold">Shift (β)</div>
              <div className="font-mono">{(gate * 0.4).toFixed(2)}</div>
            </div>
            <div className="flex-1 rounded-lg border border-orange-300 bg-orange-50 p-2 dark:border-orange-800 dark:bg-orange-950/40">
              <div className="font-semibold">Scale (γ)</div>
              <div className="font-mono">{(1 + gate * 0.6).toFixed(2)}×</div>
            </div>
            <div className="flex-1 rounded-lg border border-emerald-300 bg-emerald-50 p-2 dark:border-emerald-800 dark:bg-emerald-950/40">
              <div className="font-semibold">Gate (α)</div>
              <div className="font-mono">{gate.toFixed(2)}</div>
            </div>
          </div>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Noise / training progress (gate α)</span>
            <span className="font-mono">{gate.toFixed(2)}</span>
          </div>
          <input type="range" min={0} max={100} value={tStep} onChange={(e) => setTStep(Number(e.target.value))} className="w-full accent-emerald-700" />
        </label>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          At α = 0 (start of training), every DiT block behaves like a safe identity pass-through — making huge Diffusion Transformers dramatically easier to train!
        </div>
      </div>
    );
  }

  if (mode === 'flow' || mode === 'meanflow') {
    const tNorm = tStep / 100;
    const x0 = [0, 0];
    const x1 = [1, 1];
    const straight = otFlowInterpolate(x0, x1, tNorm);
    const curved = [tNorm, Math.sin(tNorm * Math.PI * 0.5) * 0.55 + tNorm * 0.45];

    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
          <svg viewBox="0 0 300 185" className="h-auto w-full max-w-[330px]">
            {/* Curved diffusion path */}
            <path d="M 45 148 Q 90 36 255 36" fill="none" stroke="#ea580c" strokeWidth={2.2} strokeDasharray="5 3" />
            {/* Straight Rectified Flow / MeanFlow path */}
            <line x1={45} y1={148} x2={255} y2={36} stroke="#1d4ed8" strokeWidth={2.8} />
            <circle cx={45 + curved[0] * 210} cy={148 - curved[1] * 112} r={5} fill="#ea580c" stroke="#fff" strokeWidth={1.3} />
            <circle cx={45 + straight[0] * 210} cy={148 - straight[1] * 112} r={5.5} fill="#1d4ed8" stroke="#fff" strokeWidth={1.3} />
            <text x={32} y={168} fontSize={10} fill="#78716c">Noise (t=0)</text>
            <text x={225} y={24} fontSize={10} fill="#047857">Clean data (t=1)</text>
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Time t</span><span className="font-mono">{tNorm.toFixed(2)}</span></div>
            <input type="range" min={0} max={100} value={tStep} onChange={(e) => setTStep(Number(e.target.value))} className="w-full accent-blue-700" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Steps (NFE)</span><span className="font-mono">{mode === 'meanflow' ? 1 : nfeSteps}</span></div>
            <input type="range" min={1} max={20} disabled={mode === 'meanflow'} value={nfeSteps} onChange={(e) => setNfeSteps(Number(e.target.value))} className="w-full accent-emerald-700 disabled:opacity-40" />
          </label>
        </div>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          {mode === 'flow'
            ? 'Curved paths (orange) drift when you take big steps. Straight Rectified Flow paths (blue) let you jump far in just a few steps!'
            : 'MeanFlow learns the average velocity across the whole journey from noise to data — jumping straight to the clean image in just 1 single step (1-NFE)!'}
        </div>
      </div>
    );
  }

  if (mode === 'swin-dit') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-paper p-3 text-center text-xs dark:border-night-line dark:bg-night">
          <div>
            <div className="mb-2 text-[11px] font-medium text-muted">Standard DiT (All-to-All)</div>
            <div className="mx-auto grid w-fit grid-cols-4 gap-1">
              {Array.from({ length: 16 }, (_, i) => (
                <div key={i} className="h-6 w-6 rounded bg-orange-500/75" />
              ))}
            </div>
            <div className="mt-2 font-mono text-[10px] text-orange-700">256 links (expensive)</div>
          </div>
          <div>
            <div className="mb-2 text-[11px] font-medium text-muted">Swin-DiT (PSWA Windows)</div>
            <div className="mx-auto grid w-fit grid-cols-4 gap-1">
              {[0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 3, 3, 2, 2, 3, 3].map((g, i) => (
                <div
                  key={i}
                  className="h-6 w-6 rounded"
                  style={{ backgroundColor: ['#1d4ed8', '#047857', '#6d28d9', '#ea580c'][g] }}
                />
              ))}
            </div>
            <div className="mt-2 font-mono text-[10px] text-emerald-700">64 local + bridge</div>
          </div>
        </div>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Swin-DiT replaces heavy global attention with Pseudo Shifted Window Attention (PSWA) and a high-frequency bridge — cutting redundant compute while keeping crisp global layout.
        </div>
      </div>
    );
  }

  // LLaDA masked language diffusion stepper
  const stages = [
    ['[MASK]', '[MASK]', '[MASK]', '[MASK]', '[MASK]'],
    ['[MASK]', '[MASK]', 'runs', '[MASK]', '[MASK]'],
    ['The', '[MASK]', 'runs', '[MASK]', 'fast'],
    ['The', 'fox', 'runs', '[MASK]', 'fast'],
    ['The', 'fox', 'runs', 'very', 'fast'],
  ];
  const cur = stages[maskStep];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-center gap-2 rounded-xl border border-line bg-paper p-5 dark:border-night-line dark:bg-night">
        {cur.map((tok, i) => (
          <span
            key={i}
            className={`rounded-lg border px-3 py-2 font-mono text-xs font-semibold transition ${
              tok === '[MASK]'
                ? 'border-dashed border-orange-400 bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300'
                : 'border-blue-300 bg-blue-50 text-accent dark:border-blue-800 dark:bg-blue-950/50 dark:text-accent-light'
            }`}
          >
            {tok}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setMaskStep((s) => (s >= 4 ? 0 : s + 1))} className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white dark:bg-blue-600">
          Unmask step ({maskStep}/4)
        </button>
        <span className="text-xs text-muted">Most confident blanks fill in first — from <em>both</em> directions!</span>
      </div>
    </div>
  );
}
