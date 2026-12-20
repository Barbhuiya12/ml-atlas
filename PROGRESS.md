# Progress Log

## 2026-12-21 — Day 1

### Completed
- Initialized repository `ml-atlas` on GitHub (`https://github.com/Barbhuiya12/ml-atlas`) with MIT license, `.gitignore`, `README.md`, `CONTRIBUTING.md`, `CONVENTIONS.md`, `ROADMAP.json` (39 curriculum entries across Stages 0–6), `RESEARCH_LOG.md`, and `PROGRESS.md`.
- Scaffolded the static Vite + React + TypeScript + Tailwind v4 platform with KaTeX symbol linking, lazy-loaded module auto-discovery, lazy-loaded Plotly 3D surfaces, global `Cmd/Ctrl + K` search, light/dark theme toggle, interactive D3 prerequisite & paper lineage DAG, `/whats-new` arXiv feed viewer, `scripts/new-algo.mjs`, rate-limited `scripts/fetch-arxiv.mjs`, and GitHub Actions workflows (`deploy-pages.yml`, `arxiv-watch.yml`).
- Implemented pure TypeScript numeric engine (`src/lib/mathEngine.ts`) with full Vitest coverage (vectors, matrices, linear solver, Modified Gram-Schmidt, Jacobi symmetric eigendecomposition, 2×2 & symmetric SVD, Eckart-Young rank-k reconstruction, power iteration, central finite-difference gradient/Jacobian/Hessian, reverse-mode scalar autograd DAG, multivariate Gaussian sampling, information theory metrics, scaled dot-product attention, Cox-de Boor B-splines, and diffusion/flow schedules).
- Completed Stage 0 Module 1: `linear-algebra-svd` (interactive SVD rotate-stretch-rotate morphing lab, Gram-Schmidt orthogonalization stepper, Eckart-Young rank-k spectrum & Frobenius error lab, proofs, checkpoints, PyTorch reference code, and Vitest suite).
- Completed Stage 0 Module 2: `matrix-calculus-autograd` (live forward/backward reverse-mode autograd DAG stepper with finite-difference check, 2D contour + lazy 3D Plotly Hessian curvature lab, Newton vs steepest-descent arrows, proofs, checkpoints, PyTorch reference code, and Vitest suite).

### Next Action
- Proceed with Stage 0 Modules 3 & 4 (`probability-gaussians-bayes`, `information-theory-kl`) or build the showcase labs (`ridge-lasso-elastic-net`, `swin-transformer`, `flow-matching-rectified-flow`, `kan-bspline`).
