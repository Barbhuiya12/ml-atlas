import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CheckpointCard } from '../../components/CheckpointCard';
import { CodeBlock } from '../../components/CodeBlock';
import { MathTex, SymbolChip } from '../../components/MathTex';
import { ProofCard } from '../../components/ProofCard';
import { SourceList } from '../../components/SourceList';
import codePy from './code.py?raw';
import { meta } from './meta';

export const lessonTabs = {
  intuition: (
    <div className="prose-editorial space-y-4 text-zinc-800 dark:text-slate-200">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-slate-50">
        Every Linear Map Is Just Rotate, Stretch, Rotate
      </h2>
      <p>
        A matrix <SymbolChip symbol="A" tex="\mathbf{A}" label="map" color="indigo" /> is not just a
        table of numbers—it is a geometric transformation that sends the unit circle into an
        ellipse. Eigendecomposition asks: <em>which directions only stretch without rotating?</em>
        That works beautifully for square symmetric matrices, but breaks down for rectangular data
        matrices, pure rotations, and defective shear matrices.
      </p>
      <p>
        The <strong>Singular Value Decomposition (SVD)</strong> solves this universally by allowing
        separate orthonormal input and output bases:
      </p>
      <MathTex
        display
        tex="\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top"
      />
      <p>
        Click <strong>Play</strong> in the sandbox on the left to watch any{' '}
        <MathTex tex="2 \times 2" /> matrix act in three elementary steps:
      </p>
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed font-sans">
        <li>
          <SymbolChip symbol="Vt" tex="\mathbf{V}^\top" label="input rotation" color="rose" />{' '}
          aligns the right singular vectors with the standard coordinate axes (preserving lengths
          and angles).
        </li>
        <li>
          <SymbolChip symbol="Sigma" tex="\boldsymbol{\Sigma}" label="stretch" color="amber" />{' '}
          scales each axis independently by nonnegative singular values{' '}
          <MathTex tex="\sigma_1 \ge \sigma_2 \ge 0" />. If <MathTex tex="\sigma_2 = 0" />, the
          plane collapses onto a line—rank drops to 1.
        </li>
        <li>
          <SymbolChip symbol="U" tex="\mathbf{U}" label="output rotation" color="teal" /> rotates
          (or reflects) the stretched ellipse into its final orientation in the output space.
        </li>
      </ol>
      <h3 className="font-serif text-xl font-semibold text-ink dark:text-slate-50">
        Why Orthonormality Matters Numerically
      </h3>
      <p>
        Working in an orthonormal basis turns projections into cheap dot products, preserves
        Euclidean norms, and guarantees unit condition number (<MathTex tex="\kappa(\mathbf{Q})=1" />
        ). Try the <strong>Gram-Schmidt</strong> tab in the sandbox to see how subtracting the
        projection of <MathTex tex="\mathbf{v}_2" /> onto <MathTex tex="\mathbf{q}_1" /> isolates
        the purely perpendicular residual <MathTex tex="\mathbf{r}_2" />.
      </p>
      <h3 className="font-serif text-xl font-semibold text-ink dark:text-slate-50">
        Why Low-Rank Approximation Works
      </h3>
      <p>
        In the <strong>Rank-k (Eckart-Young)</strong> lab, notice how keeping only the largest{' '}
        <MathTex tex="k" /> singular values retains almost all Frobenius energy for structured
        matrices. That single theorem powers PCA, semantic compression, spectral diagnostics, and
        modern low-rank fine-tuning (LoRA).
      </p>
    </div>
  ),

  math: (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink dark:text-slate-50">
          Definitions, Theorems &amp; Complexity
        </h2>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          Hover any symbol chip to highlight the corresponding object in the sandbox.
        </p>
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-slate-100">
          1. Orthogonal Projection &amp; Modified Gram-Schmidt
        </h3>
        <p>
          The orthogonal projection of <MathTex tex="\mathbf{x} \in \mathbb{R}^d" /> onto the span
          of a nonzero vector <MathTex tex="\mathbf{b}" /> minimizes{' '}
          <MathTex tex="\|\mathbf{x} - \alpha \mathbf{b}\|_2" />:
        </p>
        <MathTex display tex="\mathrm{proj}_{\mathbf{b}}(\mathbf{x}) = \frac{\mathbf{b}^\top \mathbf{x}}{\mathbf{b}^\top \mathbf{b}}\,\mathbf{b}" />
        <p>
          Given linearly independent columns <MathTex tex="\mathbf{a}_1, \dots, \mathbf{a}_n \in \mathbb{R}^m" />,
          Modified Gram-Schmidt (MGS) initializes <MathTex tex="\mathbf{v}_j \leftarrow \mathbf{a}_j" />{' '}
          and iteratively strips components along previously normalized vectors:
        </p>
        <MathTex display tex="r_{ij} = \mathbf{q}_i^\top \mathbf{v}_j, \quad \mathbf{v}_j \leftarrow \mathbf{v}_j - r_{ij}\mathbf{q}_i \quad (i < j), \qquad r_{jj} = \|\mathbf{v}_j\|_2, \quad \mathbf{q}_j = \frac{\mathbf{v}_j}{r_{jj}}" />
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-slate-100">
          2. Singular Value Decomposition &amp; Spectral Properties
        </h3>
        <p>
          Every real matrix <SymbolChip symbol="A" tex="\mathbf{A} \in \mathbb{R}^{m \times n}" color="indigo" />{' '}
          admits a factorization into orthogonal <SymbolChip symbol="U" tex="\mathbf{U} \in \mathbb{R}^{m \times m}" color="teal" />,
          diagonal <SymbolChip symbol="Sigma" tex="\boldsymbol{\Sigma} \in \mathbb{R}^{m \times n}" color="amber" />,
          and orthogonal <SymbolChip symbol="Vt" tex="\mathbf{V}^\top \in \mathbb{R}^{n \times n}" color="rose" />:
        </p>
        <MathTex display tex="\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top = \sum_{i=1}^{r} \sigma_i\,\mathbf{u}_i \mathbf{v}_i^\top, \qquad \sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0" />
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Spectral norm:</strong> <MathTex tex="\|\mathbf{A}\|_2 = \sigma_1" />
          </li>
          <li>
            <strong>Frobenius norm:</strong>{' '}
            <MathTex tex="\|\mathbf{A}\|_F = \sqrt{\sum_{i=1}^r \sigma_i^2}" />
          </li>
          <li>
            <strong>Determinant (square):</strong>{' '}
            <MathTex tex="|\det(\mathbf{A})| = \prod_{i=1}^n \sigma_i" />
          </li>
          <li>
            <strong>Condition number:</strong>{' '}
            <MathTex tex="\kappa(\mathbf{A}) = \sigma_1 / \sigma_r" /> (measures sensitivity of{' '}
            <MathTex tex="\mathbf{A}\mathbf{x}=\mathbf{b}" /> to perturbations)
          </li>
        </ul>
      </section>

      <div className="overflow-x-auto rounded-xl border border-line dark:border-night-line">
        <table className="w-full text-left text-xs">
          <thead className="bg-subtle/70 text-muted dark:bg-night-subtle dark:text-slate-300">
            <tr>
              <th className="px-3 py-2 font-semibold">Algorithm</th>
              <th className="px-3 py-2 font-semibold">Time Complexity</th>
              <th className="px-3 py-2 font-semibold">Memory</th>
              <th className="px-3 py-2 font-semibold">Key Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line dark:divide-night-line">
            <tr>
              <td className="px-3 py-2 font-medium">Modified Gram-Schmidt</td>
              <td className="px-3 py-2 font-mono">O(mn²)</td>
              <td className="px-3 py-2 font-mono">O(mn + n²)</td>
              <td className="px-3 py-2">More stable than Classical GS</td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-medium">Full SVD</td>
              <td className="px-3 py-2 font-mono">O(min(mn², m²n))</td>
              <td className="px-3 py-2 font-mono">O(m² + n²)</td>
              <td className="px-3 py-2">Always exists for any matrix</td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-medium">Power Iteration</td>
              <td className="px-3 py-2 font-mono">O(k·mn)</td>
              <td className="px-3 py-2 font-mono">O(m + n)</td>
              <td className="px-3 py-2">Rate depends on |λ₂ / λ₁|</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Collapsible Proofs */}
      <div className="space-y-3">
        <ProofCard
          id="la-proof-1"
          title="Proof 1: SVD Connects to Eigendecomposition of AᵀA"
          subtitle="Why singular values are always real and nonnegative"
          defaultOpen
        >
          <p>
            Form the Gram matrix <MathTex tex="\mathbf{A}^\top \mathbf{A} \in \mathbb{R}^{n \times n}" />.
            It is symmetric (<MathTex tex="(\mathbf{A}^\top \mathbf{A})^\top = \mathbf{A}^\top \mathbf{A}" />)
            and positive semidefinite because for every <MathTex tex="\mathbf{x} \in \mathbb{R}^n" />:
          </p>
          <MathTex display tex="\mathbf{x}^\top (\mathbf{A}^\top \mathbf{A})\mathbf{x} = \|\mathbf{A}\mathbf{x}\|_2^2 \ge 0." />
          <p>
            By the Spectral Theorem, there exists an orthonormal eigenbasis{' '}
            <MathTex tex="\mathbf{V}" /> with eigenvalues <MathTex tex="\lambda_i \ge 0" />. Define{' '}
            <MathTex tex="\sigma_i = \sqrt{\lambda_i}" /> and, for <MathTex tex="\sigma_i > 0" />,{' '}
            <MathTex tex="\mathbf{u}_i = \frac{1}{\sigma_i}\mathbf{A}\mathbf{v}_i" />. Then:
          </p>
          <MathTex display tex="\mathbf{u}_i^\top \mathbf{u}_j = \frac{1}{\sigma_i \sigma_j}\mathbf{v}_i^\top (\mathbf{A}^\top \mathbf{A})\mathbf{v}_j = \frac{\lambda_j}{\sigma_i \sigma_j}\mathbf{v}_i^\top \mathbf{v}_j = \delta_{ij}." />
          <p>
            Extending <MathTex tex="\{\mathbf{u}_i\}_{i=1}^r" /> to an orthonormal basis of{' '}
            <MathTex tex="\mathbb{R}^m" /> yields <MathTex tex="\mathbf{A}\mathbf{V} = \mathbf{U}\boldsymbol{\Sigma}" />,
            hence <MathTex tex="\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top" />.
          </p>
        </ProofCard>

        <ProofCard
          id="la-proof-2"
          title="Proof 2: Orthogonal Projection Residual Is Perpendicular"
          subtitle="Deriving the projection scalar α*"
        >
          <p>
            Minimize <MathTex tex="g(\alpha) = \|\mathbf{x} - \alpha \mathbf{b}\|_2^2 = \mathbf{x}^\top \mathbf{x} - 2\alpha\,\mathbf{b}^\top \mathbf{x} + \alpha^2\,\mathbf{b}^\top \mathbf{b}" />.
            Setting <MathTex tex="g'(\alpha) = 0" /> gives:
          </p>
          <MathTex display tex="-2\mathbf{b}^\top \mathbf{x} + 2\alpha^* \mathbf{b}^\top \mathbf{b} = 0 \implies \alpha^* = \frac{\mathbf{b}^\top \mathbf{x}}{\mathbf{b}^\top \mathbf{b}}." />
          <p>
            Checking the inner product with the residual <MathTex tex="\mathbf{r} = \mathbf{x} - \alpha^*\mathbf{b}" />:
          </p>
          <MathTex display tex="\mathbf{b}^\top \mathbf{r} = \mathbf{b}^\top \mathbf{x} - \frac{\mathbf{b}^\top \mathbf{x}}{\mathbf{b}^\top \mathbf{b}}(\mathbf{b}^\top \mathbf{b}) = 0." />
        </ProofCard>

        <ProofCard
          id="la-proof-3"
          title="Proof 3: Eckart-Young-Mirsky Frobenius Error Formula"
          subtitle="Orthogonal invariance turns matrix norm into tail singular values"
        >
          <p>
            Because orthogonal matrices preserve the Frobenius norm (<MathTex tex="\|\mathbf{U}\mathbf{M}\mathbf{V}^\top\|_F = \|\mathbf{M}\|_F" />),
            for <MathTex tex="\mathbf{A}_k = \mathbf{U}\boldsymbol{\Sigma}_k\mathbf{V}^\top" />:
          </p>
          <MathTex display tex="\|\mathbf{A} - \mathbf{A}_k\|_F = \|\mathbf{U}(\boldsymbol{\Sigma} - \boldsymbol{\Sigma}_k)\mathbf{V}^\top\|_F = \|\boldsymbol{\Sigma} - \boldsymbol{\Sigma}_k\|_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}." />
          <p>
            You can verify this exact equality numerically for every <MathTex tex="k \in \{1,2,3,4\}" />{' '}
            inside the <strong>Rank-k (Eckart-Young)</strong> tab of the sandbox.
          </p>
        </ProofCard>
      </div>

      {/* Checkpoints */}
      <div className="space-y-3 pt-2">
        <CheckpointCard
          index={1}
          prompt={
            <span>
              Why does the determinant of a pure reflection matrix equal <MathTex tex="-1" />, yet
              both of its singular values equal <MathTex tex="+1" />?
            </span>
          }
          solution={
            <span>
              Singular values measure nonnegative axis stretch lengths, so reflections flip sign
              inside the orthogonal matrices <MathTex tex="\mathbf{U}" /> or{' '}
              <MathTex tex="\mathbf{V}" /> (<MathTex tex="\det(\mathbf{U})\det(\mathbf{V}) = -1" />).
              Thus <MathTex tex="|\det(\mathbf{A})| = \sigma_1 \sigma_2 = 1" />.
            </span>
          }
        />
        <CheckpointCard
          index={2}
          prompt={
            <span>
              If <MathTex tex="\mathbf{A} \in \mathbb{R}^{5 \times 3}" /> has singular values{' '}
              <MathTex tex="[10, 2, 0.01]" />, what is its condition number and best rank-2
              Frobenius approximation error?
            </span>
          }
          solution={
            <span>
              <MathTex tex="\kappa(\mathbf{A}) = \sigma_1 / \sigma_3 = 10 / 0.01 = 1000" />. The best
              rank-2 Frobenius error is <MathTex tex="\sqrt{\sigma_3^2} = 0.01" /> (nearly lossless
              compression!).
            </span>
          }
        />
        <CheckpointCard
          index={3}
          prompt={
            <span>
              Why does Modified Gram-Schmidt produce better numerical orthogonality than Classical
              Gram-Schmidt when columns are nearly collinear?
            </span>
          }
          solution={
            <span>
              Classical GS computes all dot products <MathTex tex="\mathbf{q}_i^\top \mathbf{a}_j" />{' '}
              against the un-updated original vector, so rounding error in earlier projections
              persists. MGS immediately updates <MathTex tex="\mathbf{v}_j \leftarrow \mathbf{v}_j - r_{ij}\mathbf{q}_i" />{' '}
              after each step, preventing earlier rounding components from accumulating.
            </span>
          }
        />
      </div>
    </div>
  ),

  lineage: (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-slate-50">
        Conceptual Lineage &amp; Downstream ML Impact
      </h2>
      <p>
        SVD and orthogonal decompositions sit at the root of nearly every branch of ML Atlas:
      </p>
      <div className="space-y-2.5">
        {[
          {
            slug: 'matrix-calculus-autograd',
            name: 'Matrix Calculus & Autograd',
            delta: 'Uses inner products, transposes, and spectral norms to define Jacobians, Hessians, and curvature.',
          },
          {
            slug: 'bias-variance-ols',
            name: 'OLS Projection Geometry',
            delta: 'Least-squares solution w* = V Σ⁺ Uᵀ y projects targets orthogonally onto the column space of X.',
          },
          {
            slug: 'pca-kmeans-gmm-em',
            name: 'PCA & Dimensionality Reduction',
            delta: 'Principal components are the right singular vectors V of the centered data matrix.',
          },
          {
            slug: 'lora-sparse-moe',
            name: 'LoRA (Low-Rank Adaptation)',
            delta: 'Directly exploits low intrinsic rank ΔW = BA ∈ ℝ^{d×d} inspired by Eckart-Young truncation.',
          },
        ].map((item) => (
          <Link
            key={item.slug}
            to={`/algo/${item.slug}`}
            className="flex items-start justify-between gap-3 rounded-xl border border-line bg-subtle/35 p-3.5 transition hover:border-accent/50 dark:border-night-line dark:bg-night-subtle/40"
          >
            <div>
              <div className="font-semibold text-ink dark:text-slate-100">{item.name}</div>
              <div className="mt-0.5 text-xs text-muted dark:text-slate-400">{item.delta}</div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-accent dark:text-accent-light" />
          </Link>
        ))}
      </div>

      <h3 className="pt-2 font-semibold text-ink dark:text-slate-100">
        Common Pitfalls &amp; Numerical Trade-offs
      </h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Squaring the condition number:</strong> Computing SVD or OLS via normal equations{' '}
          <MathTex tex="\mathbf{A}^\top \mathbf{A}" /> squares the condition number from{' '}
          <MathTex tex="\kappa" /> to <MathTex tex="\kappa^2" />. Production libraries (LAPACK,
          PyTorch <code>torch.linalg.svd</code>) use Householder bidiagonalization instead.
        </li>
        <li>
          <strong>Sign ambiguity:</strong> Negating both <MathTex tex="\mathbf{u}_i" /> and{' '}
          <MathTex tex="\mathbf{v}_i" /> leaves <MathTex tex="\mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top" />{' '}
          unchanged, so eigenvectors and singular vectors are only unique up to sign (or rotation
          within degenerate subspaces).
        </li>
        <li>
          <strong>Ill-conditioned inverses:</strong> Never invert a near-singular matrix explicitly;
          use truncated SVD / Moore-Penrose pseudoinverse or ridge regularization{' '}
          <MathTex tex="\mathbf{A}^\top \mathbf{A} + \lambda \mathbf{I}" />.
        </li>
      </ul>
    </div>
  ),

  code: (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink dark:text-slate-50">
          Reference PyTorch Implementation
        </h2>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          Highlighted lines map directly to Equations (1)–(4) from the Math &amp; Proofs tab.
        </p>
      </div>
      <CodeBlock code={codePy} filename="src/modules/linear-algebra-svd/code.py" />
      <div>
        <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-slate-50">
          Verified Sources
        </h3>
        <SourceList sources={meta.sources} />
      </div>
    </div>
  ),
};
