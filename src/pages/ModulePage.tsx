import { ArrowLeft } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChapterView } from '../components/ChapterView';
import { loadChapterSpec } from '../data/chapters';
import { getLazyModule, getModuleBySlug } from '../lib/registry';
import type { ChapterSpec } from '../types/chapter';

export function ModulePage() {
  const { slug } = useParams<{ slug: string }>();
  const entry = slug ? getModuleBySlug(slug) : undefined;
  const loader = slug ? getLazyModule(slug) : undefined;

  const LazyComponent = useMemo(() => (loader ? lazy(loader) : null), [loader]);

  const [spec, setSpec] = useState<ChapterSpec | null>(null);
  const [loadingSpec, setLoadingSpec] = useState(false);

  useEffect(() => {
    if (!entry || loader) {
      setSpec(null);
      return;
    }
    let cancelled = false;
    setLoadingSpec(true);
    loadChapterSpec(entry.stage, entry.slug)
      .then((res) => {
        if (!cancelled) {
          setSpec(res);
          setLoadingSpec(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingSpec(false);
      });
    return () => {
      cancelled = true;
    };
  }, [entry, loader]);

  if (!entry) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-serif text-2xl font-semibold">Lesson Not Found</h1>
        <p className="mt-2 text-sm text-muted dark:text-slate-400">
          No chapter matches <code className="font-mono">{slug}</code>.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  if (LazyComponent) {
    return (
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl px-6 py-20 text-center text-sm text-muted dark:text-slate-400">
            Loading <strong>{entry.title}</strong>…
          </div>
        }
      >
        <LazyComponent />
      </Suspense>
    );
  }

  if (loadingSpec || !spec) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-20 text-center text-sm text-muted dark:text-slate-400">
        Loading interactive chapter <strong>{entry.title}</strong>…
      </div>
    );
  }

  return <ChapterView entry={entry} spec={spec} />;
}
