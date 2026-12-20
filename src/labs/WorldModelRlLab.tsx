import { ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { PaperFeedItem } from '../types/module';

export function WorldModelRlLab({ mode }: { mode: 'jepa' | 'grpo' | 'frontier' }) {
  const [rewards, setRewards] = useState<number[]>([0, 0, 1, 1, 0, 1]);
  const [jepaView, setJepaView] = useState<'latent' | 'pixel'>('latent');
  const [papers, setPapers] = useState<PaperFeedItem[]>([]);

  useEffect(() => {
    if (mode !== 'frontier') return;
    const base = import.meta.env.BASE_URL || '/';
    fetch(`${base}latest-papers.json`)
      .then((r) => r.json() as Promise<{ papers: PaperFeedItem[] }>)
      .then((d) => setPapers(d.papers.slice(0, 6)))
      .catch(() => {});
  }, [mode]);

  const grpo = useMemo(() => {
    const mean = rewards.reduce((a, b) => a + b, 0) / rewards.length;
    const variance = rewards.reduce((s, r) => s + (r - mean) ** 2, 0) / rewards.length;
    const std = Math.sqrt(variance) + 1e-6;
    const advantages = rewards.map((r) => (r - mean) / std);
    return { mean, std, advantages };
  }, [rewards]);

  if (mode === 'jepa') {
    return (
      <div className="space-y-4">
        <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
          <button type="button" onClick={() => setJepaView('pixel')} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${jepaView === 'pixel' ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
            Pixel Prediction (Old)
          </button>
          <button type="button" onClick={() => setJepaView('latent')} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${jepaView === 'latent' ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
            JEPA Latent Prediction
          </button>
        </div>
        <div className="rounded-xl border border-line bg-paper p-4 text-center text-xs dark:border-night-line dark:bg-night">
          {jepaView === 'pixel' ? (
            <div className="space-y-2">
              <div className="font-semibold text-orange-700">Tries to guess every single leaf &amp; water ripple</div>
              <p className="text-muted">Wastes capacity memorizing unpredictable background noise instead of understanding physics.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="font-semibold text-emerald-700">Predicts compact meaning vector sᵧ in latent space</div>
              <p className="text-muted">Ignores random flicker and focuses purely on where objects move — great for robot planning (V-JEPA 2)!</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'grpo') {
    return (
      <div className="space-y-4">
        <div className="space-y-2 rounded-xl border border-line bg-paper p-3.5 dark:border-night-line dark:bg-night">
          <div className="text-[11px] font-medium text-muted">
            Click any attempt to toggle Right (1) vs Wrong (0) — no separate critic model needed!
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {rewards.map((r, i) => {
              const adv = grpo.advantages[i];
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const next = [...rewards];
                    next[i] = r === 1 ? 0 : 1;
                    setRewards(next);
                  }}
                  className={`rounded-xl border p-2 text-center transition ${
                    r === 1
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-orange-300 bg-orange-50 text-orange-900 dark:bg-orange-950/40 dark:text-orange-200'
                  }`}
                >
                  <div className="text-[10px] font-semibold">Try {i + 1}</div>
                  <div className="font-mono text-sm font-bold">{r === 1 ? '✓ 1' : '✗ 0'}</div>
                  <div className="font-mono text-[10px]">
                    A: {adv >= 0 ? `+${adv.toFixed(2)}` : adv.toFixed(2)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Group average (μ)</div>
            <div className="font-semibold">{grpo.mean.toFixed(2)}</div>
          </div>
          <div className="rounded-lg border border-line bg-subtle/40 p-2 dark:border-night-line dark:bg-night-subtle">
            <div className="font-sans text-[10px] text-muted">Spread (σ)</div>
            <div className="font-semibold">{grpo.std.toFixed(2)}</div>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          GRPO compares answers <strong>inside the same group</strong>! Correct answers get positive advantage (boosted); wrong ones get negative advantage (pushed down).
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="text-xs font-medium text-muted">Latest tracked frontier papers</div>
      {papers.length === 0 ? (
        <div className="rounded-xl border border-line bg-paper p-4 text-xs text-muted">Loading paper feed…</div>
      ) : (
        papers.map((p) => (
          <a
            key={p.id}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start justify-between gap-2 rounded-xl border border-line bg-paper p-3 text-xs transition hover:border-accent dark:border-night-line dark:bg-night"
          >
            <div>
              <div className="font-semibold text-ink dark:text-white">{p.title}</div>
              <div className="mt-0.5 font-mono text-[10px] text-muted">{p.published} · arXiv:{p.arxivId}</div>
            </div>
            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
          </a>
        ))
      )}
    </div>
  );
}
