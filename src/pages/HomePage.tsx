import { ArrowRight, BookOpen, CheckCircle2, Clock, GitFork, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/progressContext';
import { CATALOG, STAGE_INFO } from '../lib/registry';
import type { StageNumber } from '../types/module';

export function HomePage() {
  const { progress } = useApp();
  const [stageFilter, setStageFilter] = useState<'all' | StageNumber>('all');
  const [onlyLive, setOnlyLive] = useState(false);

  const liveCount = useMemo(() => CATALOG.filter((m) => m.hasInteractiveLab).length, []);
  const filtered = useMemo(
    () =>
      CATALOG.filter((m) => {
        if (stageFilter !== 'all' && m.stage !== stageFilter) return false;
        if (onlyLive && !m.hasInteractiveLab) return false;
        return true;
      }),
    [stageFilter, onlyLive]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Hero */}
      <section className="mb-10 rounded-3xl border border-line bg-surface p-6 shadow-sm dark:border-night-line dark:bg-night-surface sm:p-10">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Textbook Foundations → Frontier Architectures
        </div>
        <h1 className="mt-4 max-w-3xl font-serif text-3xl font-semibold tracking-tight text-ink dark:text-slate-50 sm:text-5xl">
          An interactive visual &amp; mathematical atlas of modern machine learning.
        </h1>
        <p className="prose-editorial mt-4 max-w-2xl text-muted dark:text-slate-300">
          Explore real-time browser simulations paired with rigorous derivations, tensor-shape
          annotations, paper lineage diffs, and line-by-line PyTorch reference code—spanning
          linear algebra and classical ML through Transformers, Swin, Diffusion, Flow Matching,
          SSMs, and reasoning RL.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/algo/linear-algebra-svd"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-800 dark:bg-accent-light dark:text-slate-950 dark:hover:bg-indigo-400"
          >
            <BookOpen className="h-4 w-4" />
            Start Stage 0: Linear Algebra &amp; SVD
          </Link>
          <Link
            to="/dag"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium text-ink transition hover:border-accent/50 dark:border-night-line dark:bg-night-subtle dark:text-slate-100"
          >
            <GitFork className="h-4 w-4" />
            Explore Lineage DAG
          </Link>
        </div>

        {/* Summary Metrics */}
        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-line pt-6 dark:border-night-line sm:grid-cols-4">
          <div>
            <div className="font-mono text-2xl font-semibold text-ink dark:text-white">
              {CATALOG.length}
            </div>
            <div className="text-xs text-muted dark:text-slate-400">Planned Curriculum Modules</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-teal-600 dark:text-teal-400">
              {liveCount}
            </div>
            <div className="text-xs text-muted dark:text-slate-400">Interactive Labs Live</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-accent dark:text-accent-light">
              {progress.completedModules.length}
            </div>
            <div className="text-xs text-muted dark:text-slate-400">Marked Complete by You</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-ink dark:text-white">7</div>
            <div className="text-xs text-muted dark:text-slate-400">Stages (Math → 2026+)</div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              stageFilter === 'all'
                ? 'bg-ink text-white dark:bg-white dark:text-ink'
                : 'border border-line bg-surface text-muted hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-300'
            }`}
          >
            All Stages
          </button>
          {([0, 1, 2, 3, 4, 5, 6] as StageNumber[]).map((st) => {
            const info = STAGE_INFO[st];
            const active = stageFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'text-white shadow-xs'
                    : 'border border-line bg-surface text-muted hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-300'
                }`}
                style={active ? { backgroundColor: info.color } : undefined}
              >
                <span
                  className={`h-2 w-2 rounded-full ${active ? 'bg-white' : ''}`}
                  style={!active ? { backgroundColor: info.color } : undefined}
                />
                {info.shortLabel}
              </button>
            );
          })}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted dark:text-slate-300">
          <input
            type="checkbox"
            checked={onlyLive}
            onChange={(e) => setOnlyLive(e.target.checked)}
            className="h-3.5 w-3.5 rounded accent-teal-600"
          />
          Interactive labs only
        </label>
      </section>

      {/* Module Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const stage = STAGE_INFO[item.stage];
          const done = progress.completedModules.includes(item.slug);
          return (
            <Link
              key={item.id}
              to={`/algo/${item.slug}`}
              className={`group flex flex-col rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                item.hasInteractiveLab
                  ? 'border-line bg-surface hover:border-accent/50 dark:border-night-line dark:bg-night-surface dark:hover:border-accent-light/50'
                  : 'border-dashed border-line/90 bg-subtle/25 hover:border-zinc-400 dark:border-night-line dark:bg-night-surface/40'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                <span
                  className="inline-flex items-center gap-1.5 font-semibold"
                  style={{ color: stage.color }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  Stage {item.stage} · {stage.shortLabel}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-muted dark:text-slate-400">
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />}
                  {item.year}
                </span>
              </div>
              <h2 className="font-serif text-lg font-semibold leading-snug text-ink group-hover:text-accent dark:text-slate-100 dark:group-hover:text-accent-light">
                {item.title}
              </h2>
              <p className="mt-1.5 line-clamp-3 flex-1 text-xs leading-relaxed text-muted dark:text-slate-400">
                {item.summary}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3 text-[11px] dark:border-night-line">
                {item.hasInteractiveLab ? (
                  <span className="inline-flex items-center gap-1 font-medium text-teal-700 dark:text-teal-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                    Interactive Lab Live
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-muted dark:text-slate-500">
                    <Clock className="h-3 w-3" />
                    Queued
                  </span>
                )}
                <span className="inline-flex items-center gap-1 font-medium text-muted group-hover:text-accent dark:text-slate-400 dark:group-hover:text-accent-light">
                  Open
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
