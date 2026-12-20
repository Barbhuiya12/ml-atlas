import type { ChapterSpec } from '../../types/chapter';

export const STAGE2_CHAPTERS: Record<string, ChapterSpec> = {
  'mlp-backprop-graph': {
    slug: 'mlp-backprop-graph',
    labId: 'mlp',
    storyHeading: 'Building any wiggly curve from simple hinges',
    storyParagraphs: [
      'A single linear layer can only draw a flat plane. Stack a non-linear bend like ReLU ("turn negative numbers to 0") after every layer, and suddenly your network can fold space like origami — approximating almost any smooth function!',
      'This is a Multi-Layer Perceptron (MLP), trained end-to-end with the exact reverse-mode autograd rule from Lesson 2.',
    ],
    mathFlow: [
      { step: 'Input', formula: '\\mathbf{x}', shape: '[B, D]', note: 'Batch of examples' },
      { step: 'Mix', formula: '\\mathbf{W}\\mathbf{x} + \\mathbf{b}', shape: '[B, H]', note: 'Linear projection' },
      { step: 'Bend', formula: '\\mathrm{ReLU}(\\cdot)', shape: '[B, H]', note: 'Add hinge non-linearity' },
      { step: 'Predict', formula: '\\mathbf{W}_2 \\mathbf{h}', shape: '[B, K]', note: 'Combine into output' },
    ],
    tryThis: [
      'Toggle between ReLU (sharp creases) and Tanh (smooth S-bends).',
      'Increase Hidden neurons from 1 to 10 and watch how richly the curve bends!',
    ],
    keyEquations: [
      { label: 'Two-Layer MLP', tex: 'f(\\mathbf{x}) = \\mathbf{W}_2\\,\\sigma(\\mathbf{W}_1 \\mathbf{x} + \\mathbf{b}_1) + \\mathbf{b}_2' },
    ],
    formulaRows: [
      { symbol: '\\mathrm{ReLU}(z)', meaning: 'Keeps positive values, zeros negatives', example: 'ReLU(−3) = 0, ReLU(4) = 4' },
      { symbol: 'H', meaning: 'Width (number of hidden neurons)', example: '4096' },
    ],
    workedExample: {
      title: 'Math by Hand: Making a tent shape from two ReLUs',
      subtitle: 'ReLU(x) − 2·ReLU(x − 1)',
      steps: [
        { label: 'At x = 0', detail: '0 − 0 = 0.' },
        { label: 'At x = 1', detail: '1 − 0 = 1 (peak!).' },
        { label: 'At x = 2', detail: '2 − 2(1) = 0 (back down!).' },
      ],
      takeaway: 'Just two tiny ReLU hinges build a triangle tent. Hundreds of them approximate any curve in nature!',
    },
    proof: {
      title: 'Why non-linearity is mandatory',
      subtitle: 'Without σ, deep layers collapse into one',
      body: 'Multiplying two linear matrices W₂(W₁x) simply equals one matrix (W₂W₁)x — no matter if you stack 100 layers!',
      tex: '\\mathbf{W}_2(\\mathbf{W}_1 \\mathbf{x}) = (\\mathbf{W}_2 \\mathbf{W}_1)\\mathbf{x}',
    },
    quiz: [
      {
        prompt: 'What happens if you remove every ReLU/activation function from a 10-layer MLP?',
        options: ['It becomes 10× smarter', 'It collapses to a single linear layer', 'It turns into a CNN', 'It stops taking numbers'],
        answerIndex: 1,
        explanation: 'Matrix multiplication is associative, so stacked linear layers always equal one single linear matrix.',
      },
      {
        prompt: 'What is ReLU(−5.2)?',
        options: ['−5.2', '0', '5.2', '1'],
        answerIndex: 1,
        explanation: 'ReLU(z) = max(0, z), zeroing all negative numbers.',
      },
      {
        prompt: 'What does the Universal Approximation Theorem say?',
        options: ['A wide enough hidden layer can match any smooth continuous curve', 'MLPs never overfit', '1 neuron solves everything', 'Gradients are always 1'],
        answerIndex: 0,
        explanation: 'With enough nonlinear units, MLPs approximate any continuous function on a bounded interval.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Single linear models cannot learn curved boundaries like XOR.',
      keyInnovation: 'Composing affine maps with nonlinear activations unlocks general function learning.',
      applications: ['Feed-forward blocks inside every Transformer', 'Tabular deep learning', 'Implicit neural fields'],
      pitfalls: ['Poor weight initialization or huge widths can cause vanishing/dead ReLU neurons'],
    },
    codeFilename: 'mlp.py',
    codePy: `import torch.nn as nn\n\nclass MLP(nn.Module):\n    def __init__(self, d_in: int, d_hidden: int, d_out: int):\n        super().__init__()\n        self.net = nn.Sequential(\n            nn.Linear(d_in, d_hidden),\n            nn.ReLU(),\n            nn.Linear(d_hidden, d_out),\n        )\n    def forward(self, x):\n        return self.net(x)\n`,
  },

  'batchnorm-layernorm-rmsnorm': {
    slug: 'batchnorm-layernorm-rmsnorm',
    labId: 'norm',
    storyHeading: 'Keeping numbers calm inside deep networks',
    storyParagraphs: [
      'As signals pass through 50 neural layers, numbers can accidentally swell to millions or shrink to 0.0001. Normalization rescales activations back into a friendly range (around size 1) so gradients flow steadily.',
      'The only difference between BatchNorm, LayerNorm, and RMSNorm is WHICH direction they average across — down the batch column, across a single token row, or scaling by root-mean-square without subtracting the mean!',
    ],
    mathFlow: [
      { step: 'Stats', formula: '\\mu, \\sigma \\text{ (or RMS)}', note: 'Pick axis: col vs row' },
      { step: 'Rescale', formula: '\\hat{x} = (x - \\mu)/\\sigma', note: 'Keep values calm (~1)' },
      { step: 'Learn', formula: '\\gamma \\hat{x} + \\beta', note: 'Let model adjust scale' },
    ],
    tryThis: [
      'Switch between BatchNorm (orange column) and LayerNorm (blue row) — notice how the exact same numbers normalize differently!',
      'Check RMSNorm — notice it skips centering around 0 and runs faster in modern LLMs.',
    ],
    keyEquations: [
      { label: 'RMSNorm (used in modern LLMs)', tex: '\\mathrm{RMSNorm}(\\mathbf{x}) = \\frac{\\mathbf{x}}{\\sqrt{\\frac{1}{d}\\sum x_i^2 + \\epsilon}} \\odot \\boldsymbol{\\gamma}' },
    ],
    formulaRows: [
      { symbol: '\\mu, \\sigma', meaning: 'Average and spread of activations', example: 'mean 0, std 1' },
      { symbol: '\\mathrm{RMS}', meaning: 'Root-mean-square size (no mean shift)', example: '√mean(x²)' },
      { symbol: '\\gamma', meaning: 'Learnable re-scaling knob', example: 'starts at 1.0' },
    ],
    workedExample: {
      title: 'Math by Hand: RMSNorm on [3, 4]',
      subtitle: 'Quick 2-number check',
      steps: [
        { label: 'Square and average', detail: '(3² + 4²) / 2 = (9 + 16) / 2 = 12.5.' },
        { label: 'Square root (RMS)', detail: '√12.5 ≈ 3.54.' },
        { label: 'Divide each entry', detail: '[3 / 3.54, 4 / 3.54] ≈ [0.85, 1.13] (calm ~1 size!).' },
      ],
      takeaway: 'RMSNorm gives almost the exact same stability as LayerNorm with less work — ideal for billions of parameters.',
    },
    proof: {
      title: 'Why LayerNorm ignores batch size',
      subtitle: 'Perfect for variable-length text',
      body: 'Each token normalizes strictly using its own feature channels, so batch size = 1 behaves identically to batch size = 128.',
    },
    quiz: [
      {
        prompt: 'Which normalization is standard inside modern LLMs like Llama and Mistral?',
        options: ['BatchNorm', 'RMSNorm', 'No norm', 'MaxPool'],
        answerIndex: 1,
        explanation: 'RMSNorm is fast, batch-size independent, and empirically matches LayerNorm quality.',
      },
      {
        prompt: 'Why did classic BatchNorm struggle in Transformers?',
        options: ['It depends on batch statistics across different sentence lengths', 'It only works on 1D audio', 'It has no parameters', 'It runs slower than SVD'],
        answerIndex: 0,
        explanation: 'Varying token lengths and small inference batches make batch-axis averages noisy.',
      },
      {
        prompt: 'What does RMSNorm skip compared to LayerNorm?',
        options: ['Dividing by scale', 'Subtracting the mean', 'Using float numbers', 'Learnable γ'],
        answerIndex: 1,
        explanation: 'RMSNorm skips mean-centering and only divides by the root-mean-square magnitude.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Deep networks suffer from exploding/vanishing activation scales during training.',
      keyInnovation: 'Per-layer rescaling stabilizes gradients, progressing from BatchNorm → LayerNorm → RMSNorm.',
      applications: ['CNNs (BatchNorm)', 'Transformers & LLMs (LayerNorm / RMSNorm)'],
      pitfalls: ['Always keep ε (like 1e-6) inside the square root to prevent division by zero'],
    },
    codeFilename: 'rmsnorm.py',
    codePy: `import torch\nimport torch.nn as nn\n\nclass RMSNorm(nn.Module):\n    def __init__(self, dim: int, eps: float = 1e-6):\n        super().__init__()\n        self.eps = eps\n        self.weight = nn.Parameter(torch.ones(dim))\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        # x: [B, T, C]\n        rms = x.pow(2).mean(dim=-1, keepdim=True).add(self.eps).rsqrt()\n        return x * rms * self.weight\n`,
  },

  'cnn-receptive-field': {
    slug: 'cnn-receptive-field',
    labId: 'cnn',
    storyHeading: 'Sliding a tiny magnifying glass across an image',
    storyParagraphs: [
      'Connecting every pixel of a 1000×1000 photo to a single neuron takes millions of weights — wasteful and fragile! A Convolutional Neural Network (CNN) slides one tiny 3×3 stencil (kernel) across the whole image, sharing the same weights everywhere.',
      'Stack several small layers and the "receptive field" (how many original pixels one deep neuron can see) grows surprisingly fast — letting early layers spot edges, middle layers spot eyes, and deep layers recognize faces.',
    ],
    mathFlow: [
      { step: 'Patch', formula: '3\\times 3', note: 'Tiny local view' },
      { step: 'Dot', formula: '\\sum K \\odot P', note: 'Score edge/pattern match' },
      { step: 'Stride', formula: 's = 1, 2', note: 'Jump across image' },
      { step: 'Stack', formula: 'RF \\uparrow', note: 'Deep view sees whole object' },
    ],
    tryThis: [
      'Increase Dilation from 1 to 2 to watch the 3×3 stencil spread out with gaps (zero extra weights!).',
      'Increase Layers from 1 to 5 and watch the receptive field jump rapidly.',
    ],
    keyEquations: [
      { label: 'Output Size Formula', tex: 'H_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2p - d(k-1) - 1}{s} \\right\\rfloor + 1' },
    ],
    formulaRows: [
      { symbol: 'k', meaning: 'Stencil width (e.g., 3×3)', example: '3' },
      { symbol: 's', meaning: 'Stride (how many pixels to jump)', example: '2 (halves size)' },
      { symbol: 'd', meaning: 'Dilation (spacing gaps inside stencil)', example: '2' },
    ],
    workedExample: {
      title: 'Math by Hand: Stacking two 3×3 convs',
      subtitle: 'Why two 3×3 layers beat one 5×5 layer',
      steps: [
        { label: 'Layer 1 (3×3, stride 1)', detail: 'Each output sees 3×3 pixels (9 weights).' },
        { label: 'Layer 2 (3×3, stride 1)', detail: 'Each output sees 5×5 original pixels! (Total weights: 9 + 9 = 18 vs 25 for one 5×5).' },
      ],
      takeaway: 'Two small stacked kernels see just as wide as one big kernel with fewer weights AND an extra ReLU bend in between.',
    },
    proof: {
      title: 'Receptive field growth recurrence',
      subtitle: 'Why deeper CNNs see global shapes',
      body: 'Each new layer adds (effective kernel − 1) × jump to the receptive field, then multiplies jump by stride s.',
      tex: 'r_{\\ell} = r_{\\ell-1} + (k_{\\text{eff}} - 1) j_{\\ell-1}, \\qquad j_{\\ell} = j_{\\ell-1} \\cdot s',
    },
    quiz: [
      {
        prompt: 'What is the main benefit of weight sharing in CNNs?',
        options: ['A cat ear detector works anywhere in the photo with far fewer weights', 'It eliminates colors', 'It replaces ReLU', 'It slows training down'],
        answerIndex: 0,
        explanation: 'Reusing the same small kernel across the image gives translation equivariance and massive parameter savings.',
      },
      {
        prompt: 'What does dilation = 2 do to a 3×3 kernel?',
        options: ['Cuts it in half', 'Spaces its 9 taps apart to span a 5×5 area with no extra parameters', 'Doubles parameters', 'Turns it into a softmax'],
        answerIndex: 1,
        explanation: 'Effective kernel width is 1 + d(k − 1) = 1 + 2×2 = 5.',
      },
      {
        prompt: 'If stride = 2 on a 32×32 image (with same padding), roughly what size comes out?',
        options: ['64×64', '32×32', '16×16', '2×2'],
        answerIndex: 2,
        explanation: 'Stepping by 2 pixels halves both height and width.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Dense MLPs ignore 2D pixel neighborhoods and blow up in parameter count on images.',
      keyInnovation: 'Local weight-shared kernels build hierarchical visual features efficiently.',
      applications: ['Medical imaging & satellite segmentation', 'Audio spectrograms', 'Patchifiers inside ViT and diffusion U-Nets'],
      pitfalls: ['Small local kernels need many layers (or attention) to connect opposite corners of a photo'],
    },
    codeFilename: 'conv2d.py',
    codePy: `import torch.nn as nn\n\n# 3x3 conv with padding=1 keeps [H, W] unchanged\nconv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1, dilation=1)\n`,
  },

  'residual-highway-networks': {
    slug: 'residual-highway-networks',
    labId: 'resnet',
    storyHeading: 'Adding a shortcut highway so deep networks keep learning',
    storyParagraphs: [
      'Before 2015, stacking 50+ layers made networks perform WORSE — even on training data! Signals multiplied by numbers like 0.7 thirty times vanish to 0.00002.',
      'ResNet introduced a brilliantly simple fix: add the input straight to the output (y = x + F(x)). Now gradients have an express "+1" highway that reaches the earliest layers cleanly!',
    ],
    mathFlow: [
      { step: 'Input', formula: '\\mathbf{x}', note: 'Arrives safely' },
      { step: 'Residual', formula: 'F(\\mathbf{x})', note: 'Small tweak to learn' },
      { step: 'Skip add', formula: '\\mathbf{x} + F(\\mathbf{x})', note: 'Express +1 gradient path!' },
    ],
    tryThis: [
      'Push Network depth up to 32 — watch the plain orange curve collapse to zero while the blue residual highway stays strong!',
    ],
    keyEquations: [
      { label: 'Residual Block & Gradient Highway', tex: '\\mathbf{y} = \\mathbf{x} + F(\\mathbf{x}), \\qquad \\frac{\\partial \\mathbf{y}}{\\partial \\mathbf{x}} = \\mathbf{I} + \\frac{\\partial F}{\\partial \\mathbf{x}}' },
    ],
    formulaRows: [
      { symbol: '\\mathbf{x}', meaning: 'Unmodified input carried forward', example: 'skip path' },
      { symbol: 'F(\\mathbf{x})', meaning: 'Tiny residual adjustment learned by the layer', example: 'MLP or Conv' },
      { symbol: '\\mathbf{I}', meaning: 'Identity shortcut keeping gradient = 1', example: 'never vanishes!' },
    ],
    workedExample: {
      title: 'Math by Hand: 20 layers with factor 0.7',
      subtitle: 'Plain vs Residual signal survival',
      steps: [
        { label: 'Plain network', detail: '0.7²⁰ ≈ 0.0008 (less than 0.1% survives!).' },
        { label: 'Residual network (+1 path)', detail: 'Even if F(x) = 0, the identity branch passes 100% straight through!' },
      ],
      takeaway: 'Every Transformer, ResNet, and Diffusion model today relies on residual skip connections.',
    },
    proof: {
      title: 'Direct chain-rule sum across all skipped paths',
      subtitle: 'Why gradients jump right to layer 1',
      body: 'Stacking residual blocks lets the final output equal x₀ + Σ Fᵢ, so the derivative contains a clean additive 1 that bypasses every deeper weight.',
      tex: '\\mathbf{x}_L = \\mathbf{x}_0 + \\sum_{i=0}^{L-1} F_i(\\mathbf{x}_i)',
    },
    quiz: [
      {
        prompt: 'What simple operation makes a ResNet block different from a plain layer?',
        options: ['Adding the original input directly to the layer output (x + F(x))', 'Multiplying by 100', 'Dropping all weights', 'Deleting ReLU'],
        answerIndex: 0,
        explanation: 'The additive skip connection guarantees an unimpeded identity highway for gradients.',
      },
      {
        prompt: 'If a layer isn’t needed, what is easier to learn in a residual block?',
        options: ['F(x) = 0 (just output nothing extra)', 'F(x) = exact inverse matrix', 'F(x) = infinity', 'Nothing'],
        answerIndex: 0,
        explanation: 'Setting residual weights near zero instantly turns y = x + F(x) into a clean identity pass-through.',
      },
      {
        prompt: 'Do modern Transformers use residual connections?',
        options: ['No', 'Yes — around both Attention and MLP sublayers', 'Only for audio', 'Only in layer 1'],
        answerIndex: 1,
        explanation: 'Every Transformer block uses x ← x + Attn(Norm(x)) and x ← x + MLP(Norm(x)).',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Very deep plain networks suffer severe gradient decay and accuracy degradation.',
      keyInnovation: 'Identity skip additions create additive gradient highways allowing 100+ layer models.',
      applications: ['ResNet / ConvNeXt vision models', 'Every modern Transformer & Diffusion backbone'],
      pitfalls: ['Input and output shapes must match (use a 1×1 projection if channels change)'],
    },
    codeFilename: 'resnet_block.py',
    codePy: `import torch.nn as nn\n\nclass ResidualBlock(nn.Module):\n    def __init__(self, fn: nn.Module):\n        super().__init__()\n        self.fn = fn\n    def forward(self, x):\n        # Express identity highway keeps gradients healthy\n        return x + self.fn(x)\n`,
  },

  'rnn-lstm-gru': {
    slug: 'rnn-lstm-gru',
    labId: 'rnn',
    storyHeading: 'Passing a diary note from word to word',
    storyParagraphs: [
      'A classic RNN reads a sentence one word at a time, updating a small memory note (hidden state hₜ). Problem: multiplying that note by the same matrix over 20 words fades early clues fast (short-term memory loss).',
      'LSTM adds a conveyor belt (cell state cₜ) with a forget gate (fₜ) — letting important early words ("The dog that ran down the street... WAS barking") ride straight to the end untouched!',
    ],
    mathFlow: [
      { step: 'Read word', formula: 'x_t', note: 'One token at a time' },
      { step: 'Gate', formula: 'f_t = \\sigma(\\cdot)', note: 'Decide keep vs erase' },
      { step: 'Cell belt', formula: 'c_t = f_t c_{t-1} + i_t g_t', note: 'Additive memory highway!' },
    ],
    tryThis: [
      'Slide Forget gate (fₜ) from 0.50 up to 0.99 — watch Word #1 stay alive across all 12 steps!',
    ],
    keyEquations: [
      { label: 'LSTM Cell Conveyor Belt', tex: 'c_t = f_t \\odot c_{t-1} + i_t \\odot \\tilde{c}_t' },
    ],
    formulaRows: [
      { symbol: 'f_t', meaning: 'Forget gate (0 = erase, 1 = keep forever)', example: '0.95' },
      { symbol: 'i_t', meaning: 'Input gate (how much new info to write)', example: '0.15' },
      { symbol: 'c_t', meaning: 'Long-term memory conveyor belt', example: 'additive update!' },
    ],
    workedExample: {
      title: 'Math by Hand: Memory surviving 10 words',
      subtitle: 'Comparing factor 0.5 vs forget gate 0.95',
      steps: [
        { label: 'Plain RNN (0.5 per step)', detail: '0.5¹⁰ ≈ 0.001 (99.9% forgotten!).' },
        { label: 'LSTM gate (0.95 per step)', detail: '0.95¹⁰ ≈ 0.60 (60% still crystal clear!).' },
      ],
      takeaway: 'Just like ResNet’s skip highway fixes depth, LSTM’s gated cell belt fixes long sequences.',
    },
    proof: {
      title: 'Why RNN gradients shrink over time',
      subtitle: 'Backprop Through Time (BPTT)',
      body: 'Walking backward across T steps multiplies the recurrent Jacobian T times. Eigenvalues < 1 shrink exponentially to 0; > 1 explode!',
    },
    quiz: [
      {
        prompt: 'What does an LSTM forget gate value of 1.0 mean?',
        options: ['Erase everything', 'Keep the previous memory completely intact', 'Double the noise', 'Stop reading'],
        answerIndex: 1,
        explanation: 'cₜ = 1.0 × cₜ₋₁ + new info — the old memory rides forward untouched.',
      },
      {
        prompt: 'Why did Transformers eventually replace RNNs/LSTMs for huge LLMs?',
        options: ['RNNs must process words one by one sequentially, slowing GPU training', 'LSTMs cannot read text', 'RNNs use zero memory', 'Transformers never use GPUs'],
        answerIndex: 0,
        explanation: 'Transformers process every word in parallel using attention instead of waiting step-by-step.',
      },
      {
        prompt: 'How is a GRU different from an LSTM?',
        options: ['It merges the cell and hidden state for a simpler, lighter gate design', 'It has 10× more gates', 'It ignores sequence order', 'It uses no sigmoid'],
        answerIndex: 0,
        explanation: 'GRUs combine forget/input into a single update gate, running faster with fewer parameters.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'MLPs treat fixed-size inputs and ignore word ordering across time.',
      keyInnovation: 'Gated recurrent highways preserve memories much longer than plain RNNs.',
      applications: ['Low-power streaming audio & sensor timeseries', 'Conceptual ancestor of modern Mamba SSMs'],
      pitfalls: ['Sequential step-by-step training underutilizes modern parallel GPUs'],
    },
    codeFilename: 'lstm_cell.py',
    codePy: `import torch\n\ndef lstm_cell_update(c_prev: torch.Tensor, f: torch.Tensor, i: torch.Tensor, g: torch.Tensor) -> torch.Tensor:\n    # Additive conveyor belt prevents rapid vanishing across steps\n    return f * c_prev + i * g\n`,
  },

  'transformer-attention-rope': {
    slug: 'transformer-attention-rope',
    labId: 'transformer',
    storyHeading: 'Every word looking up the other words that matter',
    storyParagraphs: [
      'When you read "The animal didn’t cross the street because IT was tired," your brain instantly links "IT" back to "animal." Self-attention lets every word compute a relevance score with every other word simultaneously — in parallel on GPUs!',
      'Each word asks a Query (Q), advertises a Key (K), and offers a Value (V). Dividing by √dₖ keeps dot products calm before softmax turns scores into percentages that add up to 100%.',
    ],
    mathFlow: [
      { step: 'Project', formula: 'Q, K, V', shape: '[B, T, d_k]', note: 'Ask, match, and carry info' },
      { step: 'Match', formula: 'QK^\\top / \\sqrt{d_k}', shape: '[T, T]', note: 'Pairwise relevance scores' },
      { step: 'Mask + Softmax', formula: '\\mathrm{softmax}(\\cdot)', shape: '[T, T]', note: 'Percentages summing to 100%' },
      { step: 'Blend', formula: '\\mathbf{W}\\mathbf{V}', shape: '[B, T, d_k]', note: 'Weighted mix of Values' },
    ],
    tryThis: [
      'Toggle Causal mask OFF to let every word peek both left and right (like BERT) vs ON to hide future words (like GPT).',
      'Slide Focus left (sharper) to see attention lock onto one single word!',
    ],
    keyEquations: [
      { label: 'Scaled Dot-Product Attention', tex: '\\mathrm{Attn}(\\mathbf{Q}, \\mathbf{K}, \\mathbf{V}) = \\mathrm{softmax}\\!\\left(\\frac{\\mathbf{Q}\\mathbf{K}^\\top}{\\sqrt{d_k}} + \\mathbf{M}\\right)\\mathbf{V}' },
    ],
    formulaRows: [
      { symbol: '\\mathbf{Q}, \\mathbf{K}, \\mathbf{V}', meaning: 'Query (search), Key (tag), Value (payload)', example: '[B, T, 64]' },
      { symbol: '\\sqrt{d_k}', meaning: 'Scale factor stopping softmax from getting stuck', example: '√64 = 8' },
      { symbol: '\\mathbf{M}', meaning: 'Causal mask putting −∞ on future tokens', example: 'upper triangle' },
    ],
    workedExample: {
      title: 'Math by Hand: Why divide by √dₖ?',
      subtitle: 'Checking variance when dₖ = 64',
      steps: [
        { label: 'Raw dot product of 64 random unit numbers', detail: 'Variance adds up to 64 → standard deviation = 8 (huge scores like +12 vs −10!).' },
        { label: 'Divide by √64 = 8', detail: 'Scores shrink neatly back to ~1.0, so softmax stays smooth and gradients flow cleanly!' },
      ],
      takeaway: 'Without √dₖ scaling, large models get stuck giving 100% attention to one random word on day 1.',
    },
    proof: {
      title: 'How RoPE encodes word distance with rotations',
      subtitle: 'Relative positions from simple 2D spinning arrows',
      body: 'Rotating Query at step m by angle mθ and Key at step n by angle nθ makes their dot product depend only on the difference (m − n)θ — relative distance!',
      tex: '(R_{m\\theta}\\mathbf{q})^\\top (R_{n\\theta}\\mathbf{k}) = \\mathbf{q}^\\top R_{(n-m)\\theta}\\mathbf{k}',
    },
    quiz: [
      {
        prompt: 'What do the weights in each row of the attention heatmap sum to?',
        options: ['0', '1 (100%)', 'T (sequence length)', '√dₖ'],
        answerIndex: 1,
        explanation: 'Softmax normalizes every row into a clean percentage mix summing to 1.',
      },
      {
        prompt: 'Why do GPT-style models add a causal mask (−∞ on future positions)?',
        options: ['To save electricity', 'So a word predicting the next token cannot cheat by peeking ahead', 'To double speed', 'To shuffle words'],
        answerIndex: 1,
        explanation: 'Setting future scores to −∞ turns exp(−∞) into exact 0% attention.',
      },
      {
        prompt: 'What is the main cost bottleneck of full self-attention as text gets long?',
        options: ['Quadratic O(T²) pairwise comparisons', 'It only works on 5 words', 'Zero GPU support', 'Cannot use float16'],
        answerIndex: 0,
        explanation: 'Doubling context length quadruples the T×T attention matrix — motivating Swin, NSA, and Mamba!',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'RNNs/LSTMs read strictly sequentially and struggle with very long-range links.',
      keyInnovation: 'All-to-all parallel content lookup with residual skips and relative rotary positions (RoPE).',
      applications: ['Large language models', 'Vision (ViT/Swin)', 'Audio, protein folding, and video'],
      pitfalls: ['Quadratic T² memory/compute cost on very long sequences'],
    },
    codeFilename: 'attention_rope.py',
    codePy: `import math, torch\nimport torch.nn.functional as F\n\ndef scaled_dot_product_attn(Q, K, V, causal: bool = True):\n    # Q, K, V: [B, H, T, D]\n    scores = (Q @ K.transpose(-2, -1)) / math.sqrt(Q.shape[-1])\n    if causal:\n        T = Q.shape[-2]\n        mask = torch.triu(torch.ones(T, T, device=Q.device, dtype=torch.bool), diagonal=1)\n        scores = scores.masked_fill(mask, float('-inf'))\n    weights = F.softmax(scores, dim=-1)\n    return weights @ V, weights\n`,
  },
};
