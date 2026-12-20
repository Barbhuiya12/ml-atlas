import {
  CheckCircle2,
  Compass,
  GitFork,
  Menu,
  Moon,
  Newspaper,
  PanelLeftClose,
  Search,
  Sun,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../lib/progressContext';
import { CATALOG, getCatalogByStage } from '../lib/registry';
import { CommandSearch } from './CommandSearch';

export function Layout({ children }: { children: ReactNode }) {
  const { theme, toggleTheme, progress } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const grouped = getCatalogByStage();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const liveCount = CATALOG.filter((m) => m.hasInteractiveLab).length;

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink dark:bg-night dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md dark:border-night-line dark:bg-night/90">
        <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle curriculum sidebar"
              className="rounded-lg border border-line p-1.5 text-muted hover:bg-subtle hover:text-ink dark:border-night-line dark:text-slate-300 dark:hover:bg-night-subtle"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
            <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent font-mono text-xs font-bold text-white dark:bg-accent-light">
                ∇
              </span>
              <span className="font-serif text-lg">ML Atlas</span>
            </Link>
            <nav className="ml-3 hidden items-center gap-1 md:flex">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-subtle text-accent dark:bg-night-subtle dark:text-accent-light'
                      : 'text-muted hover:bg-subtle/60 hover:text-ink dark:text-slate-400 dark:hover:text-slate-100'
                  }`
                }
              >
                <Compass className="h-3.5 w-3.5" />
                Curriculum
              </NavLink>
              <NavLink
                to="/dag"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-subtle text-accent dark:bg-night-subtle dark:text-accent-light'
                      : 'text-muted hover:bg-subtle/60 hover:text-ink dark:text-slate-400 dark:hover:text-slate-100'
                  }`
                }
              >
                <GitFork className="h-3.5 w-3.5" />
                Lineage DAG
              </NavLink>
              <NavLink
                to="/whats-new"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-subtle text-accent dark:bg-night-subtle dark:text-accent-light'
                      : 'text-muted hover:bg-subtle/60 hover:text-ink dark:text-slate-400 dark:hover:text-slate-100'
                  }`
                }
              >
                <Newspaper className="h-3.5 w-3.5" />
                What&apos;s New
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-muted transition hover:border-accent/40 hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-400 dark:hover:text-slate-100"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search…</span>
              <kbd className="hidden rounded border border-line px-1 font-mono text-[10px] sm:inline dark:border-night-line">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="rounded-lg border border-line bg-surface p-1.5 text-muted transition hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-300 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Overlay Curriculum Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/35 backdrop-blur-[1px]"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] w-80 overflow-y-auto border-r border-line bg-surface p-4 shadow-xl transition-transform duration-200 dark:border-night-line dark:bg-night-surface ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-4 rounded-xl border border-line bg-subtle/50 p-3 text-xs dark:border-night-line dark:bg-night-subtle/50">
          <div className="flex items-center justify-between font-medium">
            <span>Curriculum Progress</span>
            <span className="font-mono text-accent dark:text-accent-light">
              {progress.completedModules.length}/{CATALOG.length}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-muted dark:text-slate-400">
            {liveCount} interactive labs live · {CATALOG.length - liveCount} queued
          </div>
        </div>

        <div className="mb-4 flex gap-1.5 md:hidden">
          <Link
            to="/"
            className="flex-1 rounded-lg border border-line px-2 py-1.5 text-center text-xs font-medium dark:border-night-line"
          >
            Home
          </Link>
          <Link
            to="/dag"
            className="flex-1 rounded-lg border border-line px-2 py-1.5 text-center text-xs font-medium dark:border-night-line"
          >
            DAG
          </Link>
          <Link
            to="/whats-new"
            className="flex-1 rounded-lg border border-line px-2 py-1.5 text-center text-xs font-medium dark:border-night-line"
          >
            Papers
          </Link>
        </div>

        <div className="space-y-4">
          {grouped.map(({ info, items }) => (
            <div key={info.stage}>
              <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: info.color }}
                />
                Stage {info.stage}: {info.shortLabel}
              </div>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const userDone = progress.completedModules.includes(item.slug);
                  return (
                    <li key={item.id}>
                      <NavLink
                        to={`/algo/${item.slug}`}
                        className={({ isActive }) =>
                          `flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${
                            isActive
                              ? 'bg-accent/10 font-medium text-accent dark:bg-accent-light/15 dark:text-accent-light'
                              : 'text-zinc-700 hover:bg-subtle dark:text-slate-300 dark:hover:bg-night-subtle'
                          }`
                        }
                      >
                        <span className="truncate">{item.shortTitle}</span>
                        <span className="flex shrink-0 items-center gap-1">
                          {userDone && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                          )}
                          {item.hasInteractiveLab ? (
                            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" title="Interactive lab live" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-slate-600" title="Queued" />
                          )}
                        </span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="mt-10 border-t border-line py-5 text-center text-xs text-muted dark:border-night-line dark:text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6">
          <span>ML Atlas · Open-source code (MIT) · Original prose &amp; visuals (CC BY-NC-SA 4.0)</span>
          <a
            href="https://github.com/Barbhuiya12/ml-atlas"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:text-accent dark:hover:text-accent-light"
          >
            github.com/Barbhuiya12/ml-atlas
          </a>
        </div>
      </footer>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
