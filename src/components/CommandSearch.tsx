import { ArrowRight, CheckCircle2, Clock, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATALOG, STAGE_INFO } from '../lib/registry';

interface CommandSearchProps {
  open: boolean;
  onClose: () => void;
}

export function CommandSearch({ open, onClose }: CommandSearchProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATALOG.slice(0, 12);
    return CATALOG.filter((item) => {
      const hay = [
        item.title,
        item.shortTitle,
        item.slug,
        item.summary,
        item.tags.join(' '),
        STAGE_INFO[item.stage].label,
        String(item.year),
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((part) => hay.includes(part));
    });
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setSelected(0);
  }, [results.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, Math.max(0, results.length - 1)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((s) => Math.max(0, s - 1));
      } else if (e.key === 'Enter' && results[selected]) {
        e.preventDefault();
        navigate(`/algo/${results[selected].slug}`);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, navigate, results, selected]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl dark:border-night-line dark:bg-night-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3 dark:border-night-line">
          <Search className="h-4 w-4 shrink-0 text-muted dark:text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search algorithms, theorems, tags, or stages…"
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted hover:bg-subtle hover:text-ink dark:text-slate-400 dark:hover:bg-night-subtle"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-muted dark:text-slate-400">
              No matching modules found.
            </li>
          ) : (
            results.map((item, idx) => {
              const stage = STAGE_INFO[item.stage];
              const active = idx === selected;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelected(idx)}
                    onClick={() => {
                      navigate(`/algo/${item.slug}`);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      active
                        ? 'bg-accent/10 text-ink dark:bg-accent-light/15 dark:text-white'
                        : 'text-zinc-700 hover:bg-subtle dark:text-slate-300 dark:hover:bg-night-subtle'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">{item.title}</span>
                        {item.hasInteractiveLab ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted dark:text-slate-400">
                        <span style={{ color: stage.color }} className="font-medium">
                          {stage.shortLabel}
                        </span>
                        <span>·</span>
                        <span className="font-mono">{item.year}</span>
                        <span>·</span>
                        <span className="truncate">{item.tags.slice(0, 3).join(', ')}</span>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-50" />
                  </button>
                </li>
              );
            })
          )}
        </ul>
        <div className="flex items-center justify-between border-t border-line bg-subtle/40 px-4 py-2 text-[11px] text-muted dark:border-night-line dark:bg-night-subtle/50 dark:text-slate-400">
          <span>↑↓ navigate · ↵ open · esc close</span>
          <span>{results.length} modules</span>
        </div>
      </div>
    </div>
  );
}
