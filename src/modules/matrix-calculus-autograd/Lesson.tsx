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
        Turning knobs to shrink a mistake
      </h2>
      <p>
        Imagine a giant mixing board with millions of dials (weights). At the end sits a single
        red meter called the <strong>error</strong> (<MathTex tex="\mathcal{L}" />). To train an AI
        model, we need to ask one simple question for every single dial:
      </p>
      <blockquote className="rounded-r-xl border-l-4 border-accent bg-subtle/60 px-4 py-2.5 text-sm italic text-zinc-800 dark:bg-night-subtle dark:text-slate-200">
        &ldquo;If I nudge this dial up a tiny bit, does the error go up or down—and by how much?&rdquo;
      </blockquote>
      <p>
        That number is the <strong>gradient</strong>. If you wiggle one dial at a time, testing a
        million dials takes a million runs—way too slow!
      </p>
      <h3 className="pt-2 font-serif text-xl font-semibold text-ink dark:text-white">
        The clever shortcut: work backward (Autograd)
      </h3>
      <p>
        Instead of poking every dial separately, <strong>reverse-mode autograd</strong> (often
        called <em>backpropagation</em>) does just two quick trips through the calculation:
      </p>
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
        <li>
          <strong>Forward pass (blue):</strong> Run the math left to right and write down every
          box&apos;s answer <SymbolChip symbol="primal" tex="v_i" label="value" color="sky" />.
        </li>
        <li>
          <strong>Backward pass (orange):</strong> Start at the final error and walk right to left.
          Each box passes blame back to its inputs{' '}
          <SymbolChip symbol="adjoint" tex="\bar{v}_i" label="effect on L" color="amber" />.
        </li>
      </ol>
      <p>
        In <em>one</em> backward trip, you get the exact answer for every dial at once—whether you
        have 3 dials or 70 billion!
      </p>

      <MathFlowStrip
        steps={[
          { step: 'Forward', formula: 'v_i = f(v_{\\text{in}})', shape: 'L→R', note: 'Compute each box value' },
          { step: 'Score error', formula: '\\mathcal{L}', shape: 'scalar', note: 'Measure how wrong we were' },
          { step: 'Seed', formula: '\\bar{\\mathcal{L}} = 1', shape: 'scalar', note: 'Start walking backward' },
          { step: 'Backward', formula: '\\bar{v}_i += \\bar{v}_j \\frac{\\partial v_j}{\\partial v_i}', shape: 'R→L', note: 'Blame every weight once' },
        ]}
      />
      <div className="rounded-xl border border-line bg-subtle/60 p-4 text-sm dark:border-night-line dark:bg-night-subtle/50">
        <div className="mb-1.5 font-semibold text-ink dark:text-white">Try this on the left</div>
        <ul className="list-disc space-y-1 pl-5 text-zinc-700 dark:text-slate-300">
          <li>Click <strong>Reset</strong>, then <strong>Play</strong> to watch blue turn to orange.</li>
          <li>Click any box in the graph to see how much its inputs nudge it.</li>
          <li>
            Switch to <strong>2. Slope &amp; Bowl Shape</strong> and turn on <strong>Show 3D view</strong>{' '}
            to compare a smooth bowl with a Pringles saddle!
          </li>
        </ul>
      </div>

      <VisualTermSection
        terms={[
          {
            term: 'Derivative (Slope)',
            symbol: '\\frac{df}{dx}',
            visual: 'slope-tangent',
            plainMeaning: 'How steeply the output rises when you nudge one input sideways by a tiny amount.',
            analogy: 'Measuring the steepness of a hiking trail right under your shoes.',
            example: 'f(x) = x² at x = 3 → slope = 6',
          },
          {
            term: 'Gradient Vector',
            symbol: '\\nabla_{\\mathbf{w}} \\mathcal{L}',
            visual: 'vector-arrow',
            plainMeaning: 'All single-knob slopes packed into one arrow pointing steepest uphill.',
            analogy: 'A compass pointing straight up the mountain; flip its sign to walk downhill.',
            example: '[∂L/∂w₁, ∂L/∂w₂] = [−4, +1]',
          },
          {
            term: 'Chain Rule',
            symbol: '\\frac{\\partial L}{\\partial z}\\frac{\\partial z}{\\partial w}',
            visual: 'chain-gears',
            plainMeaning: 'Multiplies sensitivities across connected boxes so early dials know their impact on the final error.',
            analogy: 'Linked bicycle gears: turn the front gear 3× and the rear spins 2× more → 6× total.',
            example: '3 × 2 = 6× error change',
          },
          {
            term: 'Forward & Backward Pass',
            symbol: 'v_i \\;\\leftrightarrow\\; \\bar{v}_i',
            visual: 'forward-backward-pass',
            plainMeaning: 'One left-to-right trip computes the guess; one right-to-left trip gives every weight its gradient.',
            analogy: 'Baking a cake forward, then tasting it and adjusting each ingredient backward.',
            example: '1 backward trip covers 1M weights',
          },
          {
            term: 'Hessian Curvature',
            symbol: '\\mathbf{H}_f',
            visual: 'hessian-bowl-saddle',
            plainMeaning: 'The slope-of-the-slope table telling whether a flat spot is a safe bowl bottom or a tricky saddle.',
            analogy: 'Standing inside a soup bowl versus resting on the middle of a Pringles chip.',
            example: 'diag(+2, +4) → smooth valley',
          },
        ]}
      />

      <OpenCourseNotes slug="matrix-calculus-autograd" variant="compact" />
    </div>
  ),

  math: (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
          Slopes, tables of slopes, and curvature
        </h2>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          Here are the standard names you will see in textbooks and papers—each one is just a
          tidy way to organize derivatives.
        </p>
      </div>

      <section className="space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-white">1. Gradient, Jacobian &amp; Hessian</h3>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Gradient (<MathTex tex="\nabla_{\mathbf{w}} f" />):</strong> A list of slopes
            for one output (like the error <MathTex tex="\mathcal{L}" />). It always points uphill;
            minus the gradient points steepest downhill.
          </li>
          <li>
            <strong>Jacobian (<MathTex tex="\mathbf{J}_f" />):</strong> A grid of slopes when a
            layer has <em>multiple</em> outputs and <em>multiple</em> inputs.
          </li>
          <li>
            <strong>Hessian (<MathTex tex="\mathbf{H}_f" />):</strong> The &ldquo;slope of the
            slope&rdquo;—it tells you whether the surface curves like a bowl, a dome, or a saddle.
          </li>
        </ul>
        <MathTex
          display
          tex="[\mathbf{J}_f(\mathbf{x})]_{ij} = \frac{\partial y_i}{\partial x_j}, \qquad [\mathbf{H}_f(\mathbf{x})]_{ij} = \frac{\partial^2 f}{\partial x_i \partial x_j}"
        />
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
        <h3 className="font-semibold text-ink dark:text-white">2. The Chain Rule in plain words</h3>
        <p>
          If changing <MathTex tex="x" /> nudges <MathTex tex="z" /> by <MathTex tex="3\times" />,
          and changing <MathTex tex="z" /> nudges the error <MathTex tex="\mathcal{L}" /> by{' '}
          <MathTex tex="2\times" />, then changing <MathTex tex="x" /> nudges{' '}
          <MathTex tex="\mathcal{L}" /> by <MathTex tex="3 \times 2 = 6\times" />. If a variable
          feeds into <strong>two</strong> branches, we simply add both paths together:
        </p>
        <MathTex
          display
          tex="\bar{v}_i = \sum_{j \in \text{children}(i)} \bar{v}_j \cdot \frac{\partial v_j}{\partial v_i}"
        />
      </section>

      <FormulaDecoder
        rows={[
          { symbol: '\\mathcal{L}', meaning: 'Error score (smaller is better)', example: '(guess − target)²' },
          { symbol: 'w', meaning: 'Adjustable weight knob inside the model', example: 'w = 0.5' },
          { symbol: '\\frac{\\partial \\mathcal{L}}{\\partial w}', meaning: 'How much nudging w changes the error', example: '−4.0 (turn w up!)' },
          { symbol: '\\eta', meaning: 'Step size (learning rate)', example: '0.1' },
          { symbol: '\\mathbf{H}_f', meaning: 'Curvature table (bowl, hill, or saddle?)', example: '[[2, 0], [0, 4]]' },
        ]}
      />

      <TheoryDeepDive
        pieces={[
          {
            piece: 'Why does the chain rule multiply?',
            tex: '\\bar{v}_j \\cdot \\frac{\\partial v_j}{\\partial v_i}',
            why: 'Sensitivities act like scaling factors. If wobbling w moves z by 3× and wobbling z moves the loss by 2×, the combined wobble travels both stretches in sequence: 3 × 2 = 6×.',
          },
          {
            piece: 'Why add when a weight feeds two branches?',
            tex: '\\sum_{j \\in \\text{children}(i)}',
            why: 'Changing w simultaneously nudges both downstream branches at once. Adding the gradient arriving from each branch gives the true total effect on the loss.',
          },
          {
            piece: 'Why reverse-mode instead of forward-mode?',
            tex: '\\mathbb{R}^{10^9} \\to \\mathbb{R}^1',
            why: 'Neural networks have millions or billions of inputs (weights) and just one output (loss). Walking backward from that single output reuses shared intermediate products and computes every gradient in one pass.',
          },
        ]}
      />

      <TheoryMasterclass stage={0} slug="matrix-calculus-autograd" />

      <WorkedExample
        title="Worked Example 1: One tiny neuron by hand"
        subtitle="Forward pass + backward pass with simple everyday numbers"
        steps={[
          {
            label: 'Setup',
            detail: (
              <span>
                Input <MathTex tex="x = 2" />, weight <MathTex tex="w = 0.5" />, true target{' '}
                <MathTex tex="y = 2" />. Our mini model predicts{' '}
                <MathTex tex="\hat{y} = w \cdot x" />.
              </span>
            ),
          },
          {
            label: 'Forward pass (guess & error)',
            detail: (
              <span>
                Guess: <MathTex tex="\hat{y} = 0.5 \times 2 = 1.0" />. Error:{' '}
                <MathTex tex="\mathcal{L} = (\hat{y} - y)^2 = (1.0 - 2)^2 = 1.0" />.
              </span>
            ),
          },
          {
            label: 'Backward pass (chain rule)',
            detail: (
              <span>
                How error changes with guess:{' '}
                <MathTex tex="2(\hat{y} - y) = 2(1.0 - 2) = -2" />. How guess changes with{' '}
                <MathTex tex="w" />: <MathTex tex="x = 2" />. Multiply:{' '}
                <MathTex tex="\frac{\partial \mathcal{L}}{\partial w} = (-2) \times 2 = -4" />!
              </span>
            ),
          },
        ]}
        takeaway="The negative slope (−4) tells the model: raising w will push the error sharply DOWN."
      />

      <WorkedExample
        title="Worked Example 2: Taking one learning step"
        subtitle="Watching the error drop from 1.00 to 0.04 in a single update"
        steps={[
          {
            label: 'Pick a small step size',
            detail: (
              <span>
                Choose learning rate <MathTex tex="\eta = 0.1" />.
              </span>
            ),
          },
          {
            label: 'Update the knob opposite the slope',
            detail: (
              <span>
                <MathTex tex="w_{\text{new}} = 0.5 - (0.1 \times (-4)) = 0.5 + 0.4 = 0.9" />.
              </span>
            ),
          },
          {
            label: 'Check the new error',
            detail: (
              <span>
                New guess: <MathTex tex="0.9 \times 2 = 1.8" /> (much closer to 2!). New error:{' '}
                <MathTex tex="(1.8 - 2)^2 = 0.04" /> — down 96% in one step!
              </span>
            ),
          },
        ]}
        takeaway="Every neural network—from a tiny spam filter to a huge language model—repeats this exact nudge millions of times."
      />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-ink dark:text-white">
          Optional Proofs (click to open)
        </h3>
        <ProofCard
          id="mc-proof-1"
          title="Gradient of a simple bowl shape"
          subtitle="Why ½ wᵀQw has slope Qw"
        >
          <p>
            For a symmetric matrix <MathTex tex="\mathbf{Q}" />, differentiate{' '}
            <MathTex tex="f(\mathbf{w}) = \frac{1}{2}\sum_{j,k} w_j Q_{jk} w_k" /> with respect to{' '}
            <MathTex tex="w_i" />:
          </p>
          <MathTex display tex="\frac{\partial f}{\partial w_i} = \frac{1}{2}\bigl[(\mathbf{Q}+\mathbf{Q}^\top)\mathbf{w}\bigr]_i = (\mathbf{Q}\mathbf{w})_i." />
          <p>Taking one more derivative gives the constant curvature matrix <MathTex tex="\mathbf{H}_f = \mathbf{Q}" />.</p>
        </ProofCard>

        <ProofCard
          id="mc-proof-2"
          title="Backward rule for a neural network layer"
          subtitle="Y = XWᵀ + b"
        >
          <p>
            When a downstream layer sends back the error signal <MathTex tex="\bar{\mathbf{Y}}" />,
            we can compute all three gradients directly by matching matrix shapes:
          </p>
          <MathTex display tex="\bar{\mathbf{X}} = \bar{\mathbf{Y}}\mathbf{W}, \qquad \bar{\mathbf{W}} = \bar{\mathbf{Y}}^\top \mathbf{X}, \qquad \bar{\mathbf{b}} = \sum_{b=1}^{B} \bar{\mathbf{Y}}_{b,:}." />
        </ProofCard>
      </div>

      <InteractiveQuiz
        questions={[
          {
            prompt: 'Why is reverse-mode autograd preferred over testing one weight at a time?',
            options: [
              'It uses zero memory',
              'One backward pass finds the slope for every weight at once',
              'It only works for 2 weights',
              'It avoids multiplication completely',
            ],
            answerIndex: 1,
            explanation: 'Because neural networks have millions of weights and just 1 scalar error, walking backward from the error gets all gradients in a single trip.',
          },
          {
            prompt: 'If changing x nudges z by 3× and changing z nudges error L by −2×, how does x nudge L?',
            options: ['+1×', '+5×', '−6×', '−1.5×'],
            answerIndex: 2,
            explanation: 'By the chain rule, chained sensitivities multiply: 3 × (−2) = −6×.',
          },
          {
            prompt: 'What does a negative gradient (dL/dw = −4) tell the model to do with weight w?',
            options: ['Decrease w', 'Increase w to lower the error', 'Delete w', 'Keep w frozen'],
            answerIndex: 1,
            explanation: 'Negative slope means error drops as w increases, so w_new = w − η(−4) moves w upward.',
          },
        ]}
      />

      <div className="space-y-3 pt-2">
        <CheckpointCard
          index={1}
          prompt={
            <span>
              In the <strong>One Neuron</strong> graph, notice that <strong>w</strong> connects to
              two places (the product <code>wx</code> and the penalty <code>w²</code>). Why do we{' '}
              <strong>add</strong> the two orange gradients instead of replacing the first one?
            </span>
          }
          solution={
            <span>
              Because nudging <strong>w</strong> changes the error through <em>both</em> paths at
              the same time. Adding them captures the total effect (in PyTorch, that&apos;s why
              gradients accumulate with <code>+=</code>).
            </span>
          }
        />
        <CheckpointCard
          index={2}
          prompt={
            <span>
              In <strong>2. Slope &amp; Bowl Shape</strong>, click <strong>Pringles Saddle</strong>.
              Why can a smart Newton jump behave strangely there?
            </span>
          }
          solution={
            <span>
              A saddle curves upward in one direction and downward in another (one positive and one
              negative curvature number). Newton&apos;s jump just aims for the flat spot in the
              middle—even if it isn&apos;t a true bottom!
            </span>
          }
        />
        <CheckpointCard
          index={3}
          prompt={
            <span>
              When a model has 1,000,000 inputs (weights) and 1 output (error), why is walking{' '}
              <em>backward</em> so much faster than walking <em>forward</em>?
            </span>
          }
          solution={
            <span>
              Walking forward computes one input at a time (1,000,000 trips). Walking backward
              starts from the single output, so <strong>1 trip</strong> gives every single gradient
              at once!
            </span>
          }
        />
      </div>
    </div>
  ),

  lineage: (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Where you&apos;ll see this next
      </h2>
      <p>
        Autograd is the engine inside PyTorch, JAX, and TensorFlow. Once you understand these
        gradients, every training loop makes sense:
      </p>
      <div className="space-y-2.5">
        {[
          {
            slug: 'optimization-sgd-adamw',
            name: 'SGD, Momentum & AdamW',
            desc: 'How optimizers turn these raw downhill arrows into smooth, fast learning steps.',
          },
          {
            slug: 'mlp-backprop-graph',
            name: 'Neural Networks (MLPs)',
            desc: 'Stacks many simple linear + curved layers together and trains them all with one backward pass.',
          },
          {
            slug: 'meanflow',
            name: 'MeanFlow (2025)',
            desc: 'Modern image generation models even use forward-mode derivatives inside their training target.',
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
      <h3 className="pt-2 font-semibold text-ink dark:text-white">Common gotchas</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>
          <strong>Memory cost:</strong> To walk backward, PyTorch remembers every forward box value
          until the backward pass finishes—that&apos;s why big batch sizes fill up GPU memory.
        </li>
        <li>
          <strong>Vanishing or exploding gradients:</strong> Multiplying dozens of small numbers in
          a row shrinks the signal to zero; multiplying huge ones makes it blow up. Normalization
          and skip connections fix this in deep networks.
        </li>
      </ul>
    </div>
  ),

  code: (
    <div className="space-y-5">
      <PythonExercise slug="matrix-calculus-autograd" />
      <div>
        <h2 className="font-serif text-xl font-semibold text-ink dark:text-white">
          Reference PyTorch code
        </h2>
        <p className="mt-1 text-xs text-muted dark:text-slate-400">
          Write your own backward rule in PyTorch and double-check it automatically with{' '}
          <code>gradcheck</code>.
        </p>
      </div>
      <CodeBlock code={codePy} filename="matrix_calculus_autograd.py" />
      <OpenCourseNotes slug="matrix-calculus-autograd" variant="full" />
      <div>
        <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-white">
          Great free books &amp; papers
        </h3>
        <SourceList sources={meta.sources} />
      </div>
    </div>
  ),
};
