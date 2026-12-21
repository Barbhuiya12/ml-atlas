import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CheckpointCard } from '../../components/CheckpointCard';
import { CodeBlock } from '../../components/CodeBlock';
import { FormulaDecoder } from '../../components/FormulaDecoder';
import { InteractiveQuiz } from '../../components/InteractiveQuiz';
import { MathFlowStrip } from '../../components/MathFlowStrip';
import { MathTex } from '../../components/MathTex';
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
        Walking downhill in thick fog
      </h2>
      <p>
        Training a model is like standing on a foggy mountain blindfolded and trying to reach the
        lowest valley. You can feel which way the ground slopes right under your boots—that&apos;s
        the gradient—and take a step downhill.
      </p>
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
        <li>
          <strong>SGD (gray):</strong> Simply steps opposite the slope right now. Easy, but in a
          narrow canyon it zig-zags wildly from wall to wall.
        </li>
        <li>
          <strong>Momentum (orange):</strong> Acts like a heavy bowling ball. Sideways zig-zags
          cancel out while downhill speed builds smoothly!
        </li>
        <li>
          <strong>RMSProp (green):</strong> Remembers how steep each direction usually is—taking
          smaller steps on cliffs and bigger steps on gentle plains.
        </li>
        <li>
          <strong>AdamW (blue):</strong> Combines <em>both</em> the heavy bowling ball and adaptive
          step sizes, plus gently shrinks overly large weights so the model stays simple. That&apos;s
          why it is the default choice for training modern Transformers.
        </li>
      </ul>
      <MathFlowStrip
        steps={[
          { step: 'Gradient', formula: 'g_t', note: 'Current slope under boots' },
          { step: 'Momentum', formula: 'm_t', note: 'Rolling average direction' },
          { step: 'Scale', formula: '1 / \\sqrt{v_t}', note: 'Calm down steep walls' },
          { step: 'Weight decay', formula: '(1-\\eta\\lambda)w', note: 'Gently shrink large weights' },
        ]}
      />

      <VisualTermSection
        terms={[
          {
            term: 'Plain Gradient Descent (SGD)',
            symbol: 'w - \\eta g_t',
            visual: 'canyon-zigzag',
            plainMeaning: 'Takes a step directly opposite the slope right now—easy, but bounces across narrow valleys.',
            analogy: 'Walking blindfolded straight downhill inside a steep ravine, slapping wall to wall.',
            example: 'η too large → bounces off cliff to NaN',
          },
          {
            term: 'Momentum',
            symbol: 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t',
            visual: 'momentum-ball',
            plainMeaning: 'A rolling average of recent directions that cancels side-to-side wobble and builds speed.',
            analogy: 'A heavy bowling ball gliding smoothly down the center of the gutter.',
            example: 'typical β₁ = 0.9 (~10-step memory)',
          },
          {
            term: 'Adaptive Step Size',
            symbol: '1 / (\\sqrt{v_t} + \\epsilon)',
            visual: 'adaptive-scale',
            plainMeaning: 'Divides each parameter’s slope by its typical size so cliffs slow down and flat roads speed up.',
            analogy: 'Taking tiny careful steps on icy stairs and full strides on flat sidewalk.',
            example: 'g = 10 and g = 0.1 both step ~0.1',
          },
          {
            term: 'Decoupled Weight Decay',
            symbol: '(1 - \\eta\\lambda)w',
            visual: 'l1-diamond-vs-l2-circle',
            plainMeaning: 'Shrinks every weight by a small steady percentage outside the adaptive fraction.',
            analogy: 'Light friction keeping weights from drifting wildly huge during long training runs.',
            example: 'typical λ = 0.01 or 0.1 in LLMs',
          },
          {
            term: 'Warmup + Cosine Schedule',
            symbol: '\\eta(t)',
            visual: 'warmup-cosine-curve',
            plainMeaning: 'Starts gently while gradients settle, peaks for fast progress, then cools softly to fine-tune.',
            analogy: 'Easing onto the highway, cruising fast, then smoothly braking into the parking spot.',
            example: 'warmup 5% of steps → cosine to 10%',
          },
        ]}
      />

      <OpenCourseNotes slug="optimization-sgd-adamw" variant="compact" />
    </div>
  ),

  math: (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Update rules decoded
      </h2>

      <MathTex
        display
        tex="m_t = \beta_1 m_{t-1} + (1 - \beta_1) g_t, \qquad v_t = \beta_2 v_{t-1} + (1 - \beta_2) g_t^2"
      />
      <MathTex
        display
        tex="w_t = (1 - \eta \lambda)\,w_{t-1} - \eta\,\frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}"
      />

      <TheoryDeepDive
        pieces={[
          {
            piece: 'Why keep both m_t (mean) and v_t (squared mean)?',
            tex: 'm_t,\\; v_t',
            why: 'm_t remembers which direction slopes agree on (speeding down consistent valleys). v_t ignores sign by squaring g_t so it purely measures how wild and bumpy each knob is.',
          },
          {
            piece: 'Why divide m_t and v_t to get m̂_t and v̂_t?',
            tex: '\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}',
            why: 'Both averages start at 0, so on step 1 they are unfairly shrunk toward zero. Dividing by (1 − βᵗ) corrects that cold-start bias so early steps have the right scale.',
          },
          {
            piece: 'Why apply weight decay outside the fraction?',
            tex: '(1 - \\eta\\lambda)w_{t-1}',
            why: 'If L2 decay is added inside g_t, Adam divides it by √v_t—so weights with huge noisy gradients barely get regularized. Pulling (1 − ηλ) outside shrinks every weight predictably.',
          },
        ]}
      />

      <FormulaDecoder
        rows={[
          { symbol: 'g_t', meaning: 'Current downhill slope (gradient)', example: '4.0' },
          { symbol: 'm_t', meaning: 'Smoothed average direction (momentum)', example: 'β₁ = 0.9' },
          { symbol: 'v_t', meaning: 'Recent average steepness squared', example: 'β₂ = 0.999' },
          { symbol: '\\eta', meaning: 'Step size (learning rate)', example: '0.001' },
          { symbol: '\\lambda', meaning: 'Weight decay strength (keeps weights small)', example: '0.01' },
        ]}
      />

      <TheoryMasterclass stage={0} slug="optimization-sgd-adamw" />

      <WorkedExample
        title="Worked Example 1: One steep cliff vs one flat road"
        subtitle="Why AdamW glides where plain SGD zig-zags"
        steps={[
          {
            label: 'Suppose slope is huge sideways, tiny forward',
            detail: (
              <span>
                <MathTex tex="g_y = 10" /> (steep wall), <MathTex tex="g_x = 0.1" /> (gentle floor).
              </span>
            ),
          },
          {
            label: 'Plain SGD with η = 0.1',
            detail: (
              <span>
                Moves <MathTex tex="1.0" /> sideways (overshoots wall!) and only{' '}
                <MathTex tex="0.01" /> forward (crawls slowly).
              </span>
            ),
          },
          {
            label: 'Adaptive step (divide by √v)',
            detail: (
              <span>
                Divides each direction by its own size: <MathTex tex="10 / 10 = 1" /> and{' '}
                <MathTex tex="0.1 / 0.1 = 1" /> — both axes now move by a calm{' '}
                <MathTex tex="0.1" />!
              </span>
            ),
          },
        ]}
        takeaway="Normalizing each knob by its typical slope makes AdamW move steadily along both steep and gentle directions at once."
      />

      <WorkedExample
        title="Worked Example 2: What happens if your step size is too big?"
        subtitle="Finding the exact explosion limit on a simple parabola f(w) = 2w²"
        steps={[
          {
            label: 'Slope is g = 4w',
            detail: (
              <span>
                One SGD step gives <MathTex tex="w_{\text{new}} = w - 4\eta w = (1 - 4\eta)w" />.
              </span>
            ),
          },
          {
            label: 'When does w shrink instead of exploding?',
            detail: (
              <span>
                We need <MathTex tex="|1 - 4\eta| < 1 \implies \eta < 0.5" />. At{' '}
                <MathTex tex="\eta = 0.6" />, <MathTex tex="w" /> grows by{' '}
                <MathTex tex="1.4\times" /> every step and shoots off to infinity!
              </span>
            ),
          },
        ]}
        takeaway="If your training loss ever suddenly turns into NaN or spikes upward, your learning rate η is probably too big."
      />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-ink dark:text-white">Optional Proofs</h3>
        <ProofCard
          id="opt-proof-1"
          title="Why AdamW 'decouples' weight decay"
          subtitle="Fixing a subtle bug in classic Adam + L2"
        >
          <p>
            If you add an L2 penalty directly inside the gradient <MathTex tex="g_t" />, Adam
            divides that penalty by <MathTex tex="\sqrt{v_t}" /> — so weights with large gradients
            barely shrink at all! <strong>AdamW</strong> multiplies <MathTex tex="w" /> by{' '}
            <MathTex tex="(1 - \eta\lambda)" /> <em>outside</em> the fraction so every weight
            shrinks cleanly and predictably.
          </p>
        </ProofCard>
      </div>

      <InteractiveQuiz
        questions={[
          {
            prompt: 'What problem does Momentum fix compared to plain SGD?',
            options: ['It replaces all weights with zero', 'It smooths out sideways zig-zags inside narrow valleys', 'It removes the need for gradients', 'It stops weight decay'],
            answerIndex: 1,
            explanation: 'Opposite sideways slopes cancel in the moving average while consistent downhill slopes add up.',
          },
          {
            prompt: 'What does the "W" in AdamW stand for?',
            options: ['Wide layers', 'Decoupled Weight decay', 'Weighted random noise', 'Warmup only'],
            answerIndex: 1,
            explanation: 'AdamW shrinks weights cleanly outside the adaptive gradient division, fixing classic Adam + L2.',
          },
          {
            prompt: 'If your training loss suddenly explodes to NaN, what is the first knob to check?',
            options: ['Lower the learning rate (step size η)', 'Increase the learning rate 10×', 'Turn off warmup', 'Set batch size to 0'],
            answerIndex: 0,
            explanation: 'Oversized steps jump past the valley floor to higher walls on every update, growing exponentially.',
          },
        ]}
      />

      <div className="space-y-3 pt-2">
        <CheckpointCard
          index={1}
          prompt="Slide the step size (η) up in the Narrow Canyon race. Which optimizer stays calmest?"
          solution="AdamW and RMSProp! Dividing by the recent squared slope keeps the steep canyon bounce from exploding."
        />
        <CheckpointCard
          index={2}
          prompt="Why do large language models start training with a short learning-rate warmup?"
          solution="At step 0, weights are random and the momentum/variance averages haven't settled yet. Warming up gently stops early noisy steps from wrecking the network."
        />
        <CheckpointCard
          index={3}
          prompt="What is the role of the tiny number ε (like 1e-8) in AdamW's denominator?"
          solution="It simply prevents dividing by zero when a slope is completely flat (v_t = 0)."
        />
      </div>
    </div>
  ),

  lineage: (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Congratulations — you finished Core Math!
      </h2>
      <p>
        With matrices, gradients, probability, entropy, and AdamW under your belt, you now have the
        complete mathematical toolkit behind classical ML and modern deep learning:
      </p>
      <div className="space-y-2.5">
        {[
          {
            slug: 'bias-variance-ols',
            name: 'Stage 1: Bias-Variance & Linear Regression',
            desc: 'Next chapter — apply projections and error minimization to real data fitting.',
          },
          {
            slug: 'ridge-lasso-elastic-net',
            name: 'Ridge & Lasso Geometry',
            desc: 'See how weight decay and L1 penalties shape models in 2D.',
          },
          {
            slug: 'transformer-attention-rope',
            name: 'Transformers & Attention',
            desc: 'Every single Transformer is trained with AdamW + cosine warmup!',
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
    </div>
  ),

  code: (
    <div className="space-y-5">
      <PythonExercise slug="optimization-sgd-adamw" />
      <CodeBlock code={codePy} filename="optimization_adamw.py" />
      <OpenCourseNotes slug="optimization-sgd-adamw" variant="full" />
      <div>
        <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-white">
          Free books &amp; papers
        </h3>
        <SourceList sources={meta.sources} />
      </div>
    </div>
  ),
};
