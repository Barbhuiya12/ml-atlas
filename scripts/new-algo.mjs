#!/usr/bin/env node
/**
 * Scaffolds a new algorithm module under src/modules/<slug>/ and adds an entry
 * to src/data/roadmap.json if one does not already exist.
 *
 * Usage: npm run new-algo <slug>
 */
import fs from 'node:fs';
import path from 'node:path';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new-algo <kebab-case-slug>');
  process.exit(1);
}

const root = process.cwd();
const moduleDir = path.join(root, 'src', 'modules', slug);
if (fs.existsSync(moduleDir)) {
  console.error(`Module directory already exists: ${moduleDir}`);
  process.exit(1);
}

const title = slug
  .split('-')
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  .join(' ');
const today = new Date().toISOString().slice(0, 10);

fs.mkdirSync(moduleDir, { recursive: true });

fs.writeFileSync(
  path.join(moduleDir, 'meta.ts'),
  `import type { AlgoMeta } from '../../types/module';

export const meta: AlgoMeta = {
  id: '${slug}',
  slug: '${slug}',
  title: '${title}',
  shortTitle: '${title}',
  stage: 0,
  year: new Date().getFullYear(),
  lastResearched: '${today}',
  tags: ['${slug}'],
  difficulty: 'intermediate',
  prerequisites: [],
  lineageParentIds: [],
  summary: 'Replace with a concise mathematical summary verified from primary sources.',
  sources: [],
  hasInteractiveLab: true,
};
`
);

fs.writeFileSync(
  path.join(moduleDir, 'Sandbox.tsx'),
  `export function Sandbox() {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">Interactive Sandbox — ${title}</h2>
      <p className="text-xs text-muted">
        Wire real browser simulations powered by src/lib/mathEngine.ts here.
      </p>
    </div>
  );
}
`
);

fs.writeFileSync(
  path.join(moduleDir, 'Lesson.tsx'),
  `import { CodeBlock } from '../../components/CodeBlock';
import { SourceList } from '../../components/SourceList';
import codePy from './code.py?raw';
import { meta } from './meta';

export const lessonTabs = {
  intuition: (
    <div className="prose-editorial space-y-4">
      <h2 className="font-serif text-xl font-semibold">Intuition</h2>
      <p>Replace with original geometric and physical intuition.</p>
    </div>
  ),
  math: (
    <div className="space-y-4">
      <h2 className="font-serif text-xl font-semibold">Formal Definitions &amp; Proofs</h2>
      <p className="text-sm text-muted">Add equations, complexity bounds, ProofCards, and checkpoints.</p>
    </div>
  ),
  lineage: (
    <div className="space-y-4">
      <h2 className="font-serif text-xl font-semibold">Architecture &amp; Lineage</h2>
      <p className="text-sm text-muted">Compare against parent methods, failure modes, and follow-ups.</p>
    </div>
  ),
  code: (
    <div className="space-y-5">
      <CodeBlock code={codePy} filename="${slug}.py" />
      <SourceList sources={meta.sources} />
    </div>
  ),
};
`
);

fs.writeFileSync(
  path.join(moduleDir, 'index.tsx'),
  `import { ModuleShell } from '../../components/ModuleShell';
import { lessonTabs } from './Lesson';
import { meta } from './meta';
import { Sandbox } from './Sandbox';

export default function Module() {
  return (
    <ModuleShell
      meta={meta}
      sandbox={<Sandbox />}
      intuitionTab={lessonTabs.intuition}
      mathTab={lessonTabs.math}
      lineageTab={lessonTabs.lineage}
      codeTab={lessonTabs.code}
    />
  );
}
`
);

fs.writeFileSync(
  path.join(moduleDir, 'code.py'),
  `"""Reference PyTorch implementation for ${title}."""

import torch


def forward_example(x: torch.Tensor) -> torch.Tensor:
    # x: [B, D]
    return x
`
);

fs.writeFileSync(
  path.join(moduleDir, 'module.test.ts'),
  `import { describe, expect, it } from 'vitest';

describe('${slug}', () => {
  it('replaces this scaffold check with real mathematical assertions', () => {
    expect(true).toBe(true);
  });
});
`
);

const roadmapPath = path.join(root, 'src', 'data', 'roadmap.json');
const roadmap = JSON.parse(fs.readFileSync(roadmapPath, 'utf8'));
if (!roadmap.some((item) => item.slug === slug)) {
  roadmap.push({
    id: slug,
    slug,
    stage: 0,
    title,
    shortTitle: title,
    year: new Date().getFullYear(),
    priority: roadmap.length + 1,
    status: 'implementing',
    difficulty: 'intermediate',
    tags: [slug],
    prerequisites: [],
    lineageParentIds: [],
    summary: 'New module scaffolded via scripts/new-algo.mjs.',
    sources: [],
    lastUpdated: today,
    commitSha: '',
    notes: '',
  });
  fs.writeFileSync(roadmapPath, JSON.stringify(roadmap, null, 2) + '\n');
}

console.log(`Scaffolded src/modules/${slug}/`);
