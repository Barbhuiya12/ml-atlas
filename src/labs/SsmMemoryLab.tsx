import { useMemo, useState } from 'react';

export function SsmMemoryLab({
  mode,
}: {
  mode: 'lora-moe' | 'mamba' | 'mamba2' | 'deltanet' | 'mamba3' | 'titans';
}) {
  const [loraRank, setLoraRank] = useState(8);
  const [delta, setDelta] = useState(0.65);
  const [forgetAlpha, setForgetAlpha] = useState(0.8);
  const [surprise, setSurprise] = useState(0.75);

  const ssdMatrix = useMemo(() => {
    const a = delta;
    return Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => (j > i ? 0 : Math.pow(a, i - j)))
    );
  }, [delta]);

  if (mode === 'lora-moe') {
    const d = 4096;
    const fullParams = d * d;
    const loraParams = 2 * d * loraRank;
    const ratio = (loraParams / fullParams) * 100;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-center font-mono text-xs">
          <div className="rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
            <div className="font-sans text-[11px] text-muted">Full matrix W (4096×4096)</div>
            <div className="mt-1 text-lg font-semibold text-orange-700">{(fullParams / 1e6).toFixed(1)}M</div>
          </div>
          <div className="rounded-xl border border-blue-300 bg-blue-50/60 p-3 dark:border-blue-800 dark:bg-blue-950/30">
            <div className="font-sans text-[11px] text-muted">LoRA A×B (rank {loraRank})</div>
            <div className="mt-1 text-lg font-semibold text-accent dark:text-accent-light">{(loraParams / 1e3).toFixed(0)}K ({ratio.toFixed(2)}%)</div>
          </div>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between"><span className="text-muted">LoRA rank r</span><span className="font-mono font-semibold">{loraRank}</span></div>
          <input type="range" min={1} max={64} value={loraRank} onChange={(e) => setLoraRank(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          LoRA freezes the huge base weights and trains just two skinny matrices (just <strong>{ratio.toFixed(2)}%</strong> of the parameters!).
        </div>
      </div>
    );
  }

  if (mode === 'mamba' || mode === 'mamba3') {
    const steps = Array.from({ length: 10 }, (_, t) => ({
      t,
      val: mode === 'mamba3' ? Math.pow(delta, t) * Math.cos(t * 0.55) : Math.pow(delta, t),
    }));
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
          <div className="mb-2 text-[11px] font-medium text-muted">
            {mode === 'mamba3' ? 'Complex rotational state (oscillates smoothly without forgetting)' : 'Selective memory decay (controls what stays in state hₜ)'}
          </div>
          <div className="flex h-24 items-center gap-1.5">
            {steps.map((s) => (
              <div key={s.t} className="flex flex-1 flex-col items-center justify-center">
                <div
                  className="w-full rounded bg-blue-700/85 transition-all"
                  style={{ height: Math.max(4, Math.abs(s.val) * 68) }}
                />
                <span className="mt-1 font-mono text-[9px] text-muted">t{s.t}</span>
              </div>
            ))}
          </div>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Retention factor (Āₜ)</span>
            <span className="font-mono">{delta.toFixed(2)}</span>
          </div>
          <input type="range" min={0.3} max={0.98} step={0.02} value={delta} onChange={(e) => setDelta(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          {mode === 'mamba'
            ? 'Unlike rigid old SSMs, Mamba chooses Āₜ dynamically for each word — keeping important facts (Āₜ → 1) and resetting on filler (Āₜ → 0)!'
            : 'Mamba-3 upgrades the step rule to exponential-trapezoidal and adds rotational complex updates + MIMO to track richer patterns with smaller memory.'}
        </div>
      </div>
    );
  }

  if (mode === 'mamba2') {
    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
          <div className="grid grid-cols-5 gap-1">
            {ssdMatrix.flat().map((v, i) => (
              <div
                key={i}
                className="flex h-10 w-10 items-center justify-center rounded font-mono text-[10px]"
                style={{
                  backgroundColor: v === 0 ? 'transparent' : `rgba(29, 78, 216, ${Math.max(0.12, v)})`,
                  color: v > 0.5 ? '#fff' : undefined,
                  border: v === 0 ? '1px dashed rgba(148,163,184,0.35)' : undefined,
                }}
              >
                {v === 0 ? '—' : v.toFixed(2)}
              </div>
            ))}
          </div>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between"><span className="text-muted">Decay factor (a)</span><span className="font-mono">{delta.toFixed(2)}</span></div>
          <input type="range" min={0.3} max={0.98} step={0.02} value={delta} onChange={(e) => setDelta(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          This lower-triangular decay matrix IS the bridge between Mamba-2 and Transformers — letting GPUs run SSMs as super-fast matrix multiplications!
        </div>
      </div>
    );
  }

  if (mode === 'deltanet') {
    const oldVal = 1.0;
    const newVal = 0.2;
    const kept = forgetAlpha * oldVal;
    const afterDelta = kept + delta * (newVal - kept);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-line bg-paper p-2.5 dark:border-night-line dark:bg-night">
            <div className="font-sans text-[10px] text-muted">Old memory</div>
            <div className="text-base font-semibold">{oldVal.toFixed(2)}</div>
          </div>
          <div className="rounded-lg border border-orange-300 bg-orange-50/60 p-2.5 dark:border-orange-900 dark:bg-orange-950/30">
            <div className="font-sans text-[10px] text-muted">Target new value</div>
            <div className="text-base font-semibold text-orange-700">{newVal.toFixed(2)}</div>
          </div>
          <div className="rounded-lg border border-emerald-300 bg-emerald-50/60 p-2.5 dark:border-emerald-900 dark:bg-emerald-950/30">
            <div className="font-sans text-[10px] text-muted">Updated memory</div>
            <div className="text-base font-semibold text-emerald-700">{afterDelta.toFixed(2)}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Keep old (αₜ)</span><span className="font-mono">{forgetAlpha.toFixed(2)}</span></div>
            <input type="range" min={0} max={1} step={0.05} value={forgetAlpha} onChange={(e) => setForgetAlpha(Number(e.target.value))} className="w-full accent-blue-700" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Edit strength (βₜ)</span><span className="font-mono">{delta.toFixed(2)}</span></div>
            <input type="range" min={0} max={1} step={0.05} value={delta} onChange={(e) => setDelta(Number(e.target.value))} className="w-full accent-orange-600" />
          </label>
        </div>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Gated DeltaNet edits a single outdated fact cleanly using the Delta Rule: <code>new − old</code>!
        </div>
      </div>
    );
  }

  // Titans surprise memory bar
  const tokens = [
    { tok: 'the', s: 0.1 },
    { tok: 'cat', s: 0.25 },
    { tok: 'secret=42', s: surprise },
    { tok: 'was', s: 0.12 },
    { tok: 'hidden', s: 0.45 },
  ];
  return (
    <div className="space-y-4">
      <div className="flex h-28 items-end gap-2 rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
        {tokens.map((item) => (
          <div key={item.tok} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`w-full rounded-t transition-all ${item.s > 0.5 ? 'bg-orange-600' : 'bg-stone-300 dark:bg-slate-700'}`}
              style={{ height: Math.max(8, item.s * 82) }}
            />
            <span className="font-mono text-[10px]">{item.tok}</span>
          </div>
        ))}
      </div>
      <label className="block space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-muted">Surprise level of &ldquo;secret=42&rdquo;</span>
          <span className="font-mono font-semibold">{Math.round(surprise * 100)}%</span>
        </div>
        <input type="range" min={0.1} max={1} step={0.05} value={surprise} onChange={(e) => setSurprise(Number(e.target.value))} className="w-full accent-orange-600" />
      </label>
      <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
        Titans saves unexpected (&ldquo;surprising&rdquo;) facts into its long-term neural memory at test time — just like humans remember unusual moments vividly!
      </div>
    </div>
  );
}
