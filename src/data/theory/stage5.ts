import type { CompleteTheory } from '../../types/theory';

export const STAGE5_THEORY: Record<string, CompleteTheory> = {
  'lora-sparse-moe': {
    slug: 'lora-sparse-moe',
    headline: 'Parameter & Compute Efficiency: LoRA Low-Rank Adaptation & Sparse Mixture-of-Experts',
    prerequisitesNote: 'Builds on SVD low-rank matrices (Lesson 1) and Transformer FFNs (Ch. 13).',
    assumptions: [
      'LoRA freezes pretrained weights W₀ ∈ ℝ^{d_out×d_in} completely during fine-tuning.',
      'MoE replaces dense FFNs with E parallel experts and routes each token to top k ≪ E.',
    ],
    coreSections: [
      {
        heading: 'LoRA: Low Intrinsic Rank Adaptation & Zero Inference Latency',
        summary: 'Fine-tuning updates lie in a surprisingly low-dimensional subspace — training tiny B·A factors matches full training cheaply.',
        paragraphs: [
          'Instead of storing gradients and AdamW states for a massive 4096×4096 matrix (16.8M weights), LoRA constrains the weight delta to ΔW = (α / r) · B A, where A ∈ ℝ^{r×d_in} and B ∈ ℝ^{d_out×r} with rank r ≪ min(d_in, d_out). At r = 8, trainable params plummet to 65K — a 256× reduction!',
          'Best of all, once training finishes, B A merges straight back into W₀: W_merged = W₀ + (α / r) B A — resulting in ZERO extra runtime latency at inference! You can even swap tiny LoRA adapter files in milliseconds on one shared base model.',
        ],
        equations: [
          { label: 'LoRA Parameterization & Merge', tex: '\\mathbf{h} = \\mathbf{W}_0\\mathbf{x} + \\frac{\\alpha}{r}\\mathbf{B}\\mathbf{A}\\mathbf{x}, \\qquad \\mathbf{W}_{\\text{merged}} = \\mathbf{W}_0 + \\frac{\\alpha}{r}\\mathbf{B}\\mathbf{A}' },
        ],
      },
      {
        heading: 'Sparse Mixture-of-Experts (Top-k Routing & Load Balancing)',
        summary: 'MoE decouples total model knowledge (parameters) from per-token compute cost (FLOPs).',
        paragraphs: [
          'For every token x, a lightweight router computes gate logits g(x) = W_g x ∈ ℝᴱ, keeps only the Top-k experts, normalizes their weights via Softmax, and executes ONLY those k expert FFNs. A model with 8 experts and k = 2 stores ~8× the FFN knowledge while spending only ~2× the active FLOPs per token!',
          'Without guardrails, routing collapses onto 1–2 favorite experts (rich-get-richer feedback loop). Adding a small auxiliary load-balancing loss L_aux = E · ∑_i f_i · P_i (where f_i = fraction of tokens routed to expert i, P_i = mean router probability) penalizes uneven skew and keeps all experts specialized and busy.',
        ],
        equations: [
          { label: 'Top-k MoE Output & Aux Balance Loss', tex: '\\mathbf{y} = \\sum_{i \\in \\operatorname{TopK}(g(\\mathbf{x}), k)} \\frac{e^{g_i}}{\\sum_{j\\in\\text{TopK}} e^{g_j}}\\,E_i(\\mathbf{x}), \\qquad \\mathcal{L}_{\\text{aux}} = E\\sum_{i=1}^E f_i P_i' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why LoRA Inits B = 0 & Why Aux Loss Minimum Is Uniform',
      goal: 'Verify exact initial gradients of LoRA and prove ∑ f_i P_i is minimized when every expert gets 1/E tokens.',
      steps: [
        { title: 'Set B = 0 and A ~ N(0, σ²) at step 0', explanation: 'Then ΔW = BA = 0, so pretrained behavior is 100% preserved on batch 1.', tex: '\\Delta \\mathbf{W}^{(0)} = \\mathbf{0}\\cdot\\mathbf{A} = \\mathbf{0}' },
        { title: 'Check step-1 gradients ∂L/∂B and ∂L/∂A', explanation: 'Because A is non-zero, ∂L/∂B = (α/r) · dH · (Ax)ᵀ is immediately NON-ZERO on step 1! (If both A and B were 0, both gradients would freeze at 0 forever.)', tex: '\\nabla_{\\mathbf{B}}L = \\frac{\\alpha}{r}\\,\\bar{\\mathbf{H}}(\\mathbf{A}\\mathbf{x})^\\top \\neq \\mathbf{0}' },
        { title: 'Inspect MoE aux loss lower bound', explanation: 'Both f = [f₁…f_E] and P = [P₁…P_E] are non-negative probability vectors summing to 1.', tex: 'f_i = P_i = \\frac{1}{E} \\implies E\\sum_{i=1}^{E} \\frac{1}{E^2} = 1.0 \\;\\;(\\text{exact global minimum!})' },
        { title: 'Compare with total collapse onto expert 1', explanation: 'When f₁ = P₁ = 1 and others = 0, aux loss spikes to E — creating strong gradient pressure spreading load back out!', tex: 'f_1 = P_1 = 1 \\implies E \\cdot (1\\cdot 1) = E \\gg 1' },
      ],
    },
    algorithmSteps: {
      title: 'LoRA Fine-Tuning & Adapter Merge',
      inputs: 'Frozen W₀ ∈ ℝ^{d_out×d_in}, rank r, scale α, target modules (Q/K/V/O/FFN)',
      outputs: 'Merged fine-tuned weight W_merged',
      steps: [
        'Freeze W₀ (requires_grad = False); allocate A ~ N(0, 1/r) and B = 0.',
        'Forward: compute h = W₀x + (α / r) · B(Ax) (compute A·x FIRST to avoid forming huge d_out×d_in matrix!).',
        'Train only A and B with AdamW (cuts optimizer memory dramatically).',
        'Export tiny A, B checkpoint — or merge W₀ += (α/r) B @ A for zero-overhead serving.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'LoRA Params', value: 'r(d_in + d_out)', detail: 'Tiny fraction (<1%) of full matrix d_in · d_out.' },
      { metric: 'LoRA Serving Overhead', value: '0% (merged)', detail: 'Identical runtime latency to original base model.' },
      { metric: 'MoE Active FLOPs', value: 'k / E of FFN', detail: 'High capacity at low per-token compute (memory stays full size).' },
    ],
    hyperparameters: [
      { name: 'LoRA rank r', typical: '8–64', tooLow: 'Cannot capture complex new skills.', tooHigh: 'Extra memory with little extra gain.' },
      { name: 'MoE aux weight', typical: '0.01 (or aux-free bias)', tooLow: 'Router collapses onto 1–2 experts.', tooHigh: 'Hurts token routing quality for forced balance.' },
    ],
    edgeCases: [
      { problem: 'Multiplying (B @ A) before x wastes huge compute & memory', cause: 'Materializing d_out×d_in defeats the whole low-rank speedup.', fix: 'Always parenthesize as B @ (A @ x).' },
      { problem: 'MoE still demands full GPU VRAM for ALL E experts', cause: 'Even though only k experts run per token, all E must sit ready in memory.', fix: 'Account for total parameter VRAM when sizing servers.' },
    ],
    misconceptions: [
      { myth: 'LoRA only works on Q and V matrices.', reality: 'Applying LoRA to ALL linear layers (attention + FFN) consistently matches full fine-tuning best.' },
      { myth: 'MoE shrinks model download/RAM size.', reality: 'It shrinks active FLOPs per token, NOT total stored parameter count.' },
    ],
  },

  'mamba-ssm': {
    slug: 'mamba-ssm',
    headline: 'Mamba (Selective SSM): Continuous ODEs, Zero-Order Hold Discretization & Linear Scan',
    prerequisitesNote: 'Builds on RNN recurrence (Ch. 12) and differential equations intuition.',
    assumptions: [
      'Continuous latent state h(t) ∈ ℝᴺ evolves linearly via h′(t) = A h(t) + B x(t), output y(t) = C h(t).',
      'Diagonal matrix A holds negative values (often parameterized as A = −exp(A_log)) so states decay stably.',
    ],
    coreSections: [
      {
        heading: 'From Continuous State Space to Selective Discretization',
        summary: 'Making step size Δ, input gate B, and output gate C depend on token x_t turns a rigid blur into content-aware memory!',
        paragraphs: [
          'Earlier structured SSMs (S4) fixed (A, B, C, Δ) identically for every word — great for uniform audio waveforms, weak at selective language tasks like copying a rare code name. Mamba computes Δ_t, B_t, and C_t dynamically from the current token x_t via tiny linear projections.',
          'When Δ_t is large for a crucial keyword, Ā_t = exp(Δ_t A) resets stale memory and B̄_t x_t writes the new token cleanly. When Δ_t ≈ 0 for filler ("um", "the"), Ā_t ≈ 1 and B̄_t ≈ 0 — carrying memory forward completely untouched!',
        ],
        equations: [
          { label: 'Zero-Order Hold (ZOH) Discretization', tex: '\\bar{\\mathbf{A}}_t = \\exp(\\Delta_t \\mathbf{A}), \\qquad \\bar{\\mathbf{B}}_t = (\\Delta_t \\mathbf{A})^{-1}(\\exp(\\Delta_t \\mathbf{A}) - \\mathbf{I})\\cdot\\Delta_t\\mathbf{B}_t' },
        ],
      },
      {
        heading: 'Dual Execution: Parallel Scan (Train) vs O(1) Recurrence (Decode)',
        summary: 'Because updates are linear in h_{t−1}, Mamba trains in parallel on GPUs AND generates infinitely long streams with constant memory.',
        paragraphs: [
          'Unlike Transformers (O(T²) training, O(T) growing KV cache), Mamba gives O(T) training via associative parallel prefix scan and O(1) fixed-size state memory per token at inference — delivering huge throughput gains on very long sequences.',
        ],
        equations: [
          { label: 'Selective Recurrence', tex: '\\mathbf{h}_t = \\bar{\\mathbf{A}}_t \\odot \\mathbf{h}_{t-1} + \\bar{\\mathbf{B}}_t \\, x_t, \\qquad y_t = \\mathbf{C}_t^\\top \\mathbf{h}_t' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Associativity Enabling Parallel Prefix Scan',
      goal: 'Prove any two consecutive linear recurrence steps combine into a single equivalent affine tuple (a, b).',
      steps: [
        { title: 'Write two consecutive scalar-channel steps', explanation: 'For each diagonal state entry, Ā_t is a scalar a_t and B̄_t x_t is b_t.', tex: 'h_1 = a_1 h_0 + b_1, \\qquad h_2 = a_2 h_1 + b_2' },
        { title: 'Substitute h₁ into h₂', explanation: 'Expand algebraically.', tex: 'h_2 = (a_2 a_1) h_0 + (a_2 b_1 + b_2)' },
        { title: 'Define associative binary combine operator ⊗', explanation: 'Combining pairs (a₁, b₁) ⊗ (a₂, b₂) = (a₂a₁, a₂b₁ + b₂) is strictly associative!', tex: '(a_1, b_1) \\otimes (a_2, b_2) = (a_2 a_1,\\; a_2 b_1 + b_2)' },
        { title: 'Evaluate full sequence of length T in O(log T) parallel depth', explanation: 'A tree reduction computes all T hidden states simultaneously in parallel instead of T sequential loops!', tex: '\\text{sequential depth: } O(T) \\;\\to\\; \\text{parallel scan depth: } O(\\log T)' },
      ],
    },
    algorithmSteps: {
      title: 'Selective Mamba Block Forward Pass',
      inputs: 'Sequence X ∈ ℝ^{B×T×D}',
      outputs: 'Output Y ∈ ℝ^{B×T×D}, fixed state h_T ∈ ℝ^{B×D_in×N}',
      steps: [
        'Expand X into two branches (main + SiLU gate) via linear projection.',
        'Run short depthwise Conv1d (k = 4) + SiLU on main branch for local context.',
        'Project Δ_t = softplus(Linear(x)), B_t = Linear(x), C_t = Linear(x).',
        'Discretize Ā_t = exp(Δ_t A), B̄_t ≈ Δ_t B_t and run hardware-aware fused selective scan.',
        'Multiply scan output by SiLU(gate) and project back to D.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Training Time', value: 'O(T · D · N)', detail: 'Strictly linear in sequence length T.' },
      { metric: 'Decode State Cache', value: 'O(D · N) fixed', detail: 'Zero KV-cache growth regardless of prompt length.' },
      { metric: 'State Stability', value: 'A = −exp(A_log) < 0', detail: 'Guarantees 0 < Ā_t < 1 — states never explode.' },
    ],
    hyperparameters: [
      { name: 'State size N', typical: '16 (Mamba-1)', tooLow: 'Tight memory bottleneck.', tooHigh: 'Slows SRAM scan registers in Mamba-1.' },
      { name: 'Δ bias init', typical: 'softplus⁻¹(0.001–0.1)', tooLow: 'Never updates state early.', tooHigh: 'Erases distant history immediately.' },
    ],
    edgeCases: [
      { problem: 'Exact associative recall (copying needle in haystack) lags Attention', cause: 'A fixed-size state matrix eventually blurs thousands of distinct arbitrary key-value facts.', fix: 'Use hybrid Mamba + occasional Attention layers (e.g., Jamba/Zamba) or larger delta-rule memory.' },
      { problem: 'Parameterizing A directly causes state blow-up', cause: 'Positive entries in A make exp(Δ_t A) > 1, overflowing exponentially.', fix: 'Store A_log and compute A = −exp(A_log) < 0 always.' },
    ],
    misconceptions: [
      { myth: 'Mamba contains zero memory compression limits.', reality: 'Constant O(1) decode state inherently trades exact unbounded token recall for blistering speed.' },
      { myth: 'Mamba cannot parallelize training like Transformers.', reality: 'Linearity makes the recurrence associative, enabling O(log T) parallel scans.' },
    ],
  },

  'mamba-2-ssd': {
    slug: 'mamba-2-ssd',
    headline: 'Mamba-2 & Structured State Space Duality (SSD): Unifying SSMs and Linear Attention',
    prerequisitesNote: 'Builds on Mamba (Ch. 25) and Scaled Dot-Product Attention (Ch. 13).',
    assumptions: [
      'Transition matrix A_t per head simplifies to a single SCALAR times identity: A_t = a_t I with a_t ∈ (0, 1).',
      'Sequence length T is chunked into square blocks of size Q (e.g., Q = 64 or 256).',
    ],
    coreSections: [
      {
        heading: 'The SSD Equivalence Theorem: SSM ≡ Masked Linear Attention',
        summary: 'Unrolling a scalar-decay SSM reveals the EXACT same matrix formula as causal linear attention with decay mask L!',
        paragraphs: [
          'Unrolling h_t = a_t h_{t−1} + B_t x_t and reading y_t = C_tᵀ h_t expresses the whole sequence output as Y = M X, where entry M_{ij} = C_iᵀ (∏_{k=j+1}^i a_k) B_j for i ≥ j (and 0 for i < j).',
          'Factoring out the scalar decay mask L_{ij} = ∏_{k=j+1}^i a_k leaves EXACTLY Y = (L ∘ (C Bᵀ)) X! Compare that to attention (softmax(Q Kᵀ) V): C plays Query Q, B plays Key K, X plays Value V, and L replaces the causal binary mask!',
        ],
        equations: [
          { label: 'Structured State Space Duality Matrix Form', tex: '\\mathbf{Y} = \\bigl(\\mathbf{L} \\circ (\\mathbf{C}\\mathbf{B}^\\top)\\bigr)\\mathbf{X}, \\qquad L_{ij} = \\begin{cases}\\prod_{k=j+1}^{i} a_k & i \\ge j \\\\ 0 & i < j\\end{cases}' },
        ],
      },
      {
        heading: 'Chunked Tensor-Core Algorithm (2–8× Faster Than Mamba-1)',
        summary: 'Splitting T into chunks lets GPUs compute intra-chunk matmuls on blazing Tensor Cores while passing tiny states between chunks.',
        paragraphs: [
          'Pure Mamba-1 scans ran on scalar GPU ALUs (leaving Tensor Cores idle). SSD splits sequences into chunks of length Q: inside each chunk, run exact matrix multiply (L_c ∘ C_c B_cᵀ) X_c on Tensor Cores; across chunks, pass only the compact summary state via a tiny linear scan — unlocking 8× larger state sizes (N = 128+) at much faster speed!',
        ],
        equations: [
          { label: 'Multi-Head Scalar Simplification', tex: '\\mathbf{A}_t = a_t \\mathbf{I} \\quad \\text{(shared per head, multi-head parallelism)}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Unrolling Scalar-Decay SSM Into Masked Linear Attention',
      goal: 'Derive Y = (L ∘ CBᵀ) X explicitly for tokens t = 0, 1, 2.',
      steps: [
        { title: 'Write h₀, h₁, h₂ explicitly', explanation: 'Assume initial state h₋₁ = 0 and scalar decay a_t per head.', tex: 'h_0 = B_0 x_0, \\qquad h_1 = a_1 B_0 x_0 + B_1 x_1, \\qquad h_2 = a_2 a_1 B_0 x_0 + a_2 B_1 x_1 + B_2 x_2' },
        { title: 'Multiply by output readout C_tᵀ', explanation: 'Form scalar outputs y₀, y₁, y₂.', tex: 'y_2 = a_2 a_1 (C_2^\\top B_0) x_0 + a_2 (C_2^\\top B_1) x_1 + 1\\cdot (C_2^\\top B_2) x_2' },
        { title: 'Read off lower-triangular matrix M', explanation: 'Every entry M_{ij} separates cleanly into scalar decay factor L_{ij} times dot product (C_iᵀ B_j)!', tex: 'M_{ij} = L_{ij} \\cdot (C_i^\\top B_j), \\qquad L = \\begin{bmatrix}1 & 0 & 0 \\\\ a_1 & 1 & 0 \\\\ a_2a_1 & a_2 & 1\\end{bmatrix}' },
        { title: 'Verify exact duality', explanation: 'Assemble all rows into compact matrix form matching causal linear attention exactly!', tex: '\\mathbf{Y} = \\mathbf{M}\\mathbf{X} = (\\mathbf{L} \\circ \\mathbf{C}\\mathbf{B}^\\top)\\mathbf{X}' },
      ],
    },
    algorithmSteps: {
      title: '4-Step Chunked SSD Execution',
      inputs: 'Q/C, K/B, V/X split into T/Q chunks, log-decays g_t = log(a_t)',
      outputs: 'Exact output Y matching full recurrence',
      steps: [
        'Intra-chunk diagonal: compute Y_diag = (L_chunk ∘ C_c B_cᵀ) X_c via fast batched matmul.',
        'Chunk states: summarize each chunk’s contribution into end-of-chunk state S_c = decay · B_cᵀ X_c.',
        'Inter-chunk recurrence: scan tiny chunk states S_0 → S_1 → … across chunks using cumulative decay.',
        'Off-diagonal readout: add state contribution Y_off = decay · C_c S_{c−1} to Y_diag.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'FLOPs', value: 'O(T · Q · d + T · N · d)', detail: 'Linear in sequence length T for fixed chunk Q.' },
      { metric: 'Tensor Core Usage', value: 'High (batched GEMMs)', detail: '2–8× faster training throughput than Mamba-1.' },
      { metric: 'State Expansion', value: 'N = 64–256', detail: 'Much bigger memory matrix with minimal slowdown.' },
    ],
    hyperparameters: [
      { name: 'Chunk size Q', typical: '64–256', tooLow: 'Too many sequential inter-chunk steps.', tooHigh: 'Intra-chunk Q² matmul grows heavy.' },
      { name: 'State dim N', typical: '64 or 128', tooLow: 'Hurts associative recall.', tooHigh: 'Raises memory footprint linearly.' },
    ],
    edgeCases: [
      { problem: 'Multiplying raw products ∏ a_k overflows/underflows', cause: 'Long decay products shrink to 0.0 rapidly.', fix: 'Accumulate log-decays g = cumsum(log(a_t)) and exponentiate differences safely.' },
      { problem: 'Unmasked upper triangle leaks future tokens', cause: 'Missing causal zero mask in L_chunk breaks autoregressive loss.', fix: 'Enforce strict lower-triangular masking (L_{ij} = 0 for j > i).' },
    ],
    misconceptions: [
      { myth: 'SSMs and Transformers are completely opposite math worlds.', reality: 'SSD proves they are two ends of a continuous semiseparable matrix spectrum.' },
      { myth: 'SSD is an approximation to the Mamba-2 recurrence.', reality: 'Mathematically it produces the EXACT same output to floating-point precision.' },
    ],
  },

  'gated-deltanet': {
    slug: 'gated-deltanet',
    headline: 'Gated DeltaNet: Associative Memory with Decay Gating & Targeted Delta Overwrites',
    prerequisitesNote: 'Builds on Mamba-2/SSD (Ch. 26) and outer-product linear attention.',
    assumptions: [
      'Keys k_t are L2-normalized (‖k_t‖₂ = 1) so the Householder operator (I − β_t k_t k_tᵀ) stays contractive and stable!',
      'Memory state S_t ∈ ℝ^{d_v×d_k} acts as an online key→value lookup matrix.',
    ],
    coreSections: [
      {
        heading: 'Why Pure Additive Linear Attention Smears Facts',
        summary: 'Adding v_t k_tᵀ directly onto memory mixes old and new values together; the Delta Rule erases the old entry first!',
        paragraphs: [
          'Standard linear attention updates S_t = S_{t−1} + v_t k_tᵀ. If key "capital" previously mapped to "Bonn" and later changes to "Berlin", plain addition stores Bonn + Berlin — retrieving a muddy blend! Reading out S_{t−1}k_t first, taking the error (v_t − S_{t−1}k_t), and adding β_t(v_t − S_{t−1}k_t)k_tᵀ executes ONE step of online gradient descent on the lookup error ½‖S k_t − v_t‖₂²!',
          'Pairing that surgical edit with Mamba-2’s global decay gate α_t ∈ (0, 1) yields Gated DeltaNet: rapid global reset when topics change AND sharp targeted overwriting for exact factual edits.',
        ],
        equations: [
          { label: 'Gated Delta Update Rule', tex: '\\mathbf{S}_t = \\alpha_t \\mathbf{S}_{t-1}(\\mathbf{I} - \\beta_t \\mathbf{k}_t\\mathbf{k}_t^\\top) + \\beta_t \\mathbf{v}_t\\mathbf{k}_t^\\top' },
        ],
      },
      {
        heading: 'WY Representation for Fast Parallel Chunking',
        summary: 'Products of Householder-like rank-1 updates pack cleanly into chunkwise matrix multiplies for fast GPU training.',
        paragraphs: [
          'Just like SSD chunked Mamba-2, Gated DeltaNet uses the classic numerical linear algebra WY representation to fuse Q consecutive delta overwrites into a single fast triangular solve + matrix multiply — preserving linear O(T) complexity while running fast on Tensor Cores.',
        ],
        equations: [
          { label: 'Online Error Minimization View', tex: '\\mathbf{S}_t = \\alpha_t\\mathbf{S}_{t-1} - \\beta_t\\,\\nabla_{\\mathbf{S}}\\Bigl[\\tfrac{1}{2}\\|\\alpha_t\\mathbf{S}_{t-1}\\mathbf{k}_t - \\mathbf{v}_t\\|_2^2\\Bigr]' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Exact Fact Overwrite When α = 1, β = 1, ‖k‖ = 1',
      goal: 'Prove querying memory with k_t immediately after the update returns exact v_t with zero old-value contamination!',
      steps: [
        { title: 'Start from memory holding old value v_old at unit key k', explanation: 'Suppose S_{t−1} k = v_old where kᵀk = 1.', tex: '\\mathbf{S}_{t-1}\\mathbf{k} = \\mathbf{v}_{\\text{old}}, \\qquad \\mathbf{k}^\\top\\mathbf{k} = 1' },
        { title: 'Apply Gated Delta update with α = 1, β = 1', explanation: 'Expand update rule directly.', tex: '\\mathbf{S}_t = \\mathbf{S}_{t-1} + (\\mathbf{v}_{\\text{new}} - \\mathbf{S}_{t-1}\\mathbf{k})\\mathbf{k}^\\top' },
        { title: 'Query memory immediately with key k', explanation: 'Right-multiply both sides by k and substitute kᵀk = 1.', tex: '\\mathbf{S}_t\\mathbf{k} = \\mathbf{S}_{t-1}\\mathbf{k} + (\\mathbf{v}_{\\text{new}} - \\mathbf{S}_{t-1}\\mathbf{k})(\\underbrace{\\mathbf{k}^\\top\\mathbf{k}}_{=1}) = \\mathbf{v}_{\\text{new}}' },
        { title: 'Check any orthogonal unrelated key u ⊥ k', explanation: 'Since kᵀu = 0, unrelated stored facts stay 100% untouched!', tex: '\\mathbf{S}_t\\mathbf{u} = \\mathbf{S}_{t-1}\\mathbf{u} + \\mathbf{0} = \\mathbf{S}_{t-1}\\mathbf{u}' },
      ],
    },
    algorithmSteps: {
      title: 'Gated DeltaNet Recurrence Step',
      inputs: 'Query q_t, L2-normalized key k_t, value v_t, gates α_t, β_t ∈ (0, 1)',
      outputs: 'Retrieved output o_t = S_t q_t, updated state S_t',
      steps: [
        'L2-normalize key k_t ← k_t / (‖k_t‖₂ + ε) to guarantee stability.',
        'Compute decayed memory S_dec = α_t · S_{t−1}.',
        'Retrieve current entry v_old = S_dec @ k_t and compute correction delta = v_t − v_old.',
        'Write surgical update S_t ← S_dec + β_t · outer(delta, k_t) and read o_t = S_t @ q_t.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Eigenvalue Bound', value: '|1 − β_t| ≤ 1', detail: 'When ‖k‖ = 1 and β ∈ [0, 2], update operator is strictly non-expanding.' },
      { metric: 'Training Cost', value: 'O(T) chunked WY', detail: 'Linear scaling with fast Tensor-Core chunking.' },
      { metric: 'Recall Advantage', value: 'Much sharper vs Mamba-2', detail: 'Excels on multi-query associative recall and overwriting tasks.' },
    ],
    hyperparameters: [
      { name: 'Write gate β_t range', typical: 'σ(proj) ∈ (0, 1)', tooLow: 'Memory ignores new facts.', tooHigh: 'Unstable > 2 blows up eigenvalues!' },
      { name: 'Key normalization', typical: 'L2 norm = 1', tooLow: 'Underwrites silently.', tooHigh: '‖k‖ > 1 causes exploding memory matrix.' },
    ],
    edgeCases: [
      { problem: 'Skipping L2 normalization on k_t explodes memory', cause: 'Factor (I − β k kᵀ) amplifies norms whenever β‖k‖² > 2.', fix: 'Always L2-normalize k_t (and q_t) before applying the delta rule.' },
      { problem: 'Very long context still exceeds finite rank d_k', cause: 'A d_v×d_k matrix can store at most d_k perfectly orthogonal key-value pairs simultaneously.', fix: 'Increase d_k or interleave sparse/local full-attention layers.' },
    ],
    misconceptions: [
      { myth: 'Gated DeltaNet just rescales linear attention.', reality: 'The subtraction term −S_{t−1}k_t changes the transition from pure decay to data-dependent Householder editing.' },
      { myth: 'Larger β is always better.', reality: 'β = 1 overwrites completely; intermediate β ∈ (0, 1) averages smoothly across noisy observations.' },
    ],
  },

  'mamba-3': {
    slug: 'mamba-3',
    headline: 'Mamba-3: Exponential-Trapezoidal Discretization, Complex/Rotary States & MIMO Efficiency',
    prerequisitesNote: 'Builds directly on Mamba (Ch. 25), Mamba-2 (Ch. 26), and RoPE (Ch. 13).',
    assumptions: [
      'Continuous SSM dynamics benefit from higher-order numerical integration than one-sided Euler/ZOH.',
      'Pairs of real state channels represent complex rotary phases cleanly in real hardware arithmetic.',
    ],
    coreSections: [
      {
        heading: 'Exponential-Trapezoidal Discretization & Complex State Rotation',
        summary: 'Combining both endpoints of a timestep improves accuracy while rotary complex states preserve order without decaying away!',
        paragraphs: [
          'Earlier SSMs used Zero-Order Hold (ZOH), assuming input stays flat across [t−1, t]. Exponential-trapezoidal discretization integrates the average of both endpoints (t−1 and t) exactly alongside the exponential decay — cutting discretization error from O(Δ) to O(Δ²) and handling sharper token transitions cleanly.',
          'Meanwhile, real positive decays (0 < a_t < 1) can only shrink state amplitude — losing crisp phase and periodic counting. Pairing state dimensions as complex numbers (equivalently rotating 2D pairs by angle θ_t, just like RoPE!) preserves wave energy and tracks exact sequence positions/parities naturally.',
        ],
        equations: [
          { label: 'Trapezoidal Blend & Rotary State Step', tex: '\\mathbf{h}_t = a_t \\mathbf{R}(\\theta_t)\\mathbf{h}_{t-1} + \\tfrac{1}{2}\\Delta_t\\bigl(a_t\\mathbf{B}_{t-1}x_{t-1} + \\mathbf{B}_t x_t\\bigr)' },
        ],
      },
      {
        heading: 'MIMO State Updates for Decode Throughput',
        summary: 'Multi-Input Multi-Output (MIMO) packs multiple interacting lanes per step to saturate GPU arithmetic during decoding.',
        paragraphs: [
          'Classic single-input single-output (SISO) decoding reads huge weight matrices from HBM just to do tiny vector updates (memory-bandwidth bound!). MIMO raises arithmetic intensity inside the recurrence step — delivering markedly stronger expressivity per byte read during token-by-token serving.',
        ],
        equations: [
          { label: 'Complex-to-Real 2×2 Rotation', tex: 'e^{i\\theta}(u + iv) \\;\\equiv\\; \\begin{bmatrix}\\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta\\end{bmatrix}\\begin{bmatrix}u \\\\ v\\end{bmatrix}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why Trapezoidal Integration Reduces Step Error to O(Δ²)',
      goal: 'Contrast 1st-order Euler/rectangle error against 2nd-order trapezoidal rule via Taylor expansion.',
      steps: [
        { title: 'Expand smooth input f(τ) around midpoint τ = m', explanation: 'Write f(m + u) = f(m) + f′(m)u + ½f″(m)u² + … over interval [−Δ/2, +Δ/2].', tex: '\\int_{-\\Delta/2}^{+\\Delta/2} f(m + u)\\,du = \\Delta f(m) + \\frac{\\Delta^3}{24}f\'\'(m) + O(\\Delta^5)' },
        { title: 'Evaluate left/right rectangle (ZOH) error', explanation: 'Using only one endpoint misses the linear slope term f′(m), leaving error O(Δ²).', tex: '\\Delta f(m + \\tfrac{\\Delta}{2}) - \\text{exact} = \\frac{\\Delta^2}{2}f\'(m) + O(\\Delta^3)' },
        { title: 'Evaluate trapezoidal endpoint average', explanation: 'Adding f(t−1) and f(t) cancels the odd linear f′(m) term EXACTLY!', tex: '\\frac{\\Delta}{2}\\bigl(f(t-1)+f(t)\\bigr) = \\Delta f(m) + \\frac{\\Delta^3}{8}f\'\'(m) + O(\\Delta^5)' },
        { title: 'Verify state phase norm preservation', explanation: 'Since R(θ_t) is orthogonal, ‖R(θ_t)h‖₂ = ‖h‖₂ — rotating tracks order with zero extra forgetting!', tex: '\\|a_t\\mathbf{R}(\\theta_t)\\mathbf{h}\\|_2 = a_t\\|\\mathbf{h}\\|_2' },
      ],
    },
    algorithmSteps: {
      title: 'Mamba-3 Recurrent Update (Single Step)',
      inputs: 'Input x_t, previous (h_{t−1}, B_{t−1}x_{t−1}), learned (a_t, θ_t, B_t, C_t, Δ_t)',
      outputs: 'Output y_t, updated state h_t',
      steps: [
        'Rotate paired coordinates of h_{t−1} by angle θ_t (RoPE-style) and scale by decay a_t.',
        'Form trapezoidal input term combining current (B_t x_t) and previous (B_{t−1} x_{t−1}).',
        'Accumulate across MIMO lanes for higher hardware efficiency.',
        'Read out y_t = C_tᵀ h_t and cache new h_t.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Discretization Order', value: '2nd-order local', detail: 'Tracks rapid transitions better than ZOH at identical Δ.' },
      { metric: 'Phase Preservation', value: 'Orthogonal R(θ)', detail: 'Improves periodic/state-tracking tasks (parity, counting).' },
      { metric: 'Decode Efficiency', value: 'Higher MIMO FLOP/byte', detail: 'Better GPU utilization per byte loaded from memory.' },
    ],
    hyperparameters: [
      { name: 'Rotation frequency θ', typical: 'RoPE-like geometric band', tooLow: 'No phase separation.', tooHigh: 'Aliases short offsets.' },
      { name: 'MIMO rank r', typical: 'Small (e.g., 2–4)', tooLow: 'Lower arithmetic intensity.', tooHigh: 'Adds projection cost per step.' },
    ],
    edgeCases: [
      { problem: 'Forgetting to carry B_{t−1} x_{t−1} across chunk boundaries', cause: 'Trapezoidal step links consecutive inputs across borders.', fix: 'Pass the last boundary input alongside state h between chunks.' },
      { problem: 'Unstable eigenvalues if decay a_t > 1', cause: 'Rotation preserves norm, so a_t > 1 grows exponentially.', fix: 'Constrain a_t = exp(−softplus(·)) ∈ (0, 1) strictly.' },
    ],
    misconceptions: [
      { myth: 'Complex-valued states require slow exotic complex CUDA ops.', reality: 'Every complex rotation is simply two real multiplies and adds on adjacent coordinate pairs (identical to RoPE).' },
      { myth: 'Mamba-3 drops the O(1) inference cache advantage.', reality: 'It preserves constant-size state memory independent of sequence length.' },
    ],
  },

  'titans-test-time-memory': {
    slug: 'titans-test-time-memory',
    headline: 'Titans: Learning to Memorize at Test Time via Surprise & Adaptive Forgetting',
    prerequisitesNote: 'Builds on Autograd (Lesson 2), Momentum (Lesson 5), and Attention (Ch. 13).',
    assumptions: [
      'A small neural memory module M_t updates its OWN weights during inference using gradient steps.',
      'Short-term sliding-window attention handles exact recent tokens alongside long-term neural memory.',
    ],
    coreSections: [
      {
        heading: 'Surprise Metric = Inner-Loop Gradient Update',
        summary: 'Events the memory already expects generate tiny gradients (ignored); shocking new facts spark large updates (memorized)!',
        paragraphs: [
          'Instead of fixed vector or linear matrix states, Titans makes long-term memory an actual small MLP (or linear fast-weight net) M_t whose parameters update online as text streams in! For each incoming token x_t, project key k_t = W_K x_t and value v_t = W_V x_t, and measure associative surprise loss ℓ(M; x_t) = ‖M(k_t) − v_t‖₂².',
          'The gradient magnitude ‖∇ℓ‖ measures surprise naturally: predictable words ("the capital of France is Paris") yield ≈ 0 error and zero update; surprising words ("codeword is Zephyr-9") yield huge error and write strongly into M_t!',
        ],
        equations: [
          { label: 'Surprise + Momentum + Forgetting Update', tex: '\\mathbf{S}_t = \\eta_t \\mathbf{S}_{t-1} - \\theta_t \\nabla_{\\mathbf{M}}\\ell(\\mathbf{M}_{t-1}; x_t), \\qquad \\mathbf{M}_t = (1 - \\alpha_t)\\mathbf{M}_{t-1} + \\mathbf{S}_t' },
        ],
      },
      {
        heading: 'Integrating Memory With Short-Term Exact Attention',
        summary: 'Pair razor-sharp local attention (short-term) with persistent adaptive neural memory (long-term).',
        paragraphs: [
          'Titans proposes three wiring options: Memory as Context (MAC — prepends retrieved memory tokens right into attention window), Memory as Gate (MAG — blends local attention and memory outputs), and Memory as Layer (MAL — stacks them sequentially). Keeping a small persistent memory bank stores global task facts across 2M+ tokens.',
        ],
        equations: [
          { label: 'Associative Key-Value Memory Loss', tex: '\\ell(\\mathbf{M}_{t-1};\\, x_t) = \\|\\mathbf{M}_{t-1}(\\mathbf{k}_t) - \\mathbf{v}_t\\|_2^2' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Surprise Gradient for Linear Neural Memory',
      goal: 'Show that on a linear memory M(k) = Mk, the Titans surprise gradient reduces directly to a momentum-gated delta rule!',
      steps: [
        { title: 'Write associative prediction loss', explanation: 'Measure squared mismatch predicting value v_t from key k_t.', tex: '\\ell(\\mathbf{M}) = \\frac{1}{2}\\|\\mathbf{M}\\mathbf{k}_t - \\mathbf{v}_t\\|_2^2' },
        { title: 'Differentiate w.r.t. memory weights M', explanation: 'Chain rule yields outer product of error vector with key k_tᵀ.', tex: '\\nabla_{\\mathbf{M}}\\ell = (\\mathbf{M}_{t-1}\\mathbf{k}_t - \\mathbf{v}_t)\\mathbf{k}_t^\\top' },
        { title: 'Plug into Titans update with η_t = 0 (no momentum)', explanation: 'Notice the minus sign flips (Mk − v) into (v − Mk) — recovering Gated DeltaNet EXACTLY!', tex: '\\mathbf{M}_t = (1 - \\alpha_t)\\mathbf{M}_{t-1} + \\theta_t(\\mathbf{v}_t - \\mathbf{M}_{t-1}\\mathbf{k}_t)\\mathbf{k}_t^\\top' },
        { title: 'Turn momentum η_t > 0 back on', explanation: 'Unexpected events keep pulling nearby follow-up details into memory smoothly (capturing multi-word facts, not just isolated tokens!).', tex: '\\mathbf{S}_t = \\eta_t\\mathbf{S}_{t-1} + \\theta_t(\\mathbf{v}_t - \\mathbf{M}_{t-1}\\mathbf{k}_t)\\mathbf{k}_t^\\top' },
      ],
    },
    algorithmSteps: {
      title: 'Titans Test-Time Memory Chunk Execution',
      inputs: 'Chunk tokens X_c, current memory weights M_{t−1}, surprise momentum S_{t−1}',
      outputs: 'Retrieved context + updated (M_t, S_t)',
      steps: [
        'Project chunk into queries Q, keys K, values V.',
        'Evaluate parallel memory loss gradients g_c = ∇ℓ(M; K_c, V_c) inside chunk (using fast matmuls).',
        'Update momentum S_t and apply forgetting decay (1 − α_t)M_{t−1} + S_t.',
        'Query updated memory with Q and combine with local sliding-window attention.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Context Scaling', value: 'Linear O(T)', detail: 'Tested past 2M-token needle-in-haystack contexts.' },
      { metric: 'Memory Capacity', value: 'Deep MLP nonlinear', detail: 'Stores richer associations than a single linear state matrix.' },
      { metric: 'Exact Short Recall', value: 'Local attention window', detail: 'Keeps immediate phrasing razor sharp.' },
    ],
    hyperparameters: [
      { name: 'Forgetting α_t', typical: 'Data-dependent gate (0–1)', tooLow: 'Old irrelevant facts clog memory.', tooHigh: 'Forgets early plot details rapidly.' },
      { name: 'Momentum η_t', typical: 'Data-dependent gate', tooLow: 'Misses trailing details after surprise spike.', tooHigh: 'Overwrites good facts with noisy lag.' },
    ],
    edgeCases: [
      { problem: 'Random typos or gibberish spike surprise and pollute memory', cause: 'Pure prediction error cannot distinguish meaningful twists from random noise.', fix: 'Keep step rate θ_t and forget gate α_t learned end-to-end by outer-loop backprop.' },
      { problem: 'Sequential inner updates bottleneck training', cause: 'Updating M every single token blocks GPU parallelism.', fix: 'Tensorize updates across chunks (mini-batch gradient accumulation inside chunk).' },
    ],
    misconceptions: [
      { myth: 'Titans permanently overwrites the whole LLM’s pretrained weights at test time.', reality: 'Pretrained projections stay frozen; only the dedicated compact memory module M_t adapts during the prompt.' },
      { myth: 'Higher surprise always means better information.', reality: 'Data-dependent θ_t/α_t gates learn to filter useless randomness while saving important surprises.' },
    ],
  },

  'native-sparse-attention': {
    slug: 'native-sparse-attention',
    headline: 'Native Sparse Attention (NSA): Hardware-Aligned Hierarchical Sparsity Trained End-to-End',
    prerequisitesNote: 'Builds on Scaled Dot-Product Attention (Ch. 13) and Swin local windowing (Ch. 15).',
    assumptions: [
      'GPU memory bandwidth strongly favors contiguous token blocks (e.g., 64 tokens) over scattered single lookups.',
      'Sparsity pattern is trained natively from scratch rather than hacked onto a dense checkpoint later.',
    ],
    coreSections: [
      {
        heading: 'Three-Branch Parallel Attention Design',
        summary: 'NSA fuses compressed coarse summaries, top-k exact blocks, and a dense recent window via learned per-token gates.',
        paragraphs: [
          'Past sparse attention methods ran fast only on paper: scattering lookups across random individual tokens broke FlashAttention tiling and gave tiny real-world speedups. NSA fixes this at the hardware level by grouping tokens into contiguous blocks and combining three clean branches: (1) Compressed Attention pools each chunk into 1 summary token for cheap global scanning; (2) Selected Attention picks the Top-k highest-scoring raw blocks for razor-sharp exact recall; (3) Sliding Window Attention reads the last W tokens densely.',
          'A tiny learned gate blends all three branch outputs per token: o_t = g_cmp · o_cmp + g_slc · o_slc + g_win · o_win, letting the model dynamically read broad themes vs exact variable names!',
        ],
        equations: [
          { label: 'Gated Three-Branch NSA Output', tex: '\\mathbf{o}_t = \\sum_{c \\in \\{\\text{cmp},\\,\\text{slc},\\,\\text{win}\\}} g_t^c\\,\\operatorname{Attn}(\\mathbf{q}_t, \\tilde{\\mathbf{K}}_t^c, \\tilde{\\mathbf{V}}_t^c)' },
        ],
      },
      {
        heading: 'Why Native Training Beats Post-Hoc Pruning',
        summary: 'Training sparse from step 0 teaches layers to concentrate key clues cleanly inside selectable blocks.',
        paragraphs: [
          'Dense models spread hints across dozens of subtle positions; abruptly deleting 90% of attention scores at inference breaks recall. Native end-to-end training lets both the compression MLP and the block-selection importance scores align naturally with the task loss.',
        ],
        equations: [
          { label: 'Shared GQA Memory Layout', tex: '\\text{All Q heads in a GQA group share identical Top-}k\\text{ selected KV blocks}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Exact KV-Read Reduction of NSA at 64K Context',
      goal: 'Compare total KV tokens fetched per query token against dense full attention.',
      steps: [
        { title: 'Set realistic 64K long-context configuration', explanation: 'T = 65,536 tokens, compress block l = 32 (stride d = 16), selected blocks k = 16 of size l′ = 64, local window W = 512.', tex: 'N_{\\text{cmp}} = 65{,}536 / 16 = 4{,}096, \\qquad N_{\\text{slc}} = 16 \\times 64 = 1{,}024, \\qquad N_{\\text{win}} = 512' },
        { title: 'Sum total attended tokens per query', explanation: 'Even scanning the entire 64K document uses only ~5,632 KV reads!', tex: 'N_{\\text{NSA}} = 4{,}096 + 1{,}024 + 512 = 5{,}632' },
        { title: 'Compare against dense full attention', explanation: 'Over an 11× drop in KV reads on average — growing even bigger at 128K+!', tex: '\\text{Speedup ratio} = \\frac{65{,}536}{5{,}632} \\approx 11.6\\times \\text{ fewer KV reads}' },
        { title: 'Ensure all selected blocks align with GQA groups', explanation: 'Pooling importance scores across all Q heads in a group means every KV block loads ONCE from HBM instead of H times!', tex: 'p_{\\text{slc}} = \\sum_{h \\in \\text{group}} p_{\\text{cmp}}^{(h)}' },
      ],
    },
    algorithmSteps: {
      title: 'NSA Forward Pass (Hardware-Aligned Kernel)',
      inputs: 'Q, K, V ∈ ℝ^{B×T×H×d}, compress block l, select block l′, Top-k, window W',
      outputs: 'Exact gated sparse output O ∈ ℝ^{B×T×H×d}',
      steps: [
        'Compress K, V blocks of length l via learned MLP + intra-block position bias → coarse K̃, Ṽ.',
        'Run compressed attention to obtain o_cmp AND token-to-block importance scores.',
        'Aggregate importance scores inside each GQA group and pick Top-k contiguous raw blocks of length l′.',
        'Gather selected KV blocks (full coalesced HBM loads) to compute o_slc, and run local window W for o_win.',
        'Blend o_cmp, o_slc, o_win with learned sigmoid gates g_t.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Memory Bandwidth', value: 'Coalesced blocks', detail: 'Matches GPU warp/Tensor-Core tiling for real wall-clock speedups.' },
      { metric: '64K Context Drop', value: '~11× fewer KV reads', detail: 'Scales sharply further at 128K–1M tokens.' },
      { metric: 'Quality Parity', value: 'Matches/beats Full Attn', detail: 'Native training avoids post-hoc sparsity accuracy loss.' },
    ],
    hyperparameters: [
      { name: 'Selected blocks k', typical: '16 blocks × 64 tok', tooLow: 'Drops critical facts in needle tests.', tooHigh: 'Shrinks speedup over dense attention.' },
      { name: 'Local window W', typical: '512 tokens', tooLow: 'Weak immediate grammar/syntax tracking.', tooHigh: 'Extra redundant reads.' },
    ],
    edgeCases: [
      { problem: 'Random single-token Top-k destroys FlashAttention speed', cause: 'Scattered memory reads stall HBM bandwidth completely.', fix: 'Always select contiguous blocks aligned to kernel tile size (e.g., 64).' },
      { problem: 'Non-differentiable Top-k blocks gradients to selector', cause: 'Hard selection indices have zero derivative.', fix: 'Train compression & importance scores directly via o_cmp attention loss.' },
    ],
    misconceptions: [
      { myth: 'Any 90% sparse matrix runs 10× faster on a GPU.', reality: 'Unstructured sparsity is often SLOWER than dense matmul; block-contiguous alignment is essential.' },
      { myth: 'NSA drops recent tokens if they look low-importance.', reality: 'The dedicated sliding-window branch always attends densely to the last W tokens.' },
    ],
  },

  'kan-bspline': {
    slug: 'kan-bspline',
    headline: 'Kolmogorov–Arnold Networks (KAN): Cox–de Boor B-Splines & Learnable Edge Activations',
    prerequisitesNote: 'Builds on MLPs (Ch. 8) and piecewise polynomial curve intuition.',
    assumptions: [
      'Representations follow the Kolmogorov–Arnold theorem: multivariate continuous functions compose finite sums of 1D functions.',
      'Each learnable edge curve operates smoothly over a bounded knot grid [a, b] extended with residual SiLU(x).',
    ],
    coreSections: [
      {
        heading: 'MLPs (Fixed Nodes) vs KANs (Learnable Edge Curves)',
        summary: 'MLPs put learnable scalar weights on edges and fixed ReLUs on nodes; KANs flip it — learnable B-spline curves on edges, plain sums on nodes!',
        paragraphs: [
          'In an MLP, a layer computes σ(Wx + b) — matrix multiply then fixed curve. In a KAN, node j simply SUMS custom 1D functions from every incoming input: x_{l+1,j} = ∑_i φ_{l,j,i}(x_{l,i}). Each edge function combines a smooth residual base b(x) = SiLU(x) with a flexible cubic B-spline: φ(x) = w_b b(x) + w_s ∑_m c_m B_{m,k}(x).',
          'Because B-spline basis functions are locally supported (only k + 1 neighboring bumps are active at any x), adjusting control point c_m tweaks ONLY a local slice of the curve without destabilizing far-away regions — giving striking interpretability on small scientific/physics datasets!',
        ],
        equations: [
          { label: 'KAN Layer & Edge Parameterization', tex: 'x_{l+1, j} = \\sum_{i=1}^{n_l} \\phi_{l,j,i}(x_{l,i}), \\qquad \\phi(x) = w_b\\,\\operatorname{SiLU}(x) + w_s\\sum_{m} c_m B_{m,k}(x)' },
        ],
      },
      {
        heading: 'Cox–de Boor Recursion & Partition of Unity',
        summary: 'Smooth B-spline curves emerge from recursively blending simple flat step boxes!',
        paragraphs: [
          'Order-0 B-splines B_{i,0}(x) are simple indicator boxes (1 inside [tᵢ, t_{i+1}), else 0). Each higher degree k smoothly blends two adjacent degree-(k−1) bumps linearly across knots. At degree k = 3 (cubic B-spline), curves are C² smooth (continuous value, slope, and curvature!) and automatically obey Partition of Unity: ∑_i B_{i,k}(x) = 1 everywhere inside the grid.',
        ],
        equations: [
          { label: 'Cox–de Boor Recursion Formula', tex: 'B_{i,k}(x) = \\frac{x - t_i}{t_{i+k} - t_i}B_{i,k-1}(x) + \\frac{t_{i+k+1} - x}{t_{i+k+1} - t_{i+1}}B_{i+1,k-1}(x)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Partition of Unity & Local Support of Cubic B-Splines',
      goal: 'Prove ∑_i B_{i,k}(x) = 1 by induction and verify that each x touches only k + 1 control handles.',
      steps: [
        { title: 'Base case k = 0 (indicator boxes)', explanation: 'Any x inside the domain sits in EXACTLY one half-open knot span [t_m, t_{m+1}). Thus B_{m,0}(x) = 1 and all others = 0.', tex: '\\sum_i B_{i,0}(x) = 1' },
        { title: 'Inductive step: sum Cox–de Boor weights', explanation: 'Collect terms multiplying the same B_{j,k−1}(x) inside ∑_i B_{i,k}(x).', tex: '\\left(\\frac{x - t_j}{t_{j+k}-t_j} + \\frac{t_{j+k} - x}{t_{j+k}-t_j}\\right) B_{j,k-1}(x) = 1 \\cdot B_{j,k-1}(x)' },
        { title: 'Conclude exact sum = 1 for all degrees k', explanation: 'By the inductive hypothesis, ∑_j B_{j,k−1}(x) = 1, so ∑_i B_{i,k}(x) = 1 identically!', tex: '\\sum_i B_{i,k}(x) = \\sum_j B_{j,k-1}(x) = 1' },
        { title: 'Count active control points at x ∈ [t_m, t_{m+1})', explanation: 'Each recursion adds 1 neighbor, so at degree k = 3 only 4 handles (c_{m−3}…c_m) affect φ(x) — ensuring local edits!', tex: '\\text{active basis funcs} = k + 1 = 4 \\quad (\\text{cubic})' },
      ],
    },
    algorithmSteps: {
      title: 'Evaluating a KAN Edge Layer',
      inputs: 'Input X ∈ ℝ^{B×n_in}, knot vector t, grid size G, spline degree k = 3, coeffs C ∈ ℝ^{n_out×n_in×(G+k)}',
      outputs: 'Output Y ∈ ℝ^{B×n_out}',
      steps: [
        'Compute base branch b(X) = SiLU(X) and run linear matmul Y_base = b(X) @ W_bᵀ.',
        'Evaluate B-spline basis values B(X) ∈ ℝ^{B×n_in×(G+k)} using Cox–de Boor recursion (handle zero denominators safely!).',
        'Contract basis values with spline control points C: Y_spline = einsum("bim,oim->bo", B, C).',
        'Return Y = Y_base + Y_spline (optionally refine grid G → 2G mid-training for finer detail!).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Parameter Count', value: 'n_in·n_out·(G + k)', detail: 'Higher than MLPs per edge, yet can need far smaller widths.' },
      { metric: 'Compute Speed', value: 'Slower vs dense GEMM', detail: 'Spline evaluation is less Tensor-Core friendly than huge MLP matmuls.' },
      { metric: 'Smoothness', value: 'C^{k−1} continuous', detail: 'Cubic (k = 3) guarantees smooth values, slopes, and curvature.' },
    ],
    hyperparameters: [
      { name: 'Grid intervals G', typical: '5–10 (refine up)', tooLow: 'Too stiff to bend sharply.', tooHigh: 'Overfits noise with tiny wiggles.' },
      { name: 'Spline degree k', typical: '3 (cubic)', tooLow: 'k = 1 gives jagged piecewise lines.', tooHigh: 'Extra compute with little gain.' },
    ],
    edgeCases: [
      { problem: 'Division by zero in clamped knot endpoints', cause: 'Clamped knots repeat endpoints (t_{i+k} == t_i), creating 0/0 terms in Cox–de Boor.', fix: 'Guard denominator: if denom == 0, contribute exact 0.0.' },
      { problem: 'Inputs drifting outside fixed knot grid [−1, 1]', cause: 'All B-spline bumps drop to 0 outside grid boundaries.', fix: 'Keep SiLU residual base active AND periodically adapt/update knots to observed activation range.' },
    ],
    misconceptions: [
      { myth: 'KANs beat MLPs on every task including frontier LLMs.', reality: 'KANs excel on low-dim scientific/symbolic discovery; dense MLPs still win raw hardware throughput on giant LLMs.' },
      { myth: 'Changing one control point changes the entire spline curve.', reality: 'Local support guarantees only a narrow neighborhood around that knot moves.' },
    ],
  },
};
