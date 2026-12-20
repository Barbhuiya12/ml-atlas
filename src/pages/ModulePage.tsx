import { ArrowLeft, ArrowRight, Clock, GitBranch } from 'lucide-react';
import { lazy, Suspense, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SourceList } from '../components/SourceList';
import {
  STAGE_INFO,
  getDownstreamModules,
  getLazyModule,
  getModuleById,
  getModuleBySlug,
} from '../lib/registry';

export function ModulePage() {
  const { slug } = useParams<{ slug: string }>();
  const entry = slug ? getModuleBySlug(slug) : undefined;
  const loader = slug ? getLazyModule(slug) : undefined;

  const LazyComponent = useMemo(() => (loader ? lazy(loader) : null), [loader]);

  if (!entry) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold">Module Not Found</h1>
        <p className="mt-2 text-sm text-muted dark:text-slate-400">
          No curriculum entry matches <code className="font-mono">{slug}</code>.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Curriculum
        </Link>
      </div>
    );
  }

  if (LazyComponent) {
    return (
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl px-6 py-20 text-center text-sm text-muted dark:text-slate-400">
            Loading interactive lab for <strong>{entry.title}</strong>…
          </div>
        }
      >
        <LazyComponent />
      </Suspense>
    );
  }

  // Structured, honest preview card for queued modules (no placeholder/fake lab).
  const stage = STAGE_INFO[entry.stage];
  const prereqs = entry.prerequisites.map(getModuleById).filter(Boolean);
  const parents = entry.lineageParentIds.map(getModuleById).filter(Boolean);
  const downstream = getDownstreamModules(entry.id, 'prereq');

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-accent dark:text-slate-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Curriculum
      </Link>

      <div className="rounded-2xl border border-dashed border-line bg-surface p-6 shadow-sm dark:border-night-line dark:bg-night-surface sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <span
            className="rounded-full px-2.5 py-0.5 font-medium text-white"
            style={{ backgroundColor: stage.color }}
          >
            {stage.label}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            <Clock className="h-3 w-3" />
            Queued · Status: {entry.status}
          </span>
          <span className="font-mono text-muted dark:text-slate-400">{entry.year}</span>
        </div>

        <h1 className="font-serif text-3xl font-semibold text-ink dark:text-slate-50">
          {entry.title}
        </h1>
        <p className="prose-editorial mt-3 text-zinc-700 dark:text-slate-300">{entry.summary}</p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-line pt-6 dark:border-night-line sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted dark:text-slate-400">
              Prerequisites
            </h2>
            {prereqs.length === 0 ? (
              <p className="text-xs text-muted">None (entry point).</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {prereqs.map((p) =>
                  p ? (
                    <Link
                      key={p.id}
                      to={`/algo/${p.slug}`}
                      className="rounded-lg border border-line bg-subtle/50 px-2.5 py-1 text-xs font-medium hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-subtle"
                    >
                      {p.shortTitle}
                    </Link>
                  ) : null
                )}
              </div>
            )}
          </div>
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted dark:text-slate-400">
              Lineage Parents
            </h2>
            {parents.length === 0 ? (
              <p className="text-xs text-muted">Foundational origin node.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {parents.map((p) =>
                  p ? (
                    <Link
                      key={p.id}
                      to={`/algo/${p.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-subtle/50 px-2.5 py-1 text-xs font-medium hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-subtle"
                    >
                      <GitBranch className="h-3 w-3" />
                      {p.shortTitle}
                    </Link>
                  ) : null
                )}
              </div>
            )}
          </div>
        </div>

        {downstream.length > 0 && (
          <div className="mt-6 border-t border-line pt-5 dark:border-night-line">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted dark:text-slate-400">
              Unlocks Downstream Modules
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {downstream.map((d) => (
                <Link
                  key={d.id}
                  to={`/algo/${d.slug}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-xs hover:border-accent hover:text-accent dark:border-night-line"
                >
                  {d.shortTitle}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-line pt-5 dark:border-night-line">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted dark:text-slate-400">
            Queued Primary Sources
          </h2>
          <SourceList sources={entry.sources} />
        </div>
      </div>
    </div>
  );
}
