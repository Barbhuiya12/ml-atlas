import { ArrowRight, ExternalLink, Newspaper, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { PaperFeedItem } from '../types/module';

interface FeedResponse {
  updatedAt: string;
  source?: string;
  papers: PaperFeedItem[];
}

export function WhatsNewPage() {
  const [feed, setFeed] = useState<FeedResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const base = import.meta.env.BASE_URL || '/';
    fetch(`${base}latest-papers.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<FeedResponse>;
      })
      .then(setFeed)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load paper feed')
      );
  }, []);

  const categories = useMemo(() => {
    if (!feed) return ['all'];
    const set = new Set<string>();
    feed.papers.forEach((p) => p.categories.forEach((c) => set.add(c)));
    return ['all', ...Array.from(set).sort()];
  }, [feed]);

  const filtered = useMemo(() => {
    if (!feed) return [];
    const q = query.trim().toLowerCase();
    return feed.papers.filter((p) => {
      if (category !== 'all' && !p.categories.includes(category)) return false;
      if (!q) return true;
      return `${p.title} ${p.authors.join(' ')} ${p.summary} ${p.arxivId}`
        .toLowerCase()
        .includes(q);
    });
  }, [feed, query, category]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent dark:text-accent-light">
            <Newspaper className="h-3.5 w-3.5" />
            Frontier Paper Tracker
          </div>
          <h1 className="font-serif text-3xl font-semibold text-ink dark:text-slate-50">
            What&apos;s New in ML Architectures
          </h1>
          <p className="mt-1 text-sm text-muted dark:text-slate-400">
            Metadata-only index linking directly to arXiv abstracts and HTML papers. Updated
            weekly via a rate-limit-compliant GitHub Actions watcher.
          </p>
        </div>
        {feed && (
          <div className="rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-[11px] text-muted dark:border-night-line dark:bg-night-surface dark:text-slate-400">
            Updated {feed.updatedAt.slice(0, 10)} · {feed.papers.length} papers
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, author, keyword, or arXiv ID…"
            className="w-full rounded-xl border border-line bg-surface py-2 pl-9 pr-3 text-sm focus:border-accent focus:outline-none dark:border-night-line dark:bg-night-surface"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-xs transition ${
                category === cat
                  ? 'bg-accent text-white dark:bg-accent-light dark:text-slate-950'
                  : 'border border-line bg-surface text-muted hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
          Failed to load paper feed: {error}
        </div>
      )}

      {!feed && !error && (
        <div className="py-16 text-center text-sm text-muted">Loading latest papers…</div>
      )}

      <div className="space-y-3">
        {filtered.map((paper) => (
          <article
            key={paper.id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-xs transition hover:border-accent/40 dark:border-night-line dark:bg-night-surface"
          >
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                arXiv:{paper.arxivId}
                {paper.version ?? ''}
              </span>
              <span className="font-mono text-muted dark:text-slate-400">{paper.published}</span>
              {paper.categories.map((cat) => (
                <span
                  key={cat}
                  className="rounded border border-line px-1.5 py-0.5 font-mono text-muted dark:border-night-line dark:text-slate-400"
                >
                  {cat}
                </span>
              ))}
            </div>
            <h2 className="mt-2 font-serif text-xl font-semibold text-ink dark:text-slate-50">
              {paper.title}
            </h2>
            <p className="mt-1 text-xs text-muted dark:text-slate-400">
              {paper.authors.join(', ')}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
              {paper.summary}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium">
              <a
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent hover:underline dark:text-accent-light"
              >
                Abstract <ExternalLink className="h-3 w-3" />
              </a>
              {paper.htmlUrl && (
                <a
                  href={paper.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-teal-700 hover:underline dark:text-teal-400"
                >
                  HTML Version <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {paper.relatedSlug && (
                <Link
                  to={`/algo/${paper.relatedSlug}`}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-ink hover:border-accent hover:text-accent dark:border-night-line dark:text-slate-200"
                >
                  Curriculum Entry
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
