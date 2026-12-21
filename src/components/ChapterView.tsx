import { lazy, Suspense } from 'react';
import type { ChapterSpec, LabId } from '../types/chapter';
import type { AlgoMeta, CatalogEntry } from '../types/module';
import { CHAPTER_VISUAL_GUIDES } from '../data/visualGlossary';
import { CodeBlock } from './CodeBlock';
import { FormulaDecoder } from './FormulaDecoder';
import { InteractiveQuiz } from './InteractiveQuiz';
import { MathFlowStrip } from './MathFlowStrip';
import { MathTex } from './MathTex';
import { ModuleShell } from './ModuleShell';
import { OpenCourseNotes } from './OpenCourseNotes';
import { ProofCard } from './ProofCard';
import { PythonExercise } from './PythonExercise';
import { SourceList } from './SourceList';
import { TheoryDeepDive } from './TheoryDeepDive';
import { TheoryMasterclass } from './TheoryMasterclass';
import { VisualTermSection } from './VisualTermCard';
import { WorkedExample } from './WorkedExample';

const RegressionRegularizationLab = lazy(() =>
  import('../labs/RegressionRegularizationLab').then((m) => ({
    default: m.RegressionRegularizationLab,
  }))
);
const ClassificationMarginLab = lazy(() =>
  import('../labs/ClassificationMarginLab').then((m) => ({
    default: m.ClassificationMarginLab,
  }))
);
const TreesBoostingLab = lazy(() =>
  import('../labs/TreesBoostingLab').then((m) => ({ default: m.TreesBoostingLab }))
);
const UnsupervisedClusterLab = lazy(() =>
  import('../labs/UnsupervisedClusterLab').then((m) => ({ default: m.UnsupervisedClusterLab }))
);
const NeuralLayerLab = lazy(() =>
  import('../labs/NeuralLayerLab').then((m) => ({ default: m.NeuralLayerLab }))
);
const AttentionVisionLab = lazy(() =>
  import('../labs/AttentionVisionLab').then((m) => ({ default: m.AttentionVisionLab }))
);
const DiffusionFlowLab = lazy(() =>
  import('../labs/DiffusionFlowLab').then((m) => ({ default: m.DiffusionFlowLab }))
);
const SsmMemoryLab = lazy(() =>
  import('../labs/SsmMemoryLab').then((m) => ({ default: m.SsmMemoryLab }))
);
const KanSplineLab = lazy(() =>
  import('../labs/KanSplineLab').then((m) => ({ default: m.KanSplineLab }))
);
const WorldModelRlLab = lazy(() =>
  import('../labs/WorldModelRlLab').then((m) => ({ default: m.WorldModelRlLab }))
);

function renderLab(labId: LabId) {
  switch (labId) {
    case 'ols':
      return <RegressionRegularizationLab mode="ols" />;
    case 'regularization':
      return <RegressionRegularizationLab mode="regularization" />;
    case 'logistic':
      return <ClassificationMarginLab mode="logistic" />;
    case 'svm':
      return <ClassificationMarginLab mode="svm" />;
    case 'trees':
      return <TreesBoostingLab mode="trees" />;
    case 'boosting':
      return <TreesBoostingLab mode="boosting" />;
    case 'unsupervised':
      return <UnsupervisedClusterLab />;
    case 'mlp':
      return <NeuralLayerLab mode="mlp" />;
    case 'norm':
      return <NeuralLayerLab mode="norm" />;
    case 'cnn':
      return <NeuralLayerLab mode="cnn" />;
    case 'resnet':
      return <NeuralLayerLab mode="resnet" />;
    case 'rnn':
      return <NeuralLayerLab mode="rnn" />;
    case 'transformer':
      return <AttentionVisionLab mode="transformer" />;
    case 'vit':
      return <AttentionVisionLab mode="vit" />;
    case 'swin':
      return <AttentionVisionLab mode="swin" />;
    case 'nsa':
      return <AttentionVisionLab mode="nsa" />;
    case 'vae-gan':
      return <DiffusionFlowLab mode="vae-gan" />;
    case 'ddpm':
      return <DiffusionFlowLab mode="ddpm" />;
    case 'ddim-cfg':
      return <DiffusionFlowLab mode="ddim-cfg" />;
    case 'dit':
      return <DiffusionFlowLab mode="dit" />;
    case 'flow':
      return <DiffusionFlowLab mode="flow" />;
    case 'meanflow':
      return <DiffusionFlowLab mode="meanflow" />;
    case 'swin-dit':
      return <DiffusionFlowLab mode="swin-dit" />;
    case 'llada':
      return <DiffusionFlowLab mode="llada" />;
    case 'lora-moe':
      return <SsmMemoryLab mode="lora-moe" />;
    case 'mamba':
      return <SsmMemoryLab mode="mamba" />;
    case 'mamba2':
      return <SsmMemoryLab mode="mamba2" />;
    case 'deltanet':
      return <SsmMemoryLab mode="deltanet" />;
    case 'mamba3':
      return <SsmMemoryLab mode="mamba3" />;
    case 'titans':
      return <SsmMemoryLab mode="titans" />;
    case 'kan':
      return <KanSplineLab />;
    case 'jepa':
      return <WorldModelRlLab mode="jepa" />;
    case 'grpo':
      return <WorldModelRlLab mode="grpo" />;
    case 'frontier':
      return <WorldModelRlLab mode="frontier" />;
  }
}

export function ChapterView({ entry, spec }: { entry: CatalogEntry; spec: ChapterSpec }) {
  const guide = CHAPTER_VISUAL_GUIDES[spec.slug];
  const meta: AlgoMeta = {
    id: entry.id,
    slug: entry.slug,
    title: entry.title,
    shortTitle: entry.shortTitle,
    stage: entry.stage,
    year: entry.year,
    lastResearched: entry.lastUpdated,
    tags: entry.tags,
    difficulty: entry.difficulty,
    prerequisites: entry.prerequisites,
    lineageParentIds: entry.lineageParentIds,
    summary: entry.summary,
    sources: entry.sources,
    hasInteractiveLab: true,
  };

  return (
    <ModuleShell
      meta={meta}
      sandbox={
        <Suspense
          fallback={
            <div className="flex h-48 items-center justify-center text-xs text-muted">
              Loading interactive diagram…
            </div>
          }
        >
          {renderLab(spec.labId)}
        </Suspense>
      }
      intuitionTab={
        <div className="prose-editorial space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
            {spec.storyHeading}
          </h2>
          {spec.storyParagraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {guide && <VisualTermSection terms={guide.terms} />}
          <MathFlowStrip steps={spec.mathFlow} />
          <div className="rounded-xl border border-line bg-subtle/60 p-4 text-sm dark:border-night-line dark:bg-night-subtle/50">
            <div className="mb-1.5 font-semibold text-ink dark:text-white">
              Try this on the left
            </div>
            <ul className="list-disc space-y-1 pl-5 text-zinc-700 dark:text-slate-300">
              {spec.tryThis.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <OpenCourseNotes slug={spec.slug} variant="compact" />
        </div>
      }
      mathTab={
        <div className="space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
              The math, decoded step by step
            </h2>
          </div>

          {spec.keyEquations.map((eq, i) => (
            <div key={i}>
              {eq.label && (
                <div className="mb-1 text-xs font-semibold text-muted dark:text-slate-400">
                  {eq.label}
                </div>
              )}
              <MathTex display tex={eq.tex} />
            </div>
          ))}

          {guide && <TheoryDeepDive pieces={guide.theoryWhy} />}

          <FormulaDecoder rows={spec.formulaRows} />

          <TheoryMasterclass stage={entry.stage} slug={spec.slug} />

          <WorkedExample
            title={spec.workedExample.title}
            subtitle={spec.workedExample.subtitle}
            steps={spec.workedExample.steps.map((s) => ({
              label: s.label,
              detail: <span>{s.detail}</span>,
            }))}
            takeaway={spec.workedExample.takeaway}
          />

          <ProofCard
            id={`${spec.slug}-proof`}
            title={spec.proof.title}
            subtitle={spec.proof.subtitle}
          >
            <p>{spec.proof.body}</p>
            {spec.proof.tex && <MathTex display tex={spec.proof.tex} />}
          </ProofCard>

          <InteractiveQuiz questions={spec.quiz} />
        </div>
      }
      lineageTab={
        <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
          <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
            Why it was invented &amp; where it&apos;s used
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-3.5 dark:border-orange-900/50 dark:bg-orange-950/20">
              <div className="mb-1 text-xs font-semibold text-orange-800 dark:text-orange-300">
                What older methods struggled with
              </div>
              <p className="text-xs leading-relaxed">{spec.lineageComparison.parentBottleneck}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <div className="mb-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                The key breakthrough
              </div>
              <p className="text-xs leading-relaxed">{spec.lineageComparison.keyInnovation}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-1.5 font-semibold text-ink dark:text-white">Real-world uses</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {spec.lineageComparison.applications.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-1.5 font-semibold text-ink dark:text-white">Common gotchas</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {spec.lineageComparison.pitfalls.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      }
      codeTab={
        <div className="space-y-5">
          <PythonExercise slug={spec.slug} />
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink dark:text-white">
              Reference PyTorch code
            </h2>
            <p className="mt-1 text-xs text-muted dark:text-slate-400">
              See how the exact same math looks inside real PyTorch projects.
            </p>
          </div>
          <CodeBlock code={spec.codePy} filename={spec.codeFilename} />
          <OpenCourseNotes slug={spec.slug} variant="full" />
          <div>
            <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-white">
              Verified books &amp; papers
            </h3>
            <SourceList sources={entry.sources} />
          </div>
        </div>
      }
    />
  );
}
