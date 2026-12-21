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
        Measuring surprise in yes/no questions
      </h2>
      <p>
        If someone tells you &ldquo;the sun rose this morning,&rdquo; you feel{' '}
        <strong>zero surprise</strong>. If someone tells you &ldquo;it snowed in the desert,&rdquo;
        you feel <strong>huge surprise</strong>!
      </p>
      <p>
        In science and AI, we measure surprise in <strong>bits</strong> — roughly how many clever
        yes/no questions you&apos;d need to guess what happened:
      </p>
      <ul className="list-disc space-y-1.5 pl-5 text-sm">
        <li>Happens 100% of the time → <strong>0 bits</strong> (never a surprise).</li>
        <li>50/50 coin flip → <strong>1 bit</strong> (one yes/no question).</li>
        <li>1 in 4 chance → <strong>2 bits</strong> (two yes/no questions).</li>
      </ul>
      <p>
        <strong>Entropy</strong> is simply the <em>average surprise</em>. Low entropy means
        predictable; high entropy means total mystery.
      </p>
      <MathFlowStrip
        steps={[
          { step: 'Probability', formula: 'p_i', note: 'Chance of each event' },
          { step: 'Surprise', formula: '-\\log_2 p_i', note: 'Rare events cost more bits' },
          { step: 'Entropy', formula: 'H(p)', note: 'Average surprise of reality' },
          { step: 'KL Penalty', formula: 'H(p,q) - H(p)', note: 'Extra wasted bits from guess q' },
        ]}
      />
      <h3 className="pt-2 font-serif text-xl font-semibold text-ink dark:text-white">
        How AI uses this: Cross-Entropy &amp; KL Divergence
      </h3>
      <p>
        In tab <strong>2. True vs Guess (KL)</strong>, imagine reality prefers <em>Cat</em> 80% of
        the time, while your AI model confidently guesses <em>Dog</em>. Cross-Entropy measures how
        surprised the model gets when reality happens—and it <strong>heavily punishes</strong>{' '}
        confident wrong guesses!
      </p>
      <p>
        <strong>KL Divergence</strong> is just the orange leftover part: the extra wasted surprise
        caused purely by the model being wrong.
      </p>

      <VisualTermSection
        terms={[
          {
            term: 'Surprise (Self-Information)',
            symbol: 'I(x) = -\\log_2 p(x)',
            visual: 'surprise-curve',
            plainMeaning: 'Counts how unexpected an event is. Certain events carry 0 bits; rare events spike high.',
            analogy: 'A friend texting "the sky is blue" vs "it snowed in July."',
            example: 'p = 0.5 → 1 bit; p = 0.125 → 3 bits',
          },
          {
            term: 'Shannon Entropy',
            symbol: 'H(p)',
            visual: 'entropy-wheel',
            plainMeaning: 'The average surprise across all outcomes. Flat bars mean maximum unpredictability.',
            analogy: 'How many yes/no questions you need on average to guess tomorrow’s weather.',
            example: 'fair coin = 1.0 bit; rigged coin = 0 bits',
          },
          {
            term: 'Cross-Entropy',
            symbol: 'H(p, q)',
            visual: 'cross-entropy-bars',
            plainMeaning: 'Average surprise when reality follows p, but your model plans for guess q.',
            analogy: 'Packing umbrellas for a sunny desert because your forecast app guessed rain.',
            example: 'true Cat, guess 10% Cat → 3.32 bits loss',
          },
          {
            term: 'KL Divergence',
            symbol: 'D_{\\mathrm{KL}}(p \\Vert q)',
            visual: 'kl-subtraction',
            plainMeaning: 'The extra wasted bits beyond true entropy caused solely by using q instead of p.',
            analogy: 'Cross-entropy minus the unavoidable randomness already baked into reality.',
            example: '0 when q = p; always ≥ 0',
          },
          {
            term: 'Forward vs Reverse KL',
            symbol: 'p\\Vert q \\;\\text{vs}\\; q\\Vert p',
            visual: 'kl-asymmetry',
            plainMeaning: 'Forward KL stretches q to cover every true peak; reverse KL snaps tightly onto one peak.',
            analogy: 'Casting a wide net over both fish spots vs diving deep on the single richest spot.',
            example: 'swapping p and q gives a different score',
          },
          {
            term: 'JS Divergence & Mutual Info',
            symbol: 'I(X; Y)',
            visual: 'js-mutual-info',
            plainMeaning: 'JS is a symmetric distance between curves. Mutual info measures how much knowing X cuts surprise about Y.',
            analogy: 'How much overlap two friends’ movie tastes share.',
            example: 'independent X, Y → I(X; Y) = 0 bits',
          },
        ]}
      />

      <OpenCourseNotes slug="information-theory-kl" variant="compact" />
    </div>
  ),

  math: (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Entropy, Cross-Entropy &amp; KL in plain math
      </h2>

      <MathTex
        display
        tex="H(p) = -\sum_i p_i \log_2 p_i, \qquad H(p, q) = H(p) + D_{\mathrm{KL}}(p \Vert q)"
      />

      <TheoryDeepDive
        pieces={[
          {
            piece: 'Why use log₂ instead of 1/p?',
            tex: '\\log_2(1/p)',
            why: 'Two independent coin flips have probability ½ × ½ = ¼, and we want their surprises to ADD (1 bit + 1 bit = 2 bits). Logarithms are the unique smooth function that turns multiplication into addition.',
          },
          {
            piece: 'Why the minus sign in front?',
            tex: '-\\log_2 p_i \\ge 0',
            why: 'Every probability lives between 0 and 1, so log₂(p) is negative (or zero). The minus sign flips it into a friendly non-negative cost measured in bits.',
          },
          {
            piece: 'Why multiply each surprise by pᵢ?',
            tex: '\\sum_i p_i (\\text{surprise}_i)',
            why: 'Even if a meteor strike is wildly surprising, it almost never happens. Weighting by the true chance pᵢ gives the long-run average surprise per event.',
          },
          {
            piece: 'Why is KL divergence never negative?',
            tex: 'D_{\\mathrm{KL}}(p \\Vert q) \\ge 0',
            why: 'By Gibbs’ inequality (a consequence of the curved shape of log), no wrong code q can beat the true distribution p on average. You hit 0 extra bits only when q matches p identically.',
          },
        ]}
      />

      <FormulaDecoder
        rows={[
          { symbol: '-\\log_2 p_i', meaning: 'Surprise of event i (rare = big surprise)', example: 'p = 0.25 → 2 bits' },
          { symbol: 'H(p)', meaning: 'Average surprise of reality (entropy)', example: 'fair coin = 1 bit' },
          { symbol: 'H(p, q)', meaning: 'Total surprise using model guess q (cross-entropy)', example: 'H + KL' },
          { symbol: 'D_{\\mathrm{KL}}(p \\Vert q)', meaning: 'Extra wasted bits because q ≠ p', example: '≥ 0 (0 iff q = p)' },
        ]}
      />

      <TheoryMasterclass stage={0} slug="information-theory-kl" />

      <WorkedExample
        title="Worked Example 1: Weather entropy in bits by hand"
        subtitle="Sunny 50%, Cloudy 25%, Rainy 12.5%, Snowy 12.5%"
        steps={[
          {
            label: 'Find the surprise of each weather type',
            detail: (
              <span>
                Sunny (½) = <strong>1 bit</strong> · Cloudy (¼) = <strong>2 bits</strong> · Rainy
                (⅛) = <strong>3 bits</strong> · Snowy (⅛) = <strong>3 bits</strong>.
              </span>
            ),
          },
          {
            label: 'Take the weighted average',
            detail: (
              <span>
                <MathTex tex="(0.5 \times 1) + (0.25 \times 2) + (0.125 \times 3) + (0.125 \times 3) = 0.5 + 0.5 + 0.375 + 0.375 = 1.75\text{ bits}" />.
              </span>
            ),
          },
        ]}
        takeaway="Notice 1.75 bits is slightly smaller than 2.00 bits (pure randomness) because Sunny happens half the time!"
      />

      <WorkedExample
        title="Worked Example 2: Why overconfident wrong guesses hurt so much"
        subtitle="True label is Cat (100%). Compare two model guesses."
        steps={[
          {
            label: 'Model A says 90% Cat',
            detail: (
              <span>
                Surprise = <MathTex tex="-\log_2(0.9) \approx 0.15\text{ bits}" /> (tiny loss!).
              </span>
            ),
          },
          {
            label: 'Model B says 10% Cat',
            detail: (
              <span>
                Surprise = <MathTex tex="-\log_2(0.1) \approx 3.32\text{ bits}" /> (over 20× bigger
                penalty!).
              </span>
            ),
          },
        ]}
        takeaway="Because log shoots steeply toward infinity near 0, cross-entropy forces models to stop being confidently wrong."
      />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-ink dark:text-white">Optional Proofs</h3>
        <ProofCard id="info-proof-1" title="Why minimizing Cross-Entropy equals minimizing KL" subtitle="One line of algebra">
          <p>
            Rewrite <MathTex tex="H(p, q) = H(p) + D_{\mathrm{KL}}(p \Vert q)" />. The true data
            distribution <MathTex tex="p" /> never changes during training, so{' '}
            <MathTex tex="H(p)" /> is just a fixed constant. Pushing Cross-Entropy down pushes{' '}
            <MathTex tex="D_{\mathrm{KL}}(p \Vert q)" /> down identically!
          </p>
        </ProofCard>
      </div>

      <InteractiveQuiz
        questions={[
          {
            prompt: 'Which outcome carries the most information (bits of surprise)?',
            options: ['Sun rising tomorrow (99.9%)', 'Fair coin landing heads (50%)', 'Winning a 1-in-1,000,000 lottery', 'All carry equal bits'],
            answerIndex: 2,
            explanation: 'Surprise is −log₂(p). Tiny probabilities produce huge surprise values.',
          },
          {
            prompt: 'What is KL divergence D_KL(p ‖ q) when the model guess q equals reality p exactly?',
            options: ['1 bit', '0 bits', '−1 bit', 'Infinity'],
            answerIndex: 1,
            explanation: 'When q = p, log(p/q) = log(1) = 0 everywhere, so the extra mistake penalty is zero.',
          },
          {
            prompt: 'Why does cross-entropy loss punish saying 1% for the true class so heavily?',
            options: ['Because −log(0.01) shoots up sharply', 'Because it only uses addition', 'Because it ignores probabilities', 'Because it caps loss at 0.5'],
            answerIndex: 0,
            explanation: 'The logarithm drops steeply near zero, giving huge penalties to overconfident wrong predictions.',
          },
        ]}
      />

      <div className="space-y-3 pt-2">
        <CheckpointCard
          index={1}
          prompt="What is the entropy of a coin that always lands heads (100% heads, 0% tails)?"
          solution="0 bits! There is zero randomness and zero surprise."
        />
        <CheckpointCard
          index={2}
          prompt="Can KL divergence ever be negative?"
          solution="No — Gibbs' inequality guarantees D_KL(p ‖ q) ≥ 0, with 0 only when q matches p exactly."
        />
        <CheckpointCard
          index={3}
          prompt="Why does swapping p and q change KL divergence?"
          solution="Forward KL averages the mismatch over places where reality p happens; Reverse KL averages over places where the model q puts belief. They penalize mistakes differently!"
        />
      </div>
    </div>
  ),

  lineage: (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
      <h2 className="font-serif text-2xl font-semibold text-ink dark:text-white">
        Where you&apos;ll see Entropy &amp; KL in AI
      </h2>
      <div className="space-y-2.5">
        {[
          {
            slug: 'optimization-sgd-adamw',
            name: 'Lesson 5: SGD, Momentum & AdamW',
            desc: 'Takes the cross-entropy loss we just defined and walks downhill to find the best weights.',
          },
          {
            slug: 'logistic-softmax-regression',
            name: 'Classification & Next-Token Prediction',
            desc: 'Every modern language model trains by minimizing cross-entropy on the next word.',
          },
          {
            slug: 'grpo-reasoning-rl',
            name: 'RLHF & Reasoning RL (GRPO)',
            desc: 'Uses a KL penalty to stop a fine-tuned model from drifting too far away from its base knowledge.',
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
      <PythonExercise slug="information-theory-kl" />
      <CodeBlock code={codePy} filename="information_theory_kl.py" />
      <OpenCourseNotes slug="information-theory-kl" variant="full" />
      <div>
        <h3 className="mb-2.5 font-serif text-xl font-semibold text-ink dark:text-white">
          Free books to go deeper
        </h3>
        <SourceList sources={meta.sources} />
      </div>
    </div>
  ),
};
