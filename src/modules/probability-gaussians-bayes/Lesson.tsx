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
        Updating your mind when new clues arrive
      </h2>
      <p>
        Machine learning rarely knows anything for 100% sure. Instead, it deals in{' '}
        <strong>chances</strong>: &ldquo;70% chance this email is spam,&rdquo; &ldquo;85% chance
        this photo is a cat.&rdquo;
      </p>
      <p>
        Look at the <strong>100-person grid</strong> on the left. Suppose a rare condition affects
        just <strong>5 in 100 people</strong>, and a test catches 90% of real cases but has a 10%
        false-alarm rate. Even when the test flashes red, <em>most alarms are false alarms</em>—
        because there are so many more healthy people than sick people!
      </p>
      <MathFlowStrip
        steps={[
          { step: 'Prior', formula: 'P(H)', note: 'Starting belief before clue' },
          { step: 'Likelihood', formula: 'P(E \\mid H)', note: 'How well H explains clue' },
          { step: 'Normalize', formula: '\\div P(E)', note: 'Divide by all alarms' },
          { step: 'Posterior', formula: 'P(H \\mid E)', note: 'Updated belief after clue' },
        ]}
      />
      <div className="rounded-xl border border-line bg-subtle/60 p-4 text-sm dark:border-night-line dark:bg-night-subtle/50">
        <div className="mb-1.5 font-semibold text-ink dark:text-white">Try this on the left</div>
        <ul className="list-disc space-y-1 pl-5 text-zinc-700 dark:text-slate-300">
          <li>Slide <strong>Base rate</strong> down to 1% and watch the orange false alarms dominate!</li>
          <li>Switch to <strong>2. 2D Bell Curve</strong> and tilt the correlation slider (ρ) to see points line up diagonally.</li>
          <li>Switch to <strong>3. Coin Flip</strong> and click <strong>+ Flip Heads</strong> to see why MAP stays calmer than MLE after only a few flips.</li>
        </ul>
      </div>
      <h3 className="pt-2 font-serif text-xl font-semibold text-ink dark:text-white">
        Why bell curves show up everywhere in nature
      </h3>
      <p>
        Add up enough random little nudges (genetics + diet + sleep, or measurement errors), and
        the combined shape almost always forms a smooth <strong>bell curve</strong> (Gaussian). In
        2D, that bell curve looks like a soft oval hill—controlled purely by its center, width, and
        tilt.
      </p>
      <h3 className="pt-2 font-serif text-xl font-semibold text-ink dark:text-white">
        MLE vs MAP: Don&apos;t jump to conclusions
      </h3>
      <p>
        If someone flips a coin 3 times and gets 3 heads, <strong>MLE</strong> (Maximum Likelihood)
        says &ldquo;this coin lands heads 100% of the time!&rdquo; <strong>MAP</strong> adds common
        sense (a <em>prior belief</em> that most coins are fair) and gives a much saner answer—and
        as you flip 50 times, the data naturally takes over.
      </p>

      <VisualTermSection
        terms={[
          {
            term: 'Prior, Evidence & Posterior',
            symbol: 'P(H \\mid E)',
            visual: 'bayes-area',
            plainMeaning: 'Compares true alarms against ALL alarms (true + false) so rare events don’t fool you.',
            analogy: 'Checking how big the green slice is inside the combined green+orange alarm strip.',
            example: '1% base rate, 95% test → ~16% real',
          },
          {
            term: 'Gaussian Bell Curve',
            symbol: '\\mathcal{N}(\\mu, \\sigma^2)',
            visual: 'bell-curve-sigma',
            plainMeaning: 'A smooth symmetric hump centered at μ (average) with width controlled by σ (spread).',
            analogy: 'Heights of adults in a city: most cluster near the middle, extremes are rare.',
            example: '68% of data sits inside μ ± σ',
          },
          {
            term: 'Covariance & Correlation',
            symbol: '\\rho \\in [-1, 1]',
            visual: 'correlation-tilt',
            plainMeaning: 'Measures whether two numbers rise together, fall together, or ignore each other.',
            analogy: 'A round dot cloud (ρ = 0) stretched into a diagonal cigar (ρ = 0.8).',
            example: 'height & shoe size → strong +ρ',
          },
          {
            term: 'MLE vs MAP',
            symbol: '\\hat{\\theta}_{\\text{MLE}},\\; \\hat{\\theta}_{\\text{MAP}}',
            visual: 'mle-vs-map-curves',
            plainMeaning: 'MLE trusts only the raw data; MAP blends the data with a gentle starting belief (prior).',
            analogy: '3 heads in a row: MLE yells "rigged 100%!", MAP calmly guesses "maybe 80%."',
            example: 'with 1,000 flips, both agree closely',
          },
        ]}
      />

      <OpenCourseNotes slug="probability-gaussians-bayes" variant="compact" />
    </div>
  ),

  math: (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
          Bayes&apos; Rule &amp; Bell Curves, with real numbers
        </h2>
      </div>

      <MathTex
        display
        tex="P(H \mid E) = \frac{P(E \mid H)\,P(H)}{P(E)}"
      />

      <TheoryDeepDive
        pieces={[
          {
            piece: 'Why multiply likelihood by the prior P(H)?',
            tex: 'P(E \\mid H)\\,P(H)',
            why: 'A great test accuracy alone isn’t enough if the condition is super rare. Multiplying by the base rate P(H) weights the clue by how many real cases exist in the first place.',
          },
          {
            piece: 'Why divide by P(E) at the bottom?',
            tex: '\\div\\, P(E)',
            why: 'Once you see the clue E, you throw away everyone who did NOT trigger the alarm. Dividing by total alarms (real + false) rescales the remaining probabilities back to 100%.',
          },
          {
            piece: 'Why does taking −log turn MAP into regularization?',
            tex: '-\\log P(\\text{data}\\mid w) - \\log P(w)',
            why: 'Probabilities multiply, which is awkward to differentiate. Taking the negative log turns multiplication into a sum: data error plus a bell-curve penalty that gently pulls extreme weights toward zero.',
          },
        ]}
      />

      <FormulaDecoder
        rows={[
          { symbol: 'P(H)', meaning: 'Starting belief before seeing the clue (prior)', example: '5% (0.05)' },
          { symbol: 'P(E \\mid H)', meaning: 'Chance of the clue if H is true (sensitivity)', example: '90% (0.90)' },
          { symbol: 'P(E)', meaning: 'Total chance of seeing the clue (real + false)', example: '14% (0.14)' },
          { symbol: 'P(H \\mid E)', meaning: 'Updated belief after seeing the clue (posterior)', example: '32.1%' },
          { symbol: '\\rho', meaning: 'How tightly two numbers move together (−1 to +1)', example: '0.65' },
        ]}
      />

      <TheoryMasterclass stage={0} slug="probability-gaussians-bayes" />

      <WorkedExample
        title="Worked Example 1: Counting real people (1,000-person test)"
        subtitle="No fancy symbols—just plain counting"
        steps={[
          {
            label: 'Split 1,000 people by reality',
            detail: '1% have the condition → 10 real cases and 990 healthy people.',
          },
          {
            label: 'Run a 95% accurate test (5% false alarms)',
            detail: (
              <span>
                Real cases caught: <MathTex tex="10 \times 0.95 \approx 9.5" />. False alarms from
                healthy people: <MathTex tex="990 \times 0.05 = 49.5" />.
              </span>
            ),
          },
          {
            label: 'Divide real alarms by total alarms',
            detail: (
              <span>
                <MathTex tex="\frac{9.5}{9.5 + 49.5} = \frac{9.5}{59} \approx 16.1\%" />!
              </span>
            ),
          },
        ]}
        takeaway="Even a 95%-accurate test gives mostly false alarms when the condition is very rare. Always compare against the base rate."
      />

      <WorkedExample
        title="Worked Example 2: 3 heads in a row — MLE vs MAP"
        subtitle="Why a prior prevents wild overfitting"
        steps={[
          {
            label: 'MLE (data only)',
            detail: (
              <span>
                3 heads out of 3 flips → <MathTex tex="3 / 3 = 100\%" />. It predicts tails is
                impossible!
              </span>
            ),
          },
          {
            label: 'MAP with a mild fair-coin prior (α = 2)',
            detail: (
              <span>
                Acts like adding 1 imaginary head and 1 imaginary tail:{' '}
                <MathTex tex="(3 + 1) / (3 + 2) = 4/5 = 80\%" />.
              </span>
            ),
          },
        ]}
        takeaway="MAP is just MLE plus a small amount of sensible humility—in ML, that exact humility becomes regularization (preventing overfitting)."
      />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-ink dark:text-white">
          Optional Proofs (click to open)
        </h3>
        <ProofCard id="prob-proof-1" title="Why Bayes' rule is always true" subtitle="One line from joint probability">
          <p>
            The chance of both <MathTex tex="H" /> and <MathTex tex="E" /> happening can be written
            two ways:
          </p>
          <MathTex display tex="P(H, E) = P(H \mid E)\,P(E) = P(E \mid H)\,P(H)." />
          <p>Divide both sides by <MathTex tex="P(E)" /> and you immediately get Bayes&apos; rule.</p>
        </ProofCard>

        <ProofCard
          id="prob-proof-2"
          title="Hidden bonus: Gaussian MAP equals Ridge (L2) penalty"
          subtitle="Connecting probability to regression"
        >
          <p>
            If errors follow a bell curve and weights prefer staying near zero (a Gaussian prior{' '}
            <MathTex tex="w \sim \mathcal{N}(0, \tau^2 \mathbf{I})" />), taking the negative log of
            the posterior gives:
          </p>
          <MathTex display tex="-\log P(\mathbf{w} \mid \text{data}) = \frac{1}{2\sigma^2}\|\mathbf{y} - \mathbf{X}\mathbf{w}\|_2^2 + \frac{1}{2\tau^2}\|\mathbf{w}\|_2^2 + \text{const}." />
          <p>Minimizing this error is literally Ridge regression!</p>
        </ProofCard>
      </div>

      <InteractiveQuiz
        questions={[
          {
            prompt: 'A rare disease affects 1% of people. A 95% accurate test comes back positive. Is the chance you have it 95%?',
            options: ['Yes, always 95%', 'No — much lower because healthy people create many false alarms', 'It is 0%', 'It is 100%'],
            answerIndex: 1,
            explanation: 'Out of 1,000 people, 990 are healthy so even a 5% false-alarm rate produces ~50 false alarms vs ~9.5 real cases (~16%).',
          },
          {
            prompt: 'You flip a coin 3 times and get 3 heads. What does MAP do compared to MLE?',
            options: ['Guesses 100% heads', 'Pulls the guess gently toward 50% using your prior belief', 'Ignores all flips', 'Guesses 0% heads'],
            answerIndex: 1,
            explanation: 'MAP blends the observed flips with prior common sense so small data doesn’t cause extreme conclusions.',
          },
          {
            prompt: 'In a 2D Gaussian bell curve, what does correlation ρ = 0 mean?',
            options: ['X and Y move independently (no tilt)', 'X and Y are always equal', 'The curve disappears', 'All points sit on one line'],
            answerIndex: 0,
            explanation: 'Zero correlation means the oval aligns straight with the axes — knowing X gives no clue about Y.',
          },
        ]}
      />

      <div className="space-y-3 pt-2">
        <CheckpointCard
          index={1}
          prompt="If a rare condition happens in 1 in 1,000 people, what makes a positive test actually trustworthy?"
          solution="A much lower false-alarm rate (e.g., 0.1% instead of 5%), or confirming with a second independent test so the base rate jumps sharply."
        />
        <CheckpointCard
          index={2}
          prompt="In the 2D Bell Curve lab, what happens to the oval when you set ρ = 0 and make σₓ = σᵧ?"
          solution="It becomes a perfectly round circle—both axes have the same spread and no tilt."
        />
        <CheckpointCard
          index={3}
          prompt="As you flip a coin 1,000 times, how close are the MLE and MAP curves?"
          solution="Nearly identical! With lots of real data, the prior's small imaginary counts barely matter compared to 1,000 real flips."
        />
      </div>
    </div>
  ),

  lineage: (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Where you&apos;ll see probability in AI
      </h2>
      <div className="space-y-2.5">
        {[
          {
            slug: 'information-theory-kl',
            name: 'Lesson 4: Entropy & KL Divergence',
            desc: 'Measures how surprising a probability distribution is and how far a model’s guess sits from reality.',
          },
          {
            slug: 'ridge-lasso-elastic-net',
            name: 'Ridge & Lasso Regularization',
            desc: 'Adding an L2 penalty is literally a bell-curve prior keeping weights small.',
          },
          {
            slug: 'ddpm-diffusion',
            name: 'Diffusion Models (DDPM)',
            desc: 'Generate images by learning how to slowly remove Gaussian bell-curve noise step by step.',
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
      <PythonExercise slug="probability-gaussians-bayes" />
      <CodeBlock code={codePy} filename="probability_bayes.py" />
      <OpenCourseNotes slug="probability-gaussians-bayes" variant="full" />
      <div>
        <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-white">
          Free books to go deeper
        </h3>
        <SourceList sources={meta.sources} />
      </div>
    </div>
  ),
};
