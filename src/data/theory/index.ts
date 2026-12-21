import type { StageNumber } from '../../types/module';
import type { CompleteTheory } from '../../types/theory';

const stageCache = new Map<StageNumber, Record<string, CompleteTheory>>();

const stageLoaders: Record<StageNumber, () => Promise<Record<string, CompleteTheory>>> = {
  0: () => import('./stage0').then((m) => m.STAGE0_THEORY),
  1: () => import('./stage1').then((m) => m.STAGE1_THEORY),
  2: () => import('./stage2').then((m) => m.STAGE2_THEORY),
  3: () => import('./stage3').then((m) => m.STAGE3_THEORY),
  4: () => import('./stage4').then((m) => m.STAGE4_THEORY),
  5: () => import('./stage5').then((m) => m.STAGE5_THEORY),
  6: () => import('./stage6').then((m) => m.STAGE6_THEORY),
};

export async function loadCompleteTheory(
  stage: StageNumber,
  slug: string
): Promise<CompleteTheory | null> {
  let map = stageCache.get(stage);
  if (!map) {
    map = await stageLoaders[stage]();
    stageCache.set(stage, map);
  }
  return map[slug] ?? null;
}
