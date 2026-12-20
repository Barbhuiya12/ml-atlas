import { useMemo, useState } from 'react';
import { useApp } from '../lib/progressContext';

export function NeuralLayerLab({ mode }: { mode: 'mlp' | 'norm' | 'cnn' | 'resnet' | 'rnn' }) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  // MLP
  const [act, setAct] = useState<'relu' | 'tanh'>('relu');
  const [hiddenW, setHiddenW] = useState(4);

  // Norm
  const [normType, setNormType] = useState<'batch' | 'layer' | 'rms'>('layer');

  // CNN
  const [stride, setStride] = useState(1);
  const [dilation, setDilation] = useState(1);
  const [layers, setLayers] = useState(3);

  // ResNet
  const [depth, setDepth] = useState(16);
  const [weightScale, setWeightScale] = useState(0.75);

  // RNN
  const [forgetGate, setForgetGate] = useState(0.95);

  const normVals = useMemo(() => {
    const raw = [
      [1, 3, 5, 7],
      [2, 2, 4, 8],
      [10, 12, 14, 16],
    ];
    if (normType === 'layer') {
      return raw.map((row) => {
        const m = row.reduce((a, b) => a + b, 0) / row.length;
        const std = Math.sqrt(row.reduce((s, v) => s + (v - m) ** 2, 0) / row.length) + 1e-6;
        return row.map((v) => ((v - m) / std).toFixed(2));
      });
    }
    if (normType === 'rms') {
      return raw.map((row) => {
        const rms = Math.sqrt(row.reduce((s, v) => s + v * v, 0) / row.length) + 1e-6;
        return row.map((v) => (v / rms).toFixed(2));
      });
    }
    // BatchNorm per column
    const cols = raw[0].length;
    const out = raw.map((r) => r.map(() => ''));
    for (let c = 0; c < cols; c++) {
      const colVals = raw.map((r) => r[c]);
      const m = colVals.reduce((a, b) => a + b, 0) / colVals.length;
      const std = Math.sqrt(colVals.reduce((s, v) => s + (v - m) ** 2, 0) / colVals.length) + 1e-6;
      for (let r = 0; r < raw.length; r++) out[r][c] = ((raw[r][c] - m) / std).toFixed(2);
    }
    return out;
  }, [normType]);

  if (mode === 'mlp') {
    const pts = Array.from({ length: 40 }, (_, i) => {
      const x = -1.6 + (3.2 * i) / 39;
      let y = 0;
      for (let h = 0; h < hiddenW; h++) {
        const b = -1.2 + (2.4 * h) / Math.max(1, hiddenW - 1);
        const s = h % 2 === 0 ? 1 : -1;
        const z = 1.6 * (x - b);
        y += s * (act === 'relu' ? Math.max(0, z) : Math.tanh(z)) * 0.45;
      }
      return `${i === 0 ? 'M' : 'L'} ${(24 + (i / 39) * 260).toFixed(1)} ${(95 - y * 36).toFixed(1)}`;
    }).join(' ');

    return (
      <div className="space-y-4">
        <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
          <button type="button" onClick={() => setAct('relu')} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${act === 'relu' ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>ReLU (creases)</button>
          <button type="button" onClick={() => setAct('tanh')} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${act === 'tanh' ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>Tanh (smooth)</button>
        </div>
        <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
          <svg viewBox="0 0 310 185" className="h-auto w-full max-w-[340px]">
            <line x1={24} y1={95} x2={284} y2={95} stroke={isDark ? '#334155' : '#e6e1d6'} />
            <path d={pts} fill="none" stroke="#1d4ed8" strokeWidth={2.6} />
          </svg>
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between"><span className="text-muted">Hidden neurons</span><span className="font-mono font-semibold">{hiddenW}</span></div>
          <input type="range" min={1} max={10} step={1} value={hiddenW} onChange={(e) => setHiddenW(Number(e.target.value))} className="w-full accent-blue-700" />
        </label>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          More neurons add more bends! That is how Universal Approximation works: stacking simple hinges lets an MLP match almost any curve.
        </div>
      </div>
    );
  }

  if (mode === 'norm') {
    return (
      <div className="space-y-4">
        <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
          {[
            ['batch', 'BatchNorm (↓ col)'],
            ['layer', 'LayerNorm (→ row)'],
            ['rms', 'RMSNorm (→ row, no mean)'],
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => setNormType(id as 'batch' | 'layer' | 'rms')} className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-medium ${normType === id ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-line bg-paper p-3 font-mono text-xs dark:border-night-line dark:bg-night">
          {normVals.map((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className={`rounded-lg border px-2 py-2.5 text-center ${
                  normType === 'batch'
                    ? c === 0 ? 'border-orange-400 bg-orange-50 dark:bg-orange-950/40' : 'border-line bg-subtle/40 dark:border-night-line dark:bg-night-subtle'
                    : r === 0 ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/40' : 'border-line bg-subtle/40 dark:border-night-line dark:bg-night-subtle'
                }`}
              >
                {val}
              </div>
            ))
          )}
        </div>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          {normType === 'batch' && 'BatchNorm averages down each column across examples in the batch (orange).'}
          {normType === 'layer' && 'LayerNorm averages across each token’s own row (blue) — independent of batch size!'}
          {normType === 'rms' && 'RMSNorm skips subtracting the mean and just scales by root-mean-square — faster for modern LLMs!'}
        </div>
      </div>
    );
  }

  if (mode === 'cnn') {
    const effK = 1 + 2 * dilation;
    let rf = 1;
    let jump = 1;
    for (let l = 0; l < layers; l++) {
      rf += (effK - 1) * jump;
      jump *= stride;
    }
    const outSize = Math.max(1, Math.floor((32 - effK) / stride) + 1);
    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 49 }, (_, idx) => {
              const r = Math.floor(idx / 7);
              const c = idx % 7;
              const hit = (r === 1 || r === 1 + dilation || r === 1 + 2 * dilation) && (c === 1 || c === 1 + dilation || c === 1 + 2 * dilation);
              return (
                <div
                  key={idx}
                  className={`h-7 w-7 rounded-md border transition ${
                    hit ? 'border-blue-700 bg-blue-600/80' : 'border-line bg-subtle/50 dark:border-night-line dark:bg-night-subtle'
                  }`}
                />
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Stride</span><span className="font-mono">{stride}</span></div>
            <input type="range" min={1} max={3} value={stride} onChange={(e) => setStride(Number(e.target.value))} className="w-full accent-blue-700" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Dilation</span><span className="font-mono">{dilation}</span></div>
            <input type="range" min={1} max={2} value={dilation} onChange={(e) => setDilation(Number(e.target.value))} className="w-full accent-orange-600" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Layers</span><span className="font-mono">{layers}</span></div>
            <input type="range" min={1} max={5} value={layers} onChange={(e) => setLayers(Number(e.target.value))} className="w-full accent-emerald-700" />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">32×32 output size</div>
            <div className="font-semibold">{outSize} × {outSize}</div>
          </div>
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Receptive field</div>
            <div className="font-semibold text-accent dark:text-accent-light">{rf} × {rf} px</div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'resnet') {
    const plainGrad = Array.from({ length: depth }, (_, i) => Math.pow(weightScale, i + 1));
    const resGrad = Array.from({ length: depth }, (_, i) => Math.min(2, Math.pow(0.5 + 0.5 * weightScale, i + 1) + 0.55));
    return (
      <div className="space-y-4">
        <div className="flex justify-center rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
          <svg viewBox="0 0 320 160" className="h-auto w-full max-w-[340px]">
            <line x1={28} y1={135} x2={300} y2={135} stroke="#cbd5e1" />
            <polyline
              points={plainGrad.map((v, i) => `${28 + (i / Math.max(1, depth - 1)) * 270},${135 - Math.min(1, v) * 105}`).join(' ')}
              fill="none"
              stroke="#ea580c"
              strokeWidth={2.5}
            />
            <polyline
              points={resGrad.map((v, i) => `${28 + (i / Math.max(1, depth - 1)) * 270},${135 - Math.min(1, v / 2) * 105}`).join(' ')}
              fill="none"
              stroke="#1d4ed8"
              strokeWidth={2.5}
            />
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Network depth</span><span className="font-mono">{depth} layers</span></div>
            <input type="range" min={2} max={32} value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-full accent-blue-700" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between"><span className="text-muted">Layer weight factor</span><span className="font-mono">{weightScale.toFixed(2)}</span></div>
            <input type="range" min={0.4} max={0.95} step={0.05} value={weightScale} onChange={(e) => setWeightScale(Number(e.target.value))} className="w-full accent-orange-600" />
          </label>
        </div>
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Plain signal (orange) vanishes to <strong>{(plainGrad[depth - 1] * 100).toFixed(2)}%</strong>. The residual skip highway (+ x, blue) keeps gradients alive all the way back!
        </div>
      </div>
    );
  }

  // RNN vs LSTM memory bar
  const steps = Array.from({ length: 12 }, (_, t) => ({
    t: t + 1,
    rnn: Math.pow(0.55, t),
    lstm: Math.pow(forgetGate, t),
  }));
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
        <div className="mb-2 text-[11px] font-medium text-muted">How much of Word #1 survives across 12 steps?</div>
        <div className="flex h-28 items-end gap-1.5">
          {steps.map((s) => (
            <div key={s.t} className="flex flex-1 flex-col items-center gap-0.5">
              <div className="flex w-full items-end gap-0.5">
                <div className="flex-1 rounded-t bg-orange-500/85" style={{ height: Math.max(3, s.rnn * 92) }} />
                <div className="flex-1 rounded-t bg-blue-700/90" style={{ height: Math.max(3, s.lstm * 92) }} />
              </div>
              <span className="font-mono text-[9px] text-muted">{s.t}</span>
            </div>
          ))}
        </div>
      </div>
      <label className="block space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-muted">LSTM forget gate (fₜ)</span>
          <span className="font-mono font-semibold">{forgetGate.toFixed(2)}</span>
        </div>
        <input type="range" min={0.4} max={0.99} step={0.01} value={forgetGate} onChange={(e) => setForgetGate(Number(e.target.value))} className="w-full accent-blue-700" />
      </label>
      <div className="flex justify-center gap-4 text-[11px]">
        <span className="text-orange-700 dark:text-orange-400">■ Plain RNN (fades fast)</span>
        <span className="text-accent dark:text-accent-light">■ LSTM cell highway</span>
      </div>
    </div>
  );
}
