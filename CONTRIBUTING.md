# Contributing to ML Atlas

This guide documents engineering standards, mathematical conventions, citation requirements, and pre-commit checks for maintaining ML Atlas.

## Core Commands

```bash
npm install           # install dependencies
npm run dev           # start Vite dev server
npx tsc --noEmit      # strict TypeScript check (must exit 0)
npm test              # run Vitest numeric & module test suites
npm run build         # production build & code-splitting check
npm run new-algo <s>  # scaffold a new module under src/modules/<s>/
npm run fetch-arxiv   # refresh public/latest-papers.json (rate-limited)
```

## Four-Tab Pedagogical Contract

Every module marked `complete` in `ROADMAP.json` must provide:

1. **Intuition & Visual Sandbox:** Real-time browser computation driven by `src/lib/mathEngine.ts` or module-local pure TypeScript math. Include Play/Pause/Step/Reset controls where applicable, interactive parameters or draggable geometry, and explicit tensor-shape badges (e.g., `[B, T, C]`).
2. **Step-by-Step Math & Derivations:** Formal definitions, forward/backward equations, complexity bounds, collapsible proof cards, symbol highlighting linked to the visual controls, and 2–3 conceptual checkpoint prompts with revealable solutions.
3. **Architecture & Paper Lineage:** Explicit comparison against parent concepts/papers (`lineageParentIds`), trade-offs, numerical/practical failure modes, and downstream extensions.
4. **Reference Code & Verified Sources:** Commented PyTorch implementation matching the equations line-by-line with tensor shapes on key operations, plus verified citation cards.

## Source Verification & Copyright Policy

- **Author original explanations, proofs, diagrams, and code.** Link directly to open-access textbooks, official publisher pages, arXiv abstracts/HTML versions, and official author repositories.
- **Never commit third-party PDFs** or copy textbook paragraphs.
- **Record exact references** in `RESEARCH_LOG.md` (textbook chapters/sections, arXiv IDs with version and date, verified equations, and known subtleties or errata).
- **No fabricated citations or metrics.** If a figure or metric is not directly verified from a primary source, omit it or label sandbox data explicitly as an illustrative toy example.

## arXiv API Rate-Limit Compliance

Any script querying `export.arxiv.org` (`scripts/fetch-arxiv.mjs`) must:

- Send at most **1 request every 3 seconds** over a **single sequential connection**.
- Send a descriptive `User-Agent` header containing the project name, repository URL, and contact email.
- Handle `429` and `5xx` responses with jittered exponential backoff and a capped retry count.
- Store only descriptive metadata (title, authors, summary snippet, version, categories, dates, abstract URL) in `public/latest-papers.json`.

## Notation Standard

Follow [`CONVENTIONS.md`](./CONVENTIONS.md) across all prose, KaTeX equations, code comments, and tensor badges so notation stays consistent across modules.

## Verification Gates (Definition of Done)

Before marking a module `status: "complete"` in `ROADMAP.json` and committing to `main`:

1. `npx tsc --noEmit` exits with `0` errors.
2. `npm test` passes all core and module math tests.
3. `npm run build` succeeds cleanly with lazy chunks intact (Plotly stays out of the initial bundle).
4. Zero `TODO`, `FIXME`, or placeholder visualizations inside the module directory.
5. Every `sources[]` entry has a verified URL, year, and chapter/section or arXiv ID.
6. Update `ROADMAP.json`, `RESEARCH_LOG.md`, and `PROGRESS.md`.
7. Commit with a clear conventional message (e.g., `feat(module): add <slug> interactive lab`) and push to `origin main`.
