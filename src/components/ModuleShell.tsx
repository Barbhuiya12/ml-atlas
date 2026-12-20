import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Code2,
  GitBranch,
  Lightbulb,
  Sigma,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/progressContext';
import { STAGE_INFO, getDownstreamModules, getModuleById } from '../lib/registry';
import type { AlgoMeta } from '../types/module';
import { SymbolLinkProvider } from './MathTex';

export type LessonTab = 'intuition' | 'math' | 'lineage' | 'code';

const TABS: { id: LessonTab; label: string; icon: typeof Lightbulb }[] = [
  { id: 'intuition', label: 'Intuition', icon: Lightbulb },
  { id: 'math', label: 'Math & Proofs', icon: Sigma },
  { id: 'lineage', label: 'Lineage', icon: GitBranch },
  { id: 'code', label: 'Code & Sources', icon: Code2 },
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

  const prereqs = meta.prerequisites.map(getModuleById).filter(Boolean);
  const downstream = getDownstreamModules(meta.id, 'prereq').slice(0, 4);

  const tabContent: Record<LessonTab, ReactNode> = {
    intuition: intuitionTab,
    math: mathTab,
    lineage: lineageTab,
    code: codeTab,
  };

  return (
    <SymbolLinkProvider>
      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        {/* Module Header */}
        <header className="mb-5 flex flex-col gap-3 border-b border-line pb-4 dark:border-night-line sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium text-white"
                style={{ backgroundColor: stageInfo.color }}
              >
                {stageInfo.shortLabel}
              </span>
              <span className="rounded-full border border-line px-2 py-0.5 capitalize text-muted dark:border-night-line dark:text-slate-400">
                {meta.difficulty}
              </span>
              <span className="font-mono text-muted dark:text-slate-400">{meta.year}</span>
              <span className="text-muted dark:text-slate-500">·</span>
              <span className="text-muted dark:text-slate-400">
                Researched {meta.lastResearched}
              </span>
            </div>
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink dark:text-slate-50 sm:text-3xl">
              {meta.title}
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-muted dark:text-slate-400">{meta.summary}</p>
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
              {isBookmarked ? 'Saved' : 'Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => toggleComplete(meta.slug)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isComplete
                  ? 'border-teal-600 bg-teal-600 text-white hover:bg-teal-700'
                  : 'border-line bg-surface text-zinc-700 hover:border-teal-500 hover:text-teal-700 dark:border-night-line dark:bg-night-surface dark:text-slate-300 dark:hover:text-teal-300'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isComplete ? 'Completed' : 'Mark Complete'}
            </button>
          </div>
        </header>

        {/* Split Desktop View: Left Sticky Sandbox | Right 4-Tab Lesson */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <section
            aria-label="Interactive Sandbox"
            className="lg:sticky lg:top-[76px] lg:col-span-6 xl:col-span-6"
          >
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm dark:border-night-line dark:bg-night-surface">
              {sandbox}
            </div>
          </section>

          <section aria-label="Lesson Content" className="lg:col-span-6 xl:col-span-6">
            {/* 4-Tab Bar */}
            <nav
              aria-label="Lesson Tabs"
              className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-subtle/60 p-1 dark:border-night-line dark:bg-night-subtle/70"
            >
              {TABS.map(({ id, label, icon: Icon }, i) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition ${
                      active
                        ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
                        : 'text-muted hover:text-ink dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{i + 1}. </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Tab Body */}
            <article className="rounded-2xl border border-line bg-surface p-5 shadow-sm dark:border-night-line dark:bg-night-surface sm:p-6">
              {tabContent[tab]}
            </article>

            {/* Footer Navigation: Prerequisites & Next */}
            <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-subtle/40 px-4 py-3 text-xs dark:border-night-line dark:bg-night-subtle/40">
              <div className="flex flex-wrap items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-muted dark:text-slate-400" />
                <span className="font-medium text-muted dark:text-slate-400">Prerequisites:</span>
                {prereqs.length === 0 ? (
                  <span className="text-muted dark:text-slate-500">None (entry point)</span>
                ) : (
                  prereqs.map((p) =>
                    p ? (
                      <Link
                        key={p.id}
                        to={`/algo/${p.slug}`}
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-0.5 text-ink hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-surface dark:text-slate-200 dark:hover:border-accent-light"
                      >
                        <ArrowLeft className="h-3 w-3" />
                        {p.shortTitle}
                      </Link>
                    ) : null
                  )
                )}
              </div>
              {downstream.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-muted dark:text-slate-400">Unlocks:</span>
                  {downstream.slice(0, 2).map((d) => (
                    <Link
                      key={d.id}
                      to={`/algo/${d.slug}`}
                      className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-0.5 text-ink hover:border-accent hover:text-accent dark:border-night-line dark:bg-night-surface dark:text-slate-200 dark:hover:border-accent-light"
                    >
                      {d.shortTitle}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              )}
            </footer>
          </section>
        </div>
      </div>
    </SymbolLinkProvider>
  );
}
