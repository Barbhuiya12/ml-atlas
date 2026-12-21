import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/progressContext';
import { getCatalogByStage } from '../lib/registry';
import type { StageNumber } from '../types/module';

function SvdMini() {
  return (
    <svg viewBox="0 0 260 116" className="h-28 w-full rounded-xl bg-subtle/70 dark:bg-night-subtle">
      <line x1="130" y1="10" x2="130" y2="106" stroke="currentColor" className="text-stone-300 dark:text-slate-700" />
      <line x1="28" y1="58" x2="232" y2="58" stroke="currentColor" className="text-stone-300 dark:text-slate-700" />
      <circle cx="130" cy="58" r="28" fill="none" stroke="currentColor" className="text-stone-400 dark:text-slate-500" strokeDasharray="3 3" />
      <ellipse cx="130" cy="58" rx="58" ry="23" transform="rotate(-18 130 58)" fill="#1d4ed8" fillOpacity="0.1" stroke="#1d4ed8" strokeWidth="2" />
      <line x1="130" y1="58" x2="182" y2="41" stroke="#1d4ed8" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="182" cy="41" r="4" fill="#1d4ed8" stroke="#fff" strokeWidth="1.4" />
      <line x1="130" y1="58" x2="122" y2="36" stroke="#ea580c" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="122" cy="36" r="4" fill="#ea580c" stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}

function AutogradMini() {
  return (
    <svg viewBox="0 0 260 116" className="h-28 w-full rounded-xl bg-subtle/70 dark:bg-night-subtle">
      <path d="M 62 40 Q 95 22 112 40" fill="none" stroke="#1d4ed8" strokeWidth="1.6" strokeOpacity="0.7" />
      <path d="M 148 40 Q 170 22 198 40" fill="none" stroke="#1d4ed8" strokeWidth="1.6" strokeOpacity="0.7" />
      <path d="M 198 76 Q 170 94 148 76" fill="none" stroke="#ea580c" strokeWidth="1.8" strokeDasharray="4 3" />
      <path d="M 112 76 Q 90 94 62 76" fill="none" stroke="#ea580c" strokeWidth="1.8" strokeDasharray="4 3" />
      {[
        { x: 42, label: 'w', stroke: '#1d4ed8' },
        { x: 130, label: 'w·x', stroke: '#047857' },
        { x: 218, label: 'Error', stroke: '#ea580c' },
      ].map((n) => (
        <g key={n.label}>
          <rect x={n.x - 24} y={40} width="48" height="36" rx="8" className="fill-white dark:fill-slate-800" stroke={n.stroke} strokeWidth="1.8" />
          <text x={n.x} y={62} textAnchor="middle" fontSize="11" fontWeight="600" className="fill-zinc-900 dark:fill-slate-100" fontFamily="Inter, sans-serif">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function BayesMini() {
  return (
    <svg viewBox="0 0 260 116" className="h-28 w-full rounded-xl bg-subtle/70 dark:bg-night-subtle">
      <line x1="26" y1="92" x2="234" y2="92" stroke="currentColor" className="text-stone-300 dark:text-slate-700" />
      <path d="M 32 92 Q 80 90 105 42 Q 124 8 144 42 Q 170 90 228 92" fill="#1d4ed8" fillOpacity="0.12" stroke="#1d4ed8" strokeWidth="2.2" />
      <path d="M 48 92 Q 110 90 148 56 Q 176 34 202 58 Q 220 88 232 92" fill="none" stroke="#ea580c" strokeWidth="2" strokeDasharray="4 3" />
    </svg>
  );
}

function EntropyMini() {
  const bars = [
    { x: 46, h: 66, c: '#ea580c' },
    { x: 96, h: 40, c: '#78716c' },
    { x: 146, h: 24, c: '#1d4ed8' },
    { x: 196, h: 24, c: '#047857' },
  ];
  return (
    <svg viewBox="0 0 260 116" className="h-28 w-full rounded-xl bg-subtle/70 dark:bg-night-subtle">
      <line x1="28" y1="92" x2="232" y2="92" stroke="currentColor" className="text-stone-300 dark:text-slate-700" />
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={92 - b.h} width="26" height={b.h} rx="5" fill={b.c} fillOpacity="0.85" />
      ))}
    </svg>
  );
}

function OptimMini() {
  return (
    <svg viewBox="0 0 260 116" className="h-28 w-full rounded-xl bg-subtle/70 dark:bg-night-subtle">
      <ellipse cx="185" cy="58" rx="60" ry="36" fill="none" stroke="currentColor" className="text-stone-300 dark:text-slate-700" />
      <ellipse cx="185" cy="58" rx="34" ry="20" fill="none" stroke="currentColor" className="text-stone-300 dark:text-slate-700" />
      <circle cx="185" cy="58" r="4.5" fill="#047857" />
      <polyline points="42,32 68,80 96,38 128,74 156,48 185,58" fill="none" stroke="#78716c" strokeWidth="1.8" strokeOpacity="0.8" />
      <path d="M 42 32 Q 110 34 185 58" fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
      <circle cx="42" cy="32" r="4" fill="#ea580c" stroke="#fff" strokeWidth="1.2" />
    </svg>
  );
}

const FEATURED_LESSONS: {
  slug: string;
  label: string;
  time: string;
  title: string;
  desc: string;
  art: ReactNode;
}[] = [
  {
    slug: 'linear-algebra-svd',
    label: 'Lesson 1',
    time: '~10 min',
    title: 'How Matrices Move Space (and SVD)',
    desc: 'Drag arrows to stretch and tilt space, build right angles, and compress matrices with real worked examples.',
    art: <SvdMini />,
  },
  {
    slug: 'matrix-calculus-autograd',
    label: 'Lesson 2',
    time: '~12 min',
    title: 'How Models Learn: Gradients & Autograd',
    desc: 'Walk backward through a live math graph and explore downhill slopes and 3D bowl shapes.',
    art: <AutogradMini />,
  },
  {
    slug: 'probability-gaussians-bayes',
    label: 'Lesson 3',
    time: '~10 min',
    title: "Probability, Bell Curves & Bayes' Rule",
    desc: 'See the 100-person medical test paradox, tilt 2D bell curves, and compare MLE vs MAP coin flips.',
    art: <BayesMini />,
  },
  {
    slug: 'information-theory-kl',
    label: 'Lesson 4',
    time: '~8 min',
    title: 'Measuring Surprise: Entropy & KL',
    desc: 'Measure surprise in bits with a weather game and watch cross-entropy punish overconfident mistakes.',
    art: <EntropyMini />,
  },
  {
    slug: 'optimization-sgd-adamw',
    label: 'Lesson 5',
    time: '~10 min',
    title: 'Finding the Bottom: SGD, Momentum & AdamW',
    desc: 'Race four optimizers across a narrow canyon and shape a live warmup + cosine learning rate curve.',
    art: <OptimMini />,
  },
];

export function HomePage() {
  const { progress } = useApp();
  const grouped = getCatalogByStage();
  const [activeStage, setActiveStage] = useState<StageNumber>(0);

  const selectedGroup = grouped.find((g) => g.info.stage === activeStage) ?? grouped[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
      {/* Warm, Simple Book-Cover Hero */}
      <section className="max-w-2xl">
        <h1 className="font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-ink dark:text-white sm:text-5xl">
          Machine learning, explained visually.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted dark:text-slate-300 sm:text-lg">
          Play with an interactive diagram on the left and read a clear, plain-English walkthrough
          with real worked numbers on the right. Go chapter by chapter from Core Math all the way
          to modern AI.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            to="/algo/linear-algebra-svd"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Start Lesson 1
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/dag"
            className="text-sm font-medium text-ink underline decoration-stone-300 underline-offset-4 transition hover:text-accent hover:decoration-accent dark:text-slate-200 dark:decoration-slate-600"
          >
            See how all topics connect
          </Link>
          <Link
            to="/courses"
            className="text-sm font-medium text-ink underline decoration-stone-300 underline-offset-4 transition hover:text-accent hover:decoration-accent dark:text-slate-200 dark:decoration-slate-600"
          >
            Browse 36 open courses
          </Link>
        </div>
      </section>

      {/* Complete Stage 0 Interactive Lessons */}
      <section className="mt-14">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
            Start Here — Stage 0: Core Math
          </h2>
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            All 39 interactive lessons live
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_LESSONS.map((lesson) => {
            const done = progress.completedModules.includes(lesson.slug);
            return (
              <Link
                key={lesson.slug}
                to={`/algo/${lesson.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-4 transition hover:border-stone-400 hover:shadow-md dark:border-night-line dark:bg-night-surface dark:hover:border-slate-500"
              >
                {lesson.art}
                <div className="mt-3.5 flex items-center gap-2 text-xs text-muted dark:text-slate-400">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {lesson.label}
                  </span>
                  <span>{lesson.time}</span>
                  {done && (
                    <span className="ml-auto inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-ink group-hover:text-accent dark:text-white dark:group-hover:text-accent-light">
                  {lesson.title}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted dark:text-slate-300">
                  {lesson.desc}
                </p>
                <div className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-accent dark:text-accent-light">
                  Open lesson
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Calm, Scannable Syllabus */}
      <section className="mt-16 border-t border-line pt-12 dark:border-night-line">
        <div className="mb-5">
          <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
            Full Syllabus
          </h2>
          <p className="mt-1 text-sm text-muted dark:text-slate-400">
            All 39 chapters are live — each with an interactive diagram, step-by-step math flow,
            math by hand, and a playable quiz.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-1.5 border-b border-line pb-3 dark:border-night-line">
          {grouped.map(({ info }) => {
            const active = activeStage === info.stage;
            return (
              <button
                key={info.stage}
                type="button"
                onClick={() => setActiveStage(info.stage)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-ink text-white dark:bg-white dark:text-ink'
                    : 'text-muted hover:bg-subtle hover:text-ink dark:text-slate-400 dark:hover:bg-night-subtle dark:hover:text-white'
                }`}
              >
                {info.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-line bg-surface dark:border-night-line dark:bg-night-surface">
          <div className="border-b border-line px-5 py-3.5 dark:border-night-line">
            <div className="text-sm font-semibold text-ink dark:text-white">
              {selectedGroup.info.label}
            </div>
            <div className="text-xs text-muted dark:text-slate-400">
              {selectedGroup.info.description}
            </div>
          </div>
          <ul className="divide-y divide-line/80 dark:divide-night-line">
            {selectedGroup.items.map((item, idx) => (
              <li key={item.id}>
                <Link
                  to={`/algo/${item.slug}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-subtle/60 dark:hover:bg-night-subtle/50"
                >
                  <div className="flex min-w-0 items-baseline gap-3">
                    <span className="w-5 shrink-0 font-mono text-xs text-muted dark:text-slate-500">
                      {idx + 1}.
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm ${
                          item.hasInteractiveLab
                            ? 'font-semibold text-ink dark:text-white'
                            : 'font-medium text-zinc-700 dark:text-slate-300'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-muted dark:text-slate-400">
                        {item.summary}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    {item.hasInteractiveLab ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                        Open
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted/80 dark:text-slate-500">
                        Coming soon
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
