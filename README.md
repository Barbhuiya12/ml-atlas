# ML Atlas

An interactive visual and mathematical atlas spanning foundational linear algebra, classical machine learning, deep learning, vision transformers, diffusion and flow matching, state space models, reasoning RL, and recent architecture papers.

**Live site:** `https://barbhuiya12.github.io/ml-atlas/`

## Highlights

- **Interactive sandboxes powered by real math:** Pure TypeScript numeric engine (`src/lib/mathEngine.ts`) running SVD, Gram-Schmidt orthogonalization, Jacobi eigendecomposition, reverse-mode autograd, finite-difference gradient checking, Cox-de Boor B-splines, attention, and diffusion/flow schedules directly in the browser.
- **Four-tab pedagogical layout:** Every completed module pairs a sticky interactive simulation with Intuition, Step-by-Step Math & Derivations (collapsible proofs + checkpoint questions), Architecture & Paper Lineage, and commented PyTorch reference code with verified citations.
- **Interactive Prerequisite & Lineage DAG:** Pan/zoom D3 graph mapping how concepts and papers build on one another from Stage 0 through Stage 6.
- **Paper Timeline (`/whats-new`):** Tracks recent architecture papers from arXiv metadata stored in `public/latest-papers.json`, updated via a rate-limit-compliant watcher script and GitHub Actions workflow.
- **Zero-backend static deployment:** Vite + React + TypeScript + Tailwind CSS with code-split lazy module loading and lazy-loaded Plotly 3D surfaces. Deploys cleanly to GitHub Pages or Cloudflare Pages.

## Local Setup

```bash
npm install
npm run dev
```

Verification commands:

```bash
npx tsc --noEmit   # strict TypeScript type check
npm test           # Vitest unit tests for core math and modules
npm run build      # production build with lazy chunk splitting
```

## Curriculum Status

| Stage | Topic | Total | Completed |
| --- | --- | :---: | :---: |
| Stage 0 | Mathematical Foundations | 5 | 0 |
| Stage 1 | Classical Machine Learning | 7 | 0 |
| Stage 2 | Core Deep Learning & Sequence Models | 6 | 0 |
| Stage 3 | Modern Vision & Hierarchical Transformers | 2 | 0 |
| Stage 4 | Generative Modeling: VAEs, Diffusion & Flows | 8 | 0 |
| Stage 5 | Efficient Sequence, Memory & Backbones | 8 | 0 |
| Stage 6 | World Models, Reasoning RL & Frontier Queue | 3 | 0 |

See [`ROADMAP.json`](./ROADMAP.json) for the full 39-module queue, prerequisites, and primary sources.

## Adding a New Module

Scaffold a new module with the generator script:

```bash
npm run new-algo <slug>
```

This creates `src/modules/<slug>/` with `meta.ts`, `index.tsx`, `Sandbox.tsx`, `Lesson.tsx`, `code.py`, and `module.test.ts`, and registers an entry in `ROADMAP.json`. The Vite auto-discovery registry (`src/lib/registry.ts`) automatically picks up the module for search, the sidebar curriculum, the lineage DAG, and routing.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CONVENTIONS.md`](./CONVENTIONS.md) for engineering standards, notation conventions, citation policy, and verification gates.

## Deployment

- **GitHub Pages:** Push to `main` to trigger `.github/workflows/deploy-pages.yml` (`VITE_BASE_PATH=/ml-atlas/`).
- **Cloudflare Pages:** Connect the repository with build command `npm run build`, output directory `dist`, and base path `/` (default).

## Licensing

- **Code:** Released under the [MIT License](./LICENSE).
- **Original prose and diagrams:** Licensed under CC BY-NC-SA 4.0 unless otherwise noted.
- **Third-party textbooks and papers:** Linked directly to their official author-hosted or arXiv pages. Copyrighted material and PDFs are never redistributed in this repository.
