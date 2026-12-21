import { AlertTriangle, BookOpenCheck, CheckCircle2, Cpu, ListOrdered, Sparkles, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { loadCompleteTheory } from '../data/theory';
import type { StageNumber } from '../types/module';
import type { CompleteTheory } from '../types/theory';
import { MathTex } from './MathTex';

export function TheoryMasterclass({ stage, slug }: { stage: StageNumber; slug: string }) {
  const [theory, setTheory] = useState<CompleteTheory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadCompleteTheory(stage, slug)
      .then((data) => {
        if (active) {
          setTheory(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setTheory(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [stage, slug]);

  if (loading) {
    return (
      <div className="rounded-xl border border-line bg-subtle/40 px-4 py-6 text-center text-xs text-muted dark:border-night-line dark:bg-night-subtle/40">
        Loading complete theory manual…
      </div>
    );
  }

  if (!theory) return null;

  return (
    <article className="space-y-6 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_3px_rgba(24,24,27,0.04)] dark:border-night-line dark:bg-night-surface">
      {/* Header */}
      <header className="border-b border-line pb-4 dark:border-night-line">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent dark:bg-blue-950/60 dark:text-accent-light">
          <BookOpenCheck className="h-3.5 w-3.5" />
          Complete Self-Contained Theory
        </div>
        <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-ink dark:text-white">
          {theory.headline}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-muted dark:text-slate-400">
          {theory.prerequisitesNote}
        </p>
      </header>

      {/* 1. Core Assumptions */}
      <section className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-ink dark:text-slate-200">
          1. Core Assumptions &amp; Setting
        </h4>
        <ul className="space-y-1.5 rounded-xl border border-line/80 bg-subtle/40 p-3.5 text-xs leading-relaxed text-zinc-700 dark:border-night-line dark:bg-night-subtle/40 dark:text-slate-300">
          {theory.assumptions.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="font-mono text-[11px] font-semibold text-accent dark:text-accent-light">
                A{i + 1}.
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Deep Theory Sections */}
      <section className="space-y-5">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-ink dark:text-slate-200">
          2. Full Theory &amp; Mathematical Framework
        </h4>
        {theory.coreSections.map((sec) => (
          <div
            key={sec.heading}
            className="space-y-2.5 border-l-2 border-accent/40 pl-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300"
          >
            <h5 className="font-serif text-base font-semibold text-ink dark:text-white">
              {sec.heading}
            </h5>
            <p className="text-xs font-medium text-accent dark:text-accent-light">{sec.summary}</p>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx} className="text-[13px] leading-relaxed">
                {p}
              </p>
            ))}
            {sec.equations && sec.equations.length > 0 && (
              <div className="space-y-2 pt-1">
                {sec.equations.map((eq, idx) => (
                  <div key={idx}>
                    {eq.label && (
                      <div className="mb-0.5 text-[11px] font-semibold text-muted dark:text-slate-400">
                        {eq.label}
                      </div>
                    )}
                    <MathTex display tex={eq.tex} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* 3. Full Step-by-Step Derivation */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent dark:text-accent-light" />
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink dark:text-slate-200">
            3. {theory.fullDerivation.title}
          </h4>
        </div>
        <p className="text-xs text-muted dark:text-slate-400">
          <span className="font-semibold text-ink dark:text-slate-200">Goal:</span>{' '}
          {theory.fullDerivation.goal}
        </p>
        <ol className="space-y-3">
          {theory.fullDerivation.steps.map((step, i) => (
            <li
              key={step.title}
              className="rounded-xl border border-line bg-subtle/35 p-3.5 text-xs leading-relaxed dark:border-night-line dark:bg-night-subtle/35"
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="font-semibold text-ink dark:text-white">{step.title}</span>
              </div>
              <p className="text-zinc-700 dark:text-slate-300">{step.explanation}</p>
              {step.tex && (
                <div className="mt-2">
                  <MathTex display tex={step.tex} />
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Exact Algorithm Procedure */}
      <section className="overflow-hidden rounded-xl border border-line dark:border-night-line">
        <div className="flex items-center gap-2 border-b border-line bg-subtle/60 px-4 py-2.5 text-xs font-semibold text-ink dark:border-night-line dark:bg-night-subtle/60 dark:text-slate-100">
          <ListOrdered className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          4. Algorithm: {theory.algorithmSteps.title}
        </div>
        <div className="space-y-2.5 p-4 text-xs leading-relaxed">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-subtle/50 px-3 py-2 dark:bg-night-subtle/50">
              <span className="font-semibold text-ink dark:text-white">Inputs: </span>
              <span className="font-mono text-[11px] text-zinc-700 dark:text-slate-300">
                {theory.algorithmSteps.inputs}
              </span>
            </div>
            <div className="rounded-lg bg-subtle/50 px-3 py-2 dark:bg-night-subtle/50">
              <span className="font-semibold text-ink dark:text-white">Outputs: </span>
              <span className="font-mono text-[11px] text-zinc-700 dark:text-slate-300">
                {theory.algorithmSteps.outputs}
              </span>
            </div>
          </div>
          <ol className="list-decimal space-y-1.5 pl-5 text-zinc-700 dark:text-slate-300">
            {theory.algorithmSteps.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Complexity & Guarantees */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-accent dark:text-accent-light" />
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink dark:text-slate-200">
            5. Complexity &amp; Theoretical Guarantees
          </h4>
        </div>
        <div className="overflow-x-auto rounded-xl border border-line dark:border-night-line">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-subtle/50 text-[10.5px] uppercase tracking-wide text-muted dark:border-night-line dark:bg-night-subtle/50 dark:text-slate-400">
              <tr>
                <th className="px-3.5 py-2 font-medium">Property</th>
                <th className="px-3.5 py-2 font-medium">Bound / Guarantee</th>
                <th className="px-3.5 py-2 font-medium">What It Means</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 dark:divide-night-line">
              {theory.complexityAndGuarantees.map((row) => (
                <tr key={row.metric}>
                  <td className="whitespace-nowrap px-3.5 py-2 font-semibold text-ink dark:text-slate-100">
                    {row.metric}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2 font-mono text-[11px] text-accent dark:text-accent-light">
                    {row.value}
                  </td>
                  <td className="px-3.5 py-2 text-zinc-700 dark:text-slate-300">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Hyperparameter Tuning Guide */}
      <section className="space-y-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-ink dark:text-slate-200">
          6. Practical Hyperparameter Guide
        </h4>
        <div className="overflow-x-auto rounded-xl border border-line dark:border-night-line">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-subtle/50 text-[10.5px] uppercase tracking-wide text-muted dark:border-night-line dark:bg-night-subtle/50 dark:text-slate-400">
              <tr>
                <th className="px-3.5 py-2 font-medium">Knob</th>
                <th className="px-3.5 py-2 font-medium">Typical</th>
                <th className="px-3.5 py-2 font-medium">If Too Low</th>
                <th className="px-3.5 py-2 font-medium">If Too High</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 dark:divide-night-line">
              {theory.hyperparameters.map((hp) => (
                <tr key={hp.name}>
                  <td className="whitespace-nowrap px-3.5 py-2 font-semibold text-ink dark:text-slate-100">
                    {hp.name}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    {hp.typical}
                  </td>
                  <td className="px-3.5 py-2 text-zinc-700 dark:text-slate-300">{hp.tooLow}</td>
                  <td className="px-3.5 py-2 text-zinc-700 dark:text-slate-300">{hp.tooHigh}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 7. Failure Modes, Edge Cases & Fixes */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink dark:text-slate-200">
            7. Edge Cases, Failure Modes &amp; Exact Fixes
          </h4>
        </div>
        <div className="space-y-2.5">
          {theory.edgeCases.map((ec) => (
            <div
              key={ec.problem}
              className="rounded-xl border border-orange-200/80 bg-orange-50/40 p-3.5 text-xs leading-relaxed dark:border-orange-900/50 dark:bg-orange-950/20"
            >
              <div className="font-semibold text-orange-900 dark:text-orange-300">{ec.problem}</div>
              <p className="mt-1 text-zinc-700 dark:text-slate-300">
                <span className="font-semibold">Why it happens:</span> {ec.cause}
              </p>
              <p className="mt-1 text-zinc-700 dark:text-slate-300">
                <span className="font-semibold text-emerald-800 dark:text-emerald-400">Fix:</span>{' '}
                {ec.fix}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Common Misconceptions */}
      <section className="space-y-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-ink dark:text-slate-200">
          8. Common Misconceptions Cleared Up
        </h4>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {theory.misconceptions.map((m) => (
            <div
              key={m.myth}
              className="space-y-1.5 rounded-xl border border-line bg-subtle/35 p-3.5 text-xs leading-relaxed dark:border-night-line dark:bg-night-subtle/35"
            >
              <div className="flex items-start gap-1.5 text-orange-800 dark:text-orange-300">
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  <span className="font-semibold">Myth:</span> {m.myth}
                </span>
              </div>
              <div className="flex items-start gap-1.5 text-zinc-700 dark:text-slate-300">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>
                  <span className="font-semibold text-ink dark:text-white">Fact:</span> {m.reality}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
