import type { ChapterSpec } from '../../types/chapter';
import type { StageNumber } from '../../types/module';

const loaders: Partial<Record<StageNumber, () => Promise<Record<string, ChapterSpec>>>> = {
  1: () => import('./stage1').then((m) => m.STAGE1_CHAPTERS),
  2: () => import('./stage2').then((m) => m.STAGE2_CHAPTERS),
  3: () => import('./stage3').then((m) => m.STAGE3_CHAPTERS),
  4: () => import('./stage4').then((m) => m.STAGE4_CHAPTERS),
  5: () => import('./stage5').then((m) => m.STAGE5_CHAPTERS),
  6: () => import('./stage6').then((m) => m.STAGE6_CHAPTERS),
};

export async function loadChapterSpec(stage: StageNumber, slug: string): Promise<ChapterSpec | null> {
  const loader = loaders[stage];
  if (!loader) return null;
  const map = await loader();
  return map[slug] ?? null;
}

export const STAGE_CHAPTER_SLUGS = new Set<string>([
  'bias-variance-ols',
  'ridge-lasso-elastic-net',
  'logistic-softmax-regression',
  'svm-kernel-trick',
  'decision-trees-random-forests',
  'adaboost-gradient-boosting',
  'pca-kmeans-gmm-em',
  'mlp-backprop-graph',
  'batchnorm-layernorm-rmsnorm',
  'cnn-receptive-field',
  'residual-highway-networks',
  'rnn-lstm-gru',
  'transformer-attention-rope',
  'vision-transformer-vit',
  'swin-transformer',
  'vae-elbo-gan',
  'ddpm-diffusion',
  'ddim-cfg',
  'latent-diffusion-dit',
  'flow-matching-rectified-flow',
  'meanflow',
  'swin-dit',
  'llada-language-diffusion',
  'lora-sparse-moe',
  'mamba-ssm',
  'mamba-2-ssd',
  'gated-deltanet',
  'mamba-3',
  'titans-test-time-memory',
  'native-sparse-attention',
  'kan-bspline',
  'jepa-vjepa-2',
  'grpo-reasoning-rl',
  'frontier-papers-queue',
]);
