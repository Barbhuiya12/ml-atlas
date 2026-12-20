import type { ChapterSpec } from '../../types/chapter';

export const STAGE1_CHAPTERS: Record<string, ChapterSpec> = {
  'bias-variance-ols': {
    slug: 'bias-variance-ols',
    labId: 'ols',
    storyHeading: 'Finding the best curve without memorizing noise',
    storyParagraphs: [
      'Suppose you plot house sizes against prices. A ruler-straight line (low flexibility) misses the natural curve — that error is called bias (underfitting). A super-wiggly polynomial hits every single dot perfectly, including random flukes — that error is called variance (overfitting).',
      'Ordinary Least Squares (OLS) chooses weights that minimize the total squared vertical gaps (orange lines). Mathematically, it drops the shortest shadow (orthogonal projection) from the real answers onto the space of curves your model can draw.',
    ],
    mathFlow: [
      { step: 'Features', formula: '\\mathbf{X}', shape: '[N, d]', note: 'Input table of clues' },
      { step: 'Guess', formula: '\\hat{\\mathbf{y}} = \\mathbf{X}\\mathbf{w}', shape: '[N]', note: 'Weighted sum guess' },
      { step: 'Error', formula: '\\|\\mathbf{y} - \\hat{\\mathbf{y}}\\|_2^2', shape: 'scalar', note: 'Squared vertical gaps' },
      { step: 'Best w', formula: '(\\mathbf{X}^\\top\\mathbf{X})^{-1}\\mathbf{X}^\\top\\mathbf{y}', shape: '[d]', note: 'Exact lowest point' },
    ],
    tryThis: [
      'Set Curve flexibility to 1 — watch the straight line miss the curved green trend (high bias).',
      'Slide up to 7 — watch training error hit ~0 while true-curve error jumps way up (overfitting)!',
      'Keep flexibility at 2 with moderate noise to hit the sweet spot.',
    ],
    keyEquations: [
      { label: 'OLS Normal Equation', tex: '\\mathbf{w}^* = (\\mathbf{X}^\\top \\mathbf{X})^{-1}\\mathbf{X}^\\top \\mathbf{y}' },
      { label: 'Bias-Variance Decomposition', tex: '\\mathbb{E}[(y - \\hat{f}(x))^2] = \\mathrm{Bias}^2 + \\mathrm{Variance} + \\sigma_{\\text{noise}}^2' },
    ],
    formulaRows: [
      { symbol: '\\mathbf{X}', meaning: 'Input clues matrix (one row per example)', example: '[9, 3]' },
      { symbol: '\\mathbf{w}', meaning: 'Weights controlling slope & bend', example: '[-0.2, -0.3, 0.9]' },
      { symbol: '\\mathrm{Bias}^2', meaning: 'Error from a model too simple to bend', example: 'degree 1 line' },
      { symbol: '\\mathrm{Variance}', meaning: 'Error from chasing random noise', example: 'degree 7 wiggle' },
    ],
    workedExample: {
      title: 'Math by Hand: Fitting a tiny 2-point line & checking squared error',
      subtitle: 'Points (1, 3) and (2, 5)',
      steps: [
        { label: 'Try guess w = 1 (y = 1·x)', detail: 'Predictions are 1 and 2. Gaps: (3−1)=2, (5−2)=3. Squared error = 4 + 9 = 13.' },
        { label: 'Try guess y = 2x + 1', detail: 'Predictions are 3 and 5. Gaps: 0 and 0. Squared error = 0!' },
        { label: 'Average error check', detail: 'Noise can never be reduced to zero on messy real data — that floor is the irreducible noise term σ².' },
      ],
      takeaway: 'Squared error punishes big misses extra hard and always creates one clean U-shaped bowl with a single best answer.',
    },
    proof: {
      title: 'Why the normal equation is the exact minimum',
      subtitle: 'Setting the slope of the squared error to zero',
      body: 'Differentiating L(w) = ‖y − Xw‖² with respect to w gives −2Xᵀ(y − Xw) = 0. Solving immediately gives XᵀXw = Xᵀy — meaning the leftover errors are perpendicular to every feature column!',
      tex: '\\mathbf{X}^\\top (\\mathbf{y} - \\mathbf{X}\\mathbf{w}^*) = \\mathbf{0}',
    },
    quiz: [
      {
        prompt: 'A model gets 0.01 error on training data and 0.85 error on unseen test data. What is happening?',
        options: ['Underfitting (high bias)', 'Overfitting (high variance)', 'Perfect generalization', 'Zero noise'],
        answerIndex: 1,
        explanation: 'Memorizing training points gives tiny train error but terrible test error — classic high variance.',
      },
      {
        prompt: 'What does Bias represent in the bias-variance tradeoff?',
        options: ['Random jitter in the sensor', 'A model that is too simple to capture the true pattern', 'Too many parameters', 'Slow hardware'],
        answerIndex: 1,
        explanation: 'High bias happens when a stiff model (like a straight line on a curved dataset) consistently misses the true shape.',
      },
      {
        prompt: 'Which matrix guarantees a unique lowest point when minimizing squared error?',
        options: ['XᵀX being invertible', 'All y values being negative', 'Having degree = 100', 'Setting learning rate to 10'],
        answerIndex: 0,
        explanation: 'When columns of X are independent, XᵀX is positive definite and invertible, giving one clean global minimum.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Eyeballing trends on a chart fails completely when you have 50 features.',
      keyInnovation: 'Closed-form orthogonal projection finds the exact best linear fit in one step.',
      applications: ['Forecasting sales & energy use', 'Baseline models in science', 'Understanding every overfitting problem in AI'],
      pitfalls: ['Sensitive to extreme outliers (squaring magnifies big errors)', 'Fails when features are exact copies of each other'],
    },
    codeFilename: 'bias_variance_ols.py',
    codePy: `import torch\n\ndef fit_ols(X: torch.Tensor, y: torch.Tensor) -> torch.Tensor:\n    # X: [N, D], y: [N] -> w: [D]\n    # Exact least-squares solve (uses QR/SVD internally for stability)\n    return torch.linalg.lstsq(X, y).solution\n`,
  },

  'ridge-lasso-elastic-net': {
    slug: 'ridge-lasso-elastic-net',
    labId: 'regularization',
    storyHeading: 'Putting a speed limit on weights (Circles vs Diamonds)',
    storyParagraphs: [
      'When a model has too many features, unregularized OLS can assign huge cancelling weights (+1000 on one feature, −999 on another). Regularization adds a small penalty for big weights so the model stays calm and simple.',
      'Why does Lasso (L1) set useless features to exact ZERO while Ridge (L2) only shrinks them? Look at the shapes in the lab: Ridge draws a smooth round circle, while Lasso draws a sharp-cornered diamond. The expanding error rings almost always bump into a diamond corner right on an axis!',
    ],
    mathFlow: [
      { step: 'Fit error', formula: '\\|\\mathbf{y} - \\mathbf{X}\\mathbf{w}\\|_2^2', note: 'Match the training dots' },
      { step: 'Penalty', formula: '+ \\lambda \\|\\mathbf{w}\\|_p^p', note: 'Circle (L2) or diamond (L1)' },
      { step: 'Balance', formula: '\\text{min}', note: 'Keep error & weights small' },
      { step: 'Result', formula: '\\mathbf{w}^*_{\\text{reg}}', shape: '[d]', note: 'Simpler, safer model' },
    ],
    tryThis: [
      'Pick Lasso (L1) and slide Penalty strength (λ) past 0.5 — watch w₂ snap to exact 0.00!',
      'Switch to Ridge (L2) at the same λ — both weights shrink smoothly, neither reaches zero.',
      'Try Elastic Net to blend both behaviors for grouped features.',
    ],
    keyEquations: [
      { label: 'Ridge (L2)', tex: '\\mathcal{L}_{\\text{ridge}} = \\|\\mathbf{y}-\\mathbf{X}\\mathbf{w}\\|_2^2 + \\lambda \\|\\mathbf{w}\\|_2^2' },
      { label: 'Lasso (L1)', tex: '\\mathcal{L}_{\\text{lasso}} = \\|\\mathbf{y}-\\mathbf{X}\\mathbf{w}\\|_2^2 + \\lambda \\|\\mathbf{w}\\|_1' },
    ],
    formulaRows: [
      { symbol: '\\lambda', meaning: 'How strongly we punish large weights', example: '0.85' },
      { symbol: '\\|\\mathbf{w}\\|_2^2', meaning: 'Sum of squared weights (smooth circle)', example: 'w₁² + w₂²' },
      { symbol: '\\|\\mathbf{w}\\|_1', meaning: 'Sum of absolute weights (sharp diamond)', example: '|w₁| + |w₂|' },
    ],
    workedExample: {
      title: 'Math by Hand: Soft-thresholding in Lasso',
      subtitle: 'Raw best weight is w = 0.35, penalty threshold is γ = 0.50',
      steps: [
        { label: 'Ridge shrinks proportionally', detail: 'w_ridge = 0.35 / (1 + 0.50) = 0.23 (smaller, still non-zero).' },
        { label: 'Lasso subtracts and snaps to zero', detail: 'Since |0.35| < 0.50, soft-thresholding outputs exact 0.00!' },
        { label: 'For a strong weight w = 1.40', detail: '1.40 − 0.50 = 0.90 (kept, just trimmed slightly).' },
      ],
      takeaway: 'Lasso acts like an automatic feature cleaner — weak clues get switched completely off.',
    },
    proof: {
      title: 'Ridge closed-form formula always exists',
      subtitle: 'Why adding λI fixes singular matrices',
      body: 'Adding λ‖w‖₂² shifts every eigenvalue of XᵀX upward by +λ > 0, guaranteeing the matrix is invertible even with duplicate features!',
      tex: '\\mathbf{w}^*_{\\text{ridge}} = (\\mathbf{X}^\\top \\mathbf{X} + \\lambda \\mathbf{I})^{-1}\\mathbf{X}^\\top \\mathbf{y}',
    },
    quiz: [
      {
        prompt: 'Why does Lasso produce exact zero weights while Ridge usually does not?',
        options: ['Lasso uses negative λ', 'Its L1 diamond constraint has sharp corners sitting on the axes', 'Ridge ignores the data', 'Lasso has no penalty term'],
        answerIndex: 1,
        explanation: 'Loss contours frequently touch the pointy corners of the L1 diamond where one or more coordinates are literally 0.',
      },
      {
        prompt: 'What happens if you set λ = 0 in Ridge or Lasso?',
        options: ['All weights become 0', 'It becomes plain unregularized OLS', 'It crashes', 'It turns into a tree'],
        answerIndex: 1,
        explanation: 'Zero penalty removes the speed limit, recovering standard Ordinary Least Squares.',
      },
      {
        prompt: 'When is Elastic Net preferred over pure Lasso?',
        options: ['When you have correlated features you want to keep grouped together', 'When you have zero data', 'Never', 'Only for images'],
        answerIndex: 0,
        explanation: 'Elastic Net adds an L2 term so strongly correlated features share weight instead of Lasso arbitrarily dropping one.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Unregularized OLS explodes when features are correlated or outnumber data rows.',
      keyInnovation: 'Constrained weight norms control model complexity cleanly with one knob λ.',
      applications: ['Genomics & medical feature selection', 'Financial risk modeling', 'Weight decay inside neural networks'],
      pitfalls: ['Always standardize feature scales first so λ treats every feature fairly!'],
    },
    codeFilename: 'ridge_lasso.py',
    codePy: `import torch\n\ndef ridge_solve(X: torch.Tensor, y: torch.Tensor, lam: float) -> torch.Tensor:\n    # X: [N, D], y: [N] -> w: [D]\n    d = X.shape[1]\n    I = torch.eye(d, dtype=X.dtype, device=X.device)\n    return torch.linalg.solve(X.T @ X + lam * I, X.T @ y)\n\ndef soft_threshold(z: torch.Tensor, gamma: float) -> torch.Tensor:\n    return torch.sign(z) * torch.clamp(z.abs() - gamma, min=0.0)\n`,
  },

  'logistic-softmax-regression': {
    slug: 'logistic-softmax-regression',
    labId: 'logistic',
    storyHeading: 'Turning any raw score into a clean probability',
    storyParagraphs: [
      'A straight line can shoot off to +500 or −500 — terrible for answering "what is the chance this email is spam?" Logistic regression passes the score through a smooth S-curve (sigmoid) that squashes every number neatly between 0% and 100%.',
      'For more than two choices (cat / dog / bird), softmax does the same trick across all classes so the probabilities always add up to exactly 100%.',
    ],
    mathFlow: [
      { step: 'Score', formula: 'z = \\mathbf{w}^\\top \\mathbf{x} + b', shape: 'scalar', note: 'Weighted vote' },
      { step: 'Squash', formula: 'p = \\sigma(z)', shape: '[0, 1]', note: 'Smooth S-curve' },
      { step: 'Loss', formula: '-y\\ln p - (1-y)\\ln(1-p)', note: 'Cross-entropy score' },
      { step: 'Update', formula: '\\nabla_{\\mathbf{w}} = (p - y)\\mathbf{x}', note: 'Clean simple gradient!' },
    ],
    tryThis: [
      'Adjust Angle until the orange and blue dots sit neatly on their matching background colors.',
      'Increase Sharpness — notice how cross-entropy drops as probabilities move closer to 100% and 0%!',
    ],
    keyEquations: [
      { label: 'Sigmoid & Softmax', tex: '\\sigma(z) = \\frac{1}{1 + e^{-z}}, \\qquad \\mathrm{softmax}(z)_i = \\frac{e^{z_i}}{\\sum_j e^{z_j}}' },
    ],
    formulaRows: [
      { symbol: 'z', meaning: 'Raw score (logit) before squashing', example: '2.0' },
      { symbol: '\\sigma(z)', meaning: 'Probability between 0 and 1', example: 'σ(0) = 0.50' },
      { symbol: 'p - y', meaning: 'Prediction error used directly as slope', example: '0.88 − 1 = −0.12' },
    ],
    workedExample: {
      title: 'Math by Hand: Passing z = 0 and z = 2 through sigmoid',
      subtitle: 'Checking exact probabilities',
      steps: [
        { label: 'At z = 0', detail: 'σ(0) = 1 / (1 + e⁰) = 1 / 2 = 0.50 (total toss-up!).' },
        { label: 'At z = 2', detail: 'e⁻² ≈ 0.135, so σ(2) = 1 / 1.135 ≈ 0.88 (88% confident!).' },
        { label: 'At z = −2', detail: 'By symmetry, σ(−2) = 1 − 0.88 = 0.12 (12% confident!).' },
      ],
      takeaway: 'Every +2 jump in raw score moves a toss-up (50%) to a confident 88% prediction.',
    },
    proof: {
      title: 'Why the gradient simplifies to (p − y)x',
      subtitle: 'Sigmoid derivative cancels cleanly with log loss',
      body: 'Because σ′(z) = p(1 − p), multiplying by the cross-entropy derivative (p − y)/(p(1 − p)) cancels the denominator completely!',
      tex: '\\frac{\\partial \\mathcal{L}}{\\partial z} = \\frac{p - y}{p(1 - p)} \\cdot p(1 - p) = p - y',
    },
    quiz: [
      {
        prompt: 'What is sigmoid(0)?',
        options: ['0', '0.5 (50%)', '1', '−1'],
        answerIndex: 1,
        explanation: '1 / (1 + e⁰) = 1 / (1 + 1) = 0.5, the exact decision boundary.',
      },
      {
        prompt: 'What do all outputs of softmax always add up to?',
        options: ['0', '1 (100%)', '100', 'The number of classes'],
        answerIndex: 1,
        explanation: 'Softmax divides each exp(zᵢ) by the total sum of exponentials, guaranteeing a valid probability distribution.',
      },
      {
        prompt: 'Why is cross-entropy used instead of plain squared error for classification?',
        options: ['Cross-entropy gives a clean convex bowl and strong gradients when wrong', 'It avoids exponentials', 'It only outputs integers', 'It runs in 0 memory'],
        answerIndex: 0,
        explanation: 'Combining sigmoid + squared error creates flat plateaus; cross-entropy cancels the flat factor cleanly.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Linear regression outputs unbounded numbers that break when classifying categories.',
      keyInnovation: 'Sigmoid/softmax canonical link converts dot products into calibrated probabilities.',
      applications: ['Spam & fraud detection', 'Medical risk probabilities', 'Final classification head of almost every Transformer'],
      pitfalls: ['A single linear boundary cannot separate curved or XOR-shaped classes'],
    },
    codeFilename: 'logistic_softmax.py',
    codePy: `import torch\nimport torch.nn.functional as F\n\ndef softmax_ce(logits: torch.Tensor, targets: torch.Tensor) -> torch.Tensor:\n    # logits: [B, K], targets: [B] class indices\n    return F.cross_entropy(logits, targets)\n`,
  },

  'svm-kernel-trick': {
    slug: 'svm-kernel-trick',
    labId: 'svm',
    storyHeading: 'Drawing the widest possible safety street',
    storyParagraphs: [
      'Logistic regression settles for any line that separates two groups. A Support Vector Machine (SVM) asks for the safest line — the one creating the widest empty street (margin) between the two groups. Only the closest edge points ("support vectors") matter!',
      'When data is tangled in circles, the Kernel Trick secretly measures similarity in a curved higher-dimensional space (like RBF bubbles) without ever paying the cost to build all those extra columns.',
    ],
    mathFlow: [
      { step: 'Similarity', formula: 'K(\\mathbf{x}, \\mathbf{x}_i)', note: 'Linear dot or RBF bubble' },
      { step: 'Vote', formula: '\\sum_i \\alpha_i y_i K(\\mathbf{x}, \\mathbf{x}_i)', note: 'Only support vectors count!' },
      { step: 'Margin', formula: '2 / \\|\\mathbf{w}\\|_2', note: 'Wider street = safer model' },
    ],
    tryThis: [
      'Start on Straight Line — notice the yellow margin gets stuck slicing through orange points.',
      'Switch to Curved Bubble (RBF Kernel) and adjust tightness (γ) to wrap cleanly around the cluster!',
    ],
    keyEquations: [
      { label: 'RBF Kernel', tex: 'K(\\mathbf{x}, \\mathbf{x}\') = \\exp(-\\gamma \\|\\mathbf{x} - \\mathbf{x}\'\\|_2^2)' },
    ],
    formulaRows: [
      { symbol: 'C', meaning: 'Penalty for crossing the yellow margin', example: '1.0' },
      { symbol: '\\gamma', meaning: 'How tight each RBF similarity bubble is', example: '1.2' },
      { symbol: '\\alpha_i', meaning: 'Weight of support vector i (0 for safe points)', example: 'sparse!' },
    ],
    workedExample: {
      title: 'Math by Hand: RBF similarity between two points',
      subtitle: 'γ = 1.0, checking a nearby vs far-away point',
      steps: [
        { label: 'Same spot (distance = 0)', detail: 'K = exp(0) = 1.00 (100% identical!).' },
        { label: '1 unit apart (distance² = 1)', detail: 'K = exp(−1) ≈ 0.37 (moderate similarity).' },
        { label: '3 units apart (distance² = 9)', detail: 'K = exp(−9) ≈ 0.0001 (almost zero influence).' },
      ],
      takeaway: 'Every training dot puts down a soft Gaussian hill; the SVM adds those hills up to draw smooth curved boundaries.',
    },
    proof: {
      title: 'Why maximizing the margin minimizes ½‖w‖²',
      subtitle: 'Geometry of two parallel lines',
      body: 'The distance between wᵀx + b = +1 and wᵀx + b = −1 is exactly 2 / ‖w‖₂. Maximizing that gap is identical to minimizing ½‖w‖₂².',
      tex: '\\text{margin} = \\frac{2}{\\|\\mathbf{w}\\|_2}',
    },
    quiz: [
      {
        prompt: 'Which training points determine where the final SVM boundary sits?',
        options: ['Only the farthest easy points', 'Only the closest edge points (support vectors)', 'Just the average point', 'Random noise points'],
        answerIndex: 1,
        explanation: 'Points comfortably outside the margin get αᵢ = 0 and can even be deleted without moving the boundary!',
      },
      {
        prompt: 'What happens when γ is way too large in an RBF kernel?',
        options: ['Smooth straight line', 'Tiny spiky islands memorizing every single dot (overfitting)', 'Margin disappears', 'No change'],
        answerIndex: 1,
        explanation: 'Huge γ makes each similarity bubble tiny, overfitting training dots tightly.',
      },
      {
        prompt: 'What makes the "kernel trick" fast?',
        options: ['Computing similarity directly without creating huge high-dimensional vectors', 'Using zero multiplications', 'Deleting labels', 'Randomly guessing'],
        answerIndex: 0,
        explanation: 'K(x, x′) returns a single dot-product number in the lifted space directly.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Linear classifiers fail on rings, spirals, and non-linear boundaries.',
      keyInnovation: 'Maximum-margin optimization + implicit kernel lifts yield strong curved boundaries.',
      applications: ['Classic text & bioinformatics classification', 'Small/medium tabular datasets'],
      pitfalls: ['Slow on millions of rows because kernel matrices scale as O(N²)'],
    },
    codeFilename: 'svm_rbf.py',
    codePy: `import torch\n\ndef rbf_kernel(X: torch.Tensor, Y: torch.Tensor, gamma: float = 1.0) -> torch.Tensor:\n    # X: [N, D], Y: [M, D] -> [N, M]\n    dist2 = torch.cdist(X, Y).pow(2)\n    return torch.exp(-gamma * dist2)\n`,
  },

  'decision-trees-random-forests': {
    slug: 'decision-trees-random-forests',
    labId: 'trees',
    storyHeading: 'Playing 20 Questions with your data',
    storyParagraphs: [
      'A Decision Tree splits data using simple if/then rules: "Is temperature > 25°C?" At each step it picks the cut that leaves the cleanest, least mixed groups — measured by Gini impurity or Entropy.',
      'One deep tree memorizes noise easily. A Random Forest fixes that with teamwork: it trains hundreds of slightly different trees (each seeing random samples and features) and takes their majority vote!',
    ],
    mathFlow: [
      { step: 'Pick cut', formula: 'x < s', note: 'Try candidate thresholds' },
      { step: 'Measure mix', formula: 'G = 1 - \\sum p_k^2', note: '0 = pure, 0.5 = mixed' },
      { step: 'Best gain', formula: 'G_{\\text{parent}} - G_{\\text{children}}', note: 'Keep cleanest split' },
      { step: 'Forest vote', formula: '\\frac{1}{T}\\sum f_t(x)', note: 'Average many trees' },
    ],
    tryThis: [
      'Slide the blue cut line across numbers 1–9 and find the split with the highest Purity gain!',
    ],
    keyEquations: [
      { label: 'Gini Impurity', tex: 'G = 1 - \\sum_{k=1}^K p_k^2' },
    ],
    formulaRows: [
      { symbol: 'p_k', meaning: 'Fraction of dots in group belonging to class k', example: '0.50 (50/50)' },
      { symbol: 'G', meaning: 'How mixed up a group is (0 = totally pure)', example: '0.50 worst (binary)' },
    ],
    workedExample: {
      title: 'Math by Hand: Gini impurity of a pure vs mixed bag',
      subtitle: 'Checking 4 marbles',
      steps: [
        { label: 'Pure bag [Blue, Blue, Blue, Blue]', detail: 'G = 1 − (1.0² + 0²) = 0.00 (perfect!).' },
        { label: '50/50 bag [Blue, Blue, Orange, Orange]', detail: 'G = 1 − (0.5² + 0.5²) = 1 − 0.5 = 0.50 (maximum mix!).' },
      ],
      takeaway: 'Every split tries to turn mixed 0.50 bags into pure 0.00 bags.',
    },
    proof: {
      title: 'Why averaging B uncorrelated trees cuts variance',
      subtitle: 'Wisdom of the crowd formula',
      body: 'If each tree has variance σ² and they are independent, the average has variance σ² / B. Even with correlation ρ, averaging cuts the random error down to ρσ².',
      tex: '\\mathrm{Var}\\!\\left(\\frac{1}{B}\\sum_{b=1}^B T_b\\right) = \\rho\\sigma^2 + \\frac{1-\\rho}{B}\\sigma^2',
    },
    quiz: [
      {
        prompt: 'What is the Gini impurity of a group containing 100% cats?',
        options: ['0.0', '0.5', '1.0', '−1.0'],
        answerIndex: 0,
        explanation: '1 − 1² = 0 — completely pure, zero uncertainty!',
      },
      {
        prompt: 'Why do Random Forests pick a random subset of features at every split?',
        options: ['To make the trees different from each other so averaging helps more', 'To slow down training', 'To ignore the target labels', 'To guarantee 0 error'],
        answerIndex: 0,
        explanation: 'If every tree picked the exact same dominant feature first, all trees would look identical and averaging wouldn’t reduce variance.',
      },
      {
        prompt: 'Do decision trees require scaling features to mean 0, std 1?',
        options: ['Yes, always', 'No — threshold rules like x > 10 work identically regardless of scale', 'Only for binary data', 'Only with Gini'],
        answerIndex: 1,
        explanation: 'Splitting checks order comparisons only, making trees scale-invariant.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Linear models struggle with sharp threshold interactions ("age > 65 AND smoker").',
      keyInnovation: 'Hierarchical axis-aligned splits + bagging ensembles handle messy real-world tables effortlessly.',
      applications: ['Tabular business & medical predictions', 'Feature importance rankings'],
      pitfalls: ['Trees struggle to extrapolate trends outside the min/max range of training data'],
    },
    codeFilename: 'gini_tree.py',
    codePy: `import torch\n\ndef gini_impurity(probs: torch.Tensor) -> torch.Tensor:\n    # probs: [K] summing to 1\n    return 1.0 - torch.sum(probs.pow(2))\n`,
  },

  'adaboost-gradient-boosting': {
    slug: 'adaboost-gradient-boosting',
    labId: 'boosting',
    storyHeading: 'Learning from your leftovers, round by round',
    storyParagraphs: [
      'Random Forests train independent trees in parallel. Boosting trains tiny weak trees one after another — where every new tree focuses purely on fixing the mistakes left over by the team so far!',
      'In Gradient Boosting (GBDT), those leftovers are literally the residuals (true − predicted). Adding tiny fractional steps slowly sculpts a remarkably accurate curve.',
    ],
    mathFlow: [
      { step: 'Start', formula: 'F_0(x) = \\bar{y}', note: 'Flat average guess' },
      { step: 'Leftovers', formula: 'r_i = y_i - F_{m-1}(x_i)', note: 'What we still missed' },
      { step: 'Tiny tree', formula: 'h_m \\approx r', note: 'Fit the leftovers' },
      { step: 'Add step', formula: 'F_m = F_{m-1} + \\eta h_m', note: 'Nudge gently closer' },
    ],
    tryThis: [
      'Drag Boosting rounds from 0 to 12 and watch the blue step curve snap onto the green dots!',
    ],
    keyEquations: [
      { label: 'Additive Boosting Update', tex: 'F_m(x) = F_{m-1}(x) + \\eta\\,h_m(x)' },
    ],
    formulaRows: [
      { symbol: 'r_i', meaning: 'Residual error still left over for point i', example: '2.8 − 1.9 = +0.9' },
      { symbol: 'h_m', meaning: 'Small weak tree trained on residuals', example: 'depth-1 stump' },
      { symbol: '\\eta', meaning: 'Shrinkage / learning rate per round', example: '0.45' },
    ],
    workedExample: {
      title: 'Math by Hand: One boosting round',
      subtitle: 'True house price = 200k, current guess = 150k, η = 0.5',
      steps: [
        { label: 'Compute residual', detail: '200k − 150k = +50k (we guessed 50k too low).' },
        { label: 'Fit tiny tree to residual', detail: 'Suppose tree predicts +40k correction.' },
        { label: 'Update guess gently', detail: 'New guess = 150k + 0.5 × 40k = 170k (error cut from 50k to 30k!).' },
      ],
      takeaway: 'Boosting is literally gradient descent performed by adding tiny trees instead of changing numbers inside one formula.',
    },
    proof: {
      title: 'Why residuals are negative gradients',
      subtitle: 'Connecting boosting directly to Stage 0 Lesson 2',
      body: 'For squared error L = ½(y − F)², the negative gradient with respect to prediction F is literally y − F — the exact residual!',
      tex: '-\\frac{\\partial}{\\partial F}\\left[\\tfrac{1}{2}(y - F)^2\\right] = y - F',
    },
    quiz: [
      {
        prompt: 'What is each new tree trained to predict in Gradient Boosting (squared error)?',
        options: ['Random labels', 'The remaining errors (residuals) from previous trees', 'Only the biggest feature', 'Zero'],
        answerIndex: 1,
        explanation: 'Fitting residuals lets every tree specialize in correcting what the current ensemble still misses.',
      },
      {
        prompt: 'How is Boosting different from a Random Forest?',
        options: ['Boosting trains trees sequentially to fix prior errors; Random Forest trains trees independently in parallel', 'They are identical', 'Boosting cannot use trees', 'Random Forest never averages'],
        answerIndex: 0,
        explanation: 'Bagging reduces variance via parallel averaging; Boosting reduces bias via sequential error correction.',
      },
      {
        prompt: 'Why use a small shrinkage factor η (like 0.1) in each round?',
        options: ['To prevent any single tree from overfitting noise', 'To make error bigger', 'To stop training at round 1', 'No reason'],
        answerIndex: 0,
        explanation: 'Smaller steps let later trees smooth out errors cautiously and generalize much better.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Single shallow trees underfit; deep parallel forests still miss subtle additive structure.',
      keyInnovation: 'Sequential functional gradient descent turns weak stumps into top-performing tabular predictors.',
      applications: ['XGBoost / LightGBM / CatBoost competitions', 'Credit scoring, ranking, healthcare tables'],
      pitfalls: ['Too many rounds with too high a learning rate will eventually overfit noise'],
    },
    codeFilename: 'gradient_boosting.py',
    codePy: `import torch\n\ndef gbdt_step(pred: torch.Tensor, target: torch.Tensor, tree_out: torch.Tensor, lr: float = 0.1) -> torch.Tensor:\n    # tree_out approximates residual = target - pred\n    return pred + lr * tree_out\n`,
  },

  'pca-kmeans-gmm-em': {
    slug: 'pca-kmeans-gmm-em',
    labId: 'unsupervised',
    storyHeading: 'Finding hidden patterns with zero labels',
    storyParagraphs: [
      'What if nobody gives you answer keys? Unsupervised learning still finds structure: PCA rotates the camera to look down the widest stretch of your data, compressing many columns into fewer dimensions.',
      'K-Means drops K pin flags and pulls dots into hard nearest groups. GMM + EM upgrades those hard flags to soft overlapping bell curves — letting borderline points belong "60% to group A and 40% to group B."',
    ],
    mathFlow: [
      { step: 'Center', formula: '\\tilde{\\mathbf{X}} = \\mathbf{X} - \\boldsymbol{\\mu}', note: 'Shift cloud to origin' },
      { step: 'Assign / E-step', formula: 'r_{ik} = P(k \\mid \\mathbf{x}_i)', note: 'Hard or soft groups' },
      { step: 'Update / M-step', formula: '\\boldsymbol{\\mu}_k, \\boldsymbol{\\Sigma}_k', note: 'Move centers to match' },
    ],
    tryThis: [
      'Check PCA first — see how one single blue line captures almost the entire spread.',
      'Switch to K-Means and click Next step repeatedly to watch squares settle into the 3 clusters.',
      'Switch to GMM-EM to see soft Gaussian ovals.',
    ],
    keyEquations: [
      { label: 'PCA Projection', tex: '\\mathbf{Z} = \\tilde{\\mathbf{X}}\\mathbf{V}_k' },
      { label: 'EM Responsibility', tex: 'r_{ik} = \\frac{\\pi_k \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_k, \\boldsymbol{\\Sigma}_k)}{\\sum_j \\pi_j \\mathcal{N}(\\mathbf{x}_i \\mid \\boldsymbol{\\mu}_j, \\boldsymbol{\\Sigma}_j)}' },
    ],
    formulaRows: [
      { symbol: '\\mathbf{V}_k', meaning: 'Top k stretch directions (from SVD!)', example: '2D → 1D' },
      { symbol: 'r_{ik}', meaning: 'Soft % membership of dot i in cluster k', example: '0.72' },
    ],
    workedExample: {
      title: 'Math by Hand: One K-Means center update',
      subtitle: 'Cluster contains dots (1, 2) and (3, 6)',
      steps: [
        { label: 'Average x coordinates', detail: '(1 + 3) / 2 = 2.0.' },
        { label: 'Average y coordinates', detail: '(2 + 6) / 2 = 4.0.' },
        { label: 'Move center flag', detail: 'New center jumps right to (2.0, 4.0)!' },
      ],
      takeaway: 'Repeat "pick nearest flag" and "move flag to group average" until nothing moves — that’s all K-Means is!',
    },
    proof: {
      title: 'Why PCA gives the smallest shadow error',
      subtitle: 'Direct link to Eckart-Young (Lesson 1)',
      body: 'PCA keeps the top k singular vectors of the centered data matrix X. By Eckart-Young, no other k-dimensional flat slice has smaller squared projection error.',
    },
    quiz: [
      {
        prompt: 'What is the main advantage of GMM-EM over K-Means?',
        options: ['It gives soft probability memberships and handles stretched oval clusters', 'It needs labels', 'It always uses 1 cluster', 'It deletes outliers'],
        answerIndex: 0,
        explanation: 'K-Means assumes round, equal-sized hard circles; GMMs fit flexible elliptical bell curves with soft responsibilities.',
      },
      {
        prompt: 'Which Stage 0 tool finds the exact directions for PCA?',
        options: ['SVD (Singular Value Decomposition)', 'Bayes coin flips', 'Cross-entropy', 'Cosine warmup'],
        answerIndex: 0,
        explanation: 'Right singular vectors of the centered data matrix are the exact principal axes.',
      },
      {
        prompt: 'In K-Means, what happens if you forget to scale features (e.g., age 0–100 vs salary 0–200,000)?',
        options: ['Salary dominates every distance calculation', 'Nothing changes', 'Age dominates', 'Clusters disappear'],
        answerIndex: 0,
        explanation: 'Euclidean distance treats 1 unit of salary the same as 1 year of age, so large-scale columns overpower small ones.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Supervised methods cannot run when no human labels exist.',
      keyInnovation: 'Exploits intrinsic geometry (SVD directions) and alternating lower-bound ascent (EM).',
      applications: ['Customer segmentation', 'Visualizing embeddings', 'Pre-processing before ML'],
      pitfalls: ['K-Means can get stuck in unlucky starting flag positions — run multiple restarts (k-means++)'],
    },
    codeFilename: 'pca_kmeans.py',
    codePy: `import torch\n\ndef pca_project(X: torch.Tensor, k: int) -> torch.Tensor:\n    # X: [N, D] -> [N, k]\n    Xc = X - X.mean(dim=0, keepdim=True)\n    _, _, Vh = torch.linalg.svd(Xc, full_matrices=False)\n    return Xc @ Vh[:k].T\n`,
  },
};
