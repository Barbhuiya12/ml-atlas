import type { TheoryPiece } from '../components/TheoryDeepDive';
import type { VisualTerm } from '../components/VisualTermCard';

export interface ChapterVisualGuide {
  terms: VisualTerm[];
  theoryWhy: TheoryPiece[];
}

export const CHAPTER_VISUAL_GUIDES: Record<string, ChapterVisualGuide> = {
  // Stage 1 — Classical Machine Learning (7)
  'bias-variance-ols': {
    terms: [
      {
        term: 'Bias (Underfitting)',
        symbol: '\\text{Bias}^2',
        visual: 'bias-variance-u',
        plainMeaning: 'Systematic error caused by a model that is too simple to bend with the true pattern.',
        analogy: 'Trying to trace a curving river with a single stiff wooden ruler.',
        example: 'straight line fit to a U-shaped curve',
      },
      {
        term: 'Variance (Overfitting)',
        symbol: '\\text{Var}(\\hat{f})',
        visual: 'bias-variance-u',
        plainMeaning: 'Sensitivity to random noise in the training dots—refit on new samples and the curve swings wildly.',
        analogy: 'Memorizing every typo in last year’s exam instead of learning the subject.',
        example: 'degree-15 curve wiggling through 12 dots',
      },
      {
        term: 'Least-Squares Projection',
        symbol: '\\hat{\\mathbf{y}} = \\mathbf{X}\\hat{\\mathbf{w}}',
        visual: 'dot-projection',
        plainMeaning: 'Drops the shortest straight-down shadow from target y onto the span of your feature columns.',
        analogy: 'Finding the closest point on a flat tabletop to a bird hovering above it.',
        example: 'residual error meets every feature at 90°',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why square the prediction errors?',
        tex: '\\sum (y_i - \\hat{y}_i)^2',
        why: 'Squaring stops positive and negative misses from canceling out, punishes huge misses heavily, and creates a smooth bowl with one exact minimum.',
      },
      {
        piece: 'Why does test error form a U-shape?',
        tex: '\\text{Bias}^2 + \\text{Var} + \\sigma^2',
        why: 'Adding flexibility drops bias fast at first, then inflates variance faster as the curve starts chasing irreducible noise σ².',
      },
    ],
  },
  'ridge-lasso-elastic-net': {
    terms: [
      {
        term: 'Ridge Penalty (L2)',
        symbol: '\\lambda\\|\\mathbf{w}\\|_2^2',
        visual: 'l1-diamond-vs-l2-circle',
        plainMeaning: 'Constrains weights inside a smooth circle, shrinking correlated coefficients gently together.',
        analogy: 'Leashing two dogs with elastic bands so neither runs off too far.',
        example: 'weights shrink toward 0.05, rarely exact 0',
      },
      {
        term: 'Lasso Penalty (L1)',
        symbol: '\\lambda\\|\\mathbf{w}\\|_1',
        visual: 'l1-diamond-vs-l2-circle',
        plainMeaning: 'Constrains weights inside a pointy diamond whose sharp corners sit directly on the coordinate axes.',
        analogy: 'A budget cut that eliminates weak subscriptions outright instead of trimming 5% off every one.',
        example: 'small weights snap cleanly to 0.0',
      },
      {
        term: 'Elastic Net Blend',
        symbol: '\\alpha L_1 + (1-\\alpha)L_2',
        visual: 'bias-variance-u',
        plainMeaning: 'Mixes L1 sparsity with L2 stability so groups of correlated features stay balanced.',
        analogy: 'Rounding the sharp diamond edges slightly while keeping strong feature selection.',
        example: 'α = 0.5 mixes 50% Lasso, 50% Ridge',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why does L1 create exact zeros while L2 doesn’t?',
        tex: '|w_j| \\;\\text{vs}\\; w_j^2',
        why: 'Near zero, a flat line w² has vanishing slope so the pull slows to a crawl, whereas |w| keeps pulling with constant force λ all the way to zero.',
      },
      {
        piece: 'Why tune λ with validation data?',
        tex: '\\lambda \\ge 0',
        why: 'λ = 0 risks overfitting noisy features; huge λ flattens the whole model into predicting the average.',
      },
    ],
  },
  'logistic-softmax-regression': {
    terms: [
      {
        term: 'Sigmoid S-Curve',
        symbol: '\\sigma(z) = \\frac{1}{1+e^{-z}}',
        visual: 'sigmoid-scurve',
        plainMeaning: 'Squashes any raw score from −∞ to +∞ into a clean probability between 0% and 100%.',
        analogy: 'A dimmer dial smoothly gliding from fully off to fully bright.',
        example: 'z = 0 → 50%; z = 2 → 88%',
      },
      {
        term: 'Softmax Shares',
        symbol: '\\frac{e^{z_k}}{\\sum_j e^{z_j}}',
        visual: 'cross-entropy-bars',
        plainMeaning: 'Converts multiple class scores into competing probabilities that always add up to 1.',
        analogy: 'Dividing a pie where raising one slice’s score trims the others automatically.',
        example: 'logits [2, 1, 0] → [0.67, 0.24, 0.09]',
      },
      {
        term: 'Cross-Entropy Loss',
        symbol: '-\\log p_{\\text{true}}',
        visual: 'surprise-curve',
        plainMeaning: 'Rewards confident correct labels with near-zero loss and hammers confident wrong guesses.',
        analogy: 'Losing way more points when you bet your whole stack on the wrong horse.',
        example: 'p_true = 0.01 → loss ≈ 4.61',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why pair Sigmoid with Cross-Entropy instead of squared error?',
        tex: '(\\hat{p} - y)x',
        why: 'With squared error, flat tails of the S-curve kill gradients when a model is very wrong. Cross-entropy cancels the sigmoid derivative, giving a crisp error signal (p̂ − y).',
      },
      {
        piece: 'Why subtract max(z) inside Softmax?',
        tex: 'e^{z_k - \\max(z)}',
        why: 'Adding or subtracting the same constant from all logits leaves Softmax outputs unchanged, yet stops e¹⁰⁰⁰ from overflowing computers to Infinity.',
      },
    ],
  },
  'svm-kernel-trick': {
    terms: [
      {
        term: 'Maximum Margin Street',
        symbol: '2 / \\|\\mathbf{w}\\|_2',
        visual: 'margin-street',
        plainMeaning: 'Places the dividing line centered inside the widest empty gap between both classes.',
        analogy: 'Painting a highway centerline right down the middle of the widest possible road.',
        example: 'smaller ‖w‖ gives a wider safety margin',
      },
      {
        term: 'Support Vectors',
        symbol: 'y_i(\\mathbf{w}^\\top\\mathbf{x}_i+b) = 1',
        visual: 'margin-street',
        plainMeaning: 'Only the closest borderline dots hold up the street curbs; far-away dots can move freely.',
        analogy: 'A bridge resting only on the few edge pillars closest to the river.',
        example: 'most training points have αᵢ = 0',
      },
      {
        term: 'RBF Kernel Similarity',
        symbol: 'K(\\mathbf{x}, \\mathbf{z})',
        visual: 'bell-curve-sigma',
        plainMeaning: 'Scores how close two points sit with a soft bell bump, carving curved boundaries effortlessly.',
        analogy: 'Dropping a smooth spotlight over every support point to wrap islands around clusters.',
        example: 'same point → K(x, x) = 1.0',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why minimize ½‖w‖² to widen the margin?',
        tex: '\\min \\tfrac{1}{2}\\|\\mathbf{w}\\|_2^2',
        why: 'The street width is 2/‖w‖. Maximizing that fraction is identical to minimizing its denominator squared—turning the problem into a single smooth convex bowl.',
      },
      {
        piece: 'Why add slack variables ξᵢ?',
        tex: 'C\\sum_i \\xi_i',
        why: 'Real data has noisy outliers. Slack lets a few dots peek inside the street for a tunable penalty C instead of making the problem unsolvable.',
      },
    ],
  },
  'decision-trees-random-forests': {
    terms: [
      {
        term: 'Axis-Aligned Split',
        symbol: 'x_j \\le t',
        visual: 'tree-split-cut',
        plainMeaning: 'Slices the feature map with one simple yes/no threshold question at a time.',
        analogy: 'Playing 20 Questions: "Is temperature above 20°C?"',
        example: 'age ≤ 30 splits group into 2 boxes',
      },
      {
        term: 'Gini Impurity / Entropy',
        symbol: '1 - \\sum p_k^2',
        visual: 'entropy-wheel',
        plainMeaning: 'Measures how mixed a bucket is: 0 means totally pure (one class), 0.5 means a 50/50 toss-up.',
        analogy: 'Sorting jellybeans until each jar holds only a single color.',
        example: '90/10 split → Gini = 0.18',
      },
      {
        term: 'Bagging & Random Forest',
        symbol: '\\frac{1}{B}\\sum_{b=1}^{B} T_b(x)',
        visual: 'boosting-residuals',
        plainMeaning: 'Averages dozens of varied trees grown on shuffled rows and random feature subsets.',
        analogy: 'Asking 100 diverse doctors independently instead of trusting one tired intern.',
        example: 'cuts variance without raising bias much',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why try random feature subsets at each split?',
        tex: 'm \\approx \\sqrt{p}',
        why: 'If every tree sees the same strongest column, all trees look identical and averaging barely helps. Hiding random columns decorrelates them so errors cancel out.',
      },
      {
        piece: 'Why do deep single trees overfit?',
        tex: '\\text{depth} \\to \\infty',
        why: 'Unchecked splits keep slicing until every leaf traps 1 noisy dot—memorizing quirks that vanish on new test data.',
      },
    ],
  },
  'adaboost-gradient-boosting': {
    terms: [
      {
        term: 'Residual Fitting',
        symbol: 'r_i = y_i - \\hat{y}_i',
        visual: 'boosting-residuals',
        plainMeaning: 'Every new shallow tree trains directly on the leftover errors made by the trees before it.',
        analogy: 'Painting a wall: coat 1 covers big areas, coat 2 patches thin spots, coat 3 polishes edges.',
        example: 'true 10, guess 7 → next tree aims for +3',
      },
      {
        term: 'Sample Reweighting (AdaBoost)',
        symbol: 'w_i \\leftarrow w_i e^{\\alpha_t}',
        visual: 'entropy-wheel',
        plainMeaning: 'Raises the spotlight on examples the previous weak stump missed so the next one focuses there.',
        analogy: 'Flashcards that show you the words you keep forgetting twice as often.',
        example: 'misclassified dot gains heavier weight',
      },
      {
        term: 'Shrinkage Step',
        symbol: 'F_{m-1} + \\nu h_m',
        visual: 'slope-tangent',
        plainMeaning: 'Adds only a tiny fraction ν of each new tree so the ensemble creeps safely toward the optimum.',
        analogy: 'Adjusting the shower dial gently instead of slamming hot to cold.',
        example: 'typical ν = 0.05 or 0.1',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why call it “gradient” boosting?',
        tex: '-\\partial L / \\partial \\hat{y}_i',
        why: 'For squared error, the negative gradient with respect to the prediction literally equals the residual (y − ŷ). Fitting trees to negative gradients generalizes boosting to any smooth loss.',
      },
      {
        piece: 'Why use tiny stumps (depth 1–4) instead of tall trees?',
        tex: '\\text{weak learner}',
        why: 'Shallow trees carry low variance and fix one smooth mistake at a time; tall trees immediately memorize residuals and explode overfitting.',
      },
    ],
  },
  'pca-kmeans-gmm-em': {
    terms: [
      {
        term: 'PCA Best Shadow Line',
        symbol: '\\mathbf{Z} = \\mathbf{X}\\mathbf{W}_k',
        visual: 'pca-shadow-line',
        plainMeaning: 'Finds the perpendicular directions where data spreads widest so you lose the least info when compressing.',
        analogy: 'Turning a 3D fish tank until the flat front glass shows the most clear silhouette.',
        example: '100 columns → top 2 capture 82% spread',
      },
      {
        term: 'K-Means Hard Centers',
        symbol: '\\min \\sum \\|x_i - \\mu_k\\|^2',
        visual: 'correlation-tilt',
        plainMeaning: 'Alternates between assigning every dot to its nearest center and sliding each center to its group average.',
        analogy: 'Placing pizza shops so everyone walks the shortest possible distance to one.',
        example: 'repeat assign → recenter until still',
      },
      {
        term: 'GMM Soft Ellipses (EM)',
        symbol: '\\gamma_{ik} = P(z_i=k\\mid x_i)',
        visual: 'bell-curve-sigma',
        plainMeaning: 'Uses tilted Gaussian clouds so border points hold split membership probabilities like 70% A / 30% B.',
        analogy: 'Two overlapping spotlight beams instead of rigid fence lines.',
        example: 'E-step guesses shares; M-step updates ovals',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why center the data before running PCA?',
        tex: '\\mathbf{X} - \\bar{\\mathbf{x}}',
        why: 'If the cloud sits far from the origin, the top axis points straight from (0, 0) to the cloud center instead of following the cloud’s actual spread.',
      },
      {
        piece: 'Why does EM never get worse?',
        tex: '\\mathcal{L}(\\theta_{t+1}) \\ge \\mathcal{L}(\\theta_t)',
        why: 'Each E-step builds a tight lower-bound curve touching the true log-likelihood, and each M-step climbs to the top of that lower bound.',
      },
    ],
  },

  // Stage 2 — Core Deep Learning & Sequence Models (6)
  'mlp-backprop-graph': {
    terms: [
      {
        term: 'Linear + ReLU Hinge',
        symbol: '\\max(0, \\mathbf{W}\\mathbf{x}+\\mathbf{b})',
        visual: 'relu-hinges',
        plainMeaning: 'Multiplies inputs, shifts them, and folds negative values flat to zero so layers can curve.',
        analogy: 'Folding a sheet of paper along creases so straight pieces trace waves.',
        example: 'ReLU(−2.4) = 0, ReLU(3.1) = 3.1',
      },
      {
        term: 'Hidden Layer Features',
        symbol: '\\mathbf{h}^{(l)}',
        visual: 'forward-backward-pass',
        plainMeaning: 'Intermediate combinations that turn raw pixels or numbers into reusable building blocks.',
        analogy: 'Letters → syllables → words → sentences stacked in stages.',
        example: 'shape [B, hidden_dim]',
      },
      {
        term: 'Backpropagation Pass',
        symbol: '\\nabla_{\\mathbf{W}} \\mathcal{L}',
        visual: 'chain-gears',
        plainMeaning: 'Propagates error blame backward layer by layer using cached forward activations.',
        analogy: 'An orchestra conductor telling each section gently louder or softer after hearing the chord.',
        example: '1 backward pass updates every layer',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why can’t you stack linear layers without an activation like ReLU?',
        tex: '\\mathbf{W}_2(\\mathbf{W}_1\\mathbf{x}) = \\mathbf{W}_{\\text{eq}}\\mathbf{x}',
        why: 'Multiplying two linear matrices just produces one equivalent matrix. Without a nonlinear bend like ReLU, 100 layers have no more power than 1.',
      },
      {
        piece: 'Why does ReLU train faster than older Sigmoid layers?',
        tex: "f'(z) = 1 \\;(z > 0)",
        why: 'For positive values, ReLU’s slope stays a crisp 1 instead of shrinking toward 0, letting gradients travel much deeper before fading.',
      },
    ],
  },
  'batchnorm-layernorm-rmsnorm': {
    terms: [
      {
        term: 'BatchNorm (Across Samples)',
        symbol: '\\mu_B, \\sigma_B',
        visual: 'norm-axes',
        plainMeaning: 'Normalizes each feature column across all examples sitting in the current mini-batch.',
        analogy: 'Grading one exam question relative to how the whole classroom scored on it.',
        example: 'popular in CNNs; tracks running stats',
      },
      {
        term: 'LayerNorm (Per Token)',
        symbol: '\\frac{x - \\mu}{\\sqrt{\\sigma^2+\\epsilon}}',
        visual: 'norm-axes',
        plainMeaning: 'Normalizes inside a single example/token row—completely independent of batch size.',
        analogy: 'Balancing the treble and bass inside one song track regardless of the playlist.',
        example: 'standard inside early Transformers',
      },
      {
        term: 'RMSNorm (Scale Only)',
        symbol: '\\frac{x}{\\mathrm{RMS}(x)}\\odot\\gamma',
        visual: 'adaptive-scale',
        plainMeaning: 'Drops mean subtraction and only rescales by root-mean-square size for faster LLM layers.',
        analogy: 'Adjusting headphone volume cleanly without shifting silence up or down.',
        example: 'saves memory bandwidth in modern LLMs',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why keep learnable scale γ and shift β after normalizing?',
        tex: '\\gamma \\hat{x} + \\beta',
        why: 'If a layer genuinely needs bigger or shifted values later, γ and β let training undo the constraint smoothly while still stabilizing gradients.',
      },
      {
        piece: 'Why do Transformers prefer LayerNorm/RMSNorm over BatchNorm?',
        tex: '\\text{no batch dependency}',
        why: 'Text sequences have varying lengths and tiny generation batch sizes (often 1 token). Normalizing across each token’s channels stays identical at train and inference.',
      },
    ],
  },
  'cnn-receptive-field': {
    terms: [
      {
        term: 'Sliding Kernel Filter',
        symbol: '\\mathbf{K} * \\mathbf{X}',
        visual: 'conv-sliding',
        plainMeaning: 'Reuses the same tiny grid of weights at every spot across an image to spot local patterns.',
        analogy: 'Dragging a small stencil window over a poster looking for horizontal edges.',
        example: '3×3 filter has only 9 weights per channel',
      },
      {
        term: 'Stride & Dilation',
        symbol: 's,\\; d',
        visual: 'conv-sliding',
        plainMeaning: 'Stride jumps further per slide (shrinking output); dilation spaces taps apart to widen sight cheaply.',
        analogy: 'Reading every other tile (stride 2) or peeking through a wide checkerboard mask (dilation).',
        example: 'stride 2 halves width and height',
      },
      {
        term: 'Receptive Field',
        symbol: 'r_l = r_{l-1}+(k-1)j',
        visual: 'vit-tiles',
        plainMeaning: 'Total patch of the original input image that one deeper neuron reacts to.',
        analogy: 'Zooming out: layer 1 sees one eyelash, layer 5 sees the whole face.',
        example: 'two 3×3 stride-1 convs → 5×5 view',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why share filter weights across the whole photo?',
        tex: '\\text{translation equivariance}',
        why: 'A cat ear in the top-left looks just like a cat ear in the bottom-right. Weight sharing slashes parameter count by orders of magnitude and builds location awareness right in.',
      },
      {
        piece: 'Why stack two 3×3 filters instead of one 5×5?',
        tex: '18 \\;\\text{vs}\\; 25 \\text{ weights}',
        why: 'Both cover the exact same 5×5 receptive field, yet two 3×3 layers cost 28% fewer parameters and sneak in an extra ReLU nonlinearity.',
      },
    ],
  },
  'residual-highway-networks': {
    terms: [
      {
        term: 'Skip Connection (+x)',
        symbol: '\\mathbf{y} = \\mathbf{x} + F(\\mathbf{x})',
        visual: 'skip-highway',
        plainMeaning: 'Adds a layer’s untouched input straight onto its output so information flows cleanly past every block.',
        analogy: 'An express overpass letting traffic bypass construction zones unhindered.',
        example: 'if F(x) = 0, block acts like a pure copy',
      },
      {
        term: 'Identity Gradient Path',
        symbol: '\\frac{\\partial y}{\\partial x} = I + \\frac{\\partial F}{\\partial x}',
        visual: 'forward-backward-pass',
        plainMeaning: 'Ensures gradients carry a direct +1 term backward even if F(x) shrinks near zero.',
        analogy: 'A clear megaphone tube running from the top floor right down to the ground floor.',
        example: 'allows 100+ layer networks to train cleanly',
      },
      {
        term: 'Residual Correction',
        symbol: 'F(\\mathbf{x})',
        visual: 'boosting-residuals',
        plainMeaning: 'Forces each block to learn only the small tweak needed on top of the incoming signal.',
        analogy: 'Editing a draft with tiny red-pen tweaks rather than rewriting the book from scratch.',
        example: 'initialized small near identity mapping',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why did very deep plain CNNs perform WORSE even on training data?',
        tex: '\\text{degradation problem}',
        why: 'Pushing an exact identity signal through 50 nonlinear layers is surprisingly hard for gradient descent. Adding +x gives the network identity for free.',
      },
      {
        piece: 'Why does the +1 inside the derivative stop vanishing gradients?',
        tex: '1 + \\partial F/\\partial x',
        why: 'Even if ∂F/∂x is tiny (like 0.01), the gradient arriving from the loss still passes straight backward multiplied by 1 instead of decaying exponentially.',
      },
    ],
  },
  'rnn-lstm-gru': {
    terms: [
      {
        term: 'Cell State Conveyor Belt',
        symbol: 'c_t',
        visual: 'lstm-conveyor',
        plainMeaning: 'A straight-through additive memory track allowing distant words to travel forward almost untouched.',
        analogy: 'A quiet luggage belt moving straight across the airport while gates add or remove bags.',
        example: 'c_t = f_t ⊙ c_{t−1} + i_t ⊙ c̃_t',
      },
      {
        term: 'Forget & Input Gates',
        symbol: 'f_t,\\; i_t \\in (0, 1)',
        visual: 'sigmoid-scurve',
        plainMeaning: 'Soft sigmoid valves deciding what old facts to erase (0) or keep (1) and what new facts to write.',
        analogy: 'Highlighting important sentences while erasing scratch notes on a whiteboard.',
        example: 'f_t ≈ 0.99 remembers across 100 tokens',
      },
      {
        term: 'Vanishing Gradient Trap',
        symbol: 'W_h^T \\to 0',
        visual: 'chain-gears',
        plainMeaning: 'Repeatedly multiplying by weights below 1 causes early-sentence feedback to shrink to zero.',
        analogy: 'Whispering a secret down a line of 50 people until the end hears nothing.',
        example: '0.8⁵⁰ ≈ 0.000014',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why does adding to c_t beat multiplying h_{t−1}?',
        tex: '\\frac{\\partial c_t}{\\partial c_{t-1}} = f_t',
        why: 'When the forget gate sits near 1, gradients pass backward cleanly step after step with minimal shrinkage—just like a time-axis skip connection.',
      },
      {
        piece: 'Why do GRUs merge forget and input gates?',
        tex: '(1 - z_t)h_{t-1} + z_t\\tilde{h}_t',
        why: 'Using one tied update gate z_t cuts parameter count by ~25% while keeping the exact same blend between old memory and new candidate.',
      },
    ],
  },
  'transformer-attention-rope': {
    terms: [
      {
        term: 'Query, Key & Value (Q, K, V)',
        symbol: '\\mathbf{Q},\\mathbf{K},\\mathbf{V}',
        visual: 'qkv-library',
        plainMeaning: 'Q asks what context a word needs, K advertises what each word offers, and V delivers the actual meaning.',
        analogy: 'Searching a library: match your question (Q) to book spine labels (K), then read the pages (V).',
        example: 'scores shape [B, H, T, T]',
      },
      {
        term: 'Causal Mask',
        symbol: 'M_{ij} = -\\infty \\;(j>i)',
        visual: 'ssd-triangle',
        plainMeaning: 'Blocks every token from peeking at future words during autoregressive next-token training.',
        analogy: 'Reading a mystery novel with a bookmark hiding every line below the current sentence.',
        example: 'softmax(−∞) = exactly 0 attention',
      },
      {
        term: 'RoPE Position Rotation',
        symbol: 'R(\\theta_m)\\mathbf{q}_m',
        visual: 'correlation-tilt',
        plainMeaning: 'Spins Q and K vector pairs by token position so their dot product depends only on relative distance.',
        analogy: 'Two clock hands: the angle between them stays the same whether it’s 3:05 or 9:35.',
        example: 'depends purely on offset (m − n)',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why divide QKᵀ by √d_k before Softmax?',
        tex: '1 / \\sqrt{d_k}',
        why: 'As dimension d_k grows, random dot products grow in spread like √d_k. Unscaled huge numbers push Softmax into flat corners where gradients stall near zero.',
      },
      {
        piece: 'Why use multiple heads instead of one big head?',
        tex: 'h \\text{ heads}',
        why: 'One attention map blurs syntax, coreference, and tone together. Separate smaller heads specialize independently (e.g., head 1 tracks pronouns, head 2 tracks verbs).',
      },
    ],
  },

  // Stage 3 — Modern Vision & Hierarchical Transformers (2)
  'vision-transformer-vit': {
    terms: [
      {
        term: 'Image Patchification',
        symbol: 'P \\times P \\to \\mathbf{e}_i',
        visual: 'vit-tiles',
        plainMeaning: 'Slices an image into small non-overlapping squares and flattens each tile into one token vector.',
        analogy: 'Cutting a photograph into Scrabble tiles so a text Transformer can read it like a sentence.',
        example: '224×224 with 16×16 tiles → 196 tokens',
      },
      {
        term: 'CLS Summary Token',
        symbol: '[\\text{CLS}]',
        visual: 'qkv-library',
        plainMeaning: 'An extra blank token prepended to gather global information from every patch for classification.',
        analogy: 'A team captain listening to every teammate before giving the final answer.',
        example: 'output[0] feeds the class head',
      },
      {
        term: 'Quadratic Token Cost',
        symbol: 'O(N^2 d)',
        visual: 'sparse-blocks',
        plainMeaning: 'Every patch attends to every other patch, so doubling image width/height quadruples tokens and blows cost up 16×.',
        analogy: 'Every guest at a party shaking hands with every other guest.',
        example: 'N = 196 → 38,416 pairs',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why add learned position embeddings to patches?',
        tex: '\\mathbf{e}_i + \\mathbf{p}_i',
        why: 'Self-attention treats tokens like an unordered bag. Without position tags, scrambling the image tiles would produce the exact same predictions.',
      },
      {
        piece: 'Why does ViT need large datasets or augmentation?',
        tex: '\\text{less inductive bias}',
        why: 'CNNs assume edges and locality right from step 0. ViT must discover visual locality from scratch through data—rewarding it with flexibility at huge scale.',
      },
    ],
  },
  'swin-transformer': {
    terms: [
      {
        term: 'Window Attention (W-MSA)',
        symbol: 'M \\times M',
        visual: 'swin-shift',
        plainMeaning: 'Computes attention only inside small local tiles so cost grows linearly with pixels instead of exploding.',
        analogy: 'Neighbors chatting inside their own block instead of shouting across the whole city.',
        example: 'window M = 7 keeps pairs small and fixed',
      },
      {
        term: 'Shifted Windows (SW-MSA)',
        symbol: '\\text{cyclic shift } (M/2)',
        visual: 'swin-shift',
        plainMeaning: 'Shifts the window grid diagonally by half a tile on alternating layers to connect bordering patches.',
        analogy: 'Staggering bricks in a wall so every seam is bridged by the row above.',
        example: 'mask blocks unrelated wrapped corners',
      },
      {
        term: 'Patch Merging Hierarchy',
        symbol: '2\\times 2 \\to C\\times 2',
        visual: 'vit-tiles',
        plainMeaning: 'Stitches 4 neighboring patches together down each stage to shrink resolution while doubling detail channels.',
        analogy: 'Zooming out from bricks → rooms → entire buildings.',
        example: '56×56 → 28×28 → 14×14 → 7×7',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why use a cyclic shift + attention mask instead of padding?',
        tex: '\\text{same window batch shape}',
        why: 'Simply sliding windows leaves awkward partial edge boxes that slow GPUs down. Rolling the image keeps uniform M×M windows, while the mask zeroes out fake wrapped interactions.',
      },
      {
        piece: 'Why add relative position bias inside each window?',
        tex: '+\\,B_{ij}',
        why: 'Inside a local grid, whether patch j sits 1 step left or 2 steps down matters far more than its absolute page coordinates.',
      },
    ],
  },

  // Stage 4 — Generative Modeling (8)
  'vae-elbo-gan': {
    terms: [
      {
        term: 'Reparameterization Trick',
        symbol: 'z = \\mu + \\sigma \\odot \\varepsilon',
        visual: 'vae-reparam',
        plainMeaning: 'Moves randomness into a fixed noise input ε so gradients flow cleanly through μ and σ.',
        analogy: 'Rolling dice outside the machine and scaling the number inside with adjustable knobs.',
        example: 'ε ~ N(0, 1) independent of weights',
      },
      {
        term: 'ELBO Tradeoff',
        symbol: '\\text{Recon} - D_{\\mathrm{KL}}',
        visual: 'kl-subtraction',
        plainMeaning: 'Balances sharp reconstructions against keeping latent codes neatly packed near a bell curve.',
        analogy: 'Organizing photos tightly on shelves (KL) while still recognizing every picture (Recon).',
        example: 'smooth latent space lets you morph faces',
      },
      {
        term: 'GAN Minimax Duel',
        symbol: '\\min_G \\max_D V(D,G)',
        visual: 'kl-asymmetry',
        plainMeaning: 'Trains a forger (G) and a detective (D) against each other until fakes look indistinguishable.',
        analogy: 'An art forger and museum expert sharpening each other every round.',
        example: 'sharp samples, harder training balance',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why can’t you optimize exact log-likelihood directly in a VAE?',
        tex: '\\int p(x\\mid z)p(z)\\,dz',
        why: 'Summing over every possible latent code z is impossible. ELBO supplies a tractable lower bound that pushes true likelihood upward safely.',
      },
      {
        piece: 'Why do GANs look sharper than VAEs?',
        tex: '\\text{mode-seeking vs covering}',
        why: 'L2 reconstruction losses average blurry possibilities together, whereas a discriminator instantly flags blur as fake—forcing sharp edges.',
      },
    ],
  },
  'ddpm-diffusion': {
    terms: [
      {
        term: 'Forward Noising Process',
        symbol: 'q(\\mathbf{x}_t\\mid\\mathbf{x}_0)',
        visual: 'diffusion-denoise',
        plainMeaning: 'Mixes a clean image with growing Gaussian static over steps t until only pure noise remains.',
        analogy: 'Dropping ink into clear water until it blends into uniform gray haze.',
        example: 'jump straight to any step t via √ᾱ_t',
      },
      {
        term: 'Noise Prediction (ε̂)',
        symbol: '\\|\\varepsilon - \\varepsilon_\\theta(\\mathbf{x}_t, t)\\|^2',
        visual: 'diffusion-denoise',
        plainMeaning: 'Trains a network to spot exactly which static was added so subtracting a bit moves closer to clean data.',
        analogy: 'Hearing a noisy song and learning to isolate only the hiss so you can peel it away.',
        example: 'simple MSE loss on noise',
      },
      {
        term: 'Variance Schedule (β_t)',
        symbol: '\\bar{\\alpha}_t = \\prod (1-\\beta_s)',
        visual: 'warmup-cosine-curve',
        plainMeaning: 'Controls how quickly the original image dissolves into static across early vs late steps.',
        analogy: 'Gentle fog at first to keep fine texture, heavier fog later to erase coarse layout.',
        example: 'ᾱ_0 ≈ 1 (clean), ᾱ_T ≈ 0 (pure noise)',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why train with a closed-form shortcut to random step t?',
        tex: '\\sqrt{\\bar{\\alpha}_t}x_0 + \\sqrt{1-\\bar{\\alpha}_t}\\varepsilon',
        why: 'Running 1,000 tiny sequential noise steps every training batch would crawl. Because sums of Gaussians stay Gaussian, one line jumps straight to step t.',
      },
      {
        piece: 'Why predict noise ε instead of clean image x₀?',
        tex: '\\varepsilon \\sim \\mathcal{N}(0, I)',
        why: 'Noise always has clean unit scale across every timestep t, which keeps neural-network targets balanced and stabilizes sample quality.',
      },
    ],
  },
  'ddim-cfg': {
    terms: [
      {
        term: 'Deterministic DDIM Step',
        symbol: '\\sigma_t = 0',
        visual: 'straight-vs-curved',
        plainMeaning: 'Removes random jitter during reverse sampling so the same starting noise always glides to the same picture.',
        analogy: 'Walking down a smooth paved trail instead of taking random side-steps in the dark.',
        example: 'drops 1,000 steps down to 20–50 steps',
      },
      {
        term: 'Classifier-Free Guidance',
        symbol: '\\varepsilon_\\emptyset + w(\\varepsilon_c - \\varepsilon_\\emptyset)',
        visual: 'cfg-steer',
        plainMeaning: 'Extrapolates further in the direction that matches your text prompt relative to an empty prompt.',
        analogy: 'Turning the "prompt dial" past 100% to exaggerate what the caption asked for.',
        example: 'w = 7.5 gives crisp prompt adherence',
      },
      {
        term: 'Prompt-Dropout Training',
        symbol: 'p_{\\text{uncond}} \\approx 0.1',
        visual: 'cfg-steer',
        plainMeaning: 'Randomly blanks out text labels 10% of the time during training so one model learns both guided and unguided paths.',
        analogy: 'Practicing painting both with instructions and freestyle so you know what instructions add.',
        example: 'no separate classifier network needed',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why does pushing CFG weight w very high hurt images?',
        tex: 'w \\gg 10',
        why: 'Extrapolating too far beyond the learned data density exaggerates contrast and saturation, squeezing diverse natural samples into neon stereotypes.',
      },
      {
        piece: 'Why can DDIM skip intermediate timesteps safely?',
        tex: '\\text{non-Markovian ODE}',
        why: 'Because the underlying trajectory follows a smooth deterministic curve rather than a jagged random walk, taking larger strides stays close to the real path.',
      },
    ],
  },
  'latent-diffusion-dit': {
    terms: [
      {
        term: 'Latent Space Compression',
        symbol: '\\mathbf{z} = \\mathcal{E}(\\mathbf{x})',
        visual: 'jepa-latent',
        plainMeaning: 'Runs diffusion inside a smaller autoencoder representation instead of millions of raw RGB pixels.',
        analogy: 'Editing a compact architectural blueprint before painting the full billboard.',
        example: '512×512×3 image → 64×64×4 latent',
      },
      {
        term: 'Diffusion Transformer (DiT)',
        symbol: '\\text{patchify}(\\mathbf{z})',
        visual: 'vit-tiles',
        plainMeaning: 'Swaps the convolutional U-Net for a standard Transformer reading latent patches as tokens.',
        analogy: 'Letting the same architecture that powers LLMs generate high-resolution art.',
        example: 'scales cleanly with model size & FLOPs',
      },
      {
        term: 'adaLN-Zero Gate',
        symbol: '\\alpha(t, c)\\cdot\\text{Attn}',
        visual: 'ssm-valve',
        plainMeaning: 'Modulates layer scale/shift from timestep & prompt, initializing the residual gate α at exact zero.',
        analogy: 'Every new block starts quietly turned off as a safe copy and fades in gently as it learns.',
        example: 'zero-init gate speeds early convergence',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why skip diffusing raw pixels directly?',
        tex: '48\\times \\text{ fewer values}',
        why: 'Most pixel-level entropy is invisible high-frequency detail humans barely notice. Removing it first focuses every compute cycle on real composition and semantics.',
      },
      {
        piece: 'Why initialize adaLN-Zero gates at zero?',
        tex: '\\alpha = 0 \\implies y = x',
        why: 'At step 0 every Transformer block acts like a clean identity skip connection, preventing noisy early gradients in deep DiT stacks.',
      },
    ],
  },
  'flow-matching-rectified-flow': {
    terms: [
      {
        term: 'Straight-Line Path',
        symbol: '\\mathbf{x}_t = (1-t)\\mathbf{x}_0 + t\\mathbf{x}_1',
        visual: 'straight-vs-curved',
        plainMeaning: 'Connects starting noise x₀ directly to clean data x₁ with a straight ruler instead of a winding detour.',
        analogy: 'Flying direct city-to-city instead of zig-zagging through five layovers.',
        example: 't = 0 (noise) → t = 1 (data)',
      },
      {
        term: 'Velocity Field (v_θ)',
        symbol: '\\mathbf{v}^* = \\mathbf{x}_1 - \\mathbf{x}_0',
        visual: 'vector-arrow',
        plainMeaning: 'Trains a neural network to predict the constant arrow pointing from noise straight toward data.',
        analogy: 'Painting wind arrows across a map so a paper plane glides right to the target.',
        example: 'loss = ‖v_θ(x_t, t) − (x₁ − x₀)‖²',
      },
      {
        term: 'Euler Step Drift',
        symbol: '\\mathbf{x}_{t+\\Delta t} = \\mathbf{x}_t + \\Delta t\\,\\mathbf{v}_\\theta',
        visual: 'straight-vs-curved',
        plainMeaning: 'Curved paths force tiny steps to avoid cutting corners; straight paths stay accurate with few steps.',
        analogy: 'Walking straight down a hallway takes one big stride; winding mazes need careful turns.',
        example: 'often crisp in 4–20 NFE steps',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why can you regress conditional velocity even though paths cross?',
        tex: '\\mathbb{E}[x_1 - x_0 \\mid x_t]',
        why: 'Minimizing squared error automatically learns the average velocity at every crossing point—which gives a smooth, valid marginal transport field without ever computing it explicitly.',
      },
      {
        piece: 'Why does Reflow straighten paths even further?',
        tex: '\\text{couple } (x_0, \\hat{x}_1)',
        why: 'Pairing noise directly with the generated sample removes random crossings, straightening trajectories so 1–2 Euler steps stay accurate.',
      },
    ],
  },
  meanflow: {
    terms: [
      {
        term: 'Instantaneous vs Average Velocity',
        symbol: 'v(z_t, t) \\;\\text{vs}\\; u(z_t, r, t)',
        visual: 'one-step-jump',
        plainMeaning: 'v gives your speedometer reading right now; u gives the average speed from start time t straight to end time r.',
        analogy: 'Cruising speed around curves vs the straight-line speed connecting start and destination.',
        example: 'u(z_1, 0, 1) jumps noise → image in 1 step',
      },
      {
        term: 'MeanFlow Identity',
        symbol: 'u = v - (t-r)\\frac{du}{dt}',
        visual: 'slope-tangent',
        plainMeaning: 'Links average velocity directly to instantaneous velocity and its total derivative along the path.',
        analogy: 'Checking your average trip speed using your current speed plus how fast it changes.',
        example: 'computed via JVP inside one forward pass',
      },
      {
        term: 'One-Step Sampling (1-NFE)',
        symbol: 'z_0 = z_1 - u(z_1, 0, 1)',
        visual: 'one-step-jump',
        plainMeaning: 'Replaces a 50-step iterative denoising loop with a single neural-network evaluation.',
        analogy: 'Teleporting directly across the river instead of hopping across 50 stepping stones.',
        example: '50× fewer forward passes at inference',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why stop gradients on the target u?',
        tex: '\\text{sg}(v - (t-r)\\dot{u})',
        why: 'The MeanFlow identity uses u on both sides. Stopping gradients on the target side stabilizes training just like bootstrapping in reinforcement learning.',
      },
      {
        piece: 'Why avoid separate distillation?',
        tex: '\\text{train from scratch}',
        why: 'Classic consistency distillation first trains a slow teacher model, then copies it. MeanFlow learns the average field directly in one unified run.',
      },
    ],
  },
  'swin-dit': {
    terms: [
      {
        term: 'Pseudo Shifted Window (PSWA)',
        symbol: '\\text{PSWA}',
        visual: 'swin-shift',
        plainMeaning: 'Connects neighboring diffusion windows cheaply without rigid masked cyclic padding overhead.',
        analogy: 'Overlapping camera shots slightly so edges stitch together seamlessly.',
        example: 'cuts attention cost at high resolution',
      },
      {
        term: 'Channel Coverage (PCCA)',
        symbol: 'C_{\\text{local}}, C_{\\text{global}}',
        visual: 'low-rank-layers',
        plainMeaning: 'Allocates channels progressively so early layers focus on local texture and deeper layers coordinate layout.',
        analogy: 'Giving sketch artists wide vision and detail inkers fine magnifying glasses.',
        example: 'balances speed with global coherence',
      },
      {
        term: 'High-Res DiT Scaling',
        symbol: 'O(N M^2 d)',
        visual: 'sparse-blocks',
        plainMeaning: 'Prevents full global attention from exploding when generating sharp megapixel images.',
        analogy: 'Reading a huge map sector by sector while sharing a compact overview strip.',
        example: 'much lower FLOPs than vanilla DiT',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why do plain DiTs slow down badly at high resolution?',
        tex: 'N^2 \\text{ attention pairs}',
        why: 'Going from 512² to 1024² multiplies latent tokens by 4× and attention compute by 16×—windowed mixing tames that jump.',
      },
      {
        piece: 'Why do early denoising steps care more about global layout?',
        tex: 't \\approx 1 \\to t \\approx 0',
        why: 'Pure noise contains no texture yet, only rough silhouettes. Balancing local and global channels aligns with what diffusion builds at each stage.',
      },
    ],
  },
  'llada-language-diffusion': {
    terms: [
      {
        term: 'Masked Token Diffusion',
        symbol: '[\\text{MASK}] \\to w_i',
        visual: 'mask-unmask',
        plainMeaning: 'Starts from a blank sequence of masks and iteratively reveals words everywhere in parallel.',
        analogy: 'Solving a crossword puzzle by filling in the easiest clues across the whole grid first.',
        example: '"The [?] sat [?]" → "The cat sat down"',
      },
      {
        term: 'Bidirectional Context',
        symbol: 'P(x_i \\mid x_{\\text{unmasked}})',
        visual: 'qkv-library',
        plainMeaning: 'Every blank slot reads clues from both earlier AND later words simultaneously.',
        analogy: 'Guessing a missing word in the middle of a sentence by reading the whole sentence first.',
        example: 'no left-to-right causal blindfold',
      },
      {
        term: 'Sparse MoE Diffusion (LLaDA-MoE)',
        symbol: '\\text{Top-}k \\text{ experts}',
        visual: 'sparse-blocks',
        plainMeaning: 'Routes each masked position to only a couple of specialized expert networks for fast scaling.',
        analogy: 'Sending math blanks to a math tutor and grammar blanks to an editor.',
        example: 'large total params, low active FLOPs',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why sample a random masking fraction t ∈ [0, 1] during training?',
        tex: '\\frac{1}{t}\\sum_{i\\in\\text{masked}} -\\log p_\\theta(x_i)',
        why: 'Random ratios teach the model every difficulty level—from drafting sentences out of total blanks (t = 1) to polishing one last word (t ≈ 0).',
      },
      {
        piece: 'Why does reversing text order become easier?',
        tex: '\\text{no causal bottleneck}',
        why: 'Left-to-right LLMs struggle on tasks needing future anchors; bidirectional masks naturally look both ways.',
      },
    ],
  },

  // Stage 5 — Efficient Sequence, Memory & Alternative Backbones (8)
  'lora-sparse-moe': {
    terms: [
      {
        term: 'LoRA Low-Rank Adapter',
        symbol: 'W + \\frac{\\alpha}{r}BA',
        visual: 'lora-skinny',
        plainMeaning: 'Freezes giant base weights W and learns only two skinny matrices whose product captures the fine-tuning tweak.',
        analogy: 'Putting a thin sticky note of edits on a textbook instead of reprinting all 800 pages.',
        example: '4096×4096 (16M) → rank 8 (65K params)',
      },
      {
        term: 'Top-k Expert Router (MoE)',
        symbol: '\\text{TopK}(G(x), k)',
        visual: 'sparse-blocks',
        plainMeaning: 'A tiny gate scores several FFN experts per token and wakes up only the top k (often 1 or 2).',
        analogy: 'A hospital front desk sending each patient directly to the right specialist.',
        example: '8 experts, k = 2 keeps inference fast',
      },
      {
        term: 'Load-Balancing Loss',
        symbol: '\\mathcal{L}_{\\text{aux}}',
        visual: 'entropy-wheel',
        plainMeaning: 'Encourages the router to spread tokens evenly so one expert doesn’t do all the work while others sit idle.',
        analogy: 'Opening all supermarket checkout lanes evenly to prevent one giant queue.',
        example: 'prevents router collapse onto 1 expert',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why initialize LoRA matrix B to zero and A to random noise?',
        tex: 'B = 0 \\implies BA = 0',
        why: 'At step 0, adding BA changes the pretrained model by exact zero—preserving all original knowledge while allowing smooth gradients into A immediately.',
      },
      {
        piece: 'Why scale LoRA updates by α / r?',
        tex: '\\Delta W = \\frac{\\alpha}{r}BA',
        why: 'Normalizing by rank r keeps the update size consistent when you experiment with wider or narrower ranks without re-tuning the learning rate.',
      },
    ],
  },
  'mamba-ssm': {
    terms: [
      {
        term: 'Fixed-Size Hidden State',
        symbol: '\\mathbf{h}_t = \\bar{A}_t\\mathbf{h}_{t-1} + \\bar{B}_t x_t',
        visual: 'ssm-valve',
        plainMeaning: 'Updates a compact rolling summary vector token by token so inference memory stays constant no matter how long the prompt is.',
        analogy: 'Taking short margin notes while reading a novel instead of photocopying every past page.',
        example: 'O(T) linear time & O(1) decode cache',
      },
      {
        term: 'Selective Valve (Δ, B, C)',
        symbol: '\\Delta(x_t), B(x_t), C(x_t)',
        visual: 'ssm-valve',
        plainMeaning: 'Lets the current input token decide whether to remember tightly, reset memory, or skim right past filler.',
        analogy: 'Pressing Record during key plot twists and Pause during ads.',
        example: 'fixes content-blind older linear SSMs',
      },
      {
        term: 'Parallel Associative Scan',
        symbol: '\\text{prefix scan}',
        visual: 'ssd-triangle',
        plainMeaning: 'Because state updates combine associatively, GPUs can train all tokens in parallel instead of looping slowly.',
        analogy: 'Adding a long list of numbers in pairs at once like a tournament bracket.',
        example: 'fast training + tiny inference memory',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why make Δ, B, and C depend on the input x_t?',
        tex: '\\text{selectivity}',
        why: 'Fixed-parameter SSMs act like rigid blurs that forget exact keywords equally. Input-dependent gating lets Mamba copy important IDs accurately across thousands of tokens.',
      },
      {
        piece: 'Why does Transformer KV cache grow while Mamba doesn’t?',
        tex: 'O(T) \\;\\text{vs}\\; O(1)',
        why: 'Attention stores a separate key and value vector for every past word; Mamba compresses the entire history inside one fixed-size state matrix.',
      },
    ],
  },
  'mamba-2-ssd': {
    terms: [
      {
        term: 'Structured State Space Duality',
        symbol: 'Y = (L \\circ CB^\\top)X',
        visual: 'ssd-triangle',
        plainMeaning: 'Proves that scalar-decay SSMs and causally masked linear attention are mathematically the exact same object.',
        analogy: 'Two maps of the same subway: one shows step-by-step rides, the other shows all direct routes.',
        example: 'semiseparable matrix view',
      },
      {
        term: 'Chunked Tensor-Core Compute',
        symbol: 'Q \\times Q \\text{ chunks}',
        visual: 'vit-tiles',
        plainMeaning: 'Splits long sequences into small square tiles so GPUs can run blistering matrix multiplications inside each chunk.',
        analogy: 'Packing loose marbles into trays before loading them onto the truck.',
        example: '2–8× faster training than pure scans',
      },
      {
        term: 'Multi-Head Scalar Decay',
        symbol: 'a_t \\in (0, 1)',
        visual: 'ssm-valve',
        plainMeaning: 'Replaces diagonal matrix decay per dimension with a single shared decay scalar per head, unlocking matrix-multiply form.',
        analogy: 'Adjusting one room dimmer switch instead of 64 individual bulb sliders.',
        example: 'enables bigger state dimensions (e.g. 128)',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why restrict A_t to a scalar times identity?',
        tex: 'A_t = a_t I',
        why: 'A shared decay pulls seamlessly out into a triangular mask matrix L, letting the inner product CBᵀ run directly on fast GPU matmul hardware.',
      },
      {
        piece: 'Why combine intra-chunk attention with inter-chunk recurrence?',
        tex: '\\text{hybrid SSD}',
        why: 'Short chunks run fast via matmuls while the tiny state passing between chunks keeps total memory strictly linear.',
      },
    ],
  },
  'gated-deltanet': {
    terms: [
      {
        term: 'Delta Overwrite Rule',
        symbol: 'S_t = \\alpha_t S_{t-1} + \\beta_t (v_t - S_{t-1}k_t)k_t^\\top',
        visual: 'delta-overwrite',
        plainMeaning: 'Reads out what memory currently says for key k, subtracts it, and writes only the corrected difference.',
        analogy: 'Erasing the old phone number on a sticky note before writing the new one.',
        example: 'stops old and new facts from smearing',
      },
      {
        term: 'Decay Gate (α_t)',
        symbol: '\\alpha_t \\in (0, 1)',
        visual: 'ssm-valve',
        plainMeaning: 'Lets the model rapidly clear stale context when topics shift completely.',
        analogy: 'Wiping a dusty chalkboard clean before starting the next chapter.',
        example: 'α = 0 resets memory immediately',
      },
      {
        term: 'Write Strength (β_t)',
        symbol: '\\beta_t \\in (0, 1)',
        visual: 'adaptive-scale',
        plainMeaning: 'Acts like a tiny live learning rate deciding how firmly to apply the overwrite edit.',
        analogy: 'Penciling a guess lightly (small β) vs writing a confirmed fact in ink (large β).',
        example: 'β = 1 fully swaps old value for v_t',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why does plain additive memory (S + vkᵀ) struggle with updates?',
        tex: 'v_{\\text{old}} + v_{\\text{new}}',
        why: 'Adding directly onto the same key averages conflicting facts together. Subtracting the existing lookup S·k first targets the exact entry being corrected.',
      },
      {
        piece: 'Why pair decay α with the delta rule?',
        tex: '\\text{global reset + local edit}',
        why: 'Delta edits swap one key cleanly; decay frees capacity across the whole memory matrix when old scenes finish.',
      },
    ],
  },
  'mamba-3': {
    terms: [
      {
        term: 'Exponential-Trapezoidal Step',
        symbol: '\\frac{1}{2}(f_{t-1}+f_t)',
        visual: 'slope-tangent',
        plainMeaning: 'Blends both endpoints of a step instead of only one edge, tracking curved dynamics more accurately.',
        analogy: 'Estimating road slope from both your front and rear wheels rather than just the bumper.',
        example: 'higher accuracy at larger step sizes',
      },
      {
        term: 'Complex / Rotary State Pairs',
        symbol: 'e^{i\\theta_t} h_{t-1}',
        visual: 'correlation-tilt',
        plainMeaning: 'Rotates state pairs gently each tick so the model keeps track of timing, oscillation, and relative order.',
        analogy: 'A smoothly spinning compass storing both strength and phase angle.',
        example: 'connects SSM states directly to RoPE',
      },
      {
        term: 'MIMO State Updates',
        symbol: 'r \\text{ inputs/outputs}',
        visual: 'low-rank-layers',
        plainMeaning: 'Updates multiple interacting lanes per step so GPU cores stay busy during token-by-token decoding.',
        analogy: 'Carrying four boxes per trip instead of walking back and forth one box at a time.',
        example: 'better hardware utilization at decode time',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why do real-only positive decays struggle on periodic patterns?',
        tex: 'a_t > 0 \\text{ only forgets}',
        why: 'Pure real scaling can only shrink signals down. Rotating pairs in 2D (complex numbers) preserves wave energy so order and cycles stay crisp.',
      },
      {
        piece: 'Why does MIMO matter for single-token generation?',
        tex: '\\text{arithmetic intensity}',
        why: 'Decoding is bottlenecked by moving weights out of GPU memory. Packing small matrix products per step extracts far more work per byte read.',
      },
    ],
  },
  'titans-test-time-memory': {
    terms: [
      {
        term: 'Surprise Metric',
        symbol: '\\|\\nabla \\ell(M; x_t)\\|',
        visual: 'surprise-memory',
        plainMeaning: 'Measures how badly the current memory fails to predict token x_t—high error signals something worth saving.',
        analogy: 'Remembering a plot twist vividly while forgetting ten boring highway miles.',
        example: 'small gradient → skip storing filler',
      },
      {
        term: 'Test-Time Neural Memory',
        symbol: 'M_t = M_{t-1} + S_t',
        visual: 'delta-overwrite',
        plainMeaning: 'Treats long-term memory as a small neural net that keeps learning on the fly while reading a document.',
        analogy: 'Taking live notes and revising your mental map mid-conversation.',
        example: 'uses momentum to catch surrounding context',
      },
      {
        term: 'Adaptive Forgetting Gate',
        symbol: '(1 - \\alpha_t)M_{t-1}',
        visual: 'ssm-valve',
        plainMeaning: 'Gently decays stale associations so finite memory never clogs up on ultra-long sequences.',
        analogy: 'Archiving last year’s grocery lists to keep desk space clear for today.',
        example: 'pairs cleanly with short-window attention',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why add momentum to surprise-based updates?',
        tex: 'S_t = \\eta S_{t-1} - \\theta\\nabla\\ell',
        why: 'A surprising headline is often followed by useful details. Momentum keeps writing those follow-up tokens smoothly even if they look less shocking individually.',
      },
      {
        piece: 'Why pair neural memory with standard short attention?',
        tex: '\\text{short exact + long soft}',
        why: 'Short local attention gives razor-sharp exact lookups nearby, while test-time neural memory carries fuzzy long-range history across millions of tokens.',
      },
    ],
  },
  'native-sparse-attention': {
    terms: [
      {
        term: 'Compressed Summary Branch',
        symbol: '\\text{pool}(\\text{block})',
        visual: 'sparse-blocks',
        plainMeaning: 'Squeezes whole chunks of past tokens into single summary tokens for cheap bird’s-eye scanning.',
        analogy: 'Reading chapter titles first before diving into detailed paragraphs.',
        example: '1 summary represents 32 raw tokens',
      },
      {
        term: 'Top-k Selected Blocks',
        symbol: '\\text{top-}k \\text{ blocks}',
        visual: 'sparse-blocks',
        plainMeaning: 'Pulls full raw detail only from the few contiguous blocks scoring highest relevance.',
        analogy: 'Flipping straight to the 3 most helpful textbook pages instead of rereading all 500.',
        example: 'contiguous memory reads run fast on GPUs',
      },
      {
        term: 'Local Sliding Window',
        symbol: '\\text{last } W \\text{ tokens}',
        visual: 'conv-sliding',
        plainMeaning: 'Always attends densely to the most recent words so grammar and phrasing stay exact.',
        analogy: 'Keeping the current paragraph right on your desk at all times.',
        example: 'blends compressed + selected + local',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why train sparsity natively instead of pruning later?',
        tex: '\\text{end-to-end learned}',
        why: 'Models trained dense rely on diffuse clues and lose quality when pruned abruptly. Training sparse from day one teaches layers to pack info sharply into key blocks.',
      },
      {
        piece: 'Why select whole blocks instead of scattered single tokens?',
        tex: '\\text{hardware alignment}',
        why: 'GPUs load memory in wide contiguous stripes. Skipping individual random tokens still wastes bandwidth fetching neighboring unused bytes.',
      },
    ],
  },
  'kan-bspline': {
    terms: [
      {
        term: 'Learnable Edge Curve',
        symbol: '\\phi(x) = w(b(x)+\\text{spline}(x))',
        visual: 'spline-hills',
        plainMeaning: 'Places a custom bendable 1D function on every connection instead of just multiplying by a flat weight.',
        analogy: 'Replacing rigid straight pipes with flexible rubber hoses shaped directly to the flow.',
        example: 'nodes simply add incoming curves',
      },
      {
        term: 'B-Spline Control Points',
        symbol: 'c_i B_{i,k}(x)',
        visual: 'spline-hills',
        plainMeaning: 'Moving one handle tweaks only its local neighborhood without disturbing the rest of the curve.',
        analogy: 'Shaping a wire by nudging one thumbtack along its length.',
        example: 'smooth piecewise cubic polynomials',
      },
      {
        term: 'Partition of Unity',
        symbol: '\\sum_i B_{i,k}(x) = 1',
        visual: 'entropy-wheel',
        plainMeaning: 'At any input x, active basis bumps always sum to exactly 1 so curves stay balanced and predictable.',
        analogy: 'Blending overlapping spotlight intensities so brightness never dips accidentally.',
        example: 'basis weights act like smooth averages',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why keep a smooth base function b(x) = SiLU(x) alongside the spline?',
        tex: 'b(x) + \\text{spline}(x)',
        why: 'B-splines shine inside a bounded grid [a, b] but go flat outside it. Adding a global residual base curve b(x) keeps gradients flowing if inputs stray outside the grid.',
      },
      {
        piece: 'Why do KANs often reveal simpler physics formulas?',
        tex: '\\text{visual 1D edges}',
        why: 'Because every learned edge is a plain 1D curve you can plot directly, spotting sin(x), x², or exp(x) becomes easy by eye.',
      },
    ],
  },

  // Stage 6 — World Models, Reasoning RL & Frontier (3)
  'jepa-vjepa-2': {
    terms: [
      {
        term: 'Latent-Space Prediction',
        symbol: '\\|\\hat{s}_y - \\text{sg}(s_y)\\|_1',
        visual: 'jepa-latent',
        plainMeaning: 'Predicts the abstract meaning of a hidden video region instead of reconstructing every raw pixel.',
        analogy: 'Predicting "a ball bounces left" without drawing every single blade of grass.',
        example: 'ignores unpredictable camera noise',
      },
      {
        term: 'EMA Target Encoder',
        symbol: '\\bar{\\theta} \\leftarrow m\\bar{\\theta}+(1-m)\\theta',
        visual: 'momentum-ball',
        plainMeaning: 'Provides a slow-moving, stable teacher representation so the predictor never collapses to trivial constants.',
        analogy: 'Checking your progress against a calm moving benchmark rather than chasing your own shadow.',
        example: 'stop-gradient blocks collapse shortcuts',
      },
      {
        term: 'World-Model Planning',
        symbol: 's_{t+1} = P(s_t, a_t)',
        visual: 'jepa-latent',
        plainMeaning: 'Imagines future latent states for candidate actions so robots pick good moves before acting.',
        analogy: 'Thinking three chess moves ahead in your head before touching a piece.',
        example: 'V-JEPA 2 simulates outcomes in latent space',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why avoid pixel-level reconstruction losses?',
        tex: '\\text{unpredictable detail}',
        why: 'Leaves rustling and water ripples are nearly impossible to forecast pixel by pixel. Predicting pixels wastes huge model capacity memorizing meaningless texture.',
      },
      {
        piece: 'Why use stop-gradient + EMA on the target encoder?',
        tex: '\\text{prevent collapse}',
        why: 'If both encoders trained freely together, they could map every video frame to [0, 0, 0] and score zero loss effortlessly. Freezing targets asymmetrically stops that shortcut.',
      },
    ],
  },
  'grpo-reasoning-rl': {
    terms: [
      {
        term: 'Group Rollout Sampler',
        symbol: '\\{o_1, \\dots, o_G\\}',
        visual: 'grpo-group',
        plainMeaning: 'Generates G candidate answers to the same prompt and scores each one using verifiable reward checks.',
        analogy: 'Asking 8 study partners to solve one math problem and grading all 8 sheets together.',
        example: 'right math answer = 1, wrong = 0',
      },
      {
        term: 'Normalized Group Advantage',
        symbol: 'A_i = \\frac{r_i - \\mu_G}{\\sigma_G}',
        visual: 'grpo-group',
        plainMeaning: 'Compares each answer against its group average—no separate value/critic neural network required.',
        analogy: 'Grading on a quick curve among those 8 attempts: above average gets boosted (+), below drops (−).',
        example: '[1,1,0,0] → [+1, +1, −1, −1]',
      },
      {
        term: 'Clip + KL Safety Leash',
        symbol: '\\text{clip}(r,\\;1\\pm\\epsilon) - \\beta D_{\\mathrm{KL}}',
        visual: 'kl-subtraction',
        plainMeaning: 'Caps how aggressively one update can change token odds and keeps the model anchored near its base fluency.',
        analogy: 'Taking steady learning steps while tethered gently so you never wander off a cliff.',
        example: 'typical clip ε = 0.2',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why does skipping the critic network save so much GPU memory?',
        tex: '50\\% \\text{ less model state}',
        why: 'Classic PPO keeps a second full-size LLM alive just to guess expected rewards. GRPO replaces that costly neural guess with the simple mean and std of the sampled group.',
      },
      {
        piece: 'Why subtract μ_G instead of reinforcing every positive reward?',
        tex: '\\mathbb{E}[A_i] = 0',
        why: 'If all 8 attempts earn 1/1, none is specially informative (advantage 0). Centering keeps updates focused strictly on prompts that distinguish better reasoning from worse.',
      },
    ],
  },
  'frontier-papers-queue': {
    terms: [
      {
        term: 'Bottleneck Diagnosis',
        symbol: '\\text{parent vs delta}',
        visual: 'forward-backward-pass',
        plainMeaning: 'Reads every new paper by pinpointing the exact wall the previous model hit (memory, speed, or quality).',
        analogy: 'Before admiring a new engine part, ask what broke on last year’s car.',
        example: 'Attention O(T²) → sparse / state-space',
      },
      {
        term: 'Tensor-Shape Audit',
        symbol: '[B, T, C]',
        visual: 'low-rank-layers',
        plainMeaning: 'Tracks exact input/output dimensions through every equation to make sure no hidden cost sneaks in.',
        analogy: 'Checking box sizes before loading a delivery van.',
        example: 'verify FLOPs & KV cache side by side',
      },
      {
        term: 'Scaling & Ablation Check',
        symbol: '\\Delta \\text{score}',
        visual: 'bias-variance-u',
        plainMeaning: 'Separates genuine architecture breakthroughs from gains caused purely by extra data or training steps.',
        analogy: 'Comparing two runners wearing the same shoes on the exact same track.',
        example: 'match FLOPs & dataset budget fairly',
      },
    ],
    theoryWhy: [
      {
        piece: 'Why track exact paper versions & dates?',
        tex: '\\text{arXiv v1 vs v2}',
        why: 'Frontier preprints regularly refine proofs, fix typos, or update benchmark tables between revisions. Reading with version awareness prevents relying on stale numbers.',
      },
      {
        piece: 'Why tie every new paper back to Core Math?',
        tex: '\\text{SVD, KL, Autograd}',
        why: 'Even brand-new architectures reuse the exact same building blocks: projections, entropy/KL losses, chain-rule updates, and stability gates.',
      },
    ],
  },
};
