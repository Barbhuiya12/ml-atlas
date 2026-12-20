import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/progressContext';
import { getCatalogByStage } from '../lib/registry';
import type { StageNumber } from '../types/module';

function SvdMiniIllustration() {
  return (
    <svg viewBox="0 0 260 130" className="h-32 w-full rounded-xl bg-subtle/70 dark:bg-night-subtle">
      {/* Subtle axes */}
      <line x1="130" y1="12" x2="130" y2="118" stroke="currentColor" className="text-stone-300 dark:text-slate-700" strokeWidth="1" />
      <line x1="28" y1="65" x2="232" y2="65" stroke="currentColor" className="text-stone-300 dark:text-slate-700" strokeWidth="1" />
      {/* Original unit circle */}
      <circle cx="130" cy="65" r="32" fill="none" stroke="currentColor" className="text-stone-400 dark:text-slate-500" strokeDasharray="3 3" strokeWidth="1.2" />
      {/* Stretched & tilted ellipse */}
      <ellipse
        cx="130"
        cy="65"
        rx="64"
        ry="26"
        transform="rotate(-18 130 65)"
        fill="#1d4ed8"
        fillOpacity="0.1"
        stroke="#1d4ed8"
        strokeWidth="2"
      />
      {/* Arrow 1 */}
      <line x1="130" y1="65" x2="188" y2="46" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="188" cy="46" r="4.5" fill="#1d4ed8" stroke="#fff" strokeWidth="1.5" />
      {/* Arrow 2 */}
      <line x1="130" y1="65" x2="122" y2="41" stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="122" cy="41" r="4.5" fill="#ea580c" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

function AutogradMiniIllustration() {
  return (
    <svg viewBox="0 0 260 130" className="h-32 w-full rounded-xl bg-subtle/70 dark:bg-night-subtle">
      {/* Forward / backward curved hints */}
      <path d="M 62 46 Q 95 26 112 46" fill="none" stroke="#1d4ed8" strokeWidth="1.6" strokeOpacity="0.7" />
      <path d="M 148 46 Q 170 26 198 46" fill="none" stroke="#1d4ed8" strokeWidth="1.6" strokeOpacity="0.7" />
      <path d="M 198 84 Q 170 104 148 84" fill="none" stroke="#ea580c" strokeWidth="1.8" strokeDasharray="4 3" />
      <path d="M 112 84 Q 90 104 62 84" fill="none" stroke="#ea580c" strokeWidth="1.8" strokeDasharray="4 3" />
      {/* Nodes */}
      {[
        { x: 42, label: 'w', sub: '0.8', stroke: '#1d4ed8' },
        { x: 130, label: 'w·x', sub: '0.9', stroke: '#047857' },
        { x: 218, label: 'Error', sub: '0.1', stroke: '#ea580c' },
      ].map((n) => (
        <g key={n.label}>
          <rect
            x={n.x - 24}
            y={46}
            width="48"
            height="38"
            rx="9"
            className="fill-white dark:fill-slate-800"
            stroke={n.stroke}
            strokeWidth="1.8"
          />
          <text
            x={n.x}
            y={63}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            className="fill-zinc-900 dark:fill-slate-100"
            fontFamily="Inter, sans-serif"
          >
            {n.label}
          </text>
          <text
            x={n.x}
            y={77}
            textAnchor="middle"
            fontSize="9"
            className="fill-stone-500 dark:fill-slate-400"
            fontFamily="JetBrains Mono, monospace"
          >
            {n.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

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
          on the right. Go from basic math all the way to Transformers, Diffusion, and modern
          research papers—at your own pace.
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
        </div>
      </section>

      {/* Featured Interactive Lessons */}
      <section className="mt-14">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
            Start Here
          </h2>
          <span className="text-xs text-muted dark:text-slate-400">2 interactive lessons live</span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link
            to="/algo/linear-algebra-svd"
            className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-stone-400 hover:shadow-md dark:border-night-line dark:bg-night-surface dark:hover:border-slate-500"
          >
            <SvdMiniIllustration />
            <div className="mt-4 flex items-center gap-2 text-xs text-muted dark:text-slate-400">
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                Lesson 1
              </span>
              <span>~10 min read</span>
              {progress.completedModules.includes('linear-algebra-svd') && (
                <span className="ml-auto inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Done
                </span>
              )}
            </div>
            <h3 className="mt-2 font-serif text-xl font-semibold text-ink group-hover:text-accent dark:text-white dark:group-hover:text-accent-light">
              How Matrices Move Space (and SVD)
            </h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted dark:text-slate-300">
              Drag arrows to see any matrix stretch, rotate, or squash a circle—then watch how SVD
              breaks every matrix into three simple moves and compresses data.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent dark:text-accent-light">
              Open interactive lesson
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            to="/algo/matrix-calculus-autograd"
            className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-stone-400 hover:shadow-md dark:border-night-line dark:bg-night-surface dark:hover:border-slate-500"
          >
            <AutogradMiniIllustration />
            <div className="mt-4 flex items-center gap-2 text-xs text-muted dark:text-slate-400">
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                Lesson 2
              </span>
              <span>~12 min read</span>
              {progress.completedModules.includes('matrix-calculus-autograd') && (
                <span className="ml-auto inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Done
                </span>
              )}
            </div>
            <h3 className="mt-2 font-serif text-xl font-semibold text-ink group-hover:text-accent dark:text-white dark:group-hover:text-accent-light">
              How Models Learn: Gradients &amp; Autograd
            </h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted dark:text-slate-300">
              Step backward through a live math graph to see how a network blames each weight for
              its error, and explore slopes and bowl shapes in 2D and 3D.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent dark:text-accent-light">
              Open interactive lesson
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        </div>
      </section>

      {/* Calm, Scannable Syllabus */}
      <section className="mt-16 border-t border-line pt-12 dark:border-night-line">
        <div className="mb-5">
          <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
            Full Syllabus
          </h2>
          <p className="mt-1 text-sm text-muted dark:text-slate-400">
            Every chapter builds gently on the one before it. More interactive lessons are being
            added stage by stage.
          </p>
        </div>

        {/* Stage Tabs */}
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

        {/* Clean Syllabus Rows */}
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
