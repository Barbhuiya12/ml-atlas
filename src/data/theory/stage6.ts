import type { CompleteTheory } from '../../types/theory';

export const STAGE6_THEORY: Record<string, CompleteTheory> = {
  'jepa-vjepa-2': {
    slug: 'jepa-vjepa-2',
    headline: 'JEPA & V-JEPA 2: Latent World-Model Prediction, Collapse Prevention & MPC Planning',
    prerequisitesNote: 'Builds on Vision Transformers (Ch. 14) and latent representations (Ch. 16).',
    assumptions: [
      'Target video/image regions y are predicted strictly in latent feature space s_y, NEVER raw pixels.',
      'Target encoder E_θ̄ uses Exponential Moving Average (EMA) weights detached with stop-gradient.',
    ],
    coreSections: [
      {
        heading: 'Why Predicting Pixels Fails on Real-World Video',
        summary: 'Generative pixel models waste huge capacity guessing random details (ripples, leaves) that carry zero causal meaning.',
        paragraphs: [
          'If you ask a pixel diffusion model to forecast 2 seconds of a tree swaying in the wind, it must guess the exact brightness of every fluttering leaf — an impossible stochastic tangle! Joint-Embedding Predictive Architecture (JEPA) solves this cleanly: encode context frames x → s_x and masked future target frames y → s_y, then train a lightweight predictor P(s_x, z) to match latent representation s_y directly using L1 distance.',
          'Abstracting into latent space lets the encoder discard unpredictable visual noise automatically while preserving crisp object physics, trajectories, and interactions.',
        ],
        equations: [
          { label: 'JEPA Latent Prediction Loss', tex: '\\mathcal{L}_{\\text{JEPA}} = \\bigl\\|\\,P_\\psi\\bigl(E_\\theta(x),\\; \\Delta_{\\text{mask}}\\bigr) - \\operatorname{sg}\\bigl(E_{\\bar{\\theta}}(y)\\bigr)\\,\\bigr\\|_1' },
        ],
      },
      {
        heading: 'Action-Conditioned World Modeling & Planning (V-JEPA 2)',
        summary: 'Feed robot actions into the latent predictor to imagine futures before taking a single real-world step!',
        paragraphs: [
          'V-JEPA 2 trains on massive unlabeled web video first to master intuitive physics, then fine-tunes a lightweight action-conditioned predictor s_{t+1} = P(s_t, a_t) on a modest amount of robot trajectories. At deployment, a planner (e.g., Cross-Entropy Method, CEM) rolls out candidate action sequences purely inside latent space and picks the action bringing predicted latent state closest to the goal image embedding s_goal!',
        ],
        equations: [
          { label: 'Model Predictive Control (MPC) in Latent Space', tex: 'a_{0:H}^* = \\arg\\min_{a_{0:H}} \\; \\bigl\\|\\hat{s}_{t+H}(a_{0:H}) - E_{\\bar{\\theta}}(x_{\\text{goal}})\\bigr\\|_1' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Representation Collapse & Why Stop-Gradient + EMA Fixes It',
      goal: 'Explain mathematically why minimizing ‖P(E(x)) − E(y)‖ trivially collapses without asymmetric targets.',
      steps: [
        { title: 'Check naive symmetric training objective', explanation: 'If both encoders share trainable weights θ freely with no constraint, set E_θ(x) ≡ c (constant vector) and P(c) = c.', tex: 'E_\\theta(x) \\equiv \\mathbf{c} \\implies \\|\\mathbf{c} - \\mathbf{c}\\|_1 = 0 \\quad (\\text{total collapse!})' },
        { title: 'Apply stop-gradient on target branch', explanation: 'Freezing the target branch prevents gradients from pulling s_y toward a constant zero point.', tex: '\\nabla_\\theta \\bigl\\|P(E_\\theta(x)) - \\operatorname{sg}(E_{\\bar{\\theta}}(y))\\bigr\\|_1' },
        { title: 'Update target encoder slowly with EMA', explanation: 'Averaging past weights smoothly provides a rich, temporally consistent teacher while variance naturally resists collapse.', tex: '\\bar{\\theta}_{k+1} = m\\,\\bar{\\theta}_k + (1 - m)\\,\\theta_k \\qquad (m \\approx 0.996 \\to 0.9999)' },
        { title: 'Verify energy-based view', explanation: 'Predicted latents lie close to target latents ONLY when the predictor respects causal motion — giving clean planning cost landscapes.', tex: 'E(x, y) = \\|P(E(x), a) - s_y\\|_1' },
      ],
    },
    algorithmSteps: {
      title: 'V-JEPA Self-Supervised Pretraining Step',
      inputs: 'Video clip V, multi-block spatio-temporal mask M (context x, target y)',
      outputs: 'Trained encoder E_θ and latent predictor P_ψ',
      steps: [
        'Run EMA target encoder E_θ̄ on FULL unmasked clip under no_grad() to get full target latents.',
        'Keep only unmasked context patches x and run trainable encoder E_θ(x).',
        'Pass context tokens + learnable mask tokens (with target position embeddings) through predictor P_ψ.',
        'Compute L1 loss strictly on masked target token positions against detached E_θ̄(y).',
        'Update (θ, ψ) via AdamW; update EMA θ̄ ← mθ̄ + (1 − m)θ.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Encoder Cost', value: 'Sparse context only', detail: 'Context encoder skips 70–90% masked tokens — very fast!' },
      { metric: 'Semantic Focus', value: 'Ignores pixel noise', detail: 'Avoids modeling unpredictable micro-texture details.' },
      { metric: 'Planning Speed', value: 'Real-time latent MPC', detail: 'Simulating compact latents beats pixel rollouts by 100×+.' },
    ],
    hyperparameters: [
      { name: 'EMA momentum m', typical: '0.996 → 1.0 cosine', tooLow: 'Target jumps noisily; risks collapse.', tooHigh: 'Target lags too far behind early learning.' },
      { name: 'Target mask ratio', typical: 'Large 3D tubes (70–90%)', tooLow: 'Too easy to copy neighbor pixels.', tooHigh: 'Context lacks enough motion clue.' },
    ],
    edgeCases: [
      { problem: 'Small random pixel masks are solved by trivial copying', cause: 'Adjacent video frames differ by <1 pixel.', fix: 'Use wide contiguous spatio-temporal tube masks forcing real semantic forecasting.' },
      { problem: 'Losing variance across latent dimensions', cause: 'Predictor shortcuts collapse some channels to zero.', fix: 'Monitor per-channel std and apply strong EMA / VICReg-style checks.' },
    ],
    misconceptions: [
      { myth: 'JEPA generates photorealistic videos you can watch.', reality: 'It intentionally has NO pixel decoder — it predicts abstract latent meaning for reasoning and planning.' },
      { myth: 'Action-conditioned planning needs millions of robot trials.', reality: 'Pretraining physics on unlabeled web video cuts required robot data drastically.' },
    ],
  },

  'grpo-reasoning-rl': {
    slug: 'grpo-reasoning-rl',
    headline: 'GRPO & Reasoning RL: Critic-Free Group Advantages, PPO Clipping & KL Anchors',
    prerequisitesNote: 'Builds on Cross-Entropy / KL (Lesson 4) and Autograd (Lesson 2).',
    assumptions: [
      'A verifiable reward function R(q, o) (e.g., exact math checker, unit-test suite) scores each rollout o.',
      'Reference policy π_ref (usually SFT checkpoint) remains frozen strictly to compute the KL safety leash.',
    ],
    coreSections: [
      {
        heading: 'From PPO (Critic Network) to GRPO (Free Group Baseline)',
        summary: 'Sampling G answers per prompt uses the group’s own mean & std as the baseline — deleting an entire LLM-sized critic network!',
        paragraphs: [
          'Classic PPO keeps FOUR models in GPU memory: active policy π_θ, reference π_ref, reward model, AND a giant value/critic network V_ψ estimating how good a prompt is. In long reasoning chains (1,000–10,000 tokens), training a per-token critic V_ψ is noisy, brittle, and devours half your VRAM!',
          'Group Relative Policy Optimization (GRPO, DeepSeekMath & DeepSeek-R1) drops V_ψ completely! For every prompt q, sample G completions {o₁,…,o_G} from old policy π_old, score them {r₁,…,r_G}, and normalize right inside the group: A_i = (r_i − mean(r)) / (std(r) + ε). Answers better than average get positive push (+); worse answers get pushed down (−).',
        ],
        equations: [
          { label: 'Normalized Group Advantage (No Critic)', tex: '\\hat{A}_i = \\frac{r_i - \\operatorname{mean}(\\{r_1,\\dots,r_G\\})}{\\operatorname{std}(\\{r_1,\\dots,r_G\\}) + \\epsilon}' },
        ],
      },
      {
        heading: 'Clipped Importance Ratio & Unbiased K3 KL Estimator',
        summary: 'Clipping prevents oversized single-batch policy jumps; the K3 KL penalty guarantees non-negative drift anchoring.',
        paragraphs: [
          'GRPO multiplies advantage Â_i by the token probability ratio ρ_t = π_θ(o_t | q, o_{<t}) / π_old(o_t | q, o_{<t}), clipping ρ_t inside [1 − ε, 1 + ε] (taking the min of clipped and unclipped objectives just like PPO) so updates stay safely inside a trust region.',
          'To stop the policy from hacking rewards via gibberish, GRPO subtracts β · D_KL(π_θ ‖ π_ref) computed with Schulman’s unbiased positive K3 estimator: (π_ref / π_θ) − log(π_ref / π_θ) − 1 ≥ 0 ALWAYS!',
        ],
        equations: [
          { label: 'GRPO Objective & K3 KL Estimator', tex: 'J_{\\text{GRPO}} = \\mathbb{E}\\Bigl[\\min\\bigl(\\rho_t\\hat{A}_i,\\; \\operatorname{clip}(\\rho_t, 1-\\varepsilon, 1+\\varepsilon)\\hat{A}_i\\bigr) - \\beta\\,\\hat{D}_{\\text{KL}}\\Bigr], \\qquad \\hat{D}_{\\text{KL}} = \\frac{\\pi_{\\text{ref}}}{\\pi_\\theta} - \\log\\frac{\\pi_{\\text{ref}}}{\\pi_\\theta} - 1' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why K3 KL Estimator Is Strictly ≥ 0 & Zero-Mean Advantage',
      goal: 'Prove both the exact non-negativity of the K3 estimator and exact unbiasedness of baseline subtraction.',
      steps: [
        { title: 'Verify baseline subtraction leaves policy gradient unbiased', explanation: 'For any constant b independent of output o, E[b · ∇log π(o)] = b · ∇(∑ π(o)) = b · ∇(1) = 0!', tex: '\\mathbb{E}_{o\\sim\\pi}\\bigl[b\\,\\nabla\\log\\pi(o)\\bigr] = b\\sum_o \\nabla\\pi(o) = b\\nabla(1) = \\mathbf{0}' },
        { title: 'Check group mean of standardized advantages', explanation: 'Summing (rᵢ − μ_G) / σ_G over i = 1…G cancels identically to 0.0 — zero wasted push when all attempts tie!', tex: '\\sum_{i=1}^{G} \\hat{A}_i = \\frac{1}{\\sigma_G}\\sum_{i=1}^{G}(r_i - \\mu_G) = 0' },
        { title: 'Prove K3 KL estimator is non-negative pointwise', explanation: 'Set u = π_ref / π_θ > 0. Since ln(u) ≤ u − 1 everywhere (Gibbs’ inequality!), rearranging gives u − ln(u) − 1 ≥ 0 with equality iff π_θ = π_ref!', tex: '\\hat{D}_{\\text{KL}} = u - \\ln u - 1 \\ge 0 \\quad \\forall u > 0' },
        { title: 'Verify K3 expectation equals exact Reverse KL', explanation: 'Take E_{o~π_θ}[u − ln u − 1]: E[π_ref / π_θ] = ∑ π_ref = 1, cancelling the −1 and leaving exact D_KL(π_θ ‖ π_ref)!', tex: '\\mathbb{E}_{\\pi_\\theta}[\\hat{D}_{\\text{KL}}] = 1 - \\mathbb{E}_{\\pi_\\theta}\\!\\left[\\log\\frac{\\pi_{\\text{ref}}}{\\pi_\\theta}\\right] - 1 = D_{\\mathrm{KL}}(\\pi_\\theta\\,\\Vert\\,\\pi_{\\text{ref}})' },
      ],
    },
    algorithmSteps: {
      title: 'GRPO Reasoning RL Training Step',
      inputs: 'Prompt batch {q}, active π_θ, frozen π_ref, verifiable checker R, group size G',
      outputs: 'Updated reasoning policy π_θ',
      steps: [
        'Sample G diverse completions {o₁,…,o_G} per prompt from π_old.',
        'Score every completion with verifiable rewards (e.g., correctness + clean format tags).',
        'Compute group-relative advantages Â_i = (r_i − mean) / (std + ε) (if all rewards tie, Â_i = 0).',
        'Compute token ratios ρ_t = exp(log π_θ − log π_old) and K3 KL against frozen π_ref.',
        'Maximize clipped surrogate − β · D_KL (broadcasting Â_i across tokens of output o_i).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'VRAM Savings vs PPO', value: '~50% critic savings', detail: 'Removes the full LLM-sized value model & optimizer state.' },
      { metric: 'Variance Control', value: 'Group baseline μ_G', detail: 'Automatically adapts difficulty scaling per prompt.' },
      { metric: 'KL Drift Safety', value: 'Unbiased K3 ≥ 0', detail: 'Strictly non-negative even on single sampled tokens.' },
    ],
    hyperparameters: [
      { name: 'Group size G', typical: '8–64 rollouts', tooLow: 'Noisy baseline; frequent all-tie groups.', tooHigh: 'Heavy generation compute per prompt.' },
      { name: 'KL coefficient β', typical: '0.001–0.04', tooLow: 'Policy drifts into reward-hacking loops.', tooHigh: 'Freezes model too close to base SFT.' },
      { name: 'Clip ε', typical: '0.2', tooLow: 'Tiny slow policy updates.', tooHigh: 'Destabilizes reasoning entropy abruptly.' },
    ],
    edgeCases: [
      { problem: 'Zero-variance prompt groups (all 0s or all 1s)', cause: 'Too-hard or too-easy prompts yield std = 0 and contribute zero learning signal.', fix: 'Filter/skip all-tie prompts (dynamic sampling) and keep a balanced difficulty mix.' },
      { problem: 'Dividing by tiny std amplifies 0.01 reward noise to ±10', cause: 'Near-tied rewards create huge standardized spikes.', fix: 'Use Dr.GRPO variant (omit std division when appropriate) or keep safe ε floor.' },
    ],
    misconceptions: [
      { myth: 'GRPO requires hand-labeled step-by-step reasoning chains.', reality: 'Outcome-based verifiable rewards alone (right final answer!) reliably spark emergent self-checking and backtracking.' },
      { myth: 'You can use raw log(π_ref / π_θ) as a KL estimate.', reality: 'On single samples it can go negative! Use the unbiased non-negative K3 form u − log u − 1.' },
    ],
  },

  'frontier-papers-queue': {
    slug: 'frontier-papers-queue',
    headline: 'Systematic Research Playbook: Reading, Verifying & Auditing Frontier AI Papers',
    prerequisitesNote: 'Synthesizes all Stages 0–6 into a repeatable framework for evaluating any new 2026+ architecture.',
    assumptions: [
      'Every new landmark architecture trades off three axes: quality/loss, training FLOPs, and inference memory/latency.',
      'Claims should always be audited against matched baselines, exact tensor shapes, and paper revision versions.',
    ],
    coreSections: [
      {
        heading: 'The Four-Question Architecture Deconstruction Protocol',
        summary: 'Any intimidating 30-page paper collapses into four crystal-clear checks.',
        paragraphs: [
          'Whenever a new paper lands in your reading feed, answer in strict order: (1) What exact mathematical or hardware bottleneck limited the parent model (e.g., O(T²) attention memory, fixed-state recall loss, curved diffusion steps)? (2) What is the single minimal mathematical delta introduced — write the exact tensor shape change on every line! (3) Does the theoretical speedup survive real GPU memory bandwidth (coalesced blocks vs scattered indices)? (4) Do gains hold at matched FLOPs, tokens, and hyperparameter tuning?',
        ],
        equations: [
          { label: 'Core Roofline Intuition', tex: '\\text{Throughput} \\le \\min\\!\\left(\\text{Peak FLOP/s},\\; \\text{Bandwidth} \\times \\frac{\\text{FLOPs}}{\\text{Bytes}}\\right)' },
        ],
      },
      {
        heading: 'Tracking Versions, Compute Normalization & Ablations',
        summary: 'Treat preprints as living documents and separate architectural ideas from raw scale.',
        paragraphs: [
          'Always record the exact arXiv ID and version (e.g., v1 vs v2), since equations, hyperparameter tables, and errata routinely change post-submission. Never trust headline benchmark numbers comparing a 70B model trained on 15T tokens against an older 7B baseline trained on 1T tokens — inspect the paper’s iso-FLOP ablation tables first!',
        ],
        equations: [
          { label: 'Iso-FLOP Chinchilla Rule of Thumb', tex: 'C_{\\text{train}} \\approx 6\\,N_{\\text{params}}\\,D_{\\text{tokens}}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Step-by-Step Audit: Checking a New Sequence Layer Claims O(T) Speedup',
      goal: 'Walk through the exact checks proving whether a claimed linear layer beats FlashAttention in practice.',
      steps: [
        { title: 'Check asymptotic complexity in T, d, and state size N', explanation: 'If N grows proportionally with T, "linear" O(TN) is quietly quadratic!', tex: '\\text{True linear requires } N \\text{ constant w.r.t. } T' },
        { title: 'Compute break-even sequence length T*', explanation: 'Compare constant overhead c_1 · T against attention’s c_2 · T² — many linear layers only win past T > 4K–16K!', tex: 'c_1 T < c_2 T^2 \\iff T > \\frac{c_1}{c_2}' },
        { title: 'Check memory bandwidth (arithmetic intensity)', explanation: 'Verify kernel tiles match GPU SRAM sizes instead of relying on slow Python loops or random gathers.', tex: '\\text{AI} = \\frac{\\text{FLOPs}}{\\text{HBM Bytes}}' },
        { title: 'Check exact recall & extrapolation ablations', explanation: 'Test associative recall (needle-in-haystack) and perplexity past 4× training context length.', tex: '\\text{Speed} \\times \\text{Recall} \\times \\text{Length Stability}' },
      ],
    },
    algorithmSteps: {
      title: 'Repeatable Weekly Paper Triage Workflow',
      inputs: 'New arXiv papers from /whats-new feed',
      outputs: 'Verified math summary & minimal PyTorch test script',
      steps: [
        'Skim Abstract + Figure 1 + Equation (1) to identify the exact parent bottleneck and proposed delta.',
        'Trace tensor shapes [B, T, C] across the main method equation to spot hidden costs.',
        'Inspect ablation tables (same seed, same data, same FLOPs) to confirm the delta itself drives the gain.',
        'Re-implement the core 20-line PyTorch op on random toy tensors and verify shapes + unit tests (e.g., row sums, causality, gradient check).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Dense Train Compute', value: '≈ 6 N D FLOPs', detail: 'Universal quick sanity check for Transformer training budgets.' },
      { metric: 'Dense Decode Memory', value: '2 · L · H_kv · d_k · T', detail: 'Determines max concurrent batch size on GPU.' },
      { metric: 'Verification Bar', value: 'Unit-tested toy PyTorch', detail: 'Writing 20 lines exposes hidden bugs faster than reading 10 pages.' },
    ],
    hyperparameters: [
      { name: 'Break-even context T*', typical: '4K–32K tokens', tooLow: 'Overhead hides theoretical gains.', tooHigh: 'Check if FlashAttention wins your real workload.' },
      { name: 'Ablation compute match', typical: '±0% FLOPs', tooLow: 'Unfair extra training budget.', tooHigh: 'Misattributes scale gains to architecture.' },
    ],
    edgeCases: [
      { problem: 'Benchmark contamination inflates headline scores', cause: 'Evaluation questions leak into web pretraining mixtures.', fix: 'Favor fresh post-cutoff benchmarks, held-out unit tests, and iso-FLOP loss curves.' },
      { problem: 'Unreported precision or kernel differences skew speed charts', cause: 'Comparing custom Triton FP8 kernel against naive PyTorch FP32 baseline.', fix: 'Verify both baselines run matched precision and fused FlashAttention kernels.' },
    ],
    misconceptions: [
      { myth: 'Fewer theoretical FLOPs always means faster wall-clock time.', reality: 'GPU execution is frequently memory-bandwidth bound; FLOP count alone predicts speed poorly.' },
      { myth: 'You need to read every paper cover-to-cover to understand a field.', reality: 'Mastering Core Math (Stage 0) lets you spot the exact 10% novelty in any frontier paper quickly.' },
    ],
  },
};
