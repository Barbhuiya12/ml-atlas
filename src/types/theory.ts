export interface DerivationStep {
  title: string;
  explanation: string;
  tex?: string;
}

export interface TheorySection {
  heading: string;
  summary: string;
  paragraphs: string[];
  equations?: { label?: string; tex: string }[];
}

export interface ComplexityRow {
  metric: string;
  value: string;
  detail: string;
}

export interface HyperparamRow {
  name: string;
  typical: string;
  tooLow: string;
  tooHigh: string;
}

export interface EdgeCaseItem {
  problem: string;
  cause: string;
  fix: string;
}

export interface MisconceptionItem {
  myth: string;
  reality: string;
}

export interface CompleteTheory {
  slug: string;
  headline: string;
  prerequisitesNote: string;
  assumptions: string[];
  coreSections: TheorySection[];
  fullDerivation: {
    title: string;
    goal: string;
    steps: DerivationStep[];
  };
  algorithmSteps: {
    title: string;
    inputs: string;
    outputs: string;
    steps: string[];
  };
  complexityAndGuarantees: ComplexityRow[];
  hyperparameters: HyperparamRow[];
  edgeCases: EdgeCaseItem[];
  misconceptions: MisconceptionItem[];
}
