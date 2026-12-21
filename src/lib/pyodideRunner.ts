export interface ExerciseTestCase {
  name: string;
  assertCode: string;
}

export interface ExerciseTestResult {
  name: string;
  passed: boolean;
  detail?: string;
}

export interface PythonRunResult {
  stdout: string;
  results: ExerciseTestResult[];
  allPassed: boolean;
  error?: string;
}

interface PyodideLike {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, value: unknown) => void;
    delete: (key: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideLike>;
  }
}

const PYODIDE_VERSION = 'v0.28.0';
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/${PYODIDE_VERSION}/full/`;

let pyodidePromise: Promise<PyodideLike> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.loadPyodide) {
        resolve();
      } else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load Pyodide')), {
          once: true,
        });
      }
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Python runtime from CDN.'));
    document.head.appendChild(script);
  });
}

export function getPyodide(): Promise<PyodideLike> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await loadScript(`${PYODIDE_BASE}pyodide.js`);
      if (!window.loadPyodide) {
        throw new Error('Pyodide failed to initialize.');
      }
      return window.loadPyodide({ indexURL: PYODIDE_BASE });
    })().catch((err) => {
      pyodidePromise = null;
      throw err;
    });
  }
  return pyodidePromise;
}

export function isPyodideReady(): boolean {
  return pyodidePromise !== null;
}

const HARNESS = `
import io, json, math, sys, traceback

def __run_ml_atlas_exercise(user_code, tests_json):
    buf = io.StringIO()
    old_stdout = sys.stdout
    sys.stdout = buf
    ns = {"math": math}
    results = []
    top_error = None
    try:
        exec(user_code, ns)
    except Exception as exc:
        top_error = f"{type(exc).__name__}: {exc}"
    finally:
        sys.stdout = old_stdout

    tests = json.loads(tests_json)
    if top_error is None:
        for tc in tests:
            try:
                exec(tc["assertCode"], ns)
                results.append({"name": tc["name"], "passed": True})
            except AssertionError as exc:
                msg = str(exc) or "Assertion failed"
                results.append({"name": tc["name"], "passed": False, "detail": msg})
            except Exception as exc:
                results.append({
                    "name": tc["name"],
                    "passed": False,
                    "detail": f"{type(exc).__name__}: {exc}",
                })
    else:
        for tc in tests:
            results.append({"name": tc["name"], "passed": False, "detail": "Fix syntax/runtime error above"})

    return json.dumps({
        "stdout": buf.getvalue(),
        "results": results,
        "allPassed": top_error is None and len(results) > 0 and all(r["passed"] for r in results),
        "error": top_error,
    })
`;

let harnessInstalled = false;

export async function runPythonExercise(
  userCode: string,
  tests: ExerciseTestCase[]
): Promise<PythonRunResult> {
  const py = await getPyodide();
  if (!harnessInstalled) {
    await py.runPythonAsync(HARNESS);
    harnessInstalled = true;
  }

  py.globals.set('__ml_atlas_user_code', userCode);
  py.globals.set('__ml_atlas_tests_json', JSON.stringify(tests));
  try {
    const raw = await py.runPythonAsync(
      '__run_ml_atlas_exercise(__ml_atlas_user_code, __ml_atlas_tests_json)'
    );
    return JSON.parse(String(raw)) as PythonRunResult;
  } finally {
    py.globals.delete('__ml_atlas_user_code');
    py.globals.delete('__ml_atlas_tests_json');
  }
}
