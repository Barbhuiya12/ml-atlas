import type { CompleteTheory } from '../../types/theory';

export const STAGE1_THEORY: Record<string, CompleteTheory> = {
  'bias-variance-ols': {
    slug: 'bias-variance-ols',
    headline: 'Ordinary Least Squares, Gauss–Markov Theorem & Exact Bias–Variance Decomposition',
    prerequisitesNote: 'Builds directly on orthogonal projections (Lesson 1) and expectations (Lesson 3).',
    assumptions: [
      'Linearity in parameters: y = Xw + ε (features can still be nonlinear, e.g., x², sin x).',
      'Zero-mean homoscedastic noise: E[ε | X] = 0 and Var(ε | X) = σ²I.',
      'Full column rank: columns of X ∈ ℝ^{N×d} are linearly independent so XᵀX is invertible (N ≥ d).',
    ],
    coreSections: [
      {
        heading: 'Geometric & Statistical View of Least Squares',
        summary: 'OLS simultaneously solves an orthogonal projection in ℝᴺ and maximum likelihood under Gaussian noise.',
        paragraphs: [
          'Ordinary Least Squares minimizes the residual sum of squares RSS(w) = ‖y − Xw‖₂². Geometrically, the prediction vector ŷ = Xw* lies strictly inside Col(X) at the closest point to y, so the residual vector e = y − ŷ is perpendicular to every feature column: Xᵀe = 0. Including an intercept column of 1s guarantees residuals always sum to zero.',
          'Under independent Gaussian errors εᵢ ~ N(0, σ²), maximizing log-likelihood produces the exact same optimization problem. Furthermore, the Gauss–Markov Theorem proves that even without assuming Gaussianity, OLS is the Best Linear Unbiased Estimator (BLUE) — no other unbiased linear formula achieves lower variance.',
        ],
        equations: [
          { label: 'Projection (Hat) Matrix', tex: '\\hat{\\mathbf{y}} = \\mathbf{H}\\mathbf{y}, \\qquad \\mathbf{H} = \\mathbf{X}(\\mathbf{X}^\\top\\mathbf{X})^{-1}\\mathbf{X}^\\top' },
        ],
      },
      {
        heading: 'Generalization Error & Exact Bias–Variance Tradeoff',
        summary: 'Expected test error splits cleanly into three non-negative pieces: model rigidity, sampling jitter, and noise.',
        paragraphs: [
          'Suppose data follows y = f(x) + ε with Var(ε) = σ². Averaging prediction error over all possible random training sets D yields three distinct terms: Bias² = (E[f̂(x)] − f(x))² (error because the average fitted model is too rigid), Variance = E[(f̂(x) − E[f̂(x)])²] (how wildly the model swings when training dots change), and irreducible noise σ².',
          'Training error strictly underestimates test error because the same noise ε used to fit w is evaluated again! The classic degrees-of-freedom penalty shows E[Err_test] − E[Err_train] = (2d / N)σ² for linear models — proving why adding junk features inflates overfitting linearly with d / N.',
        ],
        equations: [
          { label: 'Exact Test Error Decomposition', tex: '\\mathbb{E}[(y - \\hat{f}(x))^2] = \\bigl(\\mathbb{E}[\\hat{f}(x)] - f(x)\\bigr)^2 + \\mathbb{E}\\bigl[(\\hat{f}(x) - \\mathbb{E}[\\hat{f}(x)])^2\\bigr] + \\sigma^2' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Normal Equation & Bias–Variance Split',
      goal: 'Derive w* = (XᵀX)⁻¹Xᵀy and verify every step of the bias–variance identity.',
      steps: [
        { title: 'Expand the squared error objective', explanation: 'Rewrite ‖y − Xw‖₂² as a quadratic scalar function of w.', tex: 'L(\\mathbf{w}) = \\mathbf{y}^\\top\\mathbf{y} - 2\\mathbf{w}^\\top\\mathbf{X}^\\top\\mathbf{y} + \\mathbf{w}^\\top\\mathbf{X}^\\top\\mathbf{X}\\mathbf{w}' },
        { title: 'Differentiate w.r.t. w and set to zero', explanation: 'Use ∇(wᵀa) = a and ∇(wᵀSw) = 2Sw for symmetric S = XᵀX.', tex: '\\nabla_{\\mathbf{w}} L = -2\\mathbf{X}^\\top\\mathbf{y} + 2\\mathbf{X}^\\top\\mathbf{X}\\mathbf{w} = \\mathbf{0}' },
        { title: 'Confirm strict global minimum & solve', explanation: 'Hessian H = 2XᵀX is positive definite whenever X has full column rank, guaranteeing a unique global minimum.', tex: '\\mathbf{w}^* = (\\mathbf{X}^\\top\\mathbf{X})^{-1}\\mathbf{X}^\\top\\mathbf{y}' },
        { title: 'Expand expected test error by inserting f(x) and E[f̂(x)]', explanation: 'Because ε has mean 0 and is independent of the training set D, all cross terms vanish cleanly leaving Bias² + Variance + σ².', tex: '\\mathbb{E}[(f(x)+\\varepsilon-\\hat{f})^2] = \\mathbb{E}[(f-\\mathbb{E}[\\hat{f}]+\\mathbb{E}[\\hat{f}]-\\hat{f})^2] + \\sigma^2 = \\mathrm{Bias}^2 + \\mathrm{Var} + \\sigma^2' },
      ],
    },
    algorithmSteps: {
      title: 'Numerically Stable OLS via QR / SVD',
      inputs: 'Design matrix X ∈ ℝ^{N×d} (include column of 1s for intercept), target y ∈ ℝᴺ',
      outputs: 'Optimal weights w* ∈ ℝᵈ, residual variance σ̂²',
      steps: [
        'Inspect feature scales; standardize columns if scales differ wildly (e.g., age vs salary).',
        'Compute thin QR decomposition X = QR (or thin SVD X = UΣVᵀ) — never invert XᵀX directly.',
        'Solve upper-triangular system Rw* = Qᵀy by back-substitution (or w* = VΣ⁻¹Uᵀy).',
        'Compute residuals e = y − Xw* and unbiased noise estimate σ̂² = ‖e‖₂² / (N − d).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Closed-Form Time', value: 'O(Nd² + d³)', detail: 'QR or SVD scales quadratically in features d and linearly in rows N.' },
      { metric: 'Inference Time', value: 'O(d) per sample', detail: 'Single dot product xᵀw*.' },
      { metric: 'Optimality', value: 'BLUE (Gauss–Markov)', detail: 'Lowest variance among all unbiased linear estimators.' },
      { metric: 'Convexity', value: 'Strictly convex', detail: 'Unique global minimum when rank(X) = d.' },
    ],
    hyperparameters: [
      { name: 'Polynomial degree d', typical: '1–3 (validated via CV)', tooLow: 'High bias — misses real curvature.', tooHigh: 'High variance — explodes between data points.' },
      { name: 'Train/Val split', typical: '5-fold or 10-fold CV', tooLow: 'Noisy selection metric.', tooHigh: 'Slightly slower model selection.' },
    ],
    edgeCases: [
      { problem: 'Multicollinearity (duplicate or correlated columns)', cause: 'XᵀX becomes singular or ill-conditioned, making weights swing wildly (+1000 / −999).', fix: 'Drop redundant columns, use SVD pseudoinverse, or switch to Ridge (L2) regression.' },
      { problem: 'Outliers dominate the fitted line', cause: 'Squaring a 10× error creates a 100× pull on the loss.', fix: 'Use Huber loss (quadratic near 0, linear in tails) or inspect Cook’s distance.' },
    ],
    misconceptions: [
      { myth: 'Linear regression can only fit straight lines.', reality: 'It is linear in weights w — adding features x², √x, or sin(x) fits rich curves cleanly.' },
      { myth: 'Low training R² means OLS broke; high training R² means great accuracy.', reality: 'Adding random junk columns ALWAYS raises training R². Always judge models on held-out validation error.' },
    ],
  },

  'ridge-lasso-elastic-net': {
    slug: 'ridge-lasso-elastic-net',
    headline: 'Regularization Theory: Ridge (L2), Lasso (L1), Elastic Net & KKT Sparsity Geometry',
    prerequisitesNote: 'Builds on OLS (Ch. 6) and MAP priors (Lesson 3). Explains shrinkage, feature selection, and coordinate descent.',
    assumptions: [
      'Features X are standardized (mean 0, unit variance) so the penalty λ treats every feature equally.',
      'Intercept b is NOT penalized — shrinking b merely biases predictions toward zero.',
      'Objective is convex for all λ ≥ 0 (strictly convex for Ridge and Elastic Net when α < 1).',
    ],
    coreSections: [
      {
        heading: 'Lagrangian Equivalence & Constraint Ball Geometry',
        summary: 'Adding λ‖w‖_p^p is mathematically identical to bounding weights inside a radius-t ball ‖w‖_p ≤ t.',
        paragraphs: [
          'By convex duality, minimizing ‖y − Xw‖₂² + λ‖w‖_p^p is equivalent to minimizing ‖y − Xw‖₂² subject to the budget constraint ‖w‖_p ≤ t(λ). Elliptical RSS contours expand outward from the OLS minimum until they first kiss the constraint ball.',
          'For Ridge (p = 2), the ball is a smooth hypersphere with no corners, so tangency almost never lands on an axis — all weights shrink toward zero smoothly without turning exact zero. For Lasso (p = 1), the ball is a cross-polytope (diamond) whose pointy vertices lie strictly on the coordinate axes, making exact zero coefficients highly probable!',
        ],
        equations: [
          { label: 'Elastic Net Unified Objective', tex: '\\mathcal{L}(\\mathbf{w}) = \\frac{1}{2N}\\|\\mathbf{y}-\\mathbf{X}\\mathbf{w}\\|_2^2 + \\lambda\\Bigl(\\alpha\\|\\mathbf{w}\\|_1 + \\frac{1-\\alpha}{2}\\|\\mathbf{w}\\|_2^2\\Bigr)' },
        ],
      },
      {
        heading: 'Bayesian Prior View & Spectral Shrinkage Filter',
        summary: 'Ridge scales down noisy low-singular-value directions far harder than strong signal directions.',
        paragraphs: [
          'Writing X = UΣVᵀ reveals exactly what Ridge does: it multiplies the j-th singular component by filter factor σⱼ² / (σⱼ² + λ). Strong directions (σⱼ ≫ √λ) pass nearly untouched (factor ≈ 1), while fragile noise directions (σⱼ ≪ √λ) shrink aggressively toward 0 — cutting variance far faster than bias rises!',
          'Probabilistically, Ridge equals MAP estimation with a Gaussian prior w ~ N(0, τ²I) and Lasso equals MAP with a sharp-peaked Laplace prior p(w) ∝ exp(−|w|/b). Elastic Net blends both so strongly correlated feature groups are kept or dropped together instead of Lasso arbitrarily choosing only one.',
        ],
        equations: [
          { label: 'Ridge Closed-Form & SVD Filter', tex: '\\mathbf{w}^*_{\\text{ridge}} = (\\mathbf{X}^\\top\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^\\top\\mathbf{y} = \\sum_{j=1}^{r} \\frac{\\sigma_j^2}{\\sigma_j^2 + \\lambda}\\,\\frac{\\mathbf{u}_j^\\top\\mathbf{y}}{\\sigma_j}\\,\\mathbf{v}_j' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Lasso Subgradient KKT Conditions & Soft-Thresholding',
      goal: 'Derive the exact closed-form single-coordinate update S_λ(z) proving why Lasso snaps small weights to exact 0.',
      steps: [
        { title: 'Isolate coordinate wⱼ in normalized objective', explanation: 'Assume column xⱼ has unit norm (xⱼᵀxⱼ / N = 1) and let r₋ⱼ = y − ∑_{k≠j} x_k w_k be the partial residual excluding feature j. Define ρⱼ = (1/N)xⱼᵀr₋ⱼ.', tex: 'f(w_j) = \\frac{1}{2}w_j^2 - \\rho_j w_j + \\lambda |w_j| + \\text{const}' },
        { title: 'Take the subdifferential ∂f/∂wⱼ and set 0 ∈ ∂f', explanation: 'The derivative of |wⱼ| is +1 for wⱼ > 0, −1 for wⱼ < 0, and the whole interval [−1, +1] at wⱼ = 0.', tex: 'w_j - \\rho_j + \\lambda s = 0, \\qquad s \\in \\begin{cases}\\{+1\\} & w_j > 0 \\\\ [-1, 1] & w_j = 0 \\\\ \\{-1\\} & w_j < 0\\end{cases}' },
        { title: 'Check the three mutually exclusive cases', explanation: 'If wⱼ > 0 then wⱼ = ρⱼ − λ > 0 (needs ρⱼ > λ). If wⱼ < 0 then wⱼ = ρⱼ + λ < 0 (needs ρⱼ < −λ). If |ρⱼ| ≤ λ then s = ρⱼ/λ ∈ [−1, 1] satisfies 0 ∈ ∂f at exact wⱼ = 0!', tex: 'w_j^* = S_\\lambda(\\rho_j) = \\operatorname{sign}(\\rho_j)\\max(|\\rho_j| - \\lambda,\\; 0)' },
        { title: 'Contrast with Ridge coordinate update', explanation: 'Ridge divides by (1 + λ) instead of subtracting λ — shrinking smoothly toward zero without a dead zone.', tex: 'w_{j,\\text{ridge}}^* = \\frac{\\rho_j}{1 + \\lambda}' },
      ],
    },
    algorithmSteps: {
      title: 'Cyclic Coordinate Descent for Lasso / Elastic Net',
      inputs: 'Standardized X ∈ ℝ^{N×d}, centered y ∈ ℝᴺ, λ ≥ 0, α ∈ [0, 1], tolerance tol',
      outputs: 'Sparse weight vector w* ∈ ℝᵈ',
      steps: [
        'Initialize w ← 0 and residual r ← y.',
        'Repeat until max |wⱼ^new − wⱼ^old| < tol: loop over j = 1…d.',
        'Add back feature j’s current contribution: compute ρⱼ = (1/N)xⱼᵀr + (1/N)‖xⱼ‖₂² wⱼ.',
        'Apply Elastic Net update: wⱼ^new ← S_{λα}(ρⱼ) / (‖xⱼ‖₂²/N + λ(1 − α)).',
        'Update residual cheaply in O(N): r ← r − xⱼ(wⱼ^new − wⱼ).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Ridge Solve Time', value: 'O(min(Nd², N²d))', detail: 'Dual kernel form handles d ≫ N cleanly via N×N solve.' },
      { metric: 'Lasso Coord Descent', value: 'O(Nd) per full pass', detail: 'Fast convergence along warm-started λ regularization paths.' },
      { metric: 'Sparsity Guarantee', value: 'Exact zeros (L1)', detail: 'Features with correlation |ρⱼ| ≤ λ are guaranteed zero.' },
      { metric: 'Convexity', value: 'Global optimum', detail: 'Guaranteed unique solution for Ridge and Elastic Net (α < 1).' },
    ],
    hyperparameters: [
      { name: 'Penalty strength λ', typical: 'Chosen via log-grid CV', tooLow: 'Overfits noisy/correlated features.', tooHigh: 'Crushes signal; all weights collapse toward 0.' },
      { name: 'Elastic Net mix α', typical: '0.1–0.9', tooLow: 'Pure Ridge — keeps every noisy feature.', tooHigh: 'Pure Lasso — drops duplicate good features randomly.' },
    ],
    edgeCases: [
      { problem: 'Forgetting to standardize features before fitting', cause: 'A feature measured in millimeters gets 1,000× larger scale than meters, paying an unfairly tiny or huge penalty.', fix: 'Standardize all numeric columns to mean 0, std 1 inside each CV fold.' },
      { problem: 'Lasso selects at most N features when d > N', cause: 'A basic convex-geometry bound limits nonzero vertices when columns exceed rows.', fix: 'Use Elastic Net (α < 1) to select grouped features beyond N.' },
    ],
    misconceptions: [
      { myth: 'Lasso sets truly zero-effect features to zero and never shrinks strong ones.', reality: 'Lasso applies soft-thresholding bias: it subtracts λ from STRONG weights too, shrinking them slightly toward zero.' },
      { myth: 'Higher λ always lowers test error.', reality: 'Error drops at first (variance drops fast), then climbs again (bias explodes).' },
    ],
  },

  'logistic-softmax-regression': {
    slug: 'logistic-softmax-regression',
    headline: 'Logistic Regression, Softmax Multi-Class Classification & Calibration',
    prerequisitesNote: 'Builds on cross-entropy (Lesson 4) and Sigmoid/Softmax VJP gradients (Lesson 2).',
    assumptions: [
      'Outcomes y follow a Bernoulli (binary) or Categorical (K-class) distribution.',
      'Log-odds of class membership are modeled linearly in features: log(p/(1−p)) = wᵀx + b.',
      'Observations are conditionally independent given input x.',
    ],
    coreSections: [
      {
        heading: 'From Linear Log-Odds to Sigmoid & Softmax Probabilities',
        summary: 'Logistic regression is a linear model in log-odds space wrapped inside a smooth probability link.',
        paragraphs: [
          'Predicting binary labels y ∈ {0, 1} directly with linear regression violates [0, 1] bounds and breaks variance assumptions. Modeling log-odds z = log(p / (1 − p)) = wᵀx + b and inverting gives the sigmoid function p = σ(z) = 1 / (1 + e⁻ᶻ). The decision boundary p = 0.5 sits cleanly along the hyperplane wᵀx + b = 0, and confidence increases monotonically with signed distance from that plane.',
          'Extending to K mutually exclusive classes produces Softmax regression (multinomial logistic regression): each class computes a logit z_k = w_kᵀx + b_k and p_k = exp(z_k) / ∑_j exp(z_j). Note Softmax is shift-invariant (adding any constant c to all logits leaves probabilities unchanged), so one class effectively acts as reference.',
        ],
        equations: [
          { label: 'Binary Log-Odds & Multi-Class Softmax', tex: '\\sigma(z) = \\frac{1}{1+e^{-z}}, \\qquad p(y=k\\mid\\mathbf{x}) = \\frac{e^{\\mathbf{w}_k^\\top\\mathbf{x}+b_k}}{\\sum_{j=1}^{K} e^{\\mathbf{w}_j^\\top\\mathbf{x}+b_j}}' },
        ],
      },
      {
        heading: 'Convexity of Negative Log-Likelihood & Why There Is No Closed Form',
        summary: 'Logistic loss forms a guaranteed convex bowl, solved swiftly with Newton/IRLS or L-BFGS.',
        paragraphs: [
          'The negative log-likelihood (binary or categorical cross-entropy) has a positive semidefinite Hessian H = XᵀRX where R = diag(pᵢ(1 − pᵢ)) ≥ 0. Therefore there are NO bad local minima — every optimizer converges to the same global optimum (adding tiny L2 regularization makes it strictly convex even on separable data).',
          'Because σ(wᵀx) is nonlinear, setting ∇L = 0 has no algebraic closed form like OLS. Newton–Raphson (Iteratively Reweighted Least Squares, IRLS) reaches 10+ digits of accuracy in ~5–10 steps on small/medium datasets, while AdamW/L-BFGS scales cleanly to millions of features.',
        ],
        equations: [
          { label: 'Exact Gradient & Hessian', tex: '\\nabla_{\\mathbf{w}} L = \\mathbf{X}^\\top(\\mathbf{p} - \\mathbf{y}) + \\lambda\\mathbf{w}, \\qquad \\mathbf{H} = \\mathbf{X}^\\top\\mathbf{R}\\mathbf{X} + \\lambda\\mathbf{I}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Binary Cross-Entropy Gradient & Hessian Convexity',
      goal: 'Prove the gradient equals Xᵀ(p − y) and prove the Hessian is always positive semidefinite.',
      steps: [
        { title: 'Write Bernoulli negative log-likelihood', explanation: 'Take −log of p(y|x) = σ(z)^y (1 − σ(z))^(1−y).', tex: '\\ell(z, y) = -\\bigl[y\\log\\sigma(z) + (1-y)\\log(1-\\sigma(z))\\bigr]' },
        { title: 'Compute sigmoid derivative σ′(z)', explanation: 'Differentiate (1 + e⁻ᶻ)⁻¹ directly and simplify.', tex: "\\sigma'(z) = \\frac{e^{-z}}{(1+e^{-z})^2} = \\sigma(z)\\bigl(1 - \\sigma(z)\\bigr)" },
        { title: 'Differentiate ℓ(z, y) w.r.t. logit z', explanation: 'Both σ(z) and (1 − σ(z)) cancel cleanly, leaving the iconic error term (σ(z) − y).', tex: '\\frac{\\partial \\ell}{\\partial z} = -y(1-\\sigma(z)) + (1-y)\\sigma(z) = \\sigma(z) - y' },
        { title: 'Differentiate once more for the Hessian', explanation: 'Since pᵢ(1 − pᵢ) > 0 for every finite logit, vᵀ(XᵀRX)v = ∑ pᵢ(1−pᵢ)(xᵢᵀv)² ≥ 0 for all v — proving strict convexity!', tex: '\\mathbf{H} = \\mathbf{X}^\\top\\operatorname{diag}\\bigl(p_i(1-p_i)\\bigr)\\mathbf{X} \\succeq 0' },
      ],
    },
    algorithmSteps: {
      title: 'Log-Sum-Exp Stable Softmax Training Step',
      inputs: 'Batch X ∈ ℝ^{B×d}, integer labels y ∈ {0…K−1}ᴮ, weights W ∈ ℝ^{K×d}, L2 λ, lr η',
      outputs: 'Updated weights W, calibrated class probabilities P ∈ ℝ^{B×K}',
      steps: [
        'Compute logits Z = XWᵀ + b (shape [B, K]).',
        'Shift each row for overflow safety: Z_shift = Z − max(Z, dim=1, keepdim=True).',
        'Compute stable log-probs: log_P = Z_shift − log(sum(exp(Z_shift), dim=1, keepdim=True)), and P = exp(log_P).',
        'Compute loss = mean(−log_P[arange(B), y]) + (λ/2)‖W‖_F².',
        'Compute exact gradient dW = (1/B)(P − one_hot(y))ᵀX + λW and update W ← W − η dW.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Gradient Step Time', value: 'O(BKd)', detail: 'Linear in batch size, classes K, and features d.' },
      { metric: 'Global Optimality', value: 'Guaranteed (convex)', detail: 'Unique optimum with λ > 0 regardless of initialization.' },
      { metric: 'IRLS Convergence', value: 'Quadratic (5–10 iters)', detail: 'Newton steps double correct digits each iteration near the optimum.' },
    ],
    hyperparameters: [
      { name: 'Inverse reg C (= 1/λ)', typical: '0.1–10.0', tooLow: 'Underfits; pushes all probabilities near 50%.', tooHigh: 'Weights diverge to ±∞ on linearly separable data.' },
      { name: 'Decision threshold τ', typical: '0.5 (tune for F1/recall)', tooLow: 'High recall, many false positives.', tooHigh: 'High precision, misses true positives.' },
    ],
    edgeCases: [
      { problem: 'Perfectly separable data makes weights shoot to ±∞', cause: 'Without regularization, pushing w → ∞ drives loss closer and closer to 0 forever.', fix: 'Always include mild L2 regularization (λ > 0).' },
      { problem: 'exp(z) overflows to Inf / NaN', cause: 'Large logits (> 88 in float32, > 709 in float64) overflow exp().', fix: 'Use log-sum-exp shift (subtract row max) or F.cross_entropy directly on raw logits.' },
    ],
    misconceptions: [
      { myth: 'Logistic regression is a regression algorithm.', reality: 'Despite its name, it is a classification model outputting class probabilities.' },
      { myth: 'A 0.5 threshold is always optimal.', reality: 'On imbalanced tasks (e.g., 1% fraud), tuning threshold τ to match business costs beats 0.5 heavily.' },
    ],
  },

  'svm-kernel-trick': {
    slug: 'svm-kernel-trick',
    headline: 'Soft-Margin Support Vector Machines, Lagrangian Duality & Mercer Kernels',
    prerequisitesNote: 'Builds on dot products/projections (Lesson 1) and convex duality intuition.',
    assumptions: [
      'Binary labels are encoded strictly as yᵢ ∈ {−1, +1} (not 0/1!).',
      'Feature space is scaled consistently so distances inside kernels like RBF reflect real similarity.',
      'Valid kernels K(x, z) must be symmetric positive semidefinite (Mercer’s Condition).',
    ],
    coreSections: [
      {
        heading: 'Maximum-Margin Primal & Soft-Margin Slack',
        summary: 'SVMs maximize the physical gap between classes, yielding strong generalization bounds independent of dimension.',
        paragraphs: [
          'For linearly separable data, infinitely many lines score 0 training error. Fixing the functional margin at yᵢ(wᵀxᵢ + b) ≥ 1 sets the geometric street width strictly to 2 / ‖w‖₂. Maximizing that width is equivalent to minimizing ½‖w‖₂².',
          'When classes overlap, soft-margin SVM introduces non-negative slack variables ξᵢ ≥ 0 allowing points to cross inside the margin or onto the wrong side at linear penalty C∑ξᵢ. Algebraically, this reduces cleanly to unconstrained Hinge Loss: L(w) = C∑ max(0, 1 − yᵢ(wᵀxᵢ + b)) + ½‖w‖₂². Points with margin ≥ 1 exert zero force on the boundary — they can be deleted with zero effect!',
        ],
        equations: [
          { label: 'Soft-Margin Hinge Formulation', tex: '\\min_{\\mathbf{w}, b} \\; \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C \\sum_{i=1}^{N} \\max\\!\\bigl(0,\\; 1 - y_i(\\mathbf{w}^\\top\\mathbf{x}_i + b)\\bigr)' },
        ],
      },
      {
        heading: 'Dual Form, Support Vectors & The Kernel Trick',
        summary: 'Because data appears ONLY inside inner products xᵢᵀxⱼ, swapping in K(xᵢ, xⱼ) learns infinite-dimensional boundaries in finite time.',
        paragraphs: [
          'Solving the Lagrangian dual introduces one multiplier αᵢ ∈ [0, C] per training point. At the optimum, KKT complementary slackness enforces: points safely past the margin have αᵢ = 0; points sitting right ON the margin curb have 0 < αᵢ < C (free support vectors); points violating the margin have αᵢ = C (bounded support vectors).',
          'The RBF (Gaussian) kernel K(x, z) = exp(−γ‖x − z‖₂²) implicitly maps inputs into an infinite-dimensional polynomial feature space via its Taylor series — yet evaluates in O(d) arithmetic without ever constructing that space!',
        ],
        equations: [
          { label: 'Dual SVM & RBF Kernel', tex: '\\max_{0\\le\\alpha_i\\le C}\\; \\sum_{i=1}^{N}\\alpha_i - \\frac{1}{2}\\sum_{i,j} \\alpha_i\\alpha_j y_i y_j K(\\mathbf{x}_i, \\mathbf{x}_j), \\qquad K_{\\text{RBF}}(\\mathbf{x},\\mathbf{z}) = e^{-\\gamma\\|\\mathbf{x}-\\mathbf{z}\\|_2^2}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Primal Soft-Margin → Dual Kernel Form',
      goal: 'Eliminate w and b using Lagrangian stationarity to expose pairwise dot products xᵢᵀxⱼ.',
      steps: [
        { title: 'Form the primal Lagrangian', explanation: 'Attach multipliers αᵢ ≥ 0 to margin constraints and μᵢ ≥ 0 to slack constraints ξᵢ ≥ 0.', tex: '\\mathcal{L} = \\frac{1}{2}\\|\\mathbf{w}\\|_2^2 + C\\sum_i\\xi_i - \\sum_i\\alpha_i\\bigl[y_i(\\mathbf{w}^\\top\\mathbf{x}_i+b)-1+\\xi_i\\bigr] - \\sum_i\\mu_i\\xi_i' },
        { title: 'Set gradients w.r.t. w, b, and ξᵢ to zero', explanation: 'Stationarity reveals w is purely a weighted sum of training points, multipliers balance across classes, and 0 ≤ αᵢ ≤ C.', tex: '\\mathbf{w} = \\sum_{i=1}^N \\alpha_i y_i \\mathbf{x}_i, \\qquad \\sum_{i=1}^N \\alpha_i y_i = 0, \\qquad \\alpha_i + \\mu_i = C \\implies 0 \\le \\alpha_i \\le C' },
        { title: 'Substitute w back into ℒ', explanation: 'Terms containing b and ξᵢ cancel identically! What remains depends purely on dot products xᵢᵀxⱼ.', tex: '\\mathcal{L}_{\\text{dual}}(\\boldsymbol{\\alpha}) = \\sum_i \\alpha_i - \\frac{1}{2}\\sum_{i,j} \\alpha_i\\alpha_j y_i y_j (\\mathbf{x}_i^\\top\\mathbf{x}_j)' },
        { title: 'Replace xᵢᵀxⱼ with K(xᵢ, xⱼ) for prediction', explanation: 'Predictions sum strictly over active support vectors (αᵢ > 0).', tex: 'f(\\mathbf{x}) = \\sum_{i:\\,\\alpha_i > 0} \\alpha_i y_i K(\\mathbf{x}_i, \\mathbf{x}) + b' },
      ],
    },
    algorithmSteps: {
      title: 'Kernel SVM Training & Prediction (SMO Idea)',
      inputs: 'Scaled features X ∈ ℝ^{N×d}, labels y ∈ {−1, +1}ᴺ, penalty C, kernel width γ',
      outputs: 'Support vector indices, dual weights αᵢ, bias b',
      steps: [
        'Precompute (or cache) kernel values K(xᵢ, xⱼ) = exp(−γ‖xᵢ − xⱼ‖₂²).',
        'Initialize α ← 0, b ← 0.',
        'Repeatedly pick pairs (i, j) violating KKT optimality and update (αᵢ, αⱼ) analytically in closed form while maintaining αᵢyᵢ + αⱼyⱼ constant and bounds [0, C].',
        'Recover bias b by averaging yᵢ − ∑_k α_k y_k K(x_k, xᵢ) over free support vectors (0 < αᵢ < C).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Kernel SVM Train Time', value: 'O(N² to N³)', detail: 'Scales super-linearly with N — slow past ~50K–100K rows.' },
      { metric: 'Linear SVM (Primal)', value: 'O(Nd)', detail: 'Fast coordinate descent works cleanly on millions of rows.' },
      { metric: 'Convexity Guarantee', value: 'Global optimum', detail: 'Mercer kernels guarantee PSD quadratic program.' },
    ],
    hyperparameters: [
      { name: 'Penalty C', typical: '0.1–100 (log grid)', tooLow: 'Very wide margin, ignores real errors (high bias).', tooHigh: 'Chases noisy outliers (narrow jagged boundary).' },
      { name: 'RBF width γ', typical: '1 / (d · Var(X))', tooLow: 'Flat nearly linear decision boundary.', tooHigh: 'Tiny sharp islands memorizing each point.' },
    ],
    edgeCases: [
      { problem: 'Unscaled features destroy RBF kernels', cause: 'A column spanning [0, 10000] dominates squared distance ‖x − z‖² completely, drowning other features.', fix: 'Always standardize features inside a pipeline before RBF SVM.' },
      { problem: 'Raw SVM margins are NOT calibrated probabilities', cause: 'Margin distance has no probabilistic likelihood normalization.', fix: 'Apply Platt scaling (logistic fit on validation margins) if probabilities are needed.' },
    ],
    misconceptions: [
      { myth: 'SVM always beats neural nets on images and text.', reality: 'Kernel SVMs excel on small/medium tabular data, while deep nets dominate large raw perception datasets.' },
      { myth: 'Increasing C widens the margin.', reality: 'Higher C penalizes violations harder, making the margin narrower and stricter.' },
    ],
  },

  'decision-trees-random-forests': {
    slug: 'decision-trees-random-forests',
    headline: 'CART Decision Trees, Impurity Criteria, Pruning, Bagging & Random Forests',
    prerequisitesNote: 'Uses entropy concepts from Lesson 4 and bias–variance decomposition from Ch. 6.',
    assumptions: [
      'Splits are greedy, recursive, and axis-aligned (single feature threshold xⱼ ≤ t at each node).',
      'Trees are invariant to monotonic feature scaling (no standardization needed!).',
      'Random Forest assumes weak correlation ρ between diverse bootstrap trees.',
    ],
    coreSections: [
      {
        heading: 'Impurity Splitting & Greedy CART Growth',
        summary: 'At every node, CART checks every feature and threshold to pick the single split maximizing purity gain.',
        paragraphs: [
          'For classification with class fractions p_k inside node m, Gini impurity G = 1 − ∑ p_k² measures the chance a random item is mislabeled if guessed randomly from the node distribution. Entropy H = −∑ p_k log₂ p_k behaves very similarly (slightly steeper near 0/1) and gives Information Gain = H(parent) − weighted average H(children). For regression, CART minimizes within-leaf variance (MSE), predicting the leaf mean.',
          'Each binary split partitions feature space into rectangular boxes. Without stopping rules, a tree splits until every leaf holds 1 sample (zero train error, massive variance). Cost-complexity pruning adds α · (# leaves) to penalize sprawling trees cleanly.',
        ],
        equations: [
          { label: 'Gini Gain & Regression MSE Split', tex: 'G(m) = 1 - \\sum_{k=1}^{K} p_{mk}^2, \\qquad \\Delta I = I(\\text{parent}) - \\frac{N_L}{N}I(L) - \\frac{N_R}{N}I(R)' },
        ],
      },
      {
        heading: 'Why Bagging + Random Feature Subsets Slash Variance',
        summary: 'Averaging B correlated trees drops variance from σ² down to ρσ² + (1−ρ)σ²/B.',
        paragraphs: [
          'Suppose B trees each have variance σ² and pairwise correlation ρ. Their average has variance Var(f̄) = ρσ² + (1 − ρ)/B · σ². As B → ∞, the second term disappears, yet the floor ρσ² remains! Plain Bagging (bootstrap rows) lowers ρ slightly; Random Forests go further by showing only a random subset of m ≈ √d features (classification) or d/3 (regression) at every single split.',
          'A free bonus of bootstrap sampling: each sample misses ~36.8% (= e⁻¹) of trees, creating Out-Of-Bag (OOB) validation error without reserving a separate validation split!',
        ],
        equations: [
          { label: 'Ensemble Variance Formula', tex: '\\operatorname{Var}\\!\\left(\\frac{1}{B}\\sum_{b=1}^{B} T_b\\right) = \\rho\\sigma^2 + \\frac{1 - \\rho}{B}\\,\\sigma^2' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Out-of-Bag Fraction (36.8%) & Ensemble Variance',
      goal: 'Prove both the e⁻¹ out-of-bag probability and the correlated-average variance identity.',
      steps: [
        { title: 'Compute probability a sample is missed in one bootstrap draw', explanation: 'Drawing N items WITH replacement gives probability (1 − 1/N) of missing sample i on each draw, repeated N independent times.', tex: 'P(i \\notin \\text{bag}) = \\left(1 - \\frac{1}{N}\\right)^N' },
        { title: 'Take the large-N limit', explanation: 'By the definition of Euler’s number e, (1 − 1/N)^N → e⁻¹ ≈ 0.3679 (36.8%).', tex: '\\lim_{N\\to\\infty}\\left(1 - \\frac{1}{N}\\right)^N = e^{-1} \\approx 0.368' },
        { title: 'Expand variance of average of B trees', explanation: 'Split the double sum into B diagonal variance terms (σ²) and B(B − 1) off-diagonal covariance terms (ρσ²).', tex: '\\operatorname{Var}(\\bar{T}) = \\frac{1}{B^2}\\bigl(B\\sigma^2 + B(B-1)\\rho\\sigma^2\\bigr) = \\rho\\sigma^2 + \\frac{1-\\rho}{B}\\sigma^2' },
        { title: 'Read off the core insight', explanation: 'Adding more trees crushes the 1/B term, while random feature subsampling lowers ρ — attacking both terms simultaneously!', tex: '\\text{more trees} \\downarrow \\frac{1-\\rho}{B}, \\qquad \\text{random features} \\downarrow \\rho' },
      ],
    },
    algorithmSteps: {
      title: 'Random Forest Training',
      inputs: 'Data (X, y) with N rows, d features, trees B, max_features m, min_samples_leaf',
      outputs: 'Forest ensemble {T₁,…,T_B} and OOB score',
      steps: [
        'For b = 1…B: draw N rows uniformly with replacement (bootstrap sample D_b).',
        'Grow tree T_b recursively: at each node, randomly sample m feature columns (no replacement).',
        'Among those m features, find the split (j*, t*) maximizing impurity decrease (Gini / Entropy / MSE).',
        'Stop splitting when reaching max_depth, pure node, or min_samples_leaf; store majority class or mean value.',
        'At test time, average leaf probabilities (classification) or values (regression) across all B trees.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Single Tree Train', value: 'O(d N log N)', detail: 'Sorting each feature once per level (or O(dN) with histograms).' },
      { metric: 'Forest Train Time', value: 'O(B · m N log N)', detail: 'Trivially parallelizable across CPU cores.' },
      { metric: 'Scaling Invariance', value: 'Exact', detail: 'Monotonic feature transforms never change split order.' },
    ],
    hyperparameters: [
      { name: 'n_estimators B', typical: '200–1000', tooLow: 'Noisy high variance predictions.', tooHigh: 'Diminishing returns; slower inference only (rarely overfits!).' },
      { name: 'max_features m', typical: '√d (cls) / d/3 (reg)', tooLow: 'Trees become weak/biased.', tooHigh: 'Trees correlate heavily (ρ rises), hurting variance reduction.' },
    ],
    edgeCases: [
      { problem: 'Cannot extrapolate beyond training range in regression', cause: 'Every leaf predicts a constant average of training y values inside that box.', fix: 'Use linear models or hybrid residual models when forecasting growing trends (e.g., future inflation).' },
      { problem: 'Impurity feature importance favors high-cardinality IDs', cause: 'Columns with 1,000 unique values offer more split points to memorize noise.', fix: 'Use permutation importance on a held-out validation set instead.' },
    ],
    misconceptions: [
      { myth: 'Adding more trees to a Random Forest eventually overfits.', reality: 'Averaging more independent trees stabilizes variance toward ρσ² — it almost never overfits.' },
      { myth: 'You must standardize inputs for Decision Trees.', reality: 'Threshold orderings xⱼ ≤ t are completely unaffected by scaling or log transforms.' },
    ],
  },

  'adaboost-gradient-boosting': {
    slug: 'adaboost-gradient-boosting',
    headline: 'Boosting Theory: AdaBoost Exponential Loss & Functional Gradient Descent (GBDT)',
    prerequisitesNote: 'Builds on Decision Trees (Ch. 10) and gradients (Lesson 2).',
    assumptions: [
      'Weak base learners h_m (shallow trees) perform slightly better than random guessing.',
      'Loss function L(y, F) is convex and differentiable in prediction F for gradient boosting.',
      'Small learning rate ν plus early stopping control sequential overfitting.',
    ],
    coreSections: [
      {
        heading: 'AdaBoost as Stagewise Exponential Loss Minimization',
        summary: 'AdaBoost quietly minimizes exp(−y·F(x)), doubling down on every misclassified point.',
        paragraphs: [
          'AdaBoost trains shallow stumps sequentially. After stump m makes weighted error ε_m < 0.5, it receives vote weight α_m = ½ ln((1 − ε_m) / ε_m), and every sample gets updated: correct points shrink while missed points grow by exp(α_m).',
          'Because exponential loss grows dramatically for negative margins y·F(x) < 0, clean datasets boost rapidly to tiny test error — yet noisy mislabeled outliers attract runaway weights and can destabilize pure AdaBoost compared to smoother log-loss GBDTs.',
        ],
        equations: [
          { label: 'AdaBoost Stump Vote & Weight Update', tex: '\\alpha_m = \\frac{1}{2}\\ln\\!\\left(\\frac{1-\\varepsilon_m}{\\varepsilon_m}\\right), \\qquad w_i \\leftarrow w_i \\exp(-\\alpha_m y_i h_m(x_i))' },
        ],
      },
      {
        heading: 'Gradient Boosting as Gradient Descent in Function Space',
        summary: 'Instead of tweaking weights w, GBDT takes downhill steps by adding tiny regression trees approximating −∂L/∂F.',
        paragraphs: [
          'View the current ensemble prediction vector F = [F(x₁),…,F(x_N)] as parameters. Minimizing loss L(y, F) via steepest descent moves F along negative gradient r_i = −∂L(yᵢ, Fᵢ)/∂Fᵢ. Because we must generalize to unseen x, we fit a shallow regression tree h_m(x) directly to those pseudo-residuals r_i!',
          'Modern libraries (XGBoost, LightGBM, CatBoost) go one step further to second-order Newton boosting: using both gradient gᵢ and Hessian hᵢ inside each leaf score −(∑ gᵢ) / (∑ hᵢ + λ) gives faster convergence and built-in L2 regularization.',
        ],
        equations: [
          { label: 'Second-Order Optimal Leaf Weight (XGBoost)', tex: 'w_j^* = -\\frac{\\sum_{i\\in I_j} g_i}{\\sum_{i\\in I_j} h_i + \\lambda}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Pseudo-Residuals & Second-Order Leaf Optimal Value',
      goal: 'Derive the exact Newton leaf weight minimizing regularized second-order boosting loss.',
      steps: [
        { title: 'Compute pseudo-residual for common losses', explanation: 'For squared error ½(y − F)², negative gradient equals exact residual (y − F). For binary log-loss, it equals (y − σ(F)).', tex: 'r_i = -\\left.\\frac{\\partial L(y_i, F)}{\\partial F}\\right|_{F = F_{m-1}(x_i)}' },
        { title: 'Write 2nd-order Taylor expansion around F_{m−1}', explanation: 'Expand adding tree h(x) with L2 leaf penalty ½λ∑wⱼ² and γ per leaf.', tex: '\\tilde{\\mathcal{L}} = \\sum_{j=1}^T \\left[\\left(\\sum_{i\\in I_j} g_i\\right) w_j + \\frac{1}{2}\\left(\\sum_{i\\in I_j} h_i + \\lambda\\right) w_j^2\\right] + \\gamma T' },
        { title: 'Differentiate w.r.t. leaf value wⱼ and set to zero', explanation: 'Let Gⱼ = ∑_{i∈Iⱼ} gᵢ and Hⱼ = ∑_{i∈Iⱼ} hᵢ. Solve the simple 1D quadratic!', tex: 'G_j + (H_j + \\lambda) w_j = 0 \\implies w_j^* = -\\frac{G_j}{H_j + \\lambda}' },
        { title: 'Substitute wⱼ* to get split gain formula', explanation: 'Evaluating the drop in loss gives the exact fast formula used to score every candidate histogram split.', tex: '\\text{Gain} = \\frac{1}{2}\\left[\\frac{G_L^2}{H_L+\\lambda} + \\frac{G_R^2}{H_R+\\lambda} - \\frac{(G_L+G_R)^2}{H_L+H_R+\\lambda}\\right] - \\gamma' },
      ],
    },
    algorithmSteps: {
      title: 'Gradient Boosted Decision Trees (GBDT)',
      inputs: 'Data (X, y), loss L, iterations M, learning rate ν, max_depth, subsample ratio',
      outputs: 'Additive model F_M(x) = F₀(x) + ν ∑_{m=1}^M γ_m h_m(x)',
      steps: [
        'Initialize constant prediction F₀ = argmin_c ∑ L(yᵢ, c) (mean for MSE, log-odds for log-loss).',
        'For m = 1…M: compute pseudo-residuals gᵢ = ∂L/∂F and curvature hᵢ = ∂²L/∂F² at current F_{m−1}.',
        'Fit a shallow tree h_m (depth 3–6) using gradient/Hessian split gain (optionally on a random row subsample).',
        'Update ensemble: F_m(x) ← F_{m−1}(x) + ν · h_m(x); stop early if validation loss stops improving.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Histogram GBDT Train', value: 'O(M · d · N + bins)', detail: '255-bin histograms make XGBoost/LightGBM dramatically faster than exact sorting.' },
      { metric: 'Bias Reduction', value: 'Primary strength', detail: 'Sequential residual chasing shrinks bias far more than Bagging alone.' },
      { metric: 'Tabular Dominance', value: 'State-of-the-art', detail: 'Consistently rivals or beats deep nets on heterogeneous tabular data.' },
    ],
    hyperparameters: [
      { name: 'Learning rate ν', typical: '0.01–0.1 (with early stop)', tooLow: 'Needs thousands of trees (slow).', tooHigh: 'Overfits quickly and overshoots loss valley.' },
      { name: 'max_depth', typical: '3–8', tooLow: 'Misses multi-feature interactions.', tooHigh: 'Memorizes training noise rapidly.' },
    ],
    edgeCases: [
      { problem: 'Unlike Random Forests, GBDT CAN overfit as M grows', cause: 'Later trees keep fitting pure noise in leftover residuals.', fix: 'Always monitor a validation set with early_stopping_rounds (e.g., 50).' },
      { problem: 'Mislabeled outliers hijack AdaBoost', cause: 'Exponential loss puts unbounded weight on impossible examples.', fix: 'Use log-loss or Huber loss GBDTs with clipping/subsampling.' },
    ],
    misconceptions: [
      { myth: 'Bagging and Boosting solve the same problem.', reality: 'Bagging cuts variance (deep parallel trees); Boosting cuts bias (shallow sequential trees).' },
      { myth: 'Deeper boosted trees are always better.', reality: 'Shallow trees generalize much better in boosting because interactions build cleanly across rounds.' },
    ],
  },

  'pca-kmeans-gmm-em': {
    slug: 'pca-kmeans-gmm-em',
    headline: 'Unsupervised Learning: PCA Variance/SVD, K-Means & GMM Expectation–Maximization',
    prerequisitesNote: 'Combines SVD (Lesson 1), multivariate Gaussians (Lesson 3), and KL divergence (Lesson 4).',
    assumptions: [
      'PCA requires centered features (mean 0 per column); standardize if units differ.',
      'K-Means assumes roughly spherical, equal-sized clusters measured by Euclidean distance.',
      'GMM models data as a weighted sum of K multivariate Gaussians with positive-definite covariances Σ_k.',
    ],
    coreSections: [
      {
        heading: 'PCA: Maximum Variance = Minimum Reconstruction Error = SVD',
        summary: 'Finding the direction of widest spread and finding the closest shadow line are mathematically identical.',
        paragraphs: [
          'For centered data X ∈ ℝ^{N×d}, total variance ∑‖xᵢ‖₂² equals the sum of squared projections plus squared residual distances (Pythagoras!). Maximizing projected variance therefore minimizes squared reconstruction error simultaneously.',
          'The top k eigenvectors of sample covariance S = (1/(N−1))XᵀX equal the top k right singular vectors V_k of X. Explained variance ratio is σᵢ² / ∑ⱼ σⱼ², giving a principled rule to pick k (e.g., keep 95% variance).',
        ],
        equations: [
          { label: 'PCA Equivalence via SVD', tex: '\\mathbf{X} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top \\implies \\mathbf{Z}_k = \\mathbf{X}\\mathbf{V}_k = \\mathbf{U}_k\\boldsymbol{\\Sigma}_k, \\qquad \\text{Var ratio}_i = \\frac{\\sigma_i^2}{\\sum_j \\sigma_j^2}' },
        ],
      },
      {
        heading: 'K-Means vs GMM + EM Lower-Bound Guarantee',
        summary: 'K-Means is the zero-variance hard-assignment limit of Expectation–Maximization on Gaussian Mixtures.',
        paragraphs: [
          'K-Means minimizes within-cluster sum of squares ∑_i ∑_k r_{ik}‖xᵢ − μ_k‖₂² by alternating hard assignments and centroid averaging. Because the problem is non-convex, bad initial centroids yield suboptimal local traps — k-means++ initialization spreads starting centers probabilistically by D(x)² distance, giving O(log K) expected optimality.',
          'GMM replaces hard {0, 1} assignments with soft posterior responsibilities γ_{ik} = P(zᵢ = k | xᵢ), letting clusters form tilted ellipses of unequal sizes. The EM algorithm alternates computing γ_{ik} (E-step) and updating mixing weights π_k, means μ_k, and covariances Σ_k (M-step), guaranteed never to decrease total log-likelihood!',
        ],
        equations: [
          { label: 'GMM Log-Likelihood & E-Step Responsibility', tex: '\\gamma_{ik} = \\frac{\\pi_k\\,\\mathcal{N}(\\mathbf{x}_i\\mid\\boldsymbol{\\mu}_k,\\boldsymbol{\\Sigma}_k)}{\\sum_{j=1}^K \\pi_j\\,\\mathcal{N}(\\mathbf{x}_i\\mid\\boldsymbol{\\mu}_j,\\boldsymbol{\\Sigma}_j)}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why Every EM Iteration Never Lowers Log-Likelihood',
      goal: 'Prove log p(X | θ) = ELBO(q, θ) + D_KL(q ‖ p(Z|X,θ)) so alternating E/M ascends monotonically.',
      steps: [
        { title: 'Introduce any distribution q(Z) over hidden cluster labels', explanation: 'Rewrite log p(X | θ) as an expectation over q(Z) using the product rule p(X, Z) = p(Z|X)p(X).', tex: '\\log p(X\\mid\\theta) = \\mathbb{E}_{q}\\!\\left[\\log\\frac{p(X, Z\\mid\\theta)}{q(Z)}\\right] + D_{\\mathrm{KL}}\\bigl(q(Z)\\,\\Vert\\,p(Z\\mid X,\\theta)\\bigr)' },
        { title: 'E-step eliminates the KL gap completely', explanation: 'Since D_KL ≥ 0, the first term (ELBO) always sits BELOW true log-likelihood. Setting q(Z) ← p(Z | X, θ_t) makes D_KL = 0, so ELBO touches the true log-likelihood EXACTLY at θ_t!', tex: 'q^{(t)}(Z) = p(Z\\mid X,\\theta^{(t)}) \\implies \\mathcal{L}(q^{(t)},\\theta^{(t)}) = \\log p(X\\mid\\theta^{(t)})' },
        { title: 'M-step maximizes the tractable ELBO over θ', explanation: 'Updating π_k, μ_k, Σ_k using weighted empirical averages maximizes the first term while holding q fixed.', tex: '\\theta^{(t+1)} = \\arg\\max_\\theta \\mathcal{L}(q^{(t)},\\theta) \\ge \\mathcal{L}(q^{(t)},\\theta^{(t)})' },
        { title: 'Conclude monotonic ascent', explanation: 'Because true log-likelihood ≥ ELBO everywhere (D_KL ≥ 0), θ^{t+1} is guaranteed at least as good as θ^t.', tex: '\\log p(X\\mid\\theta^{(t+1)}) \\ge \\mathcal{L}(q^{(t)},\\theta^{(t+1)}) \\ge \\log p(X\\mid\\theta^{(t)})' },
      ],
    },
    algorithmSteps: {
      title: 'GMM Fitting via Expectation–Maximization',
      inputs: 'Data X ∈ ℝ^{N×d}, clusters K, covariance jitter ε = 1e-6, restarts R',
      outputs: 'Mixing weights π_k, means μ_k, covariances Σ_k, soft labels γ_{ik}',
      steps: [
        'Initialize means μ_k with k-means++, Σ_k ← cov(X) + εI, π_k ← 1/K.',
        'E-step: compute log-weighted Gaussian densities for every (i, k) and normalize via log-sum-exp to get γ_{ik}.',
        'M-step: set N_k = ∑_i γ_{ik}, π_k = N_k / N, μ_k = (1/N_k)∑_i γ_{ik}xᵢ, Σ_k = (1/N_k)∑_i γ_{ik}(xᵢ−μ_k)(xᵢ−μ_k)ᵀ + εI.',
        'Repeat E and M until log-likelihood change < tol (keep best of R random restarts).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'PCA via SVD', value: 'O(min(Nd², N²d))', detail: 'Globally optimal linear subspace under MSE.' },
      { metric: 'K-Means (Lloyd)', value: 'O(iter · NKd)', detail: 'Converges strictly to a local minimum.' },
      { metric: 'GMM EM Ascent', value: 'Monotonic', detail: 'Guaranteed non-decreasing log-likelihood every step.' },
    ],
    hyperparameters: [
      { name: 'Number of clusters K', typical: 'Elbow / Silhouette / BIC', tooLow: 'Merges distinct groups together.', tooHigh: 'Splits single clouds arbitrarily.' },
      { name: 'Covariance type', typical: 'full / diag / tied', tooLow: 'Spherical misses tilted ellipses.', tooHigh: 'Full Σ needs O(Kd²) params and can collapse.' },
    ],
    edgeCases: [
      { problem: 'GMM singularity collapse (likelihood → +∞)', cause: 'A single Gaussian shrinks onto 1 exact data point (σ → 0), spiking PDF density to +∞.', fix: 'Add small diagonal jitter εI (reg_covar) to every Σ_k at each M-step.' },
      { problem: 'PCA misses nonlinear curved manifolds', cause: 'PCA only projects onto flat hyperplanes (fails on spirals/Swiss rolls).', fix: 'Use nonlinear embeddings (UMAP, t-SNE, autoencoders) for curved visualization.' },
    ],
    misconceptions: [
      { myth: 'PCA picks features directly from your original table.', reality: 'Principal components are weighted linear COMBINATIONS of all original features.' },
      { myth: 'K-Means always finds the same clusters regardless of start.', reality: 'It is non-convex — always run k-means++ with multiple restarts (n_init = 10+).' },
    ],
  },
};
