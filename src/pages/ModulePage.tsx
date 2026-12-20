import { ArrowLeft } from 'lucide-react';
import { lazy, Suspense, useEffect, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChapterView } from '../components/ChapterView';
import { loadChapterSpec } from '../data/chapters';
import { getLazyModule, getModuleBySlug } from '../lib/registry';
import type { ChapterSpec } from '../types/chapter';

// Cache React.lazy wrappers per slug so route transitions never recreate lazy types.
const lazyCache = new Map<string, LazyExoticComponent<ComponentType>>();

function getCachedLazyModule(slug: string): LazyExoticComponent<ComponentType> | null {
  const existing = lazyCache.get(slug);
  if (existing) return existing;
  const loader = getLazyModule(slug);
  if (!loader) return null;
  const comp = lazy(loader);
  lazyCache.set(slug, comp);
  return comp;
}

export function ModulePage() {
  const { slug } = useParams<{ slug: string }>();
  const entry = slug ? getModuleBySlug(slug) : undefined;
  const LazyComponent = slug ? getCachedLazyModule(slug) : null;

  const [spec, setSpec] = useState<ChapterSpec | null>(null);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!entry || LazyComponent) {
      setSpec(null);
      setLoadedSlug(null);
      return;
    }
    let cancelled = false;
    loadChapterSpec(entry.stage, entry.slug)
      .then((res) => {
        if (!cancelled) {
          setSpec(res);
          setLoadedSlug(entry.slug);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSpec(null);
          setLoadedSlug(entry.slug);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [entry, LazyComponent]);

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
        key={entry.slug}
        fallback={
          <div className="mx-auto max-w-5xl px-6 py-20 text-center text-sm text-muted dark:text-slate-400">
            Loading <strong>{entry.title}</strong>…
          </div>
        }
      >
        <LazyComponent key={entry.slug} />
      </Suspense>
    );
  }

  if (loadedSlug !== entry.slug || !spec) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-20 text-center text-sm text-muted dark:text-slate-400">
        Loading interactive chapter <strong>{entry.title}</strong>…
      </div>
    );
  }

  return <ChapterView key={entry.slug} entry={entry} spec={spec} />;
}
