export type StageNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Difficulty = 'foundations' | 'intermediate' | 'advanced' | 'frontier';

export type ModuleStatus =
  | 'queued'
  | 'researching'
  | 'implementing'
  | 'verifying'
  | 'complete'
  | 'needs_revision';

export interface SourceRef {
  kind: 'book' | 'paper' | 'docs';
  title: string;
  authors?: string;
  year: number;
  venueOrPublisher?: string;
  arxivId?: string;
  version?: string;
  sectionOrChapter?: string;
  url: string;
}

export interface AlgoMeta {
  id: string;
  slug: string;
  title: string;
  shortTitle?: string;
  stage: StageNumber;
  year: number;
  lastResearched: string;
  tags: string[];
  difficulty: Difficulty;
  prerequisites: string[];
  lineageParentIds: string[];
  summary: string;
  sources: SourceRef[];
  hasInteractiveLab: boolean;
}

export interface RoadmapItem {
  id: string;
  slug: string;
  stage: StageNumber;
  title: string;
  shortTitle?: string;
  year: number;
  priority: number;
  status: ModuleStatus;
  difficulty: Difficulty;
  tags: string[];
  prerequisites: string[];
  lineageParentIds: string[];
  summary: string;
  sources: SourceRef[];
  lastUpdated: string;
  commitSha: string;
  notes?: string;
}

export interface CatalogEntry {
  id: string;
  slug: string;
  stage: StageNumber;
  title: string;
  shortTitle: string;
  year: number;
  priority: number;
  status: ModuleStatus;
  difficulty: Difficulty;
  tags: string[];
  prerequisites: string[];
  lineageParentIds: string[];
  summary: string;
  sources: SourceRef[];
  hasInteractiveLab: boolean;
  lastUpdated: string;
  meta?: AlgoMeta;
}

export interface PaperFeedItem {
  id: string;
  arxivId: string;
  version?: string;
  title: string;
  authors: string[];
  published: string;
  updated: string;
  categories: string[];
  summary: string;
  url: string;
  htmlUrl?: string;
  relatedSlug?: string;
  matchedKeyword?: string;
}

export interface UserProgress {
  completedModules: string[];
  bookmarks: string[];
  completedProofs: string[];
  presets: Record<string, unknown>;
}
