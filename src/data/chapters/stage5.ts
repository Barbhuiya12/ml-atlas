import type { ChapterSpec } from '../../types/chapter';

export const STAGE5_CHAPTERS: Record<string, ChapterSpec> = {
  'lora-sparse-moe': {
    slug: 'lora-sparse-moe',
    labId: 'lora-moe',
    storyHeading: 'Huge power at a fraction of the memory cost',
    storyParagraphs: [
      'Fine-tuning every single weight of a giant LLM takes hundreds of gigabytes of GPU memory. LoRA (Low-Rank Adaptation) freezes the original weight matrix W and learns just a skinny low-rank update ΔW = B·A — cutting trainable parameters by 99%!',
      'Sparse Mixture-of-Experts (MoE) scales models even further: instead of activating all neurons for every word, a tiny router sends each word to only its top-2 specialist experts.',
    ],
    mathFlow: [
      { step: 'Freeze W', formula: 'W_0', shape: '[d, d]', note: 'Untouched base model' },
      { step: 'Low-rank Δ', formula: 'B \\cdot A', shape: '[d,r]×[r,d]', note: 'Tiny trainable adapter' },
      { step: 'Merge', formula: 'W_0 + \\tfrac{\\alpha}{r}BA', note: 'Zero inference slowdown!' },
    ],
    tryThis: [
      'Slide LoRA rank r from 1 to 64 and watch the parameter percentage stay TINY compared to the full 4096×4096 matrix!',
    ],
    keyEquations: [
      { label: 'LoRA Low-Rank Update', tex: '\\mathbf{h} = \\mathbf{W}_0 \\mathbf{x} + \\frac{\\alpha}{r}\\mathbf{B}\\mathbf{A}\\mathbf{x}, \\qquad r \\ll d' },
    ],
    formulaRows: [
      { symbol: 'r', meaning: 'Adapter rank (bottleneck width)', example: '8 or 16' },
      { symbol: '\\mathbf{A}, \\mathbf{B}', meaning: 'Skinny trainable matrices (B starts at 0!)', example: '2dr params' },
    ],
    workedExample: {
      title: 'Math by Hand: Parameter savings for d = 1000, r = 8',
      subtitle: 'Full matrix vs LoRA adapter',
      steps: [
        { label: 'Full update matrix', detail: '1000 × 1000 = 1,000,000 numbers.' },
        { label: 'LoRA A + B', detail: '(1000 × 8) + (8 × 1000) = 16,000 numbers — 62.5× smaller!' },
      ],
      takeaway: 'Because fine-tuning changes live in a small subspace (just like Eckart-Young from Lesson 1!), tiny adapters match full fine-tuning.',
    },
    proof: {
      title: 'Zero extra latency when deployed',
      subtitle: 'Simple matrix addition',
      body: 'Once training finishes, compute W_merged = W₀ + (α/r)BA once and throw away the separate adapter path — inference runs at identical speed!',
    },
    quiz: [
      {
        prompt: 'Why is matrix B in LoRA initialized to all zeros?',
        options: ['So ΔW = BA starts at 0 and the model begins cleanly at its pre-trained behavior', 'To erase W₀', 'To skip backprop', 'No reason'],
        answerIndex: 0,
        explanation: 'Starting with B = 0 prevents random noise from hurting the pre-trained LLM at step 0.',
      },
      {
        prompt: 'Does LoRA add extra speed cost after merging weights for deployment?',
        options: ['Yes, 10× slower', 'No — BA merges directly back into W₀', 'Doubles memory', 'Deletes attention'],
        answerIndex: 1,
        explanation: 'Matrix addition folds the adapter right into the original weights cleanly.',
      },
      {
        prompt: 'In Sparse MoE, why activate only Top-2 experts per token?',
        options: ['Huge total capacity with fast, small per-token compute', 'Experts cannot add', 'Saves 0 FLOPs', 'No reason'],
        answerIndex: 0,
        explanation: 'Sparse routing lets a 100B+ parameter model run as fast as a much smaller dense model.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Full fine-tuning & dense scaling are painfully expensive in VRAM and compute.',
      keyInnovation: 'Low-rank adaptation (LoRA) + sparse Top-k expert routing.',
      applications: ['Adapting LLMs & Diffusion models on consumer GPUs', 'Frontier MoE models (DeepSeek, Mixtral, LLaDA-MoE)'],
      pitfalls: ['MoE routers need load-balancing loss so one expert doesn’t hog every token'],
    },
    codeFilename: 'lora_layer.py',
    codePy: `import torch.nn as nn\n\nclass LoRALinear(nn.Module):\n    def __init__(self, d_in: int, d_out: int, r: int = 8, alpha: float = 16.0):\n        super().__init__()\n        self.scale = alpha / r\n        self.A = nn.Parameter(nn.init.kaiming_uniform_(nn.empty(r, d_in)))\n        self.B = nn.Parameter(nn.zeros(d_out, r))\n    def delta(self, x):\n        return (x @ self.A.T @ self.B.T) * self.scale\n`,
  },

  'mamba-ssm': {
    slug: 'mamba-ssm',
    labId: 'mamba',
    storyHeading: 'Reading a million words in linear time with a smart memory knob',
    storyParagraphs: [
      'Transformers slow down quadratically as text gets longer because every new word looks back at the entire growing KV cache. State Space Models (SSMs) compress history into a FIXED-size summary state hₜ — so reading word #1,000,000 costs the same as reading word #10!',
      'Mamba’s breakthrough ("Selectivity") lets the step knob Δₜ depend on the current word itself: keep important facts (Δₜ → small / Āₜ → 1) and instantly forget filler words!',
    ],
    mathFlow: [
      { step: 'Read', formula: 'x_t', note: 'Current token' },
      { step: 'Select', formula: '\\Delta_t, B_t, C_t', note: 'Input-dependent knobs!' },
      { step: 'State', formula: 'h_t = \\bar{A}_t h_{t-1} + \\bar{B}_t x_t', note: 'Fixed-size memory' },
      { step: 'Output', formula: 'y_t = C_t h_t', note: 'Read out answer' },
    ],
    tryThis: [
      'Slide Retention factor (Āₜ) up to 0.98 — watch memories last far down the sequence; pull to 0.30 to flush filler fast!',
    ],
    keyEquations: [
      { label: 'Selective Discretized SSM', tex: '\\mathbf{h}_t = \\bar{\\mathbf{A}}_t \\mathbf{h}_{t-1} + \\bar{\\mathbf{B}}_t x_t, \\qquad y_t = \\mathbf{C}_t \\mathbf{h}_t' },
    ],
    formulaRows: [
      { symbol: '\\bar{\\mathbf{A}}_t', meaning: 'Input-dependent memory retention factor', example: '0.98 = remember!' },
      { symbol: '\\Delta_t', meaning: 'Step size knob controlling keep vs overwrite', example: 'depends on xₜ' },
      { symbol: '\\mathbf{h}_t', meaning: 'Compact fixed-size memory state', example: 'O(1) per step!' },
    ],
    workedExample: {
      title: 'Math by Hand: Remembering a secret across 5 filler words',
      subtitle: 'h₀ = 10, compare Ā = 0.99 (important) vs Ā = 0.2 (filler reset)',
      steps: [
        { label: 'With Ā = 0.99 over 5 steps', detail: '10 × 0.99⁵ ≈ 9.51 (nearly untouched!).' },
        { label: 'With Ā = 0.20 (flush gate)', detail: '10 × 0.20⁵ ≈ 0.003 (cleanly erased to make room!).' },
      ],
      takeaway: 'Content-aware forgetting gives SSMs fast linear scaling AND smart memory filtering.',
    },
    proof: {
      title: 'Why linear recurrence beats quadratic attention on long context',
      subtitle: 'Constant inference memory',
      body: 'Each decoding step updates a fixed-size state hₜ in O(d·N) time instead of reading a growing T×d KV cache!',
    },
    quiz: [
      {
        prompt: 'What made Mamba dramatically better than earlier fixed SSMs?',
        options: ['Making step-size and gating parameters depend on the current input token (selectivity)', 'Removing all weights', 'Switching to quadratic attention', 'Reading backwards only'],
        answerIndex: 0,
        explanation: 'Selectivity lets Mamba dynamically remember keywords and ignore filler tokens.',
      },
      {
        prompt: 'How does Mamba’s inference memory grow as text gets longer?',
        options: ['Stays constant O(1) per token!', 'Grows quadratically O(T²)', 'Explodes exponentially', 'Halves every token'],
        answerIndex: 0,
        explanation: 'Because history sits inside a fixed-size state matrix hₜ, memory stays constant.',
      },
      {
        prompt: 'What is the main tradeoff of compressing everything into a fixed-size state?',
        options: ['Exact verbatim lookup of tiny rare needles far back can be slightly harder than full attention', 'Runs slower on long text', 'Cannot handle text', 'No parameters'],
        answerIndex: 0,
        explanation: 'Fixed memory has finite capacity — inspiring hybrids, Gated DeltaNet, and Titans!',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Transformers scale quadratically in time/KV cache on ultra-long contexts.',
      keyInnovation: 'Input-selective linear-time state space recurrence with GPU parallel scan.',
      applications: ['Long-context language, DNA/genomics, audio, and hybrid LLMs'],
      pitfalls: ['Exact copy/retrieval benchmarks favor combining SSM blocks with occasional attention layers'],
    },
    codeFilename: 'mamba_step.py',
    codePy: `def selective_ssm_step(h, x, A_bar, B_bar, C):\n    # Fixed-size memory update: O(1) per generated token\n    h_next = A_bar * h + B_bar * x\n    y = (C * h_next).sum(dim=-1)\n    return y, h_next\n`,
  },

  'mamba-2-ssd': {
    slug: 'mamba-2-ssd',
    labId: 'mamba2',
    storyHeading: 'Discovering Transformers and Mamba are secretly twins!',
    storyParagraphs: [
      'Mamba-2 unveiled Structured State Space Duality (SSD): if you restrict Aₜ to a simple scalar decay number per head, the entire Mamba recurrence turns into a lower-triangular matrix multiplication — just like masked linear attention!',
      'That means GPUs can train Mamba-2 using blazing-fast Tensor Core matrix multiplies (2–8× faster than Mamba-1!).',
    ],
    mathFlow: [
      { step: 'Scalar decay', formula: 'a_t \\in (0, 1)', note: 'One knob per head' },
      { step: 'Mask L', formula: 'L_{ij} = \\prod_{k=j+1}^i a_k', note: 'Semiseparable decay grid' },
      { step: 'Dual view', formula: 'y = (L \\odot CB^\\top) x', note: 'Looks just like Attention!' },
    ],
    tryThis: [
      'Slide Decay factor (a) up and down and watch the lower-triangular blue shadow stretch across earlier tokens!',
    ],
    keyEquations: [
      { label: 'Structured State Space Duality (SSD)', tex: '\\mathbf{y} = (\\mathbf{L} \\odot \\mathbf{C}\\mathbf{B}^\\top)\\mathbf{x}, \\qquad L_{ij} = a_i a_{i-1} \\cdots a_{j+1}' },
    ],
    formulaRows: [
      { symbol: '\\mathbf{L}', meaning: 'Lower-triangular decay mask (0 on future tokens)', example: 'a^(i−j)' },
      { symbol: '\\mathbf{C}\\mathbf{B}^\\top', meaning: 'Exact twin of QKᵀ in Attention!', example: 'content match' },
    ],
    workedExample: {
      title: 'Math by Hand: Entry L[3, 1] with decay a = 0.8',
      subtitle: 'How strongly word #1 affects word #3',
      steps: [
        { label: 'Gap is 3 − 1 = 2 steps', detail: 'Decay multiplies twice: 0.8 × 0.8 = 0.64.' },
        { label: 'Check future entry L[1, 3]', detail: 'Zero (exact causal mask!).' },
      ],
      takeaway: 'Every SSM with scalar decay is literally masked attention where the mask decays smoothly with distance.',
    },
    proof: {
      title: 'Chunked execution gives best of both worlds',
      subtitle: 'Fast matmul inside chunks, tiny state between chunks',
      body: 'Inside each chunk of 64–256 tokens, run fast attention-style matmuls; across chunks, pass the compact recurrent state!',
    },
    quiz: [
      {
        prompt: 'What mathematical discovery powers Mamba-2?',
        options: ['Scalar-decay selective SSMs are mathematically dual to masked linear attention (SSD)', 'Replacing floats with strings', 'Deleting all matrices', 'Using decision trees'],
        answerIndex: 0,
        explanation: 'SSD unlocks fast GPU Tensor Core matrix multiplication instead of only custom scans.',
      },
      {
        prompt: 'In the SSD matrix L, what sits in the upper triangle (j > i)?',
        options: ['Ones', 'Exact zeros (causal — no peeking at future words)', 'Random noise', 'Negatives'],
        answerIndex: 1,
        explanation: 'Causal sequence models cannot read future tokens.',
      },
      {
        prompt: 'Why is Mamba-2 faster to train than Mamba-1?',
        options: ['It uses Tensor Core matrix multiplies via chunked SSD', 'It skips backward pass', 'It uses fewer words', 'It runs on CPUs'],
        answerIndex: 0,
        explanation: 'Modern GPUs are vastly faster at chunked matrix multiplications than sequential elementwise scans.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Mamba-1 relied on specialized sequential scan kernels that underused GPU Tensor Cores.',
      keyInnovation: 'SSD duality unifies SSMs and Attention, dramatically boosting training speed & state sizes.',
      applications: ['Fast linear-time foundation models & Nemotron/Zamba hybrids'],
      pitfalls: ['Pure scalar decay trades slight per-channel expressivity for big GPU speedups'],
    },
    codeFilename: 'mamba2_ssd.py',
    codePy: `import torch\n\ndef build_ssd_mask(T: int, decay: float = 0.8) -> torch.Tensor:\n    idx = torch.arange(T)\n    diff = idx.unsqueeze(1) - idx.unsqueeze(0)\n    return torch.where(diff >= 0, decay ** diff.float(), torch.zeros_like(diff, dtype=torch.float32))\n`,
  },

  'gated-deltanet': {
    slug: 'gated-deltanet',
    labId: 'deltanet',
    storyHeading: 'Surgical memory edits: erase only the old value you want to update',
    storyParagraphs: [
      'Mamba-2 shrinks ALL memories uniformly when forgetting. Gated DeltaNet adds the classic Delta Rule on top: before writing a new value for a key (like "color = blue"), look up what was already stored ("color = red"), subtract the old value, and write just the exact difference!',
    ],
    mathFlow: [
      { step: 'Decay', formula: '\\alpha_t S_{t-1}', note: 'Gentle global fade' },
      { step: 'Read old', formula: 'S_{t-1} k_t', note: 'Check existing value' },
      { step: 'Delta edit', formula: '+\\beta_t (v_t - \\text{old}) k_t^\\top', note: 'Surgical overwrite!' },
    ],
    tryThis: [
      'Keep αₜ = 1.0 and slide Edit strength (βₜ) from 0 to 1 — watch Updated memory replace Old memory (1.0) cleanly with Target (0.2)!',
    ],
    keyEquations: [
      { label: 'Gated Delta Rule Update', tex: 'S_t = S_{t-1}\\bigl(\\alpha_t(\\mathbf{I} - \\beta_t \\mathbf{k}_t \\mathbf{k}_t^\\top)\\bigr) + \\beta_t \\mathbf{v}_t \\mathbf{k}_t^\\top' },
    ],
    formulaRows: [
      { symbol: '\\alpha_t', meaning: 'Global memory retention gate', example: '0.80' },
      { symbol: '\\beta_t', meaning: 'Targeted overwrite strength (0 = ignore, 1 = replace)', example: '0.90' },
    ],
    workedExample: {
      title: 'Math by Hand: Updating "capital = old" to "new"',
      subtitle: 'Old = 1.0, New = 0.2, α = 1.0, β = 1.0',
      steps: [
        { label: 'Find difference (delta)', detail: '0.2 − 1.0 = −0.8.' },
        { label: 'Apply edit', detail: '1.0 + 1.0 × (−0.8) = 0.2 (old value cleanly overwritten!).' },
      ],
      takeaway: 'Gated DeltaNet combines Mamba-2’s smooth forgetting with exact key-value memory replacement.',
    },
    proof: {
      title: 'Why the Delta Rule reduces associative collisions',
      subtitle: 'One step of online gradient descent',
      body: 'The update equals taking one gradient step on ½‖S·kₜ − vₜ‖² with step size βₜ — directly minimizing lookup error for key kₜ!',
    },
    quiz: [
      {
        prompt: 'What does Gated DeltaNet add to Mamba-2?',
        options: ['The rank-1 Delta Rule for surgical key-value memory updates', 'Image patches', 'Gini splits', 'Pixel noise'],
        answerIndex: 0,
        explanation: 'Delta Rule updates overwrite stale values accurately instead of blindly piling additions onto memory.',
      },
      {
        prompt: 'If βₜ = 1 and αₜ = 1, what happens when rewriting a key’s value?',
        options: ['The old value is cleanly replaced by the new target value', 'Both values sum to infinity', 'Memory resets to 0', 'Nothing updates'],
        answerIndex: 0,
        explanation: 'old + 1·(new − old) = new!',
      },
      {
        prompt: 'Which classic concept matches the Delta Rule mathematically?',
        options: ['One step of online gradient descent on memory error', 'Random guessing', 'PCA', 'K-Means'],
        answerIndex: 0,
        explanation: 'Minimizing ½‖Sk − v‖² gives the exact error-correcting delta step.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Additive linear attention & Mamba-2 can blur/overwrite conflicting facts inside a fixed state.',
      keyInnovation: 'Combines data-dependent scalar decay gating with precise Delta Rule edits.',
      applications: ['Long-context retrieval & reasoning hybrids (Qwen3-Next / linear-attention LLMs)'],
      pitfalls: ['Slightly more state-matrix math per chunk than pure scalar SSMs'],
    },
    codeFilename: 'gated_deltanet.py',
    codePy: `def delta_rule_update(S, k, v, alpha: float, beta: float):\n    # S: [D, D], k: [D], v: [D]\n    S_dec = alpha * S\n    pred = S_dec @ k\n    return S_dec + beta * (v - pred).unsqueeze(1) * k.unsqueeze(0)\n`,
  },

  'mamba-3': {
    slug: 'mamba-3',
    labId: 'mamba3',
    storyHeading: 'More accurate curves, spinning states & faster decoding',
    storyParagraphs: [
      'Mamba-3 (2026) rethinks state space design from first principles with three upgrades: (1) exponential-trapezoidal discretization (more accurate than simple step-holding), (2) complex-valued rotational updates (great for tracking rhythms & counting!), and (3) multi-input multi-output (MIMO) updates for higher accuracy with smaller state sizes.',
    ],
    mathFlow: [
      { step: 'Trapezoid', formula: '\\text{Exp-Trap}', note: 'Better ODE accuracy' },
      { step: 'Rotate', formula: 'e^{i\\theta_t} h_{t-1}', note: 'Oscillatory memory tracking' },
      { step: 'MIMO', formula: 'R \\text{ lanes}', note: 'Richer state per byte' },
    ],
    tryThis: [
      'Drag Retention factor up — notice the smooth rhythmic wave oscillation enabled by complex-valued rotational state tracking!',
    ],
    keyEquations: [
      { label: 'Rotational Complex State Concept', tex: '\\mathbf{h}_t = e^{(-a_t + i\\theta_t)\\Delta_t}\\mathbf{h}_{t-1} + \\bar{\\mathbf{B}}_t \\mathbf{x}_t' },
    ],
    formulaRows: [
      { symbol: 'i\\theta_t', meaning: 'Input-dependent phase rotation (like RoPE inside the state!)', example: 'tracks order' },
      { symbol: '\\text{MIMO}', meaning: 'Multi-input multi-output recurrence lanes', example: 'stronger recall' },
    ],
    workedExample: {
      title: 'Math by Hand: Why trapezoid beats flat rectangle',
      subtitle: 'Estimating area under curve from 0 to 1 (height 0 → 2)',
      steps: [
        { label: 'Flat left rule (ZOH)', detail: 'Area = 1 × 0 = 0 (misses the rise!).' },
        { label: 'Trapezoid average', detail: 'Area = 1 × (0 + 2)/2 = 1.0 (exact!).' },
      ],
      takeaway: 'Using both start and end values of each step tracks fast-changing signals much more accurately.',
    },
    proof: {
      title: 'Why complex rotations solve state-tracking tasks',
      subtitle: 'Parity & modular counting',
      body: 'Real-valued decay alone can only shrink toward 0 monotonically. Adding an angle θ lets the state flip sign cleanly (e.g., odd/even parity) without shrinking!',
    },
    quiz: [
      {
        prompt: 'Which three improvements define Mamba-3?',
        options: ['Exponential-trapezoidal discretization, complex rotational updates, and MIMO', 'CNN + Gini + K-Means', 'Random masking only', 'Removing recurrence'],
        answerIndex: 0,
        explanation: 'All three target stronger performance-efficiency tradeoffs during inference.',
      },
      {
        prompt: 'Why do complex rotational updates help sequence models?',
        options: ['They let the state spin/oscillate to track order and parity cleanly', 'They make weights integers', 'They delete gradients', 'No benefit'],
        answerIndex: 0,
        explanation: 'Real numbers decay monotonically; rotations preserve magnitude while tracking cyclic state.',
      },
      {
        prompt: 'What does MIMO stand for?',
        options: ['Multiple-Input Multiple-Output', 'Mean-Image Matrix Op', 'Masked Index Mode', 'Mini Input Model'],
        answerIndex: 0,
        explanation: 'MIMO packs richer expressivity into each recurrent step without inflating state memory.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Mamba-2’s real-valued scalar decay and ZOH discretization struggle on rhythmic state-tracking tasks.',
      keyInnovation: 'Trapezoidal rule + complex RoPE-like state rotations + MIMO decoding efficiency.',
      applications: ['Next-generation inference-first long-context LLMs'],
      pitfalls: ['Complex/MIMO kernels require careful hardware-aware Triton implementations'],
    },
    codeFilename: 'mamba3_rotation.py',
    codePy: `import torch\n\ndef complex_rot_step(h: torch.Tensor, decay: float, theta: torch.Tensor, inp: torch.Tensor):\n    # h: complex tensor [B, N], rotating smoothly by angle theta\n    rot = decay * torch.exp(1j * theta)\n    return rot * h + inp\n`,
  },

  'titans-test-time-memory': {
    slug: 'titans-test-time-memory',
    labId: 'titans',
    storyHeading: 'A model that takes notes on surprising facts while reading',
    storyParagraphs: [
      'When you read a 500-page book, you don’t remember every single "the" and "and" — you vividly remember surprising plot twists! Titans gives an AI model a neural long-term memory that literally UPDATES ITSELF at test time whenever it sees a surprising token (measured by how large its prediction gradient is!).',
    ],
    mathFlow: [
      { step: 'Read token', formula: 'x_t', note: 'New incoming info' },
      { step: 'Surprise', formula: '\\|\\nabla \\ell\\|', note: 'Unexpected = big gradient!' },
      { step: 'Update mem', formula: 'M_t = (1-\\alpha)M_{t-1} + S_t', note: 'Write into neural memory' },
      { step: 'Combine', formula: '\\text{Attn} + \\text{Mem}', note: 'Short + long-term recall' },
    ],
    tryThis: [
      'Slide the Surprise level of "secret=42" from 10% to 100% — watch it light up orange to get saved into long-term memory!',
    ],
    keyEquations: [
      { label: 'Surprise-Driven Memory Update', tex: 'S_t = \\eta_t S_{t-1} - \\theta_t \\nabla \\ell(M_{t-1}; x_t), \\qquad M_t = (1 - \\alpha_t)M_{t-1} + S_t' },
    ],
    formulaRows: [
      { symbol: '\\nabla \\ell', meaning: 'Surprise metric (how wrong memory was on xₜ)', example: 'high = save it!' },
      { symbol: 'S_t', meaning: 'Momentum of surprise (remembers context around twists)', example: 'smooths writes' },
      { symbol: '\\alpha_t', meaning: 'Adaptive forgetting rate', example: '0.02 = keep long' },
    ],
    workedExample: {
      title: 'Math by Hand: Routine word vs plot twist',
      subtitle: 'Checking memory write size',
      steps: [
        { label: 'Common filler word "the"', detail: 'Prediction error gradient ≈ 0.05 → barely nudges memory!' },
        { label: 'Unexpected password "secret=42"', detail: 'Prediction error gradient ≈ 0.90 → writes strongly into memory weights!' },
      ],
      takeaway: 'Using gradient surprise mimics how human brains selectively store unusual events across millions of tokens.',
    },
    proof: {
      title: 'Why momentum Sₜ helps after a surprising token',
      subtitle: 'Catching the words right after the twist',
      body: 'If a surprising token triggers a large gradient, momentum keeps memory slightly open for the next few tokens so the full explanation gets stored together!',
    },
    quiz: [
      {
        prompt: 'How does Titans measure whether a token is "surprising" enough to memorize?',
        options: ['By the magnitude of the gradient (loss sensitivity) on that token', 'By alphabetical order', 'By counting vowels', 'By random coin flip'],
        answerIndex: 0,
        explanation: 'High gradient means the current memory didn’t expect the token — so it deserves to be stored!',
      },
      {
        prompt: 'What role does standard Attention play inside Titans?',
        options: ['Accurate short-term memory working alongside the neural long-term memory', 'It is deleted', 'Generates images only', 'No role'],
        answerIndex: 0,
        explanation: 'Pairing short-term exact attention with persistent neural memory handles 2M+ token contexts smoothly.',
      },
      {
        prompt: 'Why include an adaptive forgetting gate (1 − αₜ)?',
        options: ['To free capacity by gradually fading stale memories', 'To crash gradients', 'To stop reading', 'No reason'],
        answerIndex: 0,
        explanation: 'Bounded neural memory must eventually shed irrelevant old details on massive streams.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Standard models freeze all weights at test time, limiting memory to the KV cache window.',
      keyInnovation: 'Deep neural memory updated online via gradient surprise + momentum + forgetting.',
      applications: ['2M+ token document QA & lifelong streaming assistants'],
      pitfalls: ['Online test-time memory updates must be parallelized carefully for fast training'],
    },
    codeFilename: 'titans_memory.py',
    codePy: `def titans_update(M, S, grad, eta: float = 0.8, theta: float = 0.1, alpha: float = 0.05):\n    # Surprise momentum S + adaptive forgetting alpha\n    S_next = eta * S - theta * grad\n    M_next = (1.0 - alpha) * M + S_next\n    return M_next, S_next\n`,
  },

  'native-sparse-attention': {
    slug: 'native-sparse-attention',
    labId: 'nsa',
    storyHeading: 'Reading only the clues that matter — built right for GPUs',
    storyParagraphs: [
      'Full attention reads every single word from the past on every query — mostly empty wasted work. Native Sparse Attention (NSA) combines three fast branches trained natively from scratch: (1) compressed coarse summaries, (2) top-k important blocks selected dynamically, and (3) a local sliding window.',
    ],
    mathFlow: [
      { step: 'Compress', formula: 'K_{\\text{cmp}}', note: 'Coarse chapter summary' },
      { step: 'Select', formula: '\\text{top-k blocks}', note: 'Zoom into key paragraphs' },
      { step: 'Window', formula: '\\text{last } w', note: 'Read recent words sharp' },
      { step: 'Gate sum', formula: '\\sum g_c O_c', note: 'Blend all 3 branches' },
    ],
    tryThis: [
      'Slide Sliding window size from 1 to 4 and watch how much of the causal grid gets cleanly skipped!',
    ],
    keyEquations: [
      { label: 'Three-Branch NSA Output', tex: 'o_t^* = g_t^{\\text{cmp}} o_t^{\\text{cmp}} + g_t^{\\text{slc}} o_t^{\\text{slc}} + g_t^{\\text{win}} o_t^{\\text{win}}' },
    ],
    formulaRows: [
      { symbol: 'g_t', meaning: 'Learned gate mixing the 3 sparse branches', example: 'sigmoid' },
      { symbol: 'o_t^{\\text{slc}}', meaning: 'High-resolution attention on most relevant blocks', example: 'top-k' },
    ],
    workedExample: {
      title: 'Math by Hand: Speedup on a 64,000-token book',
      subtitle: 'Keeping ~6,000 relevant tokens per query',
      steps: [
        { label: 'Dense attention reads', detail: '64,000 keys per query.' },
        { label: 'NSA sparse reads', detail: '~6,000 keys — over 10× fewer memory reads with full accuracy!' },
      ],
      takeaway: 'Hardware-aligned block sparsity gives real wall-clock speedups on modern GPUs without post-hoc approximation loss.',
    },
    proof: {
      title: 'Why block sparsity beats scattered single tokens',
      subtitle: 'GPU memory coalescing',
      body: 'GPUs load contiguous blocks of memory quickly. Selecting whole blocks (instead of random single tokens) keeps Tensor Cores busy!',
    },
    quiz: [
      {
        prompt: 'What are the three branches combined by Native Sparse Attention?',
        options: ['Compressed summaries, top-k selected blocks, and local sliding window', 'CNN, RNN, and SVM', 'Random noise, zeros, and ones', 'Only CLS token'],
        answerIndex: 0,
        explanation: 'All three branches work together for global gist, exact needle lookup, and sharp local context.',
      },
      {
        prompt: 'Why is NSA trained natively instead of sparsifying a finished model?',
        options: ['The model learns how to use its sparse budget accurately from day 1', 'No reason', 'Cannot train from scratch', 'Deletes weights'],
        answerIndex: 0,
        explanation: 'Native end-to-end training closes the quality gap against full dense attention.',
      },
      {
        prompt: 'Why does NSA pick contiguous blocks instead of isolated single tokens?',
        options: ['Hardware efficiency — GPUs read contiguous memory blocks much faster', 'Single tokens are illegal', 'To waste RAM', 'No difference'],
        answerIndex: 0,
        explanation: 'Block-level sparsity unlocks real GPU speedup via Triton/Flash kernels.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Dense attention is brutally slow at 64k–1M context; ad-hoc pruning drops accuracy.',
      keyInnovation: 'Natively trainable hierarchical block sparsity with hardware-aligned kernels.',
      applications: ['Long-context reasoning & codebase LLMs'],
      pitfalls: ['Needs careful Triton kernel tuning to realize theoretical FLOP savings'],
    },
    codeFilename: 'nsa_gate.py',
    codePy: `def nsa_combine(o_cmp, o_slc, o_win, g_cmp, g_slc, g_win):\n    # Weighted fusion of coarse, selected, and local window attention\n    return g_cmp * o_cmp + g_slc * o_slc + g_win * o_win\n`,
  },

  'kan-bspline': {
    slug: 'kan-bspline',
    labId: 'kan',
    storyHeading: 'Putting learnable curves on every wire instead of fixed bends on dots',
    storyParagraphs: [
      'A classic MLP puts fixed ReLU bends on the NEURONS and plain multiplication weights on the wires. Kolmogorov-Arnold Networks (KAN) flip that upside down: put a smooth, learnable B-spline curve directly on every WIRE and simply sum them at the neurons!',
      'Because B-splines are local hills (Cox-de Boor), moving one knob only reshapes a small neighborhood — making KANs surprisingly interpretable for discovering physics & math formulas.',
    ],
    mathFlow: [
      { step: 'Basis hills', formula: 'B_{i,k}(x)', note: 'Local Cox-de Boor bumps' },
      { step: 'Spline', formula: '\\sum c_i B_i(x)', note: 'Weighted smooth curve' },
      { step: 'Edge', formula: 'w(b(x)+\\text{spline}(x))', note: 'Learnable wire function' },
    ],
    tryThis: [
      'Drag Knot 1 through Knot 6 — watch how moving one orange knob bends only its local slice of the blue curve!',
    ],
    keyEquations: [
      { label: 'KAN Edge Activation', tex: '\\phi(x) = w\\bigl(b(x) + \\sum_i c_i B_{i,k}(x)\\bigr)' },
    ],
    formulaRows: [
      { symbol: 'B_{i,k}(x)', meaning: 'Smooth local bell-like B-spline basis hill', example: 'sums to 1!' },
      { symbol: 'c_i', meaning: 'Learnable height of each knot hill', example: 'orange dots' },
    ],
    workedExample: {
      title: 'Math by Hand: Partition of unity',
      subtitle: 'All B-spline basis heights always sum to 1.0',
      steps: [
        { label: 'Suppose all knots are set to cᵢ = 0.5', detail: 'Σ 0.5·Bᵢ(x) = 0.5 × (Σ Bᵢ(x)) = 0.5 × 1.0 = 0.5!' },
        { label: 'Now raise Knot 3 to 1.0', detail: 'Only the region near Knot 3 rises smoothly while both ends stay completely flat.' },
      ],
      takeaway: 'Local control makes B-splines safe to tweak without accidentally scrambling the rest of the curve.',
    },
    proof: {
      title: 'Inspired by the Kolmogorov-Arnold representation theorem',
      subtitle: 'Any continuous multivariate function',
      body: 'The theorem states every continuous function of many variables can be written as a finite sum of continuous 1D functions composed together — motivating KAN’s learnable 1D wire curves!',
    },
    quiz: [
      {
        prompt: 'Where does a KAN place its learnable nonlinear activation functions?',
        options: ['On the edges (connections), as smooth B-spline curves', 'Only at the very end', 'Nowhere', 'Inside the optimizer'],
        answerIndex: 0,
        explanation: 'MLPs put fixed activations on nodes; KANs put learnable spline curves on edges.',
      },
      {
        prompt: 'What do all clamped B-spline basis functions Bᵢ(x) sum to at any point x?',
        options: ['0', '1 (partition of unity)', '10', 'Infinity'],
        answerIndex: 1,
        explanation: 'Partition of unity guarantees smooth weighted averaging across control points.',
      },
      {
        prompt: 'What is a key strength of KANs for scientific problems?',
        options: ['Visual interpretability — small KANs can reveal symbolic physics equations', 'Faster than linear layers on huge LLMs', 'Needs zero memory', 'No splines'],
        answerIndex: 0,
        explanation: 'Learned 1D edge curves can be inspected visually and snapped to functions like sin(x) or x².',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Standard MLPs use opaque dense weight matrices with fixed node activations.',
      keyInnovation: 'Learnable Cox-de Boor B-spline edge activations yield compact, interpretable networks.',
      applications: ['Scientific equation discovery', 'Low-dimensional physics surrogates'],
      pitfalls: ['Slower per parameter than cuBLAS-accelerated linear MLP layers at huge LLM scale'],
    },
    codeFilename: 'kan_edge.py',
    codePy: `import torch\nimport torch.nn.functional as F\n\ndef kan_edge(x: torch.Tensor, base_w: float, spline_val: torch.Tensor) -> torch.Tensor:\n    # Combines smooth SiLU base + learnable local B-spline curve\n    return base_w * (F.silu(x) + spline_val)\n`,
  },
};
