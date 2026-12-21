import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CheckpointCard } from '../../components/CheckpointCard';
import { CodeBlock } from '../../components/CodeBlock';
import { FormulaDecoder } from '../../components/FormulaDecoder';
import { InteractiveQuiz } from '../../components/InteractiveQuiz';
import { MathFlowStrip } from '../../components/MathFlowStrip';
import { MathTex, SymbolChip } from '../../components/MathTex';
import { OpenCourseNotes } from '../../components/OpenCourseNotes';
import { ProofCard } from '../../components/ProofCard';
import { PythonExercise } from '../../components/PythonExercise';
import { SourceList } from '../../components/SourceList';
import { TheoryDeepDive } from '../../components/TheoryDeepDive';
import { TheoryMasterclass } from '../../components/TheoryMasterclass';
import { VisualTermSection } from '../../components/VisualTermCard';
import { WorkedExample } from '../../components/WorkedExample';
import codePy from './code.py?raw';
import { meta } from './meta';

export const lessonTabs = {
  intuition: (
    <div className="prose-editorial space-y-4">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Think of a matrix as a rubber sheet
      </h2>
      <p>
        In school, a matrix looks like a boring box of numbers. Visually, it is much friendlier: a
        matrix <SymbolChip symbol="A" tex="\mathbf{A}" label="matrix" color="sky" /> grabs a flat
        grid of dots and smoothly <strong>rotates, stretches, tilts, or flips</strong> it.
      </p>
      <p>
        Look at the dashed circle on the left. No matter how messy a matrix seems, it always turns
        that circle into an oval (an <strong>ellipse</strong>).
      </p>

      <MathFlowStrip
        steps={[
          { step: 'Start circle', formula: '\\mathbf{x}', shape: '[2]', note: 'Points on the unit circle' },
          { step: 'First turn', formula: '\\mathbf{V}^\\top \\mathbf{x}', shape: '[2]', note: 'Line up stretch axes' },
          { step: 'Stretch', formula: '\\boldsymbol{\\Sigma}(\\mathbf{V}^\\top \\mathbf{x})', shape: '[2]', note: 'Scale by σ₁ and σ₂' },
          { step: 'Final turn', formula: '\\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top \\mathbf{x}', shape: '[2]', note: 'Turn into final place' },
        ]}
      />
      <div className="rounded-xl border border-line bg-subtle/60 p-4 text-sm dark:border-night-line dark:bg-night-subtle/50">
        <div className="mb-1.5 font-semibold text-ink dark:text-white">Try this on the left</div>
        <ul className="list-disc space-y-1 pl-5 text-zinc-700 dark:text-slate-300">
          <li>
            Click <strong>Play 3 steps</strong> to see the move broken into slow motion.
          </li>
          <li>
            Drag the blue dot <strong>a₁</strong> and orange dot <strong>a₂</strong> right on top
            of each other—watch the ellipse squash flat into a single line!
          </li>
          <li>
            Click <strong>Flip Mirror</strong> to see what a negative area factor means.
          </li>
        </ul>
      </div>

      <h3 className="pt-2 font-serif text-xl font-semibold text-ink dark:text-white">
        The big secret of SVD: just three simple moves
      </h3>
      <p>
        <strong>Singular Value Decomposition (SVD)</strong> says <em>every</em> matrix—square,
        tall, wide, even squashed—is just three tiny steps in a row:
      </p>
      <MathTex display tex="\mathbf{A} = \mathbf{U}\,\boldsymbol{\Sigma}\,\mathbf{V}^\top" />
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
        <li>
          <SymbolChip symbol="Vt" tex="\mathbf{V}^\top" label="first turn" color="rose" /> — Spin
          the circle so its natural stretch directions line up neatly with the x and y axes.
        </li>
        <li>
          <SymbolChip symbol="Sigma" tex="\boldsymbol{\Sigma}" label="stretch" color="amber" /> —
          Stretch horizontally and vertically by two simple numbers (called <strong>singular
          values</strong>, σ₁ and σ₂).
        </li>
        <li>
          <SymbolChip symbol="U" tex="\mathbf{U}" label="final turn" color="teal" /> — Spin (or
          mirror-flip) the finished oval into its final position.
        </li>
      </ol>

      <h3 className="pt-2 font-serif text-xl font-semibold text-ink dark:text-white">
        Why do the other two tabs matter?
      </h3>
      <p>
        In <strong>2. Right Angles</strong>, you see how to fix two tilted arrows so they stand at
        a crisp 90° angle with length 1 (Gram-Schmidt). Perpendicular unit arrows make math way
        easier and prevent rounding errors.
      </p>
      <p>
        In <strong>3. Compress Matrix</strong>, slide down from 4 layers to 2. You&apos;ll see you
        can throw away half the layers and still keep almost the entire picture—the exact trick
        behind image compression, PCA, and fast AI fine-tuning (LoRA).
      </p>

      <VisualTermSection
        terms={[
          {
            term: 'Vector',
            symbol: '\\mathbf{v}',
            visual: 'vector-arrow',
            plainMeaning: 'An arrow with a direction and a length, stored as a short list of step counts.',
            analogy: 'GPS walking directions: 3 blocks east, 2 blocks north.',
            example: '[3, 2] has length √13 ≈ 3.6',
          },
          {
            term: 'Dot Product & Projection',
            symbol: '\\mathbf{b}^\\top \\mathbf{x}',
            visual: 'dot-projection',
            plainMeaning: 'Measures how strongly two arrows line up, or casts one arrow’s shadow onto another.',
            analogy: 'Sun directly overhead shining an arrow’s shadow straight down onto a floor rod.',
            example: '90° arrows → dot product = 0',
          },
          {
            term: 'Orthonormal Basis',
            symbol: '\\mathbf{q}_1, \\mathbf{q}_2',
            visual: 'right-angle-basis',
            plainMeaning: 'Clean perpendicular grid axes of length 1 built by stripping shadows off tilted arrows.',
            analogy: 'Straightening crooked map streets into crisp north–south and east–west blocks.',
            example: '‖qᵢ‖ = 1 and qᵢᵀqⱼ = 0',
          },
          {
            term: 'SVD (3-Move Split)',
            symbol: '\\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top',
            visual: 'svd-3moves',
            plainMeaning: 'Breaks any matrix into first turn, straight stretch along axes, and final turn.',
            analogy: 'Turning dough, rolling it flat along one line, then placing it on the tray.',
            example: 'det size = σ₁ × σ₂',
          },
          {
            term: 'Low-Rank Compression',
            symbol: '\\mathbf{A}_k',
            visual: 'low-rank-layers',
            plainMeaning: 'Rebuilds a matrix using only its strongest stretch layers and drops tiny noise layers.',
            analogy: 'Saving the bold sketch of a photo while throwing away invisible pixel dust.',
            example: 'σ = [5.0, 0.1] keeps 99.96% energy',
          },
        ]}
      />

      <OpenCourseNotes slug="linear-algebra-svd" variant="compact" />
    </div>
  ),

  math: (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
          The formulas, unpacked gently
        </h2>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          Hover over any colored symbol chip to light up the matching piece on the diagram.
        </p>
      </div>

      <section className="space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-white">1. Dropping a shadow (Projection)</h3>
        <p>
          To find how much of arrow <MathTex tex="\mathbf{x}" /> points along arrow{' '}
          <MathTex tex="\mathbf{b}" />, take their dot product, divide by{' '}
          <MathTex tex="\mathbf{b}" />&apos;s squared length, and scale <MathTex tex="\mathbf{b}" />:
        </p>
        <MathTex display tex="\mathrm{proj}_{\mathbf{b}}(\mathbf{x}) = \frac{\mathbf{b}^\top \mathbf{x}}{\mathbf{b}^\top \mathbf{b}}\,\mathbf{b}" />
        <p>
          <strong>Gram-Schmidt</strong> uses this shadow trick over and over: subtract each
          earlier arrow&apos;s shadow, then shrink what&apos;s left to length 1. What remains is
          guaranteed to be at 90° to everything before it:
        </p>
        <MathTex display tex="r_{ij} = \mathbf{q}_i^\top \mathbf{v}_j, \quad \mathbf{v}_j \leftarrow \mathbf{v}_j - r_{ij}\mathbf{q}_i, \qquad \mathbf{q}_j = \frac{\mathbf{v}_j}{\|\mathbf{v}_j\|_2}" />
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-white">2. Reading the SVD formula</h3>
        <p>
          Any matrix <SymbolChip symbol="A" tex="\mathbf{A}" color="sky" /> splits into a final
          turn <SymbolChip symbol="U" tex="\mathbf{U}" color="teal" />, a diagonal list of stretch
          amounts <SymbolChip symbol="Sigma" tex="\boldsymbol{\Sigma}" color="amber" />, and a
          first turn <SymbolChip symbol="Vt" tex="\mathbf{V}^\top" color="rose" />:
        </p>
        <MathTex display tex="\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top = \sum_{i=1}^{r} \sigma_i\,\mathbf{u}_i \mathbf{v}_i^\top, \qquad \sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0" />
        <p>Three handy numbers come free from those stretch values:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Biggest stretch:</strong> <MathTex tex="\|\mathbf{A}\|_2 = \sigma_1" />
          </li>
          <li>
            <strong>Area / volume factor:</strong>{' '}
            <MathTex tex="|\det(\mathbf{A})| = \sigma_1 \sigma_2 \cdots \sigma_n" />
          </li>
          <li>
            <strong>How squashed it is (condition number):</strong>{' '}
            <MathTex tex="\kappa(\mathbf{A}) = \sigma_1 / \sigma_r" /> (big numbers mean
            unstable equations!)
          </li>
        </ul>
      </section>

      <FormulaDecoder
        rows={[
          { symbol: '\\mathbf{A}', meaning: 'The full transformation matrix (table of numbers)', example: '[[2, 1], [0, 3]]' },
          { symbol: '\\mathbf{V}^\\top', meaning: 'First turn: lines up stretch directions with axes', example: '90° or 30° spin' },
          { symbol: '\\boldsymbol{\\Sigma}', meaning: 'Stretch amounts along each perpendicular axis', example: 'σ₁ = 5.0, σ₂ = 0.1' },
          { symbol: '\\mathbf{U}', meaning: 'Final turn (or mirror flip) into place', example: 'rotation matrix' },
          { symbol: '\\det(\\mathbf{A})', meaning: 'Signed area factor of the unit square', example: '2×3 − 1×0 = 6' },
        ]}
      />

      <TheoryDeepDive
        pieces={[
          {
            piece: 'Why split A into three matrices instead of one?',
            tex: '\\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top',
            why: 'Arbitrary matrices tangle rotation and stretching together. Splitting them isolates pure rigid spins (U, Vᵀ) from pure axis stretching (Σ), which makes area, length, and inverses trivial to read.',
          },
          {
            piece: 'Why divide by bᵀb when projecting?',
            tex: '\\frac{\\mathbf{b}^\\top \\mathbf{x}}{\\mathbf{b}^\\top \\mathbf{b}}\\,\\mathbf{b}',
            why: 'If you double the length of the reference arrow b, the shadow should NOT double. Dividing by ‖b‖² cancels out b’s own length so only direction matters.',
          },
          {
            piece: 'Why measure energy with squared singular values?',
            tex: '\\sigma_i^2',
            why: 'Total matrix energy equals the sum of squared entries, and rotations preserve squared lengths. So σ₁² + σ₂² + … equals the exact energy—letting you tell immediately how much signal survives when dropping small layers.',
          },
        ]}
      />

      <TheoryMasterclass stage={0} slug="linear-algebra-svd" />

      <WorkedExample
        title="Worked Example 1: Moving a real point & checking area"
        subtitle="Watch how a 2×2 matrix acts on (1, 1) using plain arithmetic"
        steps={[
          {
            label: 'Pick a matrix and a point',
            detail: (
              <span>
                Let <MathTex tex="\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 0 & 3 \end{bmatrix}" /> and
                point <MathTex tex="\mathbf{x} = \begin{bmatrix} 1 \\ 1 \end{bmatrix}" />.
              </span>
            ),
          },
          {
            label: 'Multiply row by column',
            detail: (
              <span>
                New x = <MathTex tex="(2 \times 1) + (1 \times 1) = 3" />. New y ={' '}
                <MathTex tex="(0 \times 1) + (3 \times 1) = 3" />. So the point lands at{' '}
                <MathTex tex="(3, 3)" />!
              </span>
            ),
          },
          {
            label: 'Check how much area grew',
            detail: (
              <span>
                <MathTex tex="\det(\mathbf{A}) = (2 \times 3) - (1 \times 0) = 6" />. Every 1×1
                square on the grid now covers 6 squares of area.
              </span>
            ),
          },
          {
            label: 'Match with SVD stretch values',
            detail: (
              <span>
                SVD finds <MathTex tex="\sigma_1 \approx 3.21" /> and{' '}
                <MathTex tex="\sigma_2 \approx 1.87" />. Multiply them:{' '}
                <MathTex tex="3.21 \times 1.87 \approx 6.00 = |\det(\mathbf{A})|" />!
              </span>
            ),
          },
        ]}
        takeaway="The product of the SVD stretch numbers always equals the total area change of the matrix."
      />

      <WorkedExample
        title="Worked Example 2: Compressing a tiny 2×2 grayscale image"
        subtitle="Why dropping a tiny layer barely changes the picture"
        steps={[
          {
            label: 'Suppose SVD gives two layers',
            detail: (
              <span>
                Layer 1 has strength <MathTex tex="\sigma_1 = 5.0" />. Layer 2 has strength{' '}
                <MathTex tex="\sigma_2 = 0.1" />.
              </span>
            ),
          },
          {
            label: 'Measure total brightness energy',
            detail: (
              <span>
                Total energy = <MathTex tex="5.0^2 + 0.1^2 = 25.00 + 0.01 = 25.01" />.
              </span>
            ),
          },
          {
            label: 'Drop Layer 2',
            detail: (
              <span>
                Fraction kept = <MathTex tex="25.00 / 25.01 = 99.96\%" />! The pixel error across
                the entire image is just <MathTex tex="0.1" />.
              </span>
            ),
          },
        ]}
        takeaway="Real photos and neural-network weights often have dozens of tiny layers like 0.1. Dropping them saves huge storage while keeping 99%+ of the pattern."
      />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-ink dark:text-white">
          Optional Proofs (click to open)
        </h3>
        <ProofCard
          id="la-proof-1"
          title="Why stretch numbers are never negative"
          subtitle="Connecting SVD to AᵀA"
        >
          <p>
            Multiply <MathTex tex="\mathbf{A}^\top \mathbf{A}" />. For any vector{' '}
            <MathTex tex="\mathbf{x}" />, the number{' '}
            <MathTex tex="\mathbf{x}^\top (\mathbf{A}^\top \mathbf{A})\mathbf{x} = \|\mathbf{A}\mathbf{x}\|_2^2" />{' '}
            is a squared length, so it can never be negative. That guarantees its eigenvalues{' '}
            <MathTex tex="\lambda_i \ge 0" />, and we simply set{' '}
            <MathTex tex="\sigma_i = \sqrt{\lambda_i} \ge 0" />.
          </p>
          <p className="mt-2">
            Defining <MathTex tex="\mathbf{u}_i = \frac{1}{\sigma_i}\mathbf{A}\mathbf{v}_i" />{' '}
            automatically produces unit arrows at right angles to each other:
          </p>
          <MathTex display tex="\mathbf{u}_i^\top \mathbf{u}_j = \frac{\lambda_j}{\sigma_i \sigma_j}\mathbf{v}_i^\top \mathbf{v}_j = \delta_{ij}." />
        </ProofCard>

        <ProofCard
          id="la-proof-2"
          title="Why keeping the biggest layers gives the best compression"
          subtitle="The Eckart-Young-Mirsky error rule"
        >
          <p>
            Rotations do not change distances or total grid energy. So the leftover error between
            the original grid <MathTex tex="\mathbf{A}" /> and the compressed grid{' '}
            <MathTex tex="\mathbf{A}_k" /> is literally just the size of the layers we threw away:
          </p>
          <MathTex display tex="\|\mathbf{A} - \mathbf{A}_k\|_F = \|\boldsymbol{\Sigma} - \boldsymbol{\Sigma}_k\|_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}." />
        </ProofCard>
      </div>

      <InteractiveQuiz
        questions={[
          {
            prompt: 'In SVD (A = U Σ Vᵀ), what do the matrices U and Vᵀ do geometrically?',
            options: [
              'They stretch the space to be bigger',
              'They only rotate (or mirror-flip) without changing lengths',
              'They erase all dimensions down to zero',
              'They add random noise to the grid',
            ],
            answerIndex: 1,
            explanation: 'U and Vᵀ are orthogonal matrices — they preserve lengths and right angles, so all stretching happens purely in Σ.',
          },
          {
            prompt: 'If a 2×2 matrix has singular values σ₁ = 4 and σ₂ = 0, what does the unit circle become?',
            options: ['A bigger circle', 'A flat 1D line segment', 'A cube', 'It stays unchanged'],
            answerIndex: 1,
            explanation: 'A zero singular value completely squashes the second direction, collapsing the 2D circle onto a 1D line (rank 1).',
          },
          {
            prompt: 'Why is dropping tiny singular values useful in machine learning?',
            options: [
              'It makes matrices bigger',
              'It removes almost no information while saving storage and compute',
              'It guarantees zero error always',
              'It turns negative numbers positive',
            ],
            answerIndex: 1,
            explanation: 'The squared error equals the sum of dropped σᵢ². Dropping tiny values preserves nearly the whole pattern cheaply.',
          },
        ]}
      />

      <div className="space-y-3 pt-2">
        <CheckpointCard
          index={1}
          prompt={
            <span>
              In the left lab, click <strong>Flip Mirror</strong>. Why is the area factor negative (
              <MathTex tex="\text{det} < 0" />), even though both stretch values σ₁ and σ₂ are
              positive?
            </span>
          }
          solution={
            <span>
              Stretch lengths are always positive. The mirror flip is tucked inside the turning
              matrices <MathTex tex="\mathbf{U}" /> or <MathTex tex="\mathbf{V}" />, which makes
              the signed area negative while leaving the actual size{' '}
              <MathTex tex="|\det(\mathbf{A})| = \sigma_1 \sigma_2" /> positive.
            </span>
          }
        />
        <CheckpointCard
          index={2}
          prompt={
            <span>
              Suppose a grid&apos;s stretch values are <MathTex tex="[10,\; 2,\; 0.05]" />. What
              happens if we drop the 3rd layer?
            </span>
          }
          solution={
            <span>
              You lose almost nothing! The error is only{' '}
              <MathTex tex="\sqrt{0.05^2} = 0.05" />, which is tiny compared to the first two
              layers (<MathTex tex="10" /> and <MathTex tex="2" />).
            </span>
          }
        />
        <CheckpointCard
          index={3}
          prompt={
            <span>
              What does <MathTex tex="\mathbf{q}_1 \cdot \mathbf{q}_2 = 0" /> tell you visually in
              the <strong>2. Right Angles</strong> tab?
            </span>
          }
          solution={
            <span>
              It means the two arrows meet at an exact 90° angle (they have zero shadow on each
              other).
            </span>
          }
        />
      </div>
    </div>
  ),

  lineage: (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Where you&apos;ll actually see this in AI
      </h2>
      <p>
        Matrices, right angles, and SVD show up everywhere behind the scenes in modern machine
        learning:
      </p>
      <div className="space-y-2.5">
        {[
          {
            slug: 'matrix-calculus-autograd',
            name: 'Lesson 2: Gradients & Autograd',
            desc: 'Next step — uses these exact vector and matrix ideas to measure slopes and train neural networks.',
          },
          {
            slug: 'bias-variance-ols',
            name: 'Linear Regression (Best-Fit Line)',
            desc: 'Fitting a straight line to noisy data is literally dropping a shadow (projection) onto the data grid.',
          },
          {
            slug: 'pca-kmeans-gmm-em',
            name: 'PCA (Simplifying Big Tables)',
            desc: 'Finds the main stretch directions of a dataset so you can plot 100 columns on a flat 2D screen.',
          },
          {
            slug: 'lora-sparse-moe',
            name: 'LoRA (Fast LLM Fine-Tuning)',
            desc: 'Updates huge language models cheaply by learning just a few top layers instead of the whole matrix.',
          },
        ].map((item) => (
          <Link
            key={item.slug}
            to={`/algo/${item.slug}`}
            className="flex items-start justify-between gap-3 rounded-xl border border-line bg-subtle/40 p-3.5 transition hover:border-accent/50 dark:border-night-line dark:bg-night-subtle/40"
          >
            <div>
              <div className="font-semibold text-ink dark:text-white">{item.name}</div>
              <div className="mt-0.5 text-xs text-muted dark:text-slate-400">{item.desc}</div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-accent dark:text-accent-light" />
          </Link>
        ))}
      </div>

      <h3 className="pt-2 font-semibold text-ink dark:text-white">Watch out for these traps</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Squashed matrices blow up tiny errors:</strong> If you drag <strong>a₁</strong>{' '}
          and <strong>a₂</strong> nearly together, the stretch ratio shoots way up. Trying to
          &quot;undo&quot; (invert) a nearly flat matrix amplifies tiny noise into huge nonsense.
        </li>
        <li>
          <strong>Order of signs doesn&apos;t matter:</strong> Flipping both <MathTex tex="\mathbf{u}_i" />{' '}
          and <MathTex tex="\mathbf{v}_i" /> gives the exact same matrix back, so different Python
          libraries may pick opposite arrow signs—that&apos;s totally normal!
        </li>
      </ul>
    </div>
  ),

  code: (
    <div className="space-y-5">
      <PythonExercise slug="linear-algebra-svd" />
      <div>
        <h2 className="font-serif text-xl font-semibold text-ink dark:text-white">
          Reference PyTorch code
        </h2>
        <p className="mt-1 text-xs text-muted dark:text-slate-400">
          Every key line in this PyTorch example matches the formulas in Step-by-Step Math.
        </p>
      </div>
      <CodeBlock code={codePy} filename="linear_algebra_svd.py" />
      <OpenCourseNotes slug="linear-algebra-svd" variant="full" />
      <div>
        <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-white">
          Great free books to go deeper
        </h3>
        <SourceList sources={meta.sources} />
      </div>
    </div>
  ),
};
