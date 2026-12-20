import { useMemo, useState } from 'react';
import { scaledDotProductAttention } from '../lib/mathEngine';

const TOKENS = ['The', 'cat', 'sat', 'on', 'mat'];
const BASE_Q = [
  [0.8, 0.2, 0.1, 0.4],
  [0.9, 0.7, 0.2, 0.1],
  [0.4, 0.9, 0.6, 0.2],
  [0.2, 0.4, 0.8, 0.7],
  [0.7, 0.3, 0.9, 0.5],
];
const BASE_K = [
  [0.7, 0.2, 0.1, 0.5],
  [1.0, 0.8, 0.1, 0.1],
  [0.3, 0.9, 0.7, 0.2],
  [0.1, 0.3, 0.9, 0.8],
  [0.8, 0.2, 0.8, 0.6],
];

export function AttentionVisionLab({ mode }: { mode: 'transformer' | 'vit' | 'swin' | 'nsa' }) {
  const [causal, setCausal] = useState(true);
  const [temp, setTemp] = useState(1.0);
  const [patchSize, setPatchSize] = useState(2);
  const [swinShift, setSwinShift] = useState(false);
  const [nsaWindow, setNsaWindow] = useState(2);

  const attn = useMemo(() => {
    const mask = causal
      ? BASE_Q.map((_, i) => BASE_K.map((__, j) => (j > i ? -1e9 : 0)))
      : undefined;
    const scaledQ = BASE_Q.map((r) => r.map((v) => v / Math.max(0.25, temp)));
    return scaledDotProductAttention(scaledQ, BASE_K, BASE_K, mask).weights;
  }, [causal, temp]);

  if (mode === 'transformer') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
            <input type="checkbox" checked={causal} onChange={(e) => setCausal(e.target.checked)} className="accent-blue-700" />
            Causal mask (hide future words)
          </label>
          <label className="flex items-center gap-2">
            <span className="text-muted">Focus</span>
            <input type="range" min={0.4} max={2.0} step={0.1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-24 accent-blue-700" />
          </label>
        </div>

        <div className="overflow-x-auto rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
          <div className="grid grid-cols-6 gap-1 text-center text-[11px]">
            <div />
            {TOKENS.map((t) => (
              <div key={t} className="font-semibold text-muted">{t}</div>
            ))}
            {TOKENS.map((rowTok, i) => (
              <div key={rowTok} className="contents">
                <div className="flex items-center justify-end pr-1 font-semibold text-muted">{rowTok}</div>
                {attn[i].map((w, j) => (
                  <div
                    key={`${i}-${j}`}
                    className="flex h-10 items-center justify-center rounded-md font-mono text-[10px]"
                    style={{
                      backgroundColor: w < 0.001 ? 'transparent' : `rgba(29, 78, 216, ${Math.min(0.95, w * 1.15)})`,
                      color: w > 0.45 ? '#fff' : undefined,
                      border: w < 0.001 ? '1px dashed rgba(148,163,184,0.35)' : undefined,
                    }}
                  >
                    {w < 0.001 ? '—' : `${Math.round(w * 100)}%`}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Each row adds up to <strong>100%</strong>. With the causal mask on, words can only look at themselves and earlier words — the rule used by GPT-style language models.
        </div>
      </div>
    );
  }

  if (mode === 'vit') {
    const gridN = 8 / patchSize;
    const totalPatches = gridN * gridN;
    const attnPairs = (totalPatches + 1) * (totalPatches + 1);
    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${gridN}, minmax(0, 1fr))` }}>
            {Array.from({ length: totalPatches }, (_, idx) => (
              <div
                key={idx}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-blue-300 bg-blue-500/15 font-mono text-[10px] font-semibold text-accent dark:border-blue-700 dark:text-accent-light"
              >
                P{idx + 1}
              </div>
            ))}
          </div>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Patch size (pixels per tile)</span>
            <span className="font-mono">{patchSize}×{patchSize}</span>
          </div>
          <input type="range" min={1} max={4} step={1} value={patchSize === 3 ? 2 : patchSize} onChange={(e) => {
            const v = Number(e.target.value);
            setPatchSize(v === 3 ? 4 : v);
          }} className="w-full accent-blue-700" />
        </label>
        <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Tokens (+1 CLS)</div>
            <div className="font-semibold">{totalPatches + 1}</div>
          </div>
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Attention pairs (N²)</div>
            <div className="font-semibold text-orange-700 dark:text-orange-400">{attnPairs.toLocaleString()}</div>
          </div>
        </div>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          ViT chops an image into square puzzle tiles and treats each tile like a word! Notice how halving patch size multiplies attention pairs by <strong>16×</strong>.
        </div>
      </div>
    );
  }

  if (mode === 'swin') {
    // Real 4x4 grid with 2x2 windows showing W-MSA vs SW-MSA cyclic shift & attention mask
    const baseColors = [0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 3, 3, 2, 2, 3, 3];
    const shiftedIds = swinShift
      ? [
          1, 1, 2, 2, // rolled top-left cyclic region ids
          3, 0, 0, 3,
          3, 0, 0, 3,
          1, 1, 2, 2,
        ]
      : baseColors;
    const winPalette = ['#1d4ed8', '#ea580c', '#047857', '#6d28d9'];
    const hw = 16;
    const globalCost = hw * hw;
    const windowCost = hw * 4;

    return (
      <div className="space-y-4">
        <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
          <button type="button" onClick={() => setSwinShift(false)} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${!swinShift ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
            W-MSA (Regular Windows)
          </button>
          <button type="button" onClick={() => setSwinShift(true)} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${swinShift ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
            SW-MSA (Shifted + Masked)
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-paper p-3 text-center dark:border-night-line dark:bg-night">
            <div className="mb-2 text-[11px] font-medium text-muted">4×4 Feature Map (2×2 windows)</div>
            <div className="mx-auto grid w-fit grid-cols-4 gap-1">
              {shiftedIds.map((wid, i) => (
                <div
                  key={i}
                  className="flex h-9 w-9 items-center justify-center rounded text-[10px] font-bold text-white"
                  style={{ backgroundColor: winPalette[wid] }}
                >
                  R{wid}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-paper p-3 text-center dark:border-night-line dark:bg-night">
            <div className="mb-2 text-[11px] font-medium text-muted">Attention Mask (blue = allowed)</div>
            <div className="mx-auto grid w-fit grid-cols-8 gap-0.5">
              {Array.from({ length: 64 }, (_, idx) => {
                const r = Math.floor(idx / 8);
                const c = idx % 8;
                const allowed = shiftedIds[r] === shiftedIds[c];
                return (
                  <div
                    key={idx}
                    className={`h-3.5 w-3.5 rounded-[2px] ${allowed ? 'bg-blue-700' : 'bg-stone-200 dark:bg-slate-800'}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Full ViT pairs</div>
            <div className="font-semibold text-orange-700 dark:text-orange-400">{globalCost} (O(N²))</div>
          </div>
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Swin window pairs</div>
            <div className="font-semibold text-emerald-700 dark:text-emerald-400">{windowCost} (O(N))</div>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          {!swinShift
            ? 'In regular W-MSA, tiles only talk inside their own colored 2×2 box — fast, but boxes cannot talk to neighbors.'
            : 'SW-MSA shifts the grid half a box so neighbors meet! The attention mask blocks unrelated wrapped tiles (gray) from mixing.'}
        </div>
      </div>
    );
  }

  // NSA sparse attention grid (8x8 causal)
  const T = 8;
  let kept = 0;
  let totalCausal = 0;
  const cells = Array.from({ length: T * T }, (_, idx) => {
    const i = Math.floor(idx / T);
    const j = idx % T;
    if (j > i) return 'future';
    totalCausal++;
    const isWindow = i - j < nsaWindow;
    const isCompressed = j % 3 === 0;
    const isSelected = (i === 7 && (j === 2 || j === 3)) || (i === 6 && j === 1);
    if (isWindow) { kept++; return 'window'; }
    if (isSelected) { kept++; return 'selected'; }
    if (isCompressed) { kept++; return 'compress'; }
    return 'skipped';
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-center rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
        <div className="grid grid-cols-8 gap-1">
          {cells.map((k, idx) => (
            <div
              key={idx}
              className={`h-6 w-6 rounded ${
                k === 'window'
                  ? 'bg-blue-700'
                  : k === 'selected'
                  ? 'bg-emerald-600'
                  : k === 'compress'
                  ? 'bg-orange-500/80'
                  : k === 'skipped'
                  ? 'bg-stone-200 dark:bg-slate-800'
                  : 'bg-transparent'
              }`}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-3 text-[11px]">
        <span className="text-blue-700">■ Local window</span>
        <span className="text-emerald-700">■ Top-k selected</span>
        <span className="text-orange-700">■ Compressed summary</span>
      </div>
      <label className="block space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-muted">Sliding window size</span>
          <span className="font-mono font-semibold">{Math.round((1 - kept / totalCausal) * 100)}% skipped!</span>
        </div>
        <input type="range" min={1} max={4} value={nsaWindow} onChange={(e) => setNsaWindow(Number(e.target.value))} className="w-full accent-blue-700" />
      </label>
    </div>
  );
}
