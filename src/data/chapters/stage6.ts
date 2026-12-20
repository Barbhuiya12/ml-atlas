import type { ChapterSpec } from '../../types/chapter';

export const STAGE6_CHAPTERS: Record<string, ChapterSpec> = {
  'jepa-vjepa-2': {
    slug: 'jepa-vjepa-2',
    labId: 'jepa',
    storyHeading: 'Predicting meaning instead of every single pixel',
    storyParagraphs: [
      'When you imagine dropping a glass, you predict WHERE it breaks — you don’t waste brainpower predicting the exact flicker of every reflection on the wall! Traditional generative video models try to predict every pixel.',
      'JEPA (and V-JEPA 2 for video) skips pixel painting entirely: it predicts the abstract MEANING vector of hidden future video frames in latent space — ignoring random background clutter so it can plan physical robot actions cleanly!',
    ],
    mathFlow: [
      { step: 'Encode x', formula: 's_x = E_\\theta(x)', note: 'Visible context frames' },
      { step: 'Predict', formula: '\\hat{s}_y = P_\\phi(s_x, a)', note: 'Guess hidden future meaning' },
      { step: 'Compare', formula: '\\|\\hat{s}_y - s_y\\|_2^2', note: 'Match target in latent space!' },
    ],
    tryThis: [
      'Toggle between Pixel Prediction (Old) and JEPA Latent Prediction to compare what each model spends its energy learning!',
    ],
    keyEquations: [
      { label: 'JEPA Latent Prediction Loss', tex: '\\mathcal{L}_{\\text{JEPA}} = \\bigl\\|P_\\phi\\bigl(E_\\theta(x),\\,a\\bigr) - \\mathrm{sg}\\bigl(\\bar{E}(y)\\bigr)\\bigr\\|_2^2' },
    ],
    formulaRows: [
      { symbol: 's_x, s_y', meaning: 'Compact meaning vectors for context & target', example: 'no raw pixels!' },
      { symbol: 'a', meaning: 'Robot action taken (e.g., move arm left)', example: 'world model' },
      { symbol: '\\mathrm{sg}', meaning: 'Stop-gradient on EMA target encoder', example: 'prevents collapse' },
    ],
    workedExample: {
      title: 'Math by Hand: Why latent space beats pixel space',
      subtitle: '1080p video frame vs compact latent vector',
      steps: [
        { label: 'Raw pixel frame', detail: '1920 × 1080 × 3 ≈ 6.2 million numbers — mostly sky, grass, noise.' },
        { label: 'Latent meaning vector', detail: 'A compact vector of ~1,024 numbers capturing object positions and motion — thousands of times cleaner for planning!' },
      ],
      takeaway: 'Predicting high-level state vectors lets V-JEPA 2 imagine multiple action outcomes quickly and pick the safest robot plan.',
    },
    proof: {
      title: 'Preventing trivial collapse with EMA target encoder',
      subtitle: 'Why not output all zeros?',
      body: 'If both encoders shared gradients naively, setting every output to 0 would give 0 loss! Stopping gradients through a slowly-moving Exponential Moving Average (EMA) target encoder prevents collapse.',
    },
    quiz: [
      {
        prompt: 'What does JEPA predict instead of raw pixels?',
        options: ['Abstract target representations (embeddings) in latent space', 'JPEG file sizes', 'Text captions only', 'Random noise'],
        answerIndex: 0,
        explanation: 'Ignoring unpredictable pixel flicker focuses capacity on physics and semantics.',
      },
      {
        prompt: 'What extra ability does V-JEPA 2 unlock for robots?',
        options: ['Action-conditioned world-model planning to achieve physical goals', 'Printing PDFs', 'Sorting spreadsheets', 'Generating audio only'],
        answerIndex: 0,
        explanation: 'Adding action conditioning lets the model imagine "what happens if I push this cup?" before moving.',
      },
      {
        prompt: 'Why is stop-gradient (sg) used on the target encoder?',
        options: ['To prevent both encoders from collapsing to a constant zero vector', 'To speed up disk IO', 'No reason', 'To double pixels'],
        answerIndex: 0,
        explanation: 'EMA + stop-gradient gives a stable moving target without trivial zero solutions.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Pixel-level video models waste capacity reconstructing unpredictable background textures.',
      keyInnovation: 'Joint-embedding predictive architecture learns compact, plannable physical world models.',
      applications: ['Robotics zero-shot planning', 'Video understanding & physical reasoning'],
      pitfalls: ['Representation collapse must be carefully prevented with EMA / regularization'],
    },
    codeFilename: 'jepa_loss.py',
    codePy: `import torch\nimport torch.nn.functional as F\n\ndef jepa_loss(pred_sy: torch.Tensor, target_sy: torch.Tensor) -> torch.Tensor:\n    # target_sy comes from a stop-gradient EMA target encoder\n    return F.mse_loss(pred_sy, target_sy.detach())\n`,
  },

  'grpo-reasoning-rl': {
    slug: 'grpo-reasoning-rl',
    labId: 'grpo',
    storyHeading: 'Teaching models to think step by step using group teamwork',
    storyParagraphs: [
      'Old RL methods (like PPO) needed a SECOND huge "critic" AI model just to guess how good each answer was — doubling GPU memory! GRPO (Group Relative Policy Optimization, used in DeepSeekMath and DeepSeek-R1) deletes the critic completely!',
      'How? Ask the model for a GROUP of 6 answers to the same math puzzle. Score them right (1) or wrong (0). Compare each answer against the GROUP AVERAGE — better-than-average answers get boosted, worse ones get pushed down, while a gentle KL leash prevents drifting too far!',
    ],
    mathFlow: [
      { step: 'Sample group', formula: '\\{o_1,\\dots,o_G\\}', note: 'Generate G attempts' },
      { step: 'Score', formula: 'r_i \\in \\{0, 1\\}', note: 'Verify right vs wrong!' },
      { step: 'Normalize', formula: 'A_i = (r_i-\\mu)/\\sigma', note: 'Compare to group average' },
      { step: 'Clip + KL', formula: '\\mathcal{L}_{\\text{GRPO}}', note: 'Safe policy update' },
    ],
    tryThis: [
      'Click any attempt card (Try 1–6) to toggle Right (1) vs Wrong (0) and watch the group average μ and Advantages Aᵢ recalculate live!',
    ],
    keyEquations: [
      { label: 'Group-Normalized Advantage (No Critic!)', tex: 'A_i = \\frac{r_i - \\mathrm{mean}(\\mathbf{r})}{\\mathrm{std}(\\mathbf{r}) + \\epsilon}' },
    ],
    formulaRows: [
      { symbol: 'G', meaning: 'Number of candidate answers sampled per question', example: 'G = 6 or 16' },
      { symbol: 'r_i', meaning: 'Verifiable reward (1 = correct answer, 0 = wrong)', example: 'math / code check' },
      { symbol: 'A_i', meaning: 'How much better or worse try i was than its group', example: '+1.0 vs −1.0' },
    ],
    workedExample: {
      title: 'Math by Hand: Group of 4 math attempts [1, 1, 0, 0]',
      subtitle: 'Zero critic model required!',
      steps: [
        { label: 'Find group average μ', detail: '(1 + 1 + 0 + 0) / 4 = 0.50.' },
        { label: 'Find spread σ', detail: 'Each point is 0.50 away from average → σ = 0.50.' },
        { label: 'Compute advantages Aᵢ', detail: 'Correct answers: (1 − 0.5)/0.5 = +1.0 (boost!). Wrong answers: (0 − 0.5)/0.5 = −1.0 (suppress!).' },
      ],
      takeaway: 'Comparing attempts within a group automatically highlights winning reasoning steps with half the memory of PPO!',
    },
    proof: {
      title: 'What happens if ALL attempts in a group are right (or all wrong)?',
      subtitle: 'Why balanced difficulty matters',
      body: 'If r = [1, 1, 1, 1], then μ = 1 and every numerator (rᵢ − μ) equals 0 — zero learning signal! RL shines brightest on puzzles where the model succeeds sometimes and fails sometimes.',
    },
    quiz: [
      {
        prompt: 'What giant piece of PPO does GRPO completely eliminate?',
        options: ['The separate Critic (Value) neural network', 'The tokenizer', 'The reward function', 'The optimizer'],
        answerIndex: 0,
        explanation: 'GRPO uses the group average of sampled outputs as its baseline, cutting memory overhead dramatically.',
      },
      {
        prompt: 'If a model gets ALL 6 attempts right ([1, 1, 1, 1, 1, 1]), what is every advantage Aᵢ?',
        options: ['+10', '0 (no learning signal)', '−1', 'Infinity'],
        answerIndex: 1,
        explanation: 'Every reward equals the group mean, so rᵢ − μ = 0.',
      },
      {
        prompt: 'Why does GRPO include a KL penalty against the reference model?',
        options: ['To keep updates from drifting into gibberish or reward hacking', 'To delete gradients', 'To slow down math', 'To force 0% accuracy'],
        answerIndex: 0,
        explanation: 'The KL leash (from Stage 0 Lesson 4!) keeps language coherent while improving accuracy.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'PPO requires a costly second critic model and struggles to scale for long reasoning traces.',
      keyInnovation: 'Group-relative advantage normalization enables large-scale RL that grows self-verification & reflection natively.',
      applications: ['DeepSeek-R1 reasoning models', 'Verifiable math, coding & scientific agents'],
      pitfalls: ['Needs reliable verifiable rewards (math/code tests); noisy reward models can be hacked'],
    },
    codeFilename: 'grpo_advantage.py',
    codePy: `import torch\n\ndef grpo_advantages(rewards: torch.Tensor, eps: float = 1e-6) -> torch.Tensor:\n    # rewards: [G] group scores for one prompt -> [G] normalized advantages\n    mean = rewards.mean()\n    std = rewards.std(unbiased=False)\n    return (rewards - mean) / (std + eps)\n`,
  },

  'frontier-papers-queue': {
    slug: 'frontier-papers-queue',
    labId: 'frontier',
    storyHeading: 'Keeping up with new architectures as they arrive',
    storyParagraphs: [
      'Machine learning moves fast — every month brings faster state space models, one-step flows, and smarter reasoning systems. This chapter connects directly to our live paper tracker in public/latest-papers.json so you can always see what is next on the horizon.',
    ],
    mathFlow: [
      { step: 'Discover', formula: 'arXiv API', note: 'Weekly rate-limited check' },
      { step: 'Verify', formula: 'Read math', note: 'Check equations & shapes' },
      { step: 'Build lab', formula: 'Sandbox + Quiz', note: 'Turn into visual lesson' },
    ],
    tryThis: [
      'Click any tracked paper on the left to open its official arXiv abstract page directly.',
    ],
    keyEquations: [
      { label: 'Reading a Frontier Paper Fast', tex: '\\text{Problem} \\longrightarrow \\text{Exact Delta} \\longrightarrow \\text{Shape Flow} \\longrightarrow \\text{Worked Check}' },
    ],
    formulaRows: [
      { symbol: '\\text{NFE}', meaning: 'Number of model evaluations to generate one sample', example: '1 = instant!' },
      { symbol: 'O(T)', meaning: 'Linear scaling with text length (vs O(T²))', example: 'fast long ctx' },
    ],
    workedExample: {
      title: 'Math by Hand: Spotting the key idea in any new paper',
      subtitle: 'A 3-question mental checklist',
      steps: [
        { label: '1. What parent bottleneck did it fix?', detail: 'Example: DDPM slow? → MeanFlow cuts 50 steps to 1.' },
        { label: '2. What single equation changed?', detail: 'Example: Swin swaps global HW² attention for local M²·HW.' },
        { label: '3. Does a tiny 2-number example work?', detail: 'Plug real numbers like 0.5 and 2.0 into the equation to prove you truly understand it!' },
      ],
      takeaway: 'Every frontier paper builds cleanly on the exact Core Math, Attention, Diffusion, and SSM blocks you just learned.',
    },
    proof: {
      title: 'Why strong fundamentals outlast hype',
      subtitle: 'Everything connects back to Stage 0',
      body: 'Matrices, gradients, probabilities, KL divergence, and optimization still drive virtually every post-2025 architecture.',
    },
    quiz: [
      {
        prompt: 'What is the fastest way to understand a brand-new research paper?',
        options: ['Identify its parent bottleneck and test its core equation on tiny numbers', 'Skip all equations and guess from the title', 'Memorize every table cell', 'Avoid reading the method'],
        answerIndex: 0,
        explanation: 'Connecting the new delta to a familiar parent + running a small hand example makes ideas stick instantly.',
      },
      {
        prompt: 'Where does ML Atlas pull its weekly frontier metadata from?',
        options: ['Official arXiv API metadata (respecting rate limits)', 'Random blogs', 'Hardcoded guesses', 'PDF dumps in git'],
        answerIndex: 0,
        explanation: 'Only descriptive metadata is stored in JSON — linking straight out to arXiv abstracts.',
      },
      {
        prompt: 'Which foundational stage underpins ALL 39 chapters?',
        options: ['Stage 0 — Core Math (Matrices, Gradients, Probability, Entropy, Optimization)', 'None', 'Only CNNs', 'Only K-Means'],
        answerIndex: 0,
        explanation: 'Every modern breakthrough remixes those exact five pillars!',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Static textbooks fall behind newly published 2025–2026 architectures.',
      keyInnovation: 'Living metadata index linking directly to interactive visual chapters.',
      applications: ['Staying current with SSMs, Flow Matching, Diffusion LLMs, and Reasoning RL'],
      pitfalls: ['Always verify new claims on primary papers and official code rather than social hype'],
    },
    codeFilename: 'paper_check.py',
    codePy: `# Check new architecture ideas with a tiny shape sanity test first!\nimport torch\nx = torch.randn(2, 16, 64)  # [B, T, C]\nprint("Input shape:", tuple(x.shape))\n`,
  },
};
