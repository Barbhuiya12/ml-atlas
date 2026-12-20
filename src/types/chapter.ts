import type { FormulaRow } from '../components/FormulaDecoder';
import type { QuizQuestion } from '../components/InteractiveQuiz';
import type { MathFlowStep } from '../components/MathFlowStrip';

export type LabId =
  | 'ols'
  | 'regularization'
  | 'logistic'
  | 'svm'
  | 'trees'
  | 'boosting'
  | 'unsupervised'
  | 'mlp'
  | 'norm'
  | 'cnn'
  | 'resnet'
  | 'rnn'
  | 'transformer'
  | 'vit'
  | 'swin'
  | 'nsa'
  | 'vae-gan'
  | 'ddpm'
  | 'ddim-cfg'
  | 'dit'
  | 'flow'
  | 'meanflow'
  | 'swin-dit'
  | 'llada'
  | 'lora-moe'
  | 'mamba'
  | 'mamba2'
  | 'deltanet'
  | 'mamba3'
  | 'titans'
  | 'kan'
  | 'jepa'
  | 'grpo'
  | 'frontier';

export interface ChapterSpec {
  slug: string;
  labId: LabId;
  mathFlow: MathFlowStep[];
  storyHeading: string;
  storyParagraphs: string[];
  tryThis: string[];
  keyEquations: { label?: string; tex: string }[];
  formulaRows: FormulaRow[];
  workedExample: {
    title: string;
    subtitle: string;
    steps: { label: string; detail: string }[];
    takeaway: string;
  };
  proof: {
    title: string;
    subtitle: string;
    body: string;
    tex?: string;
  };
  quiz: QuizQuestion[];
  lineageComparison: {
    parentBottleneck: string;
    keyInnovation: string;
    applications: string[];
    pitfalls: string[];
  };
  codeFilename: string;
  codePy: string;
}
