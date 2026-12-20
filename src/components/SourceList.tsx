import { BookOpen, ExternalLink, FileCode2, FileText } from 'lucide-react';
import type { SourceRef } from '../types/module';

export function SourceList({ sources }: { sources: SourceRef[] }) {
  return (
    <div className="space-y-2.5">
      {sources.map((src, i) => {
        const Icon =
          src.kind === 'book' ? BookOpen : src.kind === 'paper' ? FileText : FileCode2;
        return (
          <a
            key={`${src.title}-${i}`}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5 transition hover:border-accent/50 hover:bg-subtle/40 dark:border-night-line dark:bg-night-surface dark:hover:border-accent-light/50 dark:hover:bg-night-subtle/50"
          >
            <div className="mt-0.5 rounded-lg bg-subtle p-1.5 text-accent dark:bg-night-subtle dark:text-accent-light">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-ink group-hover:text-accent dark:text-slate-100 dark:group-hover:text-accent-light">
                  {src.title}
                </span>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted opacity-60 group-hover:opacity-100 dark:text-slate-400" />
              </div>
              <div className="mt-0.5 text-xs text-muted dark:text-slate-400">
                {[src.authors, src.year, src.venueOrPublisher].filter(Boolean).join(' · ')}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {src.sectionOrChapter && (
                  <span className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:bg-night-subtle dark:text-slate-300">
                    {src.sectionOrChapter}
                  </span>
                )}
                {src.arxivId && (
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    arXiv:{src.arxivId}
                    {src.version ?? ''}
                  </span>
                )}
              </div>
            </div>
          </a>
        );
      })}
    </div>
  );
}
