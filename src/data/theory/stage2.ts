import type { CompleteTheory } from '../../types/theory';

export const STAGE2_THEORY: Record<string, CompleteTheory> = {
  'mlp-backprop-graph': {
    slug: 'mlp-backprop-graph',
    headline: 'Deep MLPs: Piecewise Linear Geometry, Initialization Theory & Activation Dynamics',
    prerequisitesNote: 'Builds directly on Matrix Calculus & Autograd (Lesson 2).',
    assumptions: [
      'Each layer applies an affine transform followed by a pointwise nonlinearity: h^(l) = σ(W^(l)h^(l−1) + b^(l)).',
      'Weights are initialized randomly to break symmetry between hidden neurons.',
      'Input features are normalized to roughly zero mean and unit variance.',
    ],
    coreSections: [
      {
        heading: 'Universal Approximation & Piecewise Linear Folding',
        summary: 'ReLU networks carve input space into exponentially many flat linear regions by folding space layer by layer.',
        paragraphs: [
          'The Universal Approximation Theorem guarantees that a single sufficiently wide hidden layer with non-polynomial activations can approximate any continuous function on a compact set to arbitrary precision. However, width-only approximations can require exponentially many neurons!',
          'Depth multiplies expressivity: an L-layer ReLU MLP of width w creates up to O((w/d)^((L−1)d) · w^d) linear regions — exponentially more bends per parameter than a shallow network because each layer folds the regions already cut by the layer before it.',
        ],
        equations: [
          { label: 'L-Layer MLP & Modern Activations', tex: '\\mathbf{h}^{(l)} = \\phi(\\mathbf{W}^{(l)}\\mathbf{h}^{(l-1)} + \\mathbf{b}^{(l)}), \\qquad \\operatorname{SiLU}(z) = z\\,\\sigma(z)' },
        ],
      },
      {
        heading: 'Variance-Preserving Initialization (Xavier vs He/Kaiming)',
        summary: 'If weight variance is off by even a small factor, signals vanish to 0 or explode to Inf exponentially with depth.',
        paragraphs: [
          'For y = ∑_{j=1}^{n_in} wⱼ xⱼ with independent zero-mean inputs and weights, Var(y) = n_in · Var(w) · Var(x). Keeping variance equal across layers requires Var(w) = 1 / n_in (or 2/(n_in + n_out) balancing forward and backward passes — Xavier/Glorot initialization for tanh/sigmoid).',
          'ReLU zeroes out half of its negative inputs, cutting variance exactly in half! He/Kaiming initialization doubles the variance to Var(w) = 2 / n_in so activations stay crisp and lively even 20+ layers deep.',
        ],
        equations: [
          { label: 'Xavier (tanh) vs He (ReLU) Init', tex: '\\sigma^2_{\\text{Xavier}} = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}}, \\qquad \\sigma^2_{\\text{He}} = \\frac{2}{n_{\\text{in}}}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: He (Kaiming) Initialization Factor √(2 / n_in)',
      goal: 'Prove Var(y_l) = Var(y_{l−1}) across ReLU layers when w ~ N(0, 2 / n_in).',
      steps: [
        { title: 'Compute variance of pre-activation z_l = W_l x_l', explanation: 'Assuming independent zero-mean weights and inputs, cross terms vanish.', tex: '\\operatorname{Var}(z_l) = n_{\\text{in}} \\operatorname{Var}(W_l)\\, \\mathbb{E}[x_l^2]' },
        { title: 'Evaluate E[x_l²] after ReLU on symmetric z_{l−1}', explanation: 'ReLU keeps positive halves untouched and zeroes negative halves, leaving EXACTLY half the second moment.', tex: '\\mathbb{E}[x_l^2] = \\mathbb{E}[\\max(0, z_{l-1})^2] = \\frac{1}{2}\\operatorname{Var}(z_{l-1})' },
        { title: 'Substitute into layer variance recursion', explanation: 'Plug E[x_l²] back in to link consecutive layers.', tex: '\\operatorname{Var}(z_l) = \\frac{1}{2}\\, n_{\\text{in}} \\operatorname{Var}(W_l)\\, \\operatorname{Var}(z_{l-1})' },
        { title: 'Force variance gain = 1.0', explanation: 'Unrolling L layers gives (½ n_in Var(W))^L. Setting the base equal to 1 avoids exponential blow-up or collapse!', tex: '\\frac{1}{2}n_{\\text{in}}\\operatorname{Var}(W_l) = 1 \\implies \\operatorname{Var}(W_l) = \\frac{2}{n_{\\text{in}}}' },
      ],
    },
    algorithmSteps: {
      title: 'Mini-Batch MLP Training Step',
      inputs: 'Batch X ∈ ℝ^{B×d_in}, labels y, layers {W_l, b_l} initialized via He/Xavier',
      outputs: 'Updated weights minimizing task loss',
      steps: [
        'Run forward pass saving pre-activations z_l and activations h_l for every layer.',
        'Compute task loss L (MSE for regression, cross-entropy for classification).',
        'Seed upstream gradient dL/dz_L and walk backward l = L…1: compute dW_l = dZ_lᵀh_{l−1}/B, db_l = mean(dZ_l), and pass dH_{l−1} = dZ_l W_l masked by φ′(z_{l−1}).',
        'Update parameters via AdamW or SGD+Momentum; repeat across epochs.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Forward/Back FLOPs', value: 'O(B · ∑ d_l d_{l+1})', detail: 'Dominated by matrix multiplies; ~3× forward cost total.' },
      { metric: 'Parameter Count', value: '∑ (d_l d_{l+1} + d_{l+1})', detail: 'Dense connections grow quadratically with layer width.' },
      { metric: 'Approximation Power', value: 'Universal', detail: 'Can match any continuous function on bounded domains.' },
    ],
    hyperparameters: [
      { name: 'Hidden width / depth', typical: '2–6 layers, 64–1024 wide', tooLow: 'Underfits complex curves.', tooHigh: 'Overfits without dropout/weight decay.' },
      { name: 'Activation φ', typical: 'ReLU / GELU / SiLU', tooLow: 'Sigmoid saturates in deep nets.', tooHigh: 'Unstable if non-smooth without norm.' },
    ],
    edgeCases: [
      { problem: 'Dying ReLU neurons', cause: 'A large negative gradient pushes bias so negative that pre-activation z < 0 for every input, freezing gradient at exact 0 forever.', fix: 'Use LeakyReLU, GELU, or SiLU, and keep initial learning rate modest.' },
      { problem: 'All-zero weight initialization symmetry trap', cause: 'Every neuron computes identical outputs and receives identical gradients, reducing 1,000 neurons to 1.', fix: 'Always break symmetry with random He/Xavier weights (biases can safely start at 0).' },
    ],
    misconceptions: [
      { myth: 'Adding more layers without activation improves capacity.', reality: 'A stack of linear layers collapses algebraically to one single matrix multiplication.' },
      { myth: 'Wider single layers always match deep networks with the same parameter count.', reality: 'Depth composes hierarchical features and achieves exponentially more expressivity per parameter.' },
    ],
  },

  'batchnorm-layernorm-rmsnorm': {
    slug: 'batchnorm-layernorm-rmsnorm',
    headline: 'Normalization Layers: BatchNorm, LayerNorm, RMSNorm & Train/Eval Mechanics',
    prerequisitesNote: 'Requires mean/variance (Lesson 3) and basic backprop (Lesson 2).',
    assumptions: [
      'Small ε > 0 (typically 1e-5 or 1e-6) prevents division by zero when variance is tiny.',
      'Learnable affine scale γ (init 1) and optional shift β (init 0) preserve full representational power.',
    ],
    coreSections: [
      {
        heading: 'Comparing Normalization Axes Across Tensors',
        summary: 'Every normalizer subtracts a mean and divides by a standard deviation — they differ ONLY in which axes they average over.',
        paragraphs: [
          'Given an activation tensor [B, T, C] (or [B, C, H, W] for images): BatchNorm averages over (B, H, W) per channel C — tying examples together inside the mini-batch and requiring running averages at test time when batch size is 1. LayerNorm averages over C independently for each single token (b, t) — zero cross-batch dependency and identical behavior in train and eval!',
          'GroupNorm splits C into groups (ideal for small-batch vision like segmentation). RMSNorm drops mean subtraction altogether and divides only by root-mean-square √(mean(x²) + ε), cutting reduction passes while matching LayerNorm quality inside modern LLMs (Llama, Mistral, Gemma).',
        ],
        equations: [
          { label: 'LayerNorm vs RMSNorm', tex: '\\mathrm{LN}(x) = \\frac{x-\\mu}{\\sqrt{\\sigma^2+\\epsilon}}\\odot\\gamma + \\beta, \\qquad \\mathrm{RMSNorm}(x) = \\frac{x}{\\sqrt{\\frac{1}{C}\\sum x_i^2 + \\epsilon}}\\odot\\gamma' },
        ],
      },
      {
        heading: 'Pre-Norm vs Post-Norm in Deep Transformers',
        summary: 'Where you place normalization relative to the skip connection decides whether 100-layer Transformers train smoothly.',
        paragraphs: [
          'The original 2017 Transformer used Post-Norm: x ← Norm(x + Sublayer(x)). That places normalization directly ON the residual highway, scaling backward gradients unevenly and demanding careful warmup. Modern LLMs almost universally use Pre-Norm: x ← x + Sublayer(Norm(x)), leaving the skip highway completely clean and allowing stable training with minimal tuning.',
        ],
        equations: [
          { label: 'Pre-Norm Residual Block', tex: '\\mathbf{x}_{l+1} = \\mathbf{x}_l + F\\bigl(\\mathrm{RMSNorm}(\\mathbf{x}_l)\\bigr)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Scale Invariance & Backward Gradient of RMSNorm',
      goal: 'Show why scaling inputs by any α > 0 leaves RMSNorm output unchanged and kills radial gradient bloat.',
      steps: [
        { title: 'Scale input vector x by positive constant α', explanation: 'Plug αx into RMSNorm (ignoring tiny ε).', tex: '\\mathrm{RMS}(\\alpha x) = \\sqrt{\\frac{1}{C}\\sum (\\alpha x_i)^2} = \\alpha\\,\\mathrm{RMS}(x)' },
        { title: 'Verify exact scale invariance', explanation: 'The factor α cancels cleanly in numerator and denominator!', tex: '\\mathrm{RMSNorm}(\\alpha x) = \\frac{\\alpha x}{\\alpha\\,\\mathrm{RMS}(x)}\\odot\\gamma = \\mathrm{RMSNorm}(x)' },
        { title: 'Check backward gradient orthogonality', explanation: 'Differentiating x̂ = x / r where r = RMS(x) shows the Jacobian projects out the radial component along x̂ itself!', tex: '\\frac{\\partial L}{\\partial x} = \\frac{1}{r}\\left(\\bar{y}\\odot\\gamma - \\hat{x}\\cdot\\frac{1}{C}\\sum_j (\\bar{y}_j\\gamma_j)\\hat{x}_j\\right)' },
        { title: 'Interpret the training benefit', explanation: 'Gradients scale inversely by 1/r (automatically damping giant weights) and stabilize loss curvature drastically.', tex: '\\left\\|\\frac{\\partial \\hat{x}}{\\partial x}\\right\\| \\propto \\frac{1}{\\mathrm{RMS}(x)}' },
      ],
    },
    algorithmSteps: {
      title: 'BatchNorm Train vs Eval Execution',
      inputs: 'Activations X ∈ ℝ^{B×C×H×W}, running μ_run, var_run, momentum m = 0.1',
      outputs: 'Normalized tensor Y matching shape of X',
      steps: [
        'Training mode: compute batch mean μ_B and variance σ_B² over axes (B, H, W).',
        'Normalize Y = γ · (X − μ_B) / √(σ_B² + ε) + β.',
        'Update running stats without gradients: μ_run ← (1−m)μ_run + m·μ_B; var_run ← (1−m)var_run + m·σ_B².',
        'Eval mode: skip batch stats and normalize strictly with frozen μ_run and var_run (remember model.eval()!).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Time & Memory', value: 'O(BTC)', detail: 'Tiny FLOP count yet memory-bandwidth bound on GPUs.' },
      { metric: 'Scale Invariance', value: 'Exact (ε → 0)', detail: 'Absorbs upstream weight scaling cleanly.' },
      { metric: 'RMSNorm Savings', value: '~7–40% faster norm', detail: 'Skips mean calculation and bias storage vs LayerNorm.' },
    ],
    hyperparameters: [
      { name: 'Epsilon ε', typical: '1e-5 or 1e-6', tooLow: 'Risk of division blow-up in fp16.', tooHigh: 'Softens normalization effect.' },
      { name: 'BN momentum m', typical: '0.1', tooLow: 'Running stats lag behind training.', tooHigh: 'Noisy evaluation predictions.' },
    ],
    edgeCases: [
      { problem: 'Forgetting model.eval() before testing BatchNorm', cause: 'A test batch of size 1 gives zero variance (or noisy mean), ruining accuracy silently.', fix: 'Always call model.eval() and torch.no_grad() during validation/inference.' },
      { problem: 'Applying weight decay to γ or β', cause: 'Shrinking gain γ toward 0 distorts normalized layer scale.', fix: 'Exclude norm parameters from optimizer weight decay.' },
    ],
    misconceptions: [
      { myth: 'BatchNorm works solely by reducing internal covariate shift.', reality: 'Research showed its main power is smoothing the loss landscape so larger learning rates stay stable.' },
      { myth: 'LayerNorm and BatchNorm are interchangeable everywhere.', reality: 'Variable-length sequences and small batches strongly break BatchNorm; Transformers rely on LayerNorm/RMSNorm.' },
    ],
  },

  'cnn-receptive-field': {
    slug: 'cnn-receptive-field',
    headline: 'Convolutional Neural Networks: Spatial Shapes, Dilation, Transposed Conv & Receptive Fields',
    prerequisitesNote: 'Builds on MLP layers (Ch. 8) and 2D matrix indexing.',
    assumptions: [
      'Images follow standard NCHW layout: [batch, channels, height, width].',
      'Local spatial patterns repeat across positions (translation equivariance).',
    ],
    coreSections: [
      {
        heading: 'Exact Output Geometry & Parameter Efficiency',
        summary: 'Weight sharing slashes parameter counts by orders of magnitude while respecting 2D grid neighborhood structure.',
        paragraphs: [
          'A single convolutional layer with kernel k, stride s, padding p, and dilation d slides C_out filters across C_in input channels. Each filter has shape [C_in, k, k], giving total parameters C_out · (C_in · k² + 1) — completely independent of image width and height!',
          'Note an important distinction: standard ML convolution is technically cross-correlation (no 180° kernel flip), which makes zero difference because weights are learned. Depthwise separable convolutions split spatial filtering (C_in filters of k×k) from channel mixing (1×1 pointwise), slashing compute by ~8–9× for mobile vision.',
        ],
        equations: [
          { label: 'Exact Output Size Formula', tex: 'H_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2p - d(k - 1) - 1}{s} \\right\\rfloor + 1' },
        ],
      },
      {
        heading: 'Receptive Field Growth & Effective Receptive Field',
        summary: 'Tracking both theoretical receptive field (RF) and stride jump tells you how much context every neuron can see.',
        paragraphs: [
          'A neuron in layer l sees a square of width RF_l on the original image, with step spacing ("jump") j_l = ∏_{m=1}^l s_m equal to the product of all prior strides. Each new conv expands RF_l = RF_{l−1} + (k_eff − 1) · j_{l−1} where effective kernel k_eff = d(k − 1) + 1.',
          'Crucially, the Effective Receptive Field (ERF) follows a Gaussian shape decaying rapidly near the edges: pixels in the center of a neuron’s view contribute exponentially more than corner pixels, explaining why global attention or dilated stacks still help on large-object reasoning.',
        ],
        equations: [
          { label: 'Receptive Field Recurrence', tex: 'r_l = r_{l-1} + d_l(k_l - 1)\\,j_{l-1}, \\qquad j_l = j_{l-1}\\cdot s_l' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why Two 3×3 Convs Beat One 5×5 Conv',
      goal: 'Verify exact receptive field equivalence, parameter savings, and nonlinearity gain.',
      steps: [
        { title: 'Start at input pixel layer 0', explanation: 'One input pixel sees only itself with jump 1.', tex: 'r_0 = 1, \\qquad j_0 = 1' },
        { title: 'Apply first 3×3 stride-1 conv', explanation: 'Expand RF by (3−1)×1 = 2; jump remains 1.', tex: 'r_1 = 1 + 2(1) = 3, \\qquad j_1 = 1' },
        { title: 'Apply second 3×3 stride-1 conv', explanation: 'Expand RF again by (3−1)×1 = 2, matching a single 5×5 filter!', tex: 'r_2 = 3 + 2(1) = 5 \\;\\;(= r_{\\text{single }5\\times 5})' },
        { title: 'Compare parameter counts (C in, C out)', explanation: 'Two 3×3 layers save 28% parameters AND add an extra ReLU activation between them for richer features.', tex: '2 \\times (3^2 C^2) = 18C^2 \\;<\\; 25C^2 = (5^2 C^2)' },
      ],
    },
    algorithmSteps: {
      title: '2D Convolution Forward Pass (Direct & im2col View)',
      inputs: 'Input X ∈ ℝ^{B×C_in×H×W}, weight K ∈ ℝ^{C_out×C_in×k×k}, stride s, pad p',
      outputs: 'Feature map Y ∈ ℝ^{B×C_out×H_out×W_out}',
      steps: [
        'Pad spatial borders of X with p zeros.',
        'Compute H_out and W_out using floor division formula.',
        'Extract each k×k local patch across all C_in channels (im2col rearranges patches as matrix columns).',
        'Multiply reshaped kernel matrix [C_out, C_in·k²] by patch matrix [C_in·k², H_out·W_out] on GPU Tensor Cores.',
        'Reshape back to [B, C_out, H_out, W_out] and add channel bias.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'MACs / FLOPs', value: 'B·C_out·C_in·k²·H_out·W_out', detail: 'Dominates early high-resolution layers.' },
      { metric: 'Translation Equivariance', value: 'Exact (w/o stride)', detail: 'Shifting input image shifts feature map identically.' },
      { metric: 'Same Padding (s=1, d=1)', value: 'p = (k − 1) / 2', detail: 'Preserves exact H and W for odd kernel sizes.' },
    ],
    hyperparameters: [
      { name: 'Kernel size k', typical: '3 (or 1 for channel mix)', tooLow: '1×1 sees zero spatial neighbors.', tooHigh: 'Heavy compute per layer without extra nonlinearities.' },
      { name: 'Stride s', typical: '1 (2 to downsample)', tooLow: 'Keeps huge spatial maps (slow).', tooHigh: 'Loses fine edge detail abruptly.' },
    ],
    edgeCases: [
      { problem: 'Checkerboard artifacts in transposed convolution (deconv)', cause: 'When kernel size k is not evenly divisible by stride s, overlapping tiles paint uneven brightness.', fix: 'Use bilinear/nearest upsampling followed by regular stride-1 conv, or ensure k % s == 0.' },
      { problem: 'Gridding artifact with stacked same-dilation convs', cause: 'Using identical dilation (e.g., d=2,2,2) skips intermediate pixels entirely.', fix: 'Mix dilation rates (e.g., 1, 2, 5) to cover every pixel uniformly.' },
    ],
    misconceptions: [
      { myth: 'Adding pooling guarantees complete shift invariance.', reality: 'Stride-2 pooling/conv still flickers noticeably on 1-pixel shifts unless anti-aliased (BlurPool).' },
      { myth: '1×1 convolution does nothing useful.', reality: '1×1 conv mixes information across all C channels at every pixel — critical for bottlenecks and projections.' },
    ],
  },

  'residual-highway-networks': {
    slug: 'residual-highway-networks',
    headline: 'Residual & Highway Networks: Gradient Highways, Bottlenecks & Ensemble View',
    prerequisitesNote: 'Builds on CNNs (Ch. 10) and Autograd (Lesson 2).',
    assumptions: [
      'Skip branch and residual branch outputs share compatible tensor shape (otherwise add a 1×1 projection shortcut).',
      'Blocks are placed sequentially forming a deep chain x_{l+1} = x_l + F_l(x_l).',
    ],
    coreSections: [
      {
        heading: 'Solving the Degradation Problem (Not Just Vanishing Gradients)',
        summary: 'Without skip highways, deeper plain nets hit HIGHER training error than shallower ones — an optimization failure, not overfitting.',
        paragraphs: [
          'By construction, a 56-layer plain network could imitate a 20-layer network simply by copying features through 36 extra identity layers. Yet SGD struggles to learn exact identity mappings through nonlinear Conv+ReLU stacks. Residual connections reframe each block as y = x + F(x): learning identity simply means pushing F(x) toward zero, which weight decay encourages naturally!',
          'Highway Networks generalize this with a learned sigmoid gate T(x): y = T(x)·H(x) + (1 − T(x))·x. ResNets simply fix T = 1 and carry weight = 1 — zero extra parameters, maximum gradient flow!',
        ],
        equations: [
          { label: 'ResNet vs Highway Block', tex: '\\mathbf{y}_{\\text{Res}} = \\mathbf{x} + F(\\mathbf{x}), \\qquad \\mathbf{y}_{\\text{Hwy}} = T(\\mathbf{x})\\odot H(\\mathbf{x}) + (1-T(\\mathbf{x}))\\odot\\mathbf{x}' },
        ],
      },
      {
        heading: 'Unrolled Ensemble View & Bottleneck Efficiency',
        summary: 'An L-block ResNet creates 2ᴸ parallel paths of varying lengths from input to loss.',
        paragraphs: [
          'Expanding x_L recursively reveals a sum over 2ᴸ paths choosing to enter or skip each block F_l. Most gradient signal during training flows through relatively short paths (~10–30 blocks deep), giving ResNets robust ensemble-like stability — dropping a single random block during testing barely degrades accuracy!',
          'Deep ResNets (50/101/152) wrap 3×3 convs inside 1×1 shrink → 3×3 conv → 1×1 expand bottlenecks, slashing FLOPs by ~4× while increasing depth.',
        ],
        equations: [
          { label: 'Multi-Layer Skip Unroll', tex: '\\mathbf{x}_L = \\mathbf{x}_l + \\sum_{i=l}^{L-1} F_i(\\mathbf{x}_i)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Direct Gradient Flow Across L Residual Blocks',
      goal: 'Prove the loss gradient reaches any early layer l directly without vanishing through products.',
      steps: [
        { title: 'Write state x_L as telescoping sum from layer l', explanation: 'Apply x_{i+1} = x_i + F_i(x_i) iteratively from i = l to L − 1.', tex: '\\mathbf{x}_L = \\mathbf{x}_l + \\sum_{i=l}^{L-1} F_i(\\mathbf{x}_i)' },
        { title: 'Apply chain rule from loss ℒ back to x_l', explanation: 'Differentiate both sides w.r.t. x_l.', tex: '\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_l} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_L}\\,\\frac{\\partial \\mathbf{x}_L}{\\partial \\mathbf{x}_l} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_L}\\left(\\mathbf{I} + \\frac{\\partial}{\\partial \\mathbf{x}_l}\\sum_{i=l}^{L-1} F_i(\\mathbf{x}_i)\\right)' },
        { title: 'Inspect the two terms separately', explanation: 'Even if the Jacobian sum shrinks arbitrarily close to zero (or cancels randomly), the identity term propagates ∂L/∂x_L straight back to layer l completely unchanged!', tex: '\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_l} = \\underbrace{\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_L}}_{\\text{unattenuated highway}} + \\underbrace{\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_L}\\frac{\\partial}{\\partial \\mathbf{x}_l}\\sum_{i=l}^{L-1} F_i(\\mathbf{x}_i)}_{\\text{block updates}}' },
        { title: 'Check initialization variance drift', explanation: 'Because each residual branch adds variance onto x, scaling the last weight of each residual block by 1/√(2L) keeps output variance O(1) at arbitrary depth!', tex: '\\operatorname{Var}(\\mathbf{x}_L) = \\operatorname{Var}(\\mathbf{x}_0) + \\sum_{l=1}^{L}\\operatorname{Var}(F_l)' },
      ],
    },
    algorithmSteps: {
      title: 'Pre-Activation Residual Block Forward Pass',
      inputs: 'Input X ∈ ℝ^{B×C_in×H×W}, stride s, target channels C_out',
      outputs: 'Output Y ∈ ℝ^{B×C_out×H/s×W/s}',
      steps: [
        'Keep shortcut S = X (if s > 1 or C_in ≠ C_out, pass X through 1×1 conv stride s to match shape).',
        'Residual branch: H = Norm(X) → SiLU/ReLU → Conv(3×3, stride=s) → Norm → SiLU/ReLU → Conv(3×3).',
        'Optional: zero-init final norm γ inside branch so block starts as exact identity.',
        'Add elementwise: return Y = S + H.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Skip Connection Cost', value: '0 params, O(N) add', detail: 'Negligible FLOPs for dramatic trainability gains.' },
      { metric: 'Effective Depth', value: '100–1000+ layers', detail: 'Pre-activation ResNets train cleanly past 1,000 layers.' },
      { metric: 'Variance Growth', value: 'O(L) if unscaled', detail: 'Use 1/√L residual scaling or Pre-Norm in very deep nets.' },
    ],
    hyperparameters: [
      { name: 'Branch init scale', typical: '1/√(2L) or zero-init γ', tooLow: 'Slow initial learning of F.', tooHigh: 'Signal variance swells linearly with depth.' },
      { name: 'Stochastic depth drop', typical: '0.0–0.2', tooLow: 'Less regularization on huge nets.', tooHigh: 'Underfits smaller backbones.' },
    ],
    edgeCases: [
      { problem: 'Channel or spatial mismatch on downsample blocks', cause: 'Elementwise X + F(X) fails when stride = 2 halves H, W.', fix: 'Use a 1×1 stride-2 projection (or AvgPool + 1×1) on the shortcut path.' },
      { problem: 'Signal norm grows linearly in deep Pre-Norm Transformers', cause: 'Adding unnormalized F(x) 100 times inflates activation scale.', fix: 'Scale residual projection weights by 1/√(2N_layers) (GPT-2 style) or apply final norm.' },
    ],
    misconceptions: [
      { myth: 'ResNets skip layers during inference.', reality: 'Every block still executes; the shortcut ADDS the original signal alongside the computed block output.' },
      { myth: 'Skip connections only matter for CNNs.', reality: 'Every modern Transformer, DiT, and SSM relies identically on residual additions.' },
    ],
  },

  'rnn-lstm-gru': {
    slug: 'rnn-lstm-gru',
    headline: 'Sequence Modeling: Vanilla RNNs, LSTM Cell Highways, GRU Gating & BPTT',
    prerequisitesNote: 'Builds on chain rule (Lesson 2) and sigmoid/tanh curves (Ch. 8).',
    assumptions: [
      'Sequence x₁,…,x_T shares identical transition weights across all timesteps t.',
      'Truncated Backpropagation Through Time (TBPTT) cuts gradient flow at chunk length K to bound memory.',
    ],
    coreSections: [
      {
        heading: 'Vanilla RNNs & Spectral Cause of Vanishing/Exploding Gradients',
        summary: 'Multiplying the same matrix W_h over T timesteps raises its singular values to power T.',
        paragraphs: [
          'A vanilla RNN updates h_t = tanh(W_h h_{t−1} + W_x x_t + b). During Backpropagation Through Time (BPTT), passing error from token T back to token 1 multiplies by W_hᵀ and diag(1 − tanh²) at EVERY step.',
          'If the largest singular value σ_max(W_h) > 1, gradients explode exponentially (causing NaN spikes — solved pragmatically with gradient norm clipping). If σ_max(W_h) < 1, gradients decay to zero exponentially (e.g., 0.8⁵⁰ ≈ 10⁻⁵) — making the RNN blind to long-range dependencies like matching a closing bracket 40 words later.',
        ],
        equations: [
          { label: 'BPTT Gradient Product', tex: '\\frac{\\partial h_T}{\\partial h_1} = \\prod_{t=2}^{T} \\operatorname{diag}\\bigl(1 - \\tanh^2(a_t)\\bigr)\\,\\mathbf{W}_h' },
        ],
      },
      {
        heading: 'LSTM Cell Conveyor & GRU Simplified Gates',
        summary: 'LSTMs solve vanishing gradients via an additive cell state c_t guarded by learned sigmoid valves.',
        paragraphs: [
          'Inside an LSTM, four projections run in parallel from [h_{t−1}, x_t]: forget gate f_t (what fraction of old memory to keep), input gate i_t (how much new candidate c̃_t to write), output gate o_t (how much of cell memory to expose as h_t), and candidate c̃_t ∈ (−1, 1). Crucially, initializing forget-gate bias to +1.0 starts f_t ≈ 0.73 so memory persists right from step 0!',
          'GRUs collapse cell state c_t and hidden state h_t together using only two gates: reset r_t and update z_t. Because z_t simultaneously scales old memory by (1 − z_t) and new candidate by z_t, GRUs drop ~25% of parameters while matching LSTMs on most sequence tasks.',
        ],
        equations: [
          { label: 'LSTM Equations', tex: '\\mathbf{c}_t = \\mathbf{f}_t\\odot\\mathbf{c}_{t-1} + \\mathbf{i}_t\\odot\\tilde{\\mathbf{c}}_t, \\qquad \\mathbf{h}_t = \\mathbf{o}_t\\odot\\tanh(\\mathbf{c}_t)' },
          { label: 'GRU Update Rule', tex: '\\mathbf{h}_t = (1-\\mathbf{z}_t)\\odot\\mathbf{h}_{t-1} + \\mathbf{z}_t\\odot\\tilde{\\mathbf{h}}_t' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why LSTM Cell Gradient Doesn’t Vanish',
      goal: 'Compute ∂c_t / ∂c_{t−1} and contrast directly with the vanilla RNN multiplicative product.',
      steps: [
        { title: 'Start with the additive cell update', explanation: 'Notice c_{t−1} enters linearly multiplied elementwise by f_t (no dense W_h multiplication!).', tex: '\\mathbf{c}_t = \\mathbf{f}_t\\odot\\mathbf{c}_{t-1} + \\mathbf{i}_t\\odot\\tilde{\\mathbf{c}}_t' },
        { title: 'Take direct Jacobian w.r.t. c_{t−1}', explanation: 'Focusing on the direct cell highway term gives a diagonal matrix of gate values ∈ (0, 1).', tex: '\\frac{\\partial \\mathbf{c}_t}{\\partial \\mathbf{c}_{t-1}} \\approx \\operatorname{diag}(\\mathbf{f}_t)' },
        { title: 'Unroll across T − 1 timesteps', explanation: 'Multiply diagonal gates across time.', tex: '\\frac{\\partial \\mathbf{c}_T}{\\partial \\mathbf{c}_1} \\approx \\prod_{t=2}^{T} \\operatorname{diag}(\\mathbf{f}_t)' },
        { title: 'Set f_t ≈ 1 for a clue worth keeping', explanation: 'Unlike fixed W_h, the model dynamically sets f_t → 0.99 for key subjects and f_t → 0.1 for disposable filler — giving selective near-unit gradient flow!', tex: 'f_t \\approx 0.99 \\implies 0.99^{50} \\approx 0.61 \\quad (\\text{vs } 0.8^{50} \\approx 10^{-5})' },
      ],
    },
    algorithmSteps: {
      title: 'Fused LSTM Forward Pass (Single Timestep)',
      inputs: 'Input x_t ∈ ℝ^{B×D}, previous (h_{t−1}, c_{t−1}) ∈ ℝ^{B×H}, fused weight W ∈ ℝ^{4H×(D+H)}',
      outputs: 'Updated (h_t, c_t)',
      steps: [
        'Concatenate [x_t, h_{t−1}] and perform ONE matrix multiply yielding 4H pre-activations (faster than 4 small matmuls).',
        'Split into 4 chunks of width H: [a_i, a_f, a_o, a_g].',
        'Apply activations: i = σ(a_i), f = σ(a_f), o = σ(a_o), g = tanh(a_g).',
        'Update c_t = f ⊙ c_{t−1} + i ⊙ g and h_t = o ⊙ tanh(c_t).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Sequence Train Time', value: 'O(T · H²)', detail: 'Inherently sequential across T — slow on GPUs vs Transformers.' },
      { metric: 'Decode Memory / Step', value: 'O(H) constant', detail: 'Zero KV cache growth even on infinite streams.' },
      { metric: 'LSTM vs GRU Params', value: '4H(D+H) vs 3H(D+H)', detail: 'GRU saves 25% parameters & FLOPs.' },
    ],
    hyperparameters: [
      { name: 'Forget-gate bias', typical: '+1.0', tooLow: 'Forgets early context immediately.', tooHigh: 'Slightly sluggish initial reset.' },
      { name: 'Grad clip max_norm', typical: '1.0–5.0', tooLow: 'Slow convergence.', tooHigh: 'Exploding spikes crash training.' },
    ],
    edgeCases: [
      { problem: 'Cannot parallelize training across time T', cause: 'Step t strictly waits for hidden state h_{t−1}.', fix: 'Use Transformers for parallel attention, or linear SSMs (Mamba) for parallel scans.' },
      { problem: 'Information bottleneck in fixed vector h_t', cause: 'A 1,000-word article must squeeze into one fixed-size vector.', fix: 'Use attention over all past tokens or modern neural memory modules.' },
    ],
    misconceptions: [
      { myth: 'LSTMs completely eliminate exploding gradients.', reality: 'They solve vanishing well, yet exploding gradients still require norm clipping.' },
      { myth: 'RNNs are totally obsolete.', reality: 'Fixed-memory recurrence inspired modern linear-time models like Mamba, RWKV, and Gated DeltaNet.' },
    ],
  },

  'transformer-attention-rope': {
    slug: 'transformer-attention-rope',
    headline: 'Transformers End-to-End: Scaled Dot-Product Attention, Multi-Head, Causal Mask & RoPE',
    prerequisitesNote: 'Combines Matrix Calculus (Lesson 2), Softmax (Ch. 8), and RMSNorm (Ch. 9).',
    assumptions: [
      'Input token embeddings X have shape [B, T, d_model] with d_model = n_heads · d_head.',
      'Autoregressive decoding masks strictly upper-triangular pairs (j > i) with −∞ before Softmax.',
    ],
    coreSections: [
      {
        heading: 'Scaled Dot-Product Attention & Multi-Head Projections',
        summary: 'Attention computes a content-based soft lookup across ALL sequence positions simultaneously in parallel.',
        paragraphs: [
          'Input tokens project linearly into Queries Q, Keys K, and Values V (each [B, H, T, d_k]). Every pair (i, j) scores compatibility via Q_i · K_j / √d_k. Dividing by √d_k stabilizes variance at 1.0 so Softmax stays smooth and responsive. Softmax rows sum to 1 and blend the corresponding Value vectors V_j.',
          'Splitting d_model into H independent smaller heads lets different subspaces track different relationships concurrently — e.g., pronoun resolution, syntax, copying IDs, and local phrasing — followed by one linear mix W_O. Modern LLMs also share K/V across multiple Q heads (Grouped-Query Attention, GQA) to shrink decode KV-cache memory by 4–8×!',
        ],
        equations: [
          { label: 'Scaled Dot-Product Attention', tex: '\\operatorname{Attn}(\\mathbf{Q},\\mathbf{K},\\mathbf{V}) = \\operatorname{softmax}\\!\\left(\\frac{\\mathbf{Q}\\mathbf{K}^\\top}{\\sqrt{d_k}} + \\mathbf{M}\\right)\\mathbf{V}' },
        ],
      },
      {
        heading: 'Positional Encoding: Sinusoidal vs Rotary Position Embeddings (RoPE)',
        summary: 'Attention is permutation-equivariant — without position signals it reads sentences as unordered bags of words.',
        paragraphs: [
          'Early Transformers added fixed sine/cosine waves onto token embeddings. Modern LLMs prefer RoPE: instead of adding vectors, RoPE rotates each 2D coordinate pair of Q and K by angle m·θ_j proportional to token index m. Because rotating both vectors by mθ and nθ preserves their dot product as a function purely of angle difference (m − n)θ, attention naturally measures RELATIVE distance between words!',
          'Each full Transformer block combines Pre-Norm Attention + Residual + Pre-Norm SwiGLU FFN + Residual. Roughly 2/3 of total LLM parameters live inside the FFN (acting like key-value factual memory), while 1/3 live inside Attention (routing context between tokens).',
        ],
        equations: [
          { label: 'RoPE Relative Distance Property', tex: '\\bigl(\\mathbf{R}_{m\\theta}\\mathbf{q}\\bigr)^\\top \\bigl(\\mathbf{R}_{n\\theta}\\mathbf{k}\\bigr) = \\mathbf{q}^\\top \\mathbf{R}_{(n-m)\\theta}\\mathbf{k}, \\qquad \\theta_j = 10000^{-2j/d_k}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why We Scale by 1/√d_k & Why RoPE Encodes (m − n)',
      goal: 'Prove both the exact variance of random dot products and the 2D rotary dot-product identity.',
      steps: [
        { title: 'Compute variance of unscaled dot product qᵀk', explanation: 'Suppose entries qᵢ, kᵢ are independent with mean 0 and variance 1.', tex: '\\operatorname{Var}(\\mathbf{q}^\\top\\mathbf{k}) = \\sum_{i=1}^{d_k} \\operatorname{Var}(q_i k_i) = \\sum_{i=1}^{d_k} 1 = d_k' },
        { title: 'Rescale by 1/√d_k to restore unit variance', explanation: 'Var(cX) = c² Var(X), so dividing by √d_k keeps logits calm around N(0, 1) regardless of head width d_k.', tex: '\\operatorname{Var}\\!\\left(\\frac{\\mathbf{q}^\\top\\mathbf{k}}{\\sqrt{d_k}}\\right) = \\frac{d_k}{d_k} = 1' },
        { title: 'Write 2D rotation matrix R(α) for one coordinate pair', explanation: 'R(α) is orthogonal, so R(α)ᵀ = R(−α), and composition simply adds angles: R(α)R(β) = R(α + β).', tex: '\\mathbf{R}(\\alpha) = \\begin{bmatrix}\\cos\\alpha & -\\sin\\alpha \\\\ \\sin\\alpha & \\cos\\alpha\\end{bmatrix}, \\qquad \\mathbf{R}(\\alpha)^\\top\\mathbf{R}(\\beta) = \\mathbf{R}(\\beta - \\alpha)' },
        { title: 'Apply to Q at position m and K at position n', explanation: 'The absolute positions m and n disappear inside the dot product, leaving purely relative offset (n − m)!', tex: '(\\mathbf{R}(m\\theta)\\mathbf{q})^\\top(\\mathbf{R}(n\\theta)\\mathbf{k}) = \\mathbf{q}^\\top\\mathbf{R}((n-m)\\theta)\\mathbf{k}' },
      ],
    },
    algorithmSteps: {
      title: 'Pre-Norm Decoder-Only Transformer Layer (with KV Cache)',
      inputs: 'Hidden states X ∈ ℝ^{B×T×D}, RoPE cos/sin table, optional KV cache',
      outputs: 'Updated hidden states Y ∈ ℝ^{B×T×D}',
      steps: [
        'Apply RMSNorm to X; project Q, K, V and split into heads [B, H, T, d_k].',
        'Rotate Q and K coordinate pairs using RoPE angles for current token positions.',
        'If decoding with KV cache, append new K, V onto cached past K, V.',
        'Compute causal scaled dot-product attention (FlashAttention fuses tiling in SRAM without materializing T×T!).',
        'Concatenate heads, project W_O, add residual skip to X.',
        'Apply second RMSNorm, run SwiGLU FFN: W_down(SiLU(W_gate x) ⊙ W_up x), and add residual skip.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Attention Time (Prefill)', value: 'O(T² · d)', detail: 'Quadratic bottleneck at very long contexts (100K+ tokens).' },
      { metric: 'Attention Memory (Naive)', value: 'O(B · H · T²)', detail: 'FlashAttention cuts this to O(T) via tiled SRAM softmax.' },
      { metric: 'KV Cache Size (Decode)', value: '2 · L · H_kv · d_k · T', detail: 'GQA shrinks H_kv dramatically to speed up long decoding.' },
    ],
    hyperparameters: [
      { name: 'd_head', typical: '64 or 128', tooLow: 'Limits per-head comparison richness.', tooHigh: 'Fewer specialized heads for same budget.' },
      { name: 'RoPE base θ', typical: '10,000 → 500,000+', tooLow: 'Attention blurs at long contexts.', tooHigh: 'Slightly less resolution on tiny local offsets.' },
    ],
    edgeCases: [
      { problem: 'Softmax on an all −∞ row produces NaN', cause: 'An aggressive custom mask blocking every key in a row yields 0 / 0.', fix: 'Ensure every query position can attend to at least itself (diagonal unmasked).' },
      { problem: 'Memory explodes at T = 32K+', cause: 'Materializing the T×T float attention matrix consumes gigabytes per head.', fix: 'Use FlashAttention / PyTorch scaled_dot_product_attention.' },
    ],
    misconceptions: [
      { myth: 'Adding RoPE adds extra learnable parameters.', reality: 'RoPE uses fixed deterministic sine/cosine rotation angles — zero extra weights.' },
      { myth: 'Attention replaces the FFN completely.', reality: 'Attention routes tokens together while the FFN performs heavy per-token nonlinear computation & stores facts.' },
    ],
  },
};
