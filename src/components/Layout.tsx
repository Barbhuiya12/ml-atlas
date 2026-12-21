import { CheckCircle2, Menu, Moon, PanelLeftClose, Search, Sun } from 'lucide-react';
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
      {/* Clean Minimal Top Bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm dark:border-night-line dark:bg-night/95">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Open learning path menu"
              className="rounded-lg p-1.5 text-muted transition hover:bg-subtle hover:text-ink dark:text-slate-300 dark:hover:bg-night-subtle"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4.5 w-4.5" />
              ) : (
                <Menu className="h-4.5 w-4.5" />
              )}
            </button>

            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink font-serif text-sm font-semibold text-white dark:bg-white dark:text-ink">
                M
              </span>
              <span className="font-serif text-[19px] font-semibold tracking-tight">ML Atlas</span>
            </Link>

            <nav className="ml-4 hidden items-center gap-5 md:flex">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive
                      ? 'font-medium text-accent dark:text-accent-light'
                      : 'text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/dag"
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive
                      ? 'font-medium text-accent dark:text-accent-light'
                      : 'text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white'
                  }`
                }
              >
                Learning Map
              </NavLink>
              <NavLink
                to="/courses"
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive
                      ? 'font-medium text-accent dark:text-accent-light'
                      : 'text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white'
                  }`
                }
              >
                Open Courses
              </NavLink>
              <NavLink
                to="/whats-new"
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive
                      ? 'font-medium text-accent dark:text-accent-light'
                      : 'text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white'
                  }`
                }
              >
                New Papers
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search lessons"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-muted transition hover:border-stone-400 hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-400 dark:hover:text-white"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="rounded-lg border border-line bg-surface p-1.5 text-muted transition hover:border-stone-400 hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-300 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Learning Path Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/25 backdrop-blur-[1px]"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] w-72 overflow-y-auto border-r border-line bg-surface p-5 shadow-lg transition-transform duration-200 dark:border-night-line dark:bg-night-surface ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-5 border-b border-line pb-4 dark:border-night-line">
          <div className="text-sm font-semibold text-ink dark:text-white">Learning Path</div>
          <p className="mt-1 text-xs text-muted dark:text-slate-400">
            {liveCount} interactive lessons ready · {progress.completedModules.length} finished by you
          </p>
        </div>

        <div className="mb-5 flex flex-wrap gap-2 md:hidden">
          <Link to="/" className="flex-1 rounded-lg bg-subtle px-2 py-1.5 text-center text-xs font-medium dark:bg-night-subtle">
            Home
          </Link>
          <Link to="/dag" className="flex-1 rounded-lg bg-subtle px-2 py-1.5 text-center text-xs font-medium dark:bg-night-subtle">
            Map
          </Link>
          <Link to="/courses" className="flex-1 rounded-lg bg-subtle px-2 py-1.5 text-center text-xs font-medium dark:bg-night-subtle">
            Courses
          </Link>
          <Link to="/whats-new" className="flex-1 rounded-lg bg-subtle px-2 py-1.5 text-center text-xs font-medium dark:bg-night-subtle">
            Papers
          </Link>
        </div>

        <div className="space-y-5">
          {grouped.map(({ info, items }) => (
            <div key={info.stage}>
              <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-ink dark:text-slate-200">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: info.color }} />
                {info.shortLabel}
              </div>
              <ul className="space-y-0.5 pl-4">
                {items.map((item) => {
                  const userDone = progress.completedModules.includes(item.slug);
                  return (
                    <li key={item.id}>
                      <NavLink
                        to={`/algo/${item.slug}`}
                        className={({ isActive }) =>
                          `flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs transition ${
                            isActive
                              ? 'bg-blue-50 font-medium text-accent dark:bg-blue-950/50 dark:text-accent-light'
                              : item.hasInteractiveLab
                              ? 'text-ink hover:bg-subtle dark:text-slate-200 dark:hover:bg-night-subtle'
                              : 'text-muted hover:bg-subtle/60 hover:text-ink dark:text-slate-400 dark:hover:bg-night-subtle'
                          }`
                        }
                      >
                        <span className="truncate">{item.shortTitle}</span>
                        <span className="flex shrink-0 items-center gap-1">
                          {userDone ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : item.hasInteractiveLab ? (
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                          ) : null}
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

      {/* Quiet Editorial Footer */}
      <footer className="mt-16 border-t border-line py-6 text-xs text-muted dark:border-night-line dark:text-slate-400">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6">
          <span>ML Atlas — Open interactive guide to machine learning</span>
          <a
            href="https://github.com/Barbhuiya12/ml-atlas"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink dark:hover:text-white"
          >
            Source on GitHub
          </a>
        </div>
      </footer>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
