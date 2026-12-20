import type { ComponentType } from 'react';
import roadmapRaw from '../data/roadmap.json';
import { STAGE_CHAPTER_SLUGS } from '../data/chapters';
import type { AlgoMeta, CatalogEntry, RoadmapItem, StageNumber } from '../types/module';

export interface StageInfo {
  stage: StageNumber;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
}

export const STAGE_INFO: Record<StageNumber, StageInfo> = {
  0: {
    stage: 0,
    label: 'Stage 0 — Core Math',
    shortLabel: 'Core Math',
    description: 'Matrices, slopes, probability, and how models learn.',
    color: '#1d4ed8',
  },
  1: {
    stage: 1,
    label: 'Stage 1 — Classic ML',
    shortLabel: 'Classic ML',
    description: 'Regression, decision boundaries, trees, boosting, and clustering.',
    color: '#047857',
  },
  2: {
    stage: 2,
    label: 'Stage 2 — Neural Networks',
    shortLabel: 'Neural Nets',
    description: 'MLPs, normalization, CNNs, residual skips, RNNs, and Transformers.',
    color: '#0369a1',
  },
  3: {
    stage: 3,
    label: 'Stage 3 — Vision Models',
    shortLabel: 'Vision',
    description: 'Vision Transformers (ViT) and shifted windows (Swin).',
    color: '#6d28d9',
  },
  4: {
    stage: 4,
    label: 'Stage 4 — Generative Models',
    shortLabel: 'Generative',
    description: 'VAEs, GANs, diffusion, flow matching, and language diffusion.',
    color: '#be185d',
  },
  5: {
    stage: 5,
    label: 'Stage 5 — Fast Backbones',
    shortLabel: 'Fast Models',
    description: 'LoRA, Mixture-of-Experts, Mamba 1–3, memory layers, and KAN.',
    color: '#b45309',
  },
  6: {
    stage: 6,
    label: 'Stage 6 — World Models & Reasoning',
    shortLabel: 'Reasoning & RL',
    description: 'JEPA, V-JEPA 2, GRPO / DeepSeek-R1, and recent research.',
    color: '#be123c',
  },
};

const metaModules = import.meta.glob<{ meta: AlgoMeta }>('../modules/*/meta.ts', {
  eager: true,
});

const lazyComponents = import.meta.glob<{ default: ComponentType }>('../modules/*/index.tsx');

const metaBySlug = new Map<string, AlgoMeta>();
for (const [path, mod] of Object.entries(metaModules)) {
  const match = path.match(/\.\.\/modules\/([^/]+)\/meta\.ts$/);
  if (match && mod?.meta) {
    metaBySlug.set(match[1], mod.meta);
  }
}

const componentBySlug = new Map<string, () => Promise<{ default: ComponentType }>>();
for (const [path, loader] of Object.entries(lazyComponents)) {
  const match = path.match(/\.\.\/modules\/([^/]+)\/index\.tsx$/);
  if (match) {
    componentBySlug.set(match[1], loader);
  }
}

const roadmap = roadmapRaw as RoadmapItem[];

export const CATALOG: CatalogEntry[] = roadmap
  .map((item) => {
    const meta = metaBySlug.get(item.slug);
    const hasComponent = componentBySlug.has(item.slug);
    const hasStageChapter = STAGE_CHAPTER_SLUGS.has(item.slug);
    const isLive = hasComponent || hasStageChapter;
    return {
      id: item.id,
      slug: item.slug,
      stage: item.stage,
      title: meta?.title ?? item.title,
      shortTitle: meta?.shortTitle ?? item.shortTitle ?? item.title,
      year: meta?.year ?? item.year,
      priority: item.priority,
      status: isLive ? 'complete' : item.status,
      difficulty: meta?.difficulty ?? item.difficulty,
      tags: meta?.tags ?? item.tags,
      prerequisites: meta?.prerequisites ?? item.prerequisites,
      lineageParentIds: meta?.lineageParentIds ?? item.lineageParentIds,
      summary: meta?.summary ?? item.summary,
      sources: meta?.sources ?? item.sources,
      hasInteractiveLab: isLive,
      lastUpdated: item.lastUpdated,
      meta,
    };
  })
  .sort((a, b) => a.stage - b.stage || a.priority - b.priority);

const entryById = new Map<string, CatalogEntry>(CATALOG.map((e) => [e.id, e]));
const entryBySlug = new Map<string, CatalogEntry>(CATALOG.map((e) => [e.slug, e]));

export function getModuleById(id: string): CatalogEntry | undefined {
  return entryById.get(id);
}

export function getModuleBySlug(slug: string): CatalogEntry | undefined {
  return entryBySlug.get(slug);
}

export function getLazyModule(slug: string): (() => Promise<{ default: ComponentType }>) | undefined {
  return componentBySlug.get(slug);
}

export function getDownstreamModules(id: string, kind: 'prereq' | 'lineage' = 'prereq'): CatalogEntry[] {
  return CATALOG.filter((entry) =>
    kind === 'prereq' ? entry.prerequisites.includes(id) : entry.lineageParentIds.includes(id)
  );
}

export function getCatalogByStage(): { info: StageInfo; items: CatalogEntry[] }[] {
  return ([0, 1, 2, 3, 4, 5, 6] as StageNumber[]).map((stage) => ({
    info: STAGE_INFO[stage],
    items: CATALOG.filter((item) => item.stage === stage),
  }));
}
