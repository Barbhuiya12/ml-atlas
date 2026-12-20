#!/usr/bin/env node
/**
 * Rate-limit-compliant arXiv metadata watcher.
 * Queries export.arxiv.org sequentially with >= 3.1s delay between requests,
 * a descriptive User-Agent header, and jittered exponential backoff on 429/5xx.
 * Stores metadata only (never downloads or commits PDFs).
 */
import fs from 'node:fs';
import path from 'node:path';

const USER_AGENT =
  'ML-Atlas/1.0 (https://github.com/Barbhuiya12/ml-atlas; mailto:siddikbarbhuiya@gmail.com)';
const MIN_INTERVAL_MS = 3100;
const MAX_RETRIES = 3;
const MAX_PAPERS = 60;

const QUERIES = [
  { keyword: 'State Space Model', query: 'cat:cs.LG+AND+all:"state+space+model"+AND+all:Mamba' },
  { keyword: 'Flow Matching', query: 'cat:cs.LG+AND+all:"flow+matching"' },
  { keyword: 'Diffusion Transformer', query: 'cat:cs.CV+AND+all:"diffusion+transformer"' },
  { keyword: 'Sparse Attention', query: 'cat:cs.CL+AND+all:"sparse+attention"' },
  { keyword: 'Reasoning RL', query: 'cat:cs.CL+AND+all:"GRPO"+OR+all:"reasoning+reinforcement+learning"' },
];

const RELATED_RULES = [
  { re: /mamba-?3/i, slug: 'mamba-3' },
  { re: /mamba-?2|state space duality/i, slug: 'mamba-2-ssd' },
  { re: /\bmamba\b|state space/i, slug: 'mamba-ssm' },
  { re: /deltanet/i, slug: 'gated-deltanet' },
  { re: /mean\s?flow/i, slug: 'meanflow' },
  { re: /flow matching|rectified flow/i, slug: 'flow-matching-rectified-flow' },
  { re: /swin[\s-]?dit/i, slug: 'swin-dit' },
  { re: /\bswin\b/i, slug: 'swin-transformer' },
  { re: /\bllada\b/i, slug: 'llada-language-diffusion' },
  { re: /jepa/i, slug: 'jepa-vjepa-2' },
  { re: /titans/i, slug: 'titans-test-time-memory' },
  { re: /sparse attention/i, slug: 'native-sparse-attention' },
  { re: /\bgrpo\b|deepseek-?r1/i, slug: 'grpo-reasoning-rl' },
  { re: /kolmogorov-arnold|\bkan\b/i, slug: 'kan-bspline' },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function decodeXml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseFeed(xml, keyword) {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  return entries
    .map((block) => {
      const idRaw = (block.match(/<id>([\s\S]*?)<\/id>/) || [])[1] || '';
      const arxivMatch = idRaw.match(/arxiv\.org\/abs\/([^<\s]+?)(v\d+)?$/);
      if (!arxivMatch) return null;
      const arxivId = arxivMatch[1];
      const version = arxivMatch[2] || undefined;
      const title = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
      const summary = decodeXml((block.match(/<summary>([\s\S]*?)<\/summary>/) || [])[1] || '').slice(
        0,
        420
      );
      const published = ((block.match(/<published>([\s\S]*?)<\/published>/) || [])[1] || '').slice(
        0,
        10
      );
      const updated = ((block.match(/<updated>([\s\S]*?)<\/updated>/) || [])[1] || '').slice(0, 10);
      const authors = Array.from(block.matchAll(/<name>([\s\S]*?)<\/name>/g)).map((m) =>
        decodeXml(m[1])
      );
      const categories = Array.from(block.matchAll(/<category[^>]*term="([^"]+)"/g)).map(
        (m) => m[1]
      );

      const text = `${title} ${summary}`;
      const matched = RELATED_RULES.find((r) => r.re.test(text));

      return {
        id: arxivId,
        arxivId,
        ...(version ? { version } : {}),
        title,
        authors: authors.slice(0, 8),
        published,
        updated,
        categories: Array.from(new Set(categories)).slice(0, 4),
        summary,
        url: `https://arxiv.org/abs/${arxivId}`,
        htmlUrl: `https://arxiv.org/html/${arxivId}`,
        ...(matched ? { relatedSlug: matched.slug } : {}),
        matchedKeyword: keyword,
      };
    })
    .filter(Boolean);
}

async function fetchWithBackoff(url) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/atom+xml' },
    });
    if (res.ok) return res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < MAX_RETRIES) {
      const wait = Math.pow(2, attempt + 1) * 1500 + Math.floor(Math.random() * 800);
      console.warn(`HTTP ${res.status}; retrying in ${wait}ms (attempt ${attempt + 1})`);
      await sleep(wait);
      continue;
    }
    throw new Error(`arXiv request failed with HTTP ${res.status}`);
  }
  throw new Error('Exhausted retry attempts');
}

async function main() {
  const outPath = path.join(process.cwd(), 'public', 'latest-papers.json');
  const existing = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, 'utf8')).papers || []
    : [];
  const byId = new Map(existing.map((p) => [p.arxivId, p]));

  for (let i = 0; i < QUERIES.length; i++) {
    if (i > 0) await sleep(MIN_INTERVAL_MS);
    const { keyword, query } = QUERIES[i];
    const url = `https://export.arxiv.org/api/query?search_query=${query}&sortBy=submittedDate&sortOrder=descending&max_results=8`;
    console.log(`Fetching [${keyword}]...`);
    const xml = await fetchWithBackoff(url);
    const parsed = parseFeed(xml, keyword);
    for (const item of parsed) {
      const prev = byId.get(item.arxivId);
      if (!prev || item.updated >= prev.updated) {
        byId.set(item.arxivId, { ...prev, ...item });
      }
    }
  }

  const papers = Array.from(byId.values())
    .sort((a, b) => (b.published || '').localeCompare(a.published || ''))
    .slice(0, MAX_PAPERS);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        updatedAt: new Date().toISOString(),
        source: 'arxiv-api',
        papers,
      },
      null,
      2
    ) + '\n'
  );
  console.log(`Saved ${papers.length} papers to public/latest-papers.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
