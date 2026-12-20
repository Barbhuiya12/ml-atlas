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
        Why Reverse-Mode Autograd Powers Deep Learning
      </h2>
      <p>
        Training a neural network means differentiating a <em>single scalar loss</em>{' '}
        <MathTex tex="\mathcal{L}(\boldsymbol{\theta}) \in \mathbb{R}" /> with respect to
        millions or billions of parameters <MathTex tex="\boldsymbol{\theta} \in \mathbb{R}^P" />.
        Finite differences require <MathTex tex="O(P)" /> forward evaluations per update—hopeless at
        modern scale. Symbolic expansion explodes algebraically when graphs branch and repeat.
      </p>
      <p>
        <strong>Reverse-mode automatic differentiation</strong> (backpropagation) records each
        elementary operation during the forward pass to compute{' '}
        <SymbolChip symbol="primal" tex="v_i" label="primal" color="indigo" />, then sweeps
        backward once from <MathTex tex="\mathcal{L}" /> accumulating adjoints{' '}
        <SymbolChip symbol="adjoint" tex="\bar{v}_i = \partial \mathcal{L} / \partial v_i" label="adjoint" color="rose" />.
        The entire gradient vector drops out in a single backward pass at a small constant factor of
        the forward pass cost.
      </p>
      <p>
        Step through the <strong>Autograd DAG</strong> on the left to watch primals fill in
        left-to-right (indigo), then adjoints flow right-to-left (rose). Click any node to inspect
        the exact local partial derivative on its incoming edges, and check the live finite-difference
        verification banner at the bottom.
      </p>
      <h3 className="font-serif text-xl font-semibold text-ink dark:text-slate-50">
        Curvature: What the Hessian Tells You
      </h3>
      <p>
        Switch to <strong>Gradient &amp; Hessian</strong> and click across the three landscapes.
        First-order gradient descent (<MathTex tex="-\nabla f(\mathbf{w})" />, rose) always points
        steepest downhill, but zig-zags violently across narrow valleys. Second-order curvature
        encoded in the Hessian <MathTex tex="\mathbf{H}(\mathbf{w})" /> rescales directions so
        the Newton step <MathTex tex="-\mathbf{H}^{-1}\nabla f" /> (teal) jumps straight to the
        bottom of an elliptic bowl—yet can be attracted <em>toward</em> a saddle point when an
        eigenvalue turns negative.
      </p>
    </div>
  ),

  math: (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink dark:text-slate-50">
          Jacobians, Hessians, VJPs &amp; Complexity
        </h2>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          Layout matches <code>CONVENTIONS.md</code>: numerator layout for Jacobians, column-vector
          gradients matching PyTorch parameters.
        </p>
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-slate-100">
          1. Jacobian, Gradient &amp; Hessian Definitions
        </h3>
        <MathTex
          display
          tex="[\mathbf{J}_f(\mathbf{x})]_{ij} = \frac{\partial y_i}{\partial x_j} \in \mathbb{R}^{m \times n}, \qquad \nabla_{\mathbf{x}} f(\mathbf{x}) = \mathbf{J}_f(\mathbf{x})^\top \in \mathbb{R}^n"
        />
        <MathTex
          display
          tex="[\mathbf{H}_f(\mathbf{x})]_{ij} = \frac{\partial^2 f}{\partial x_i \partial x_j} \in \mathbb{R}^{n \times n}"
        />
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-slate-100">
          2. Multivariate Chain Rule &amp; Reverse-Mode Accumulation
        </h3>
        <p>
          For any node <MathTex tex="v_i" /> inside a DAG with outgoing children{' '}
          <MathTex tex="\mathrm{ch}(i)" />, the adjoint sums contributions from every path to the
          loss:
        </p>
        <MathTex
          display
          tex="\bar{v}_i = \frac{\partial \mathcal{L}}{\partial v_i} = \sum_{j \in \mathrm{ch}(i)} \bar{v}_j\,\frac{\partial v_j}{\partial v_i}"
        />
        <p>
          In vector form, each backward kernel computes a <strong>vector-Jacobian product (VJP)</strong>{' '}
          <MathTex tex="\mathbf{u}^\top \mathbf{J}_f(\mathbf{x})" /> without ever materializing the
          full Jacobian matrix <MathTex tex="\mathbf{J}_f" />.
        </p>
      </section>

      <div className="overflow-x-auto rounded-xl border border-line dark:border-night-line">
        <table className="w-full text-left text-xs">
          <thead className="bg-subtle/70 text-muted dark:bg-night-subtle dark:text-slate-300">
            <tr>
              <th className="px-3 py-2 font-semibold">Method (f: ℝⁿ → ℝᵐ)</th>
              <th className="px-3 py-2 font-semibold">Full Jacobian Cost</th>
              <th className="px-3 py-2 font-semibold">Memory</th>
              <th className="px-3 py-2 font-semibold">Best Regime</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line dark:divide-night-line">
            <tr>
              <td className="px-3 py-2 font-medium">Central Finite Diff</td>
              <td className="px-3 py-2 font-mono">2n · C(f)</td>
              <td className="px-3 py-2 font-mono">O(1)</td>
              <td className="px-3 py-2">Unit-testing gradients</td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-medium">Forward-Mode (JVP)</td>
              <td className="px-3 py-2 font-mono">n · C(f)</td>
              <td className="px-3 py-2 font-mono">O(1)</td>
              <td className="px-3 py-2">n ≪ m (few inputs)</td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-medium">Reverse-Mode (VJP)</td>
              <td className="px-3 py-2 font-mono">m · C(f)</td>
              <td className="px-3 py-2 font-mono">O(activations)</td>
              <td className="px-3 py-2">m ≪ n (scalar loss)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-3">
        <ProofCard
          id="mc-proof-1"
          title="Proof 1: Gradient of a Quadratic Form"
          subtitle="Deriving ∇_w (½ wᵀQw) = Qw for symmetric Q"
          defaultOpen
        >
          <p>
            Write <MathTex tex="f(\mathbf{w}) = \frac{1}{2}\sum_{j,k} w_j Q_{jk} w_k" /> and
            differentiate with respect to coordinate <MathTex tex="w_i" /> using the product rule:
          </p>
          <MathTex display tex="\frac{\partial f}{\partial w_i} = \frac{1}{2}\left(\sum_k Q_{ik} w_k + \sum_j w_j Q_{ji}\right) = \frac{1}{2}\bigl[(\mathbf{Q} + \mathbf{Q}^\top)\mathbf{w}\bigr]_i." />
          <p>
            When <MathTex tex="\mathbf{Q} = \mathbf{Q}^\top" />, this simplifies cleanly to{' '}
            <MathTex tex="\nabla_{\mathbf{w}} f(\mathbf{w}) = \mathbf{Q}\mathbf{w}" /> and{' '}
            <MathTex tex="\mathbf{H}_f(\mathbf{w}) = \mathbf{Q}" />.
          </p>
        </ProofCard>

        <ProofCard
          id="mc-proof-2"
          title="Proof 2: Linear Layer Backward Pass (VJPs)"
          subtitle="Y = XWᵀ + b with upstream gradient Ȳ"
        >
          <p>
            By invariance of the Frobenius inner product{' '}
            <MathTex tex="d\mathcal{L} = \mathrm{tr}(\bar{\mathbf{Y}}^\top d\mathbf{Y})" /> and
            cyclic trace permutation:
          </p>
          <MathTex display tex="\mathrm{tr}\bigl(\bar{\mathbf{Y}}^\top (d\mathbf{X}\,\mathbf{W}^\top + \mathbf{X}\,d\mathbf{W}^\top + \mathbf{1}\,d\mathbf{b}^\top)\bigr) = \mathrm{tr}((\bar{\mathbf{Y}}\mathbf{W})^\top d\mathbf{X}) + \mathrm{tr}((\bar{\mathbf{Y}}^\top \mathbf{X})^\top d\mathbf{W}) + (\bar{\mathbf{Y}}^\top \mathbf{1})^\top d\mathbf{b}." />
          <p>
            Reading off each coefficient directly yields{' '}
            <MathTex tex="\bar{\mathbf{X}} = \bar{\mathbf{Y}}\mathbf{W}" />,{' '}
            <MathTex tex="\bar{\mathbf{W}} = \bar{\mathbf{Y}}^\top \mathbf{X}" />, and{' '}
            <MathTex tex="\bar{\mathbf{b}} = \sum_{b=1}^B \bar{\mathbf{Y}}_{b,:}" />.
          </p>
        </ProofCard>

        <ProofCard
          id="mc-proof-3"
          title="Proof 3: Central Difference O(ε²) Accuracy"
          subtitle="Why symmetric perturbations beat one-sided differences"
        >
          <p>Expand <MathTex tex="f(x \pm \epsilon)" /> with Taylor&apos;s theorem:</p>
          <MathTex display tex="f(x+\epsilon) = f(x) + \epsilon f'(x) + \frac{\epsilon^2}{2}f''(x) + O(\epsilon^3), \quad f(x-\epsilon) = f(x) - \epsilon f'(x) + \frac{\epsilon^2}{2}f''(x) + O(\epsilon^3)." />
          <p>
            Subtracting cancels the <MathTex tex="f(x)" /> and <MathTex tex="\epsilon^2 f''(x)" />{' '}
            terms simultaneously, leaving{' '}
            <MathTex tex="\frac{f(x+\epsilon)-f(x-\epsilon)}{2\epsilon} = f'(x) + O(\epsilon^2)" />.
          </p>
        </ProofCard>
      </div>

      <div className="space-y-3 pt-2">
        <CheckpointCard
          index={1}
          prompt={
            <span>
              In the Single Neuron MSE preset, why does the weight node <MathTex tex="w" /> use{' '}
              <code>+=</code> instead of <code>=</code> during backpropagation?
            </span>
          }
          solution={
            <span>
              Because <MathTex tex="w" /> fans out to two children: the forward product{' '}
              <MathTex tex="wx" /> and the L2 regularization term <MathTex tex="w^2" />. Overwriting{' '}
              <code>w.grad</code> would erase the gradient arriving from the first branch.
            </span>
          }
        />
        <CheckpointCard
          index={2}
          prompt={
            <span>
              Why do Hessian eigenvalues of <MathTex tex="[+2.0, -2.0]" /> warn against taking an
              unmodified Newton step?
            </span>
          }
          solution={
            <span>
              At a saddle point, <MathTex tex="\mathbf{H}" /> is indefinite. The Newton step jumps
              toward the critical point <MathTex tex="\nabla f = \mathbf{0}" /> regardless of
              whether it is a minimum, maximum, or saddle.
            </span>
          }
        />
        <CheckpointCard
          index={3}
          prompt={
            <span>
              If a layer maps <MathTex tex="\mathbb{R}^2 \to \mathbb{R}^{1000}" />, which AD mode
              computes the full Jacobian faster?
            </span>
          }
          solution={
            <span>
              <strong>Forward-mode (JVP)</strong>! It needs only 2 passes (one per input basis
              vector), whereas reverse-mode would need 1000 passes (one per output coordinate).
            </span>
          }
        />
      </div>
    </div>
  ),

  lineage: (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-slate-50">
        Lineage &amp; Engineering Trade-offs
      </h2>
      <p>
        Built directly on inner products and spectral decompositions from{' '}
        <Link to="/algo/linear-algebra-svd" className="font-medium text-accent hover:underline dark:text-accent-light">
          Linear Algebra &amp; SVD
        </Link>
        , reverse-mode AD unlocks modern optimization and deep architectures:
      </p>
      <div className="space-y-2.5">
        {[
          {
            slug: 'optimization-sgd-adamw',
            name: 'SGD, Momentum & AdamW',
            delta: 'Consumes exact parameter gradients and relies on Hessian conditioning to explain step-size limits.',
          },
          {
            slug: 'mlp-backprop-graph',
            name: 'MLP & Backpropagation',
            delta: 'Composes linear + nonlinear VJPs across layers with shared activation caching.',
          },
          {
            slug: 'meanflow',
            name: 'MeanFlow (2025)',
            delta: 'Uses JVPs directly inside training targets to relate average and instantaneous flow velocities.',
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
      <h3 className="pt-2 font-semibold text-ink dark:text-slate-100">Known Pitfalls</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Activation memory:</strong> Reverse-mode must retain intermediate forward tensors
          for backward VJPs. Activation checkpointing trades extra forward compute for lower VRAM.
        </li>
        <li>
          <strong>Catastrophic cancellation in finite differences:</strong> Choosing{' '}
          <MathTex tex="\epsilon" /> too small (e.g., <MathTex tex="10^{-14}" />) magnifies float64
          rounding noise when subtracting <MathTex tex="f(x+\epsilon) - f(x-\epsilon)" />.
        </li>
        <li>
          <strong>Vanishing / exploding Jacobian products:</strong> Repeated matrix multiplications
          along deep chains scale gradients exponentially by singular values—motivating LayerNorm,
          RMSNorm, and residual skip connections.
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
          Demonstrates custom <code>torch.autograd.Function</code> VJPs,{' '}
          <code>gradcheck</code>, and modern <code>torch.func</code> JVP/VJP/Hessian APIs.
        </p>
      </div>
      <CodeBlock code={codePy} filename="src/modules/matrix-calculus-autograd/code.py" />
      <div>
        <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-slate-50">
          Verified Sources
        </h3>
        <SourceList sources={meta.sources} />
      </div>
    </div>
  ),
};
