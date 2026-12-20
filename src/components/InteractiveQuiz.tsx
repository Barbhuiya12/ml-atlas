import { CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useState } from 'react';

export interface QuizQuestion {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export function InteractiveQuiz({
  title = 'Test your understanding',
  questions,
}: {
  title?: string;
  questions: QuizQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.answerIndex ? 1 : 0),
    0
  );

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/35 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/15">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
          <Sparkles className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          {title}
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200 dark:bg-night-surface dark:text-emerald-300 dark:ring-emerald-900">
            Score: {correctCount} / {questions.length}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-white px-2 py-0.5 text-[11px] font-medium text-muted hover:text-ink dark:border-night-line dark:bg-night-surface dark:text-slate-300"
            >
              <RotateCcw className="h-3 w-3" />
              Try again
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const picked = answers[qIdx];
          const isAnswered = picked !== undefined;
          const isRight = picked === q.answerIndex;

          return (
            <div
              key={qIdx}
              className="rounded-lg border border-line/80 bg-surface p-3.5 dark:border-night-line dark:bg-night-surface"
            >
              <div className="mb-2.5 text-sm font-medium leading-snug text-ink dark:text-slate-100">
                {qIdx + 1}. {q.prompt}
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = picked === optIdx;
                  const correctOpt = optIdx === q.answerIndex;
                  let style =
                    'border-line bg-paper text-zinc-700 hover:border-accent hover:text-ink dark:border-night-line dark:bg-night-subtle dark:text-slate-300';
                  if (isAnswered) {
                    if (correctOpt) {
                      style =
                        'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
                    } else if (chosen) {
                      style =
                        'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
                    } else {
                      style =
                        'border-line/60 bg-subtle/30 text-muted opacity-70 dark:border-night-line dark:bg-night-subtle/30';
                    }
                  }
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${style}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && correctOpt && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      )}
                      {isAnswered && chosen && !correctOpt && (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>
              {isAnswered && (
                <div
                  className={`mt-2.5 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    isRight
                      ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                  }`}
                >
                  <strong>{isRight ? 'Nice!' : 'Good try — here’s why:'}</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
