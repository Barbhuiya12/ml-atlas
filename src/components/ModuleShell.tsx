import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Code2,
  Compass,
  Lightbulb,
  Sigma,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/progressContext';
import { CATALOG, STAGE_INFO } from '../lib/registry';
import type { AlgoMeta } from '../types/module';
import { SymbolLinkProvider } from './MathTex';

export type LessonTab = 'intuition' | 'math' | 'lineage' | 'code';

const TABS: { id: LessonTab; label: string; icon: typeof Lightbulb }[] = [
  { id: 'intuition', label: 'Visual Story', icon: Lightbulb },
  { id: 'math', label: 'Step-by-Step Math', icon: Sigma },
  { id: 'lineage', label: "Where It's Used", icon: Compass },
  { id: 'code', label: 'Python Lab & Books', icon: Code2 },
];

interface ModuleShellProps {
  meta: AlgoMeta;
  sandbox: ReactNode;
  intuitionTab: ReactNode;
  mathTab: ReactNode;
  lineageTab: ReactNode;
  codeTab: ReactNode;
}

export function ModuleShell({
  meta,
  sandbox,
  intuitionTab,
  mathTab,
  lineageTab,
  codeTab,
}: ModuleShellProps) {
  const [tab, setTab] = useState<LessonTab>('intuition');
  const { progress, toggleComplete, toggleBookmark } = useApp();
  const isComplete = progress.completedModules.includes(meta.slug);
  const isBookmarked = progress.bookmarks.includes(meta.slug);
  const stageInfo = STAGE_INFO[meta.stage];

  useEffect(() => {
    setTab('intuition');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [meta.slug]);

  const currentIdx = CATALOG.findIndex((m) => m.slug === meta.slug);
  const prevChapter = currentIdx > 0 ? CATALOG[currentIdx - 1] : undefined;
  const nextChapter =
    currentIdx >= 0 && currentIdx < CATALOG.length - 1 ? CATALOG[currentIdx + 1] : undefined;

  const tabContent: Record<LessonTab, ReactNode> = {
    intuition: intuitionTab,
    math: mathTab,
    lineage: lineageTab,
    code: codeTab,
  };

  return (
    <SymbolLinkProvider>
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <header className="mb-6 flex flex-col gap-3 border-b border-line pb-5 dark:border-night-line sm:flex-row sm:items-end sm:justify-between">
          <div>
            <nav className="mb-2 flex items-center gap-1.5 text-xs text-muted dark:text-slate-400">
              <Link to="/" className="hover:text-ink dark:hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span>{stageInfo.label}</span>
            </nav>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink dark:text-white sm:text-[34px]">
              {meta.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted dark:text-slate-300">
              {meta.summary}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(meta.slug)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isBookmarked
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'border-line bg-surface text-zinc-700 hover:bg-subtle dark:border-night-line dark:bg-night-surface dark:text-slate-300 dark:hover:bg-night-subtle'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              {isBookmarked ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => toggleComplete(meta.slug)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isComplete
                  ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'border-line bg-surface text-zinc-700 hover:border-emerald-600 hover:text-emerald-700 dark:border-night-line dark:bg-night-surface dark:text-slate-300 dark:hover:text-emerald-300'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isComplete ? 'Done' : 'Mark done'}
            </button>
          </div>
        </header>

        {/* Split Desktop View: Left Sticky Interactive Diagram | Right Clear Lesson */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
          <section
            aria-label="Interactive Diagram"
            className="lg:sticky lg:top-[76px] lg:col-span-6"
          >
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs dark:border-night-line dark:bg-night-surface sm:p-5">
              {sandbox}
            </div>
          </section>

          <section aria-label="Lesson Guide" className="lg:col-span-6">
            {/* Simple Underline Tab Bar */}
            <nav
              aria-label="Lesson sections"
              className="mb-5 flex gap-1 overflow-x-auto border-b border-line dark:border-night-line"
            >
              {TABS.map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`-mb-px inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition sm:text-[13px] ${
                      active
                        ? 'border-accent text-accent dark:border-accent-light dark:text-accent-light'
                        : 'border-transparent text-muted hover:text-ink dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            <article className="rounded-2xl border border-line bg-surface p-5 shadow-xs dark:border-night-line dark:bg-night-surface sm:p-7">
              {tabContent[tab]}
            </article>

            {/* Clear Sequential Previous / Next Chapter Navigation */}
            <footer className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {prevChapter ? (
                <Link
                  to={`/algo/${prevChapter.slug}`}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-left transition hover:border-stone-400 hover:shadow-xs dark:border-night-line dark:bg-night-surface dark:hover:border-slate-500"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:-translate-x-0.5 dark:text-slate-400" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-muted dark:text-slate-400">
                      Previous · Lesson {currentIdx}
                    </div>
                    <div className="truncate text-sm font-medium text-ink dark:text-slate-100">
                      {prevChapter.shortTitle}
                    </div>
                  </div>
                </Link>
              ) : (
                <Link
                  to="/"
                  className="group flex items-center gap-3 rounded-xl border border-line bg-subtle/40 px-4 py-3 text-left transition hover:border-stone-400 dark:border-night-line dark:bg-night-subtle/40"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-muted dark:text-slate-400" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-muted dark:text-slate-400">Back to</div>
                    <div className="truncate text-sm font-medium text-ink dark:text-slate-100">
                      All Lessons
                    </div>
                  </div>
                </Link>
              )}

              {nextChapter ? (
                <Link
                  to={`/algo/${nextChapter.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-accent bg-accent px-4 py-3 text-right text-white shadow-xs transition hover:bg-blue-800 dark:border-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] text-blue-100">
                      Next Chapter · Lesson {currentIdx + 2}
                      {nextChapter.hasInteractiveLab ? '' : ' (Preview)'}
                    </div>
                    <div className="truncate text-sm font-semibold">{nextChapter.shortTitle}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : null}
            </footer>
          </section>
        </div>
      </div>
    </SymbolLinkProvider>
  );
}
