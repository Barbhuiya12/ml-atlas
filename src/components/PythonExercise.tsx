import {
  CheckCircle2,
  Eye,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PYTHON_EXERCISES } from '../data/pythonExercises';
import { runPythonExercise, type PythonRunResult } from '../lib/pyodideRunner';

const SOLVED_KEY = 'ml-atlas:py-solved:v1';

function loadSolved(): Set<string> {
  try {
    const raw = localStorage.getItem(SOLVED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((v) => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveSolved(slug: string): void {
  try {
    const set = loadSolved();
    set.add(slug);
    localStorage.setItem(SOLVED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function PythonExercise({ slug }: { slug: string }) {
  const spec = PYTHON_EXERCISES[slug];
  const [code, setCode] = useState(spec?.starterCode ?? '');
  const [showHint, setShowHint] = useState(false);
  const [running, setRunning] = useState(false);
  const [loadingRuntime, setLoadingRuntime] = useState(false);
  const [result, setResult] = useState<PythonRunResult | null>(null);
  const [solved, setSolved] = useState(() => loadSolved().has(slug));

  useEffect(() => {
    if (!spec) return;
    setCode(spec.starterCode);
    setShowHint(false);
    setResult(null);
    setSolved(loadSolved().has(slug));
  }, [slug, spec]);

  if (!spec) return null;

  const handleRun = async () => {
    setRunning(true);
    setLoadingRuntime(true);
    setResult(null);
    try {
      const res = await runPythonExercise(code, spec.tests);
      setResult(res);
      if (res.allPassed) {
        saveSolved(slug);
        setSolved(true);
      }
    } catch (err) {
      setResult({
        stdout: '',
        results: [],
        allPassed: false,
        error: err instanceof Error ? err.message : 'Unable to start Python runtime.',
      });
    } finally {
      setLoadingRuntime(false);
      setRunning(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = start + 4;
        target.selectionEnd = start + 4;
      });
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
    }
  };

  const passedCount = result ? result.results.filter((r) => r.passed).length : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-blue-200/80 bg-blue-50/30 dark:border-blue-900/50 dark:bg-blue-950/15">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-blue-200/60 bg-blue-50/70 px-4 py-3 dark:border-blue-900/40 dark:bg-blue-950/35">
        <div className="flex items-start gap-2.5">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-accent dark:text-accent-light" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-ink dark:text-white">
                Try It in Python: {spec.title}
              </span>
              {solved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Solved
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-zinc-700 dark:text-slate-300">
              {spec.prompt}
            </p>
          </div>
        </div>
      </div>

      {/* Code Editor */}
      <div className="p-3.5 space-y-3">
        <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#0f172a]">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3 py-1.5 text-[11px] font-mono text-slate-400">
            <span>exercise.py · runs in your browser (Python)</span>
            <span className="hidden sm:inline">Ctrl/⌘ + Enter to run</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            rows={Math.max(6, code.split('\n').length + 1)}
            aria-label={`Python exercise editor for ${spec.title}`}
            className="w-full resize-y bg-transparent p-3.5 font-mono text-[12.5px] leading-relaxed text-slate-100 focus:outline-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={running}
            onClick={() => void handleRun()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {running ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {running ? (loadingRuntime ? 'Running Python…' : 'Checking…') : 'Run & Check'}
          </button>

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50/70 px-2.5 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {showHint ? 'Hide Hint' : 'Hint'}
          </button>

          <button
            type="button"
            onClick={() => {
              setCode(spec.solutionCode);
              setResult(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-stone-400 dark:border-night-line dark:bg-night-surface dark:text-slate-200"
          >
            <Eye className="h-3.5 w-3.5" />
            Show Solution
          </button>

          <button
            type="button"
            onClick={() => {
              setCode(spec.starterCode);
              setResult(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* Hint */}
        {showHint && (
          <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs leading-relaxed text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <strong>Hint:</strong> {spec.hint}
          </div>
        )}

        {/* Test Results & Output */}
        {result && (
          <div className="space-y-2.5 rounded-xl border border-line bg-surface p-3.5 text-xs dark:border-night-line dark:bg-night-surface">
            {result.error && (
              <div className="rounded-lg bg-rose-50 px-3 py-2 font-mono text-[11.5px] text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                {result.error}
              </div>
            )}

            {result.results.length > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink dark:text-white">
                    Checks: {passedCount} / {result.results.length} passed
                  </span>
                  {result.allPassed && (
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      All checks passed!
                    </span>
                  )}
                </div>
                <ul className="space-y-1.5">
                  {result.results.map((r, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 ${
                        r.passed
                          ? 'bg-emerald-50/80 text-emerald-900 dark:bg-emerald-950/35 dark:text-emerald-200'
                          : 'bg-rose-50/80 text-rose-900 dark:bg-rose-950/35 dark:text-rose-200'
                      }`}
                    >
                      {r.passed ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-medium">{r.name}</div>
                        {r.detail && (
                          <div className="mt-0.5 font-mono text-[11px] opacity-90">{r.detail}</div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {result.stdout.trim() && (
              <div className="rounded-lg bg-slate-900 px-3 py-2 font-mono text-[11px] text-slate-100">
                <div className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">
                  Printed Output
                </div>
                <pre className="whitespace-pre-wrap">{result.stdout}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
