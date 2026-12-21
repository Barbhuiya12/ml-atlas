import type { CompleteTheory } from '../../types/theory';

export const STAGE0_THEORY: Record<string, CompleteTheory> = {
  'linear-algebra-svd': {
    slug: 'linear-algebra-svd',
    headline: 'Vector Spaces, Orthogonality, Projections & the Full Theory of SVD',
    prerequisitesNote:
      'Self-contained starting point. Only basic arithmetic, coordinates (x, y), and the Pythagorean theorem are assumed.',
    assumptions: [
      'Vectors are column vectors in ℝⁿ unless explicitly transposed (xᵀ is a row vector).',
      'Matrices are linear maps: A(αx + βy) = αAx + βAy for all vectors x, y and scalars α, β.',
      'We measure length with the Euclidean (L2) norm ‖x‖₂ = √(xᵀx) and angles via cos θ = (xᵀy) / (‖x‖₂‖y‖₂).',
    ],
    coreSections: [
      {
        heading: 'Vector Spaces, Subspaces & The Four Fundamental Subspaces',
        summary: 'Every m×n matrix A partitions both its input space ℝⁿ and output space ℝᵐ into two perpendicular pieces.',
        paragraphs: [
          'A matrix A ∈ ℝᵐˣⁿ encodes a linear transformation from ℝⁿ to ℝᵐ. The column space Col(A) is the set of all outputs Ax you can reach — it is the span of A’s columns and its dimension is the rank r. The null space Null(A) is the set of all inputs x that A collapses to zero (Ax = 0), with dimension n − r by the Rank–Nullity Theorem.',
          'On the transpose side, the row space Row(A) = Col(Aᵀ) lives in ℝⁿ and sits strictly perpendicular to Null(A): every input splits uniquely into a piece in Row(A) that survives A and a piece in Null(A) that vanishes. Likewise, Col(A) and Null(Aᵀ) form an orthogonal pair covering all of ℝᵐ. Together these four subspaces explain when linear systems Ax = b have zero, one, or infinitely many solutions.',
        ],
        equations: [
          { label: 'Rank–Nullity Theorem', tex: '\\operatorname{rank}(\\mathbf{A}) + \\dim(\\operatorname{Null}(\\mathbf{A})) = n' },
          { label: 'Orthogonal Complements', tex: '\\operatorname{Row}(\\mathbf{A}) \\perp \\operatorname{Null}(\\mathbf{A}), \\qquad \\operatorname{Col}(\\mathbf{A}) \\perp \\operatorname{Null}(\\mathbf{A}^\\top)' },
        ],
      },
      {
        heading: 'Orthogonal Matrices, Projections & Spectral Theorem',
        summary: 'Perpendicular unit vectors turn geometry into trivial arithmetic and guarantee real eigenvalues for symmetric matrices.',
        paragraphs: [
          'A square matrix Q is orthogonal when its columns are orthonormal: QᵀQ = QQᵀ = I. Multiplying by Q never changes lengths or angles (‖Qx‖₂ = ‖x‖₂) and its inverse is free (Q⁻¹ = Qᵀ). Its determinant is strictly +1 (pure rotation) or −1 (rotation plus mirror reflection).',
          'To project a vector x orthogonally onto a subspace spanned by independent columns of B, the error (x − Bw) must be perpendicular to every column of B, giving Bᵀ(x − Bw) = 0 and the projection matrix P = B(BᵀB)⁻¹Bᵀ. When B already has orthonormal columns Q, this simplifies immediately to P = QQᵀ and the coordinates are simply Qᵀx — zero matrix inversion required.',
          'For any real symmetric matrix S = Sᵀ, the Spectral Theorem guarantees all eigenvalues λᵢ are real and eigenvectors can be chosen orthonormal: S = QΛQᵀ. Symmetric matrices therefore act purely as stretching along mutually perpendicular axes.',
        ],
        equations: [
          { label: 'General vs Orthonormal Projection', tex: '\\mathbf{P} = \\mathbf{B}(\\mathbf{B}^\\top \\mathbf{B})^{-1}\\mathbf{B}^\\top, \\qquad \\mathbf{P}_{\\text{ortho}} = \\mathbf{Q}\\mathbf{Q}^\\top' },
          { label: 'Spectral Decomposition (S = Sᵀ)', tex: '\\mathbf{S} = \\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^\\top = \\sum_{i=1}^{n} \\lambda_i \\mathbf{q}_i \\mathbf{q}_i^\\top' },
        ],
      },
      {
        heading: 'Matrix Norms, Condition Number & Eckart–Young–Mirsky Optimality',
        summary: 'SVD gives exact formulas for operator stretch, total energy, numerical stability, and optimal compression.',
        paragraphs: [
          'Unlike eigendecomposition (which requires square matrices and can fail when eigenvectors aren’t independent), Singular Value Decomposition exists for EVERY real or complex matrix A ∈ ℝᵐˣⁿ. Writing A = UΣVᵀ sorts non-negative singular values σ₁ ≥ σ₂ ≥ … ≥ σ_r > 0 from strongest direction to weakest.',
          'Three fundamental metrics drop out directly from Σ: the spectral (operator) norm ‖A‖₂ = σ₁ is the maximum stretch factor on any unit vector; the Frobenius norm ‖A‖_F = √(∑σᵢ²) measures total matrix energy; and the condition number κ(A) = σ₁ / σ_r measures how badly small input noise blows up when solving Ax = b.',
          'By the Eckart–Young–Mirsky Theorem, keeping only the top k rank-1 terms A_k = ∑_{i=1}^k σᵢ uᵢ vᵢᵀ produces the mathematically BEST possible rank-k approximation under BOTH the spectral norm (error = σ_{k+1}) and Frobenius norm (error = √(∑_{i=k+1}^r σᵢ²)).',
        ],
        equations: [
          { label: 'Norms & Condition Number', tex: '\\|\\mathbf{A}\\|_2 = \\sigma_1, \\qquad \\|\\mathbf{A}\\|_F = \\sqrt{\\sum_{i=1}^{r}\\sigma_i^2}, \\qquad \\kappa(\\mathbf{A}) = \\frac{\\sigma_1}{\\sigma_r}' },
          { label: 'Eckart–Young–Mirsky Error', tex: '\\min_{\\operatorname{rank}(\\mathbf{B})\\le k} \\|\\mathbf{A} - \\mathbf{B}\\|_F = \\sqrt{\\sum_{i=k+1}^{r}\\sigma_i^2}, \\qquad \\min_{\\operatorname{rank}(\\mathbf{B})\\le k} \\|\\mathbf{A} - \\mathbf{B}\\|_2 = \\sigma_{k+1}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why Every Matrix Has an SVD (A = UΣVᵀ)',
      goal: 'Construct orthonormal U, orthonormal V, and diagonal non-negative Σ for any matrix A ∈ ℝᵐˣⁿ.',
      steps: [
        {
          title: 'Form the symmetric Gram matrix AᵀA',
          explanation: 'Even if A is rectangular, AᵀA is square (n×n) and symmetric because (AᵀA)ᵀ = AᵀA. For every vector x, xᵀ(AᵀA)x = ‖Ax‖₂² ≥ 0, so AᵀA is positive semidefinite (all eigenvalues λᵢ ≥ 0).',
          tex: '\\mathbf{x}^\\top(\\mathbf{A}^\\top\\mathbf{A})\\mathbf{x} = \\|\\mathbf{A}\\mathbf{x}\\|_2^2 \\ge 0 \\implies \\lambda_i \\ge 0',
        },
        {
          title: 'Apply the Spectral Theorem to get V and Σ',
          explanation: 'Find orthonormal eigenvectors v₁,…,vₙ of AᵀA sorted so λ₁ ≥ λ₂ ≥ … ≥ λ_r > 0 = λ_{r+1} = … = λₙ. Define singular values σᵢ = √λᵢ > 0 for i ≤ r, and collect the vᵢ as columns of orthogonal V.',
          tex: '\\mathbf{A}^\\top\\mathbf{A}\\mathbf{v}_i = \\lambda_i\\mathbf{v}_i, \\qquad \\sigma_i = \\sqrt{\\lambda_i}',
        },
        {
          title: 'Define the left singular vectors uᵢ',
          explanation: 'For each nonzero singular value i ≤ r, map vᵢ through A and rescale to unit length. Check orthogonality: uᵢᵀuⱼ equals δᵢⱼ automatically because the vᵢ are orthogonal eigenvectors of AᵀA.',
          tex: '\\mathbf{u}_i = \\frac{1}{\\sigma_i}\\mathbf{A}\\mathbf{v}_i \\implies \\mathbf{u}_i^\\top\\mathbf{u}_j = \\frac{\\mathbf{v}_i^\\top\\mathbf{A}^\\top\\mathbf{A}\\mathbf{v}_j}{\\sigma_i\\sigma_j} = \\frac{\\lambda_j}{\\sigma_i\\sigma_j}\\delta_{ij} = \\delta_{ij}',
        },
        {
          title: 'Complete U and assemble the matrix identity',
          explanation: 'Extend {u₁,…,u_r} to a full orthonormal basis of ℝᵐ (any unit vectors spanning Null(Aᵀ)). For i > r, Avᵢ = 0 since ‖Avᵢ‖² = λᵢ = 0. Therefore AV = UΣ column by column; right-multiply by Vᵀ (using VVᵀ = I) to conclude.',
          tex: '\\mathbf{A}\\mathbf{V} = \\mathbf{U}\\boldsymbol{\\Sigma} \\implies \\mathbf{A} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top = \\sum_{i=1}^{r} \\sigma_i\\mathbf{u}_i\\mathbf{v}_i^\\top',
        },
      ],
    },
    algorithmSteps: {
      title: 'Modified Gram–Schmidt Orthonormalization & Low-Rank SVD Compression',
      inputs: 'Matrix A ∈ ℝᵐˣⁿ, target rank k ≤ min(m, n)',
      outputs: 'Orthonormal Q (from columns) or optimal rank-k approximation A_k',
      steps: [
        'To orthonormalize columns [a₁,…,aₙ]: initialize working vectors vⱼ ← aⱼ for j = 1…n.',
        'For i = 1…n: set qᵢ ← vᵢ / ‖vᵢ‖₂ (if norm ≈ 0, column is linearly dependent).',
        'For every later column j = i+1…n: subtract its component along qᵢ immediately (vⱼ ← vⱼ − (qᵢᵀvⱼ)qᵢ). Updating vⱼ in place (Modified GS) prevents catastrophic rounding error.',
        'For rank-k compression: compute A = UΣVᵀ using bidiagonalization/QR (never form AᵀA explicitly in floating point — that squares the condition number κ!).',
        'Slice the first k columns of U (shape [m, k]), top k singular values Σ_k (shape [k]), and top k rows of Vᵀ (shape [k, n]), then return A_k = (U_k · Σ_k) @ V_kᵀ.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Full / Thin SVD Time', value: 'O(min(m²n, mn²))', detail: 'Exact Golub–Reinsch or divide-and-conquer cost for m×n matrices.' },
      { metric: 'Rank-k Storage', value: 'k(m + n + 1) floats', detail: 'Replaces m×n entries; huge savings whenever k ≪ min(m, n).' },
      { metric: 'Optimality Guarantee', value: 'Globally optimal', detail: 'Eckart–Young–Mirsky holds under both spectral and Frobenius norms.' },
      { metric: 'Randomized SVD', value: 'O(mnk)', detail: 'Fast approximate SVD for huge matrices using k random projections.' },
    ],
    hyperparameters: [
      { name: 'Target rank k', typical: '1–20% of min(m, n)', tooLow: 'Blurry reconstruction, drops real signal.', tooHigh: 'Little compression; starts storing random noise.' },
      { name: 'Cutoff tol (rcond)', typical: '1e-6 to 1e-12', tooLow: 'Inverts tiny noise modes, exploding solutions.', tooHigh: 'Throws away meaningful weak directions.' },
    ],
    edgeCases: [
      {
        problem: 'Computing SVD via eigenvectors of AᵀA loses half your digits',
        cause: 'Forming AᵀA squares the condition number from κ(A) to κ(A)². If κ(A) = 10⁸ in float64, smaller singular values drown below machine precision (10⁻¹⁶).',
        fix: 'Use direct SVD libraries (torch.linalg.svd / numpy.linalg.svd) based on Householder bidiagonalization — never form AᵀA explicitly.',
      },
      {
        problem: 'Sign ambiguity between libraries',
        cause: 'Negating both uᵢ and vᵢ leaves uᵢvᵢᵀ unchanged, so different solvers return opposite signs on matching singular vector pairs.',
        fix: 'Compare reconstructions UΣVᵀ or absolute dot products |uᵢᵀûᵢ| rather than raw vector signs.',
      },
      {
        problem: 'Classical Gram–Schmidt loses orthogonality',
        cause: 'Rounding errors accumulate when projecting against all prior qᵢ simultaneously in ill-conditioned matrices.',
        fix: 'Use Modified Gram–Schmidt (subtract sequentially) or Householder QR factorization.',
      },
    ],
    misconceptions: [
      { myth: 'Only square invertible matrices can be decomposed.', reality: 'SVD exists for every matrix — square, tall, wide, rank-deficient, or all zeros.' },
      { myth: 'Singular values equal eigenvalues.', reality: 'Only for symmetric positive semidefinite matrices. In general, singular values are non-negative even when eigenvalues are negative or complex.' },
      { myth: 'A negative determinant means negative stretch.', reality: 'Singular values σᵢ are always ≥ 0. A negative determinant means a mirror reflection sits inside U or V.' },
      { myth: 'Linear independence guarantees numerical stability.', reality: 'Nearly parallel vectors are technically independent yet yield huge κ(A), amplifying measurement noise severely.' },
    ],
  },

  'matrix-calculus-autograd': {
    slug: 'matrix-calculus-autograd',
    headline: 'Complete Calculus of Deep Learning: Jacobians, Hessians, VJP/JVP & Reverse-Mode Autograd',
    prerequisitesNote:
      'Builds directly on vectors, dot products, and matrices from Lesson 1. Everything needed for backpropagation and PyTorch autograd is derived from scratch here.',
    assumptions: [
      'Functions are differentiable (or piecewise differentiable, like ReLU using a subgradient at 0).',
      'We follow numerator layout for Jacobians: for y = f(x) with x ∈ ℝⁿ, y ∈ ℝᵐ, J has shape [m, n] with J_{ij} = ∂yᵢ / ∂xⱼ.',
      'For scalar loss L(θ) ∈ ℝ, the gradient ∇_θ L has the EXACT same shape as θ (e.g., matrix W of shape [out, in] has gradient ∂L/∂W of shape [out, in]).',
    ],
    coreSections: [
      {
        heading: 'From Scalar Derivative to Gradient, Directional Derivative, Jacobian & Hessian',
        summary: 'Every derivative in machine learning is a linear approximation telling how small input nudges change the output.',
        paragraphs: [
          'For a scalar function f: ℝⁿ → ℝ, the partial derivative ∂f/∂xᵢ holds every other input fixed and measures the slope along axis i. Packing all n partial derivatives into a column vector gives the gradient ∇f(x). The directional derivative along any unit direction u is simply D_u f(x) = ∇f(x)ᵀu — which proves by Cauchy–Schwarz that ∇f points strictly steepest uphill and −∇f points steepest downhill.',
          'When a layer maps a vector x ∈ ℝⁿ to a vector y ∈ ℝᵐ, all m×n pairwise slopes form the Jacobian matrix J_f(x) ∈ ℝᵐˣⁿ where row i holds the gradient of output yᵢ. By Taylor’s theorem, f(x + δ) ≈ f(x) + J_f(x)δ for small perturbations δ.',
          'Going one derivative higher for a scalar loss f: ℝⁿ → ℝ produces the Hessian H_f(x) ∈ ℝⁿˣⁿ of second partials H_{ij} = ∂²f / (∂xᵢ∂xⱼ). By Clairaut’s theorem, H is symmetric whenever second partials are continuous. Eigenvalues of H classify any flat spot (∇f = 0): all positive = strict local minimum (bowl), all negative = local maximum (dome), mixed signs = saddle point (Pringles chip), zero eigenvalue = flat ridge or plateau.',
        ],
        equations: [
          { label: 'First & Second-Order Taylor Expansion', tex: 'f(\\mathbf{x} + \\boldsymbol{\\delta}) \\approx f(\\mathbf{x}) + \\nabla f(\\mathbf{x})^\\top \\boldsymbol{\\delta} + \\frac{1}{2}\\boldsymbol{\\delta}^\\top \\mathbf{H}_f(\\mathbf{x})\\,\\boldsymbol{\\delta}' },
          { label: 'Jacobian & Hessian Entries', tex: '[\\mathbf{J}_f(\\mathbf{x})]_{ij} = \\frac{\\partial y_i}{\\partial x_j}, \\qquad [\\mathbf{H}_f(\\mathbf{x})]_{ij} = \\frac{\\partial^2 f}{\\partial x_i \\partial x_j}' },
        ],
      },
      {
        heading: 'Forward-Mode (JVP) vs Reverse-Mode (VJP) Automatic Differentiation',
        summary: 'Autograd never builds huge Jacobian matrices explicitly — it multiplies them implicitly by vectors on the fly.',
        paragraphs: [
          'Suppose a deep network composes layers f = f_L ∘ … ∘ f₂ ∘ f₁. By the chain rule, the total Jacobian is a product of matrices J = J_L J_{L-1} … J₁. Matrix multiplication is associative, so the order in which you multiply changes compute cost by orders of magnitude when input and output sizes differ.',
          'Forward-mode AD (Jacobian–Vector Product, JVP) picks a tangent seed v ∈ ℝⁿ and multiplies left-to-right: J_L(…(J₂(J₁v))). One pass yields one column of J (how nudging one input changes ALL outputs). Cost scales linearly with the number of inputs n — ideal when n ≪ m (such as computing derivatives along a 1D time variable t in MeanFlow).',
          'Reverse-mode AD (Vector–Jacobian Product, VJP / backpropagation) starts from a cotangent seed uᵀ ∈ ℝᵐ (for scalar loss L, just the single number 1) and multiplies right-to-left: (((uᵀJ_L)J_{L-1})…J₁). One pass yields one row of J (how EVERY input affects the scalar loss L). Cost scales linearly with the number of outputs m — for a 10-billion-parameter network with 1 loss, reverse-mode is 10 billion times faster than forward-mode!',
        ],
        equations: [
          { label: 'JVP (Forward-Mode) vs VJP (Reverse-Mode)', tex: '\\operatorname{JVP}(\\mathbf{v}) = \\mathbf{J}_f(\\mathbf{x})\\,\\mathbf{v}, \\qquad \\operatorname{VJP}(\\mathbf{u}) = \\mathbf{J}_f(\\mathbf{x})^\\top \\mathbf{u}' },
          { label: 'Total Adjoint Rule (Handles Fan-Out Branches)', tex: '\\bar{v}_i = \\sum_{j \\in \\operatorname{children}(i)} \\bar{v}_j \\frac{\\partial v_j}{\\partial v_i}' },
        ],
      },
      {
        heading: 'Essential Matrix Calculus & Neural Layer Backward Rules',
        summary: 'Matching tensor shapes gives the exact backward formula for every core deep learning primitive without memorizing pages of indices.',
        paragraphs: [
          'Four rules cover 90% of deep learning: (1) Addition distributes the upstream gradient identically to both inputs. (2) Elementwise ops multiply upstream gradient by the local slope (e.g., ReLU masks negative positions to 0; sigmoid multiplies by s(1 − s)). (3) Broadcasting during forward (such as adding bias b of shape [out] across batch B) sums gradients back along the broadcast axes during backward. (4) Matrix multiply Y = XWᵀ obeys ∂L/∂X = G W and ∂L/∂W = Gᵀ X where G = ∂L/∂Y.',
          'Always verify custom backward formulas numerically with central finite differences. Unlike one-sided differences (error O(ε)), the central difference cancels the quadratic Taylor term and matches the true gradient to O(ε²) — typically agreeing within 1e-6 in float64!',
        ],
        equations: [
          { label: 'Central Finite-Difference Gradient Check', tex: '\\frac{\\partial L}{\\partial w_i} \\approx \\frac{L(\\mathbf{w} + \\varepsilon \\mathbf{e}_i) - L(\\mathbf{w} - \\varepsilon \\mathbf{e}_i)}{2\\varepsilon} + O(\\varepsilon^2)' },
          { label: 'Exact Linear Layer Backward (Y = XWᵀ + b)', tex: '\\bar{\\mathbf{X}} = \\bar{\\mathbf{Y}}\\mathbf{W}, \\qquad \\bar{\\mathbf{W}} = \\bar{\\mathbf{Y}}^\\top\\mathbf{X}, \\qquad \\bar{\\mathbf{b}} = \\sum_{b=1}^{B} \\bar{\\mathbf{Y}}_{b,:}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Linear Layer VJP & Softmax + Cross-Entropy Gradient (p − y)',
      goal: 'Derive the two most famous backward formulas in deep learning with zero skipped steps.',
      steps: [
        {
          title: 'Write forward pass of Linear + Softmax + Cross-Entropy',
          explanation: 'Given input X ∈ ℝ^{B×D}, weights W ∈ ℝ^{C×D}, bias b ∈ ℝ^C, and one-hot true label y ∈ ℝ^C for a single example, compute logits z = Wx + b, probabilities p = softmax(z), and loss L = −∑_c y_c log p_c.',
          tex: 'p_k = \\frac{e^{z_k}}{\\sum_{j=1}^C e^{z_j}}, \\qquad L = -\\sum_{c=1}^{C} y_c \\log p_c',
        },
        {
          title: 'Differentiate Softmax probabilities w.r.t. logits z_k',
          explanation: 'Using the quotient rule on p_c = e^{z_c} / S where S = ∑_j e^{z_j} (and ∂S/∂z_k = e^{z_k}), split into two cases: c = k and c ≠ k.',
          tex: '\\frac{\\partial p_c}{\\partial z_k} = p_c(\\delta_{ck} - p_k)',
        },
        {
          title: 'Chain Softmax into Cross-Entropy Loss',
          explanation: 'Substitute ∂p_c/∂z_k into ∂L/∂z_k = −∑_c (y_c / p_c)(∂p_c/∂z_k). Notice p_c cancels cleanly in numerator and denominator! Since y is a valid distribution summing to 1 (∑_c y_c = 1), the entire expression collapses to (p_k − y_k).',
          tex: '\\frac{\\partial L}{\\partial z_k} = -\\sum_{c=1}^{C} \\frac{y_c}{p_c}\\, p_c(\\delta_{ck} - p_k) = -y_k + p_k\\sum_{c=1}^{C} y_c = p_k - y_k',
        },
        {
          title: 'Propagate Ȳ = (p − y) back through the linear layer Y = XWᵀ + b',
          explanation: 'Use the Frobenius inner product trick: dL = ⟨Ȳ, dY⟩ = tr(Ȳᵀ(dX Wᵀ + X dWᵀ + 1 dbᵀ)). By cyclic invariance of trace, tr(AᵀB) pairs each differential directly with its exact gradient matrix.',
          tex: 'dL = \\operatorname{tr}\\bigl((\\bar{\\mathbf{Y}}\\mathbf{W})^\\top d\\mathbf{X}\\bigr) + \\operatorname{tr}\\bigl((\\bar{\\mathbf{Y}}^\\top\\mathbf{X})^\\top d\\mathbf{W}\\bigr) + \\Bigl(\\sum_b \\bar{\\mathbf{Y}}_{b,:}\\Bigr)^\\top d\\mathbf{b}',
        },
        {
          title: 'Read off final exact gradients (shape-verified)',
          explanation: 'Check every dimension: Ȳ is [B, C], W is [C, D], X is [B, D]. Thus ȲW is [B, D] = shape(X), ȲᵀX is [C, D] = shape(W), and column sum of Ȳ is [C] = shape(b). Done!',
          tex: '\\nabla_{\\mathbf{X}}L = \\bar{\\mathbf{Y}}\\mathbf{W}, \\qquad \\nabla_{\\mathbf{W}}L = \\bar{\\mathbf{Y}}^\\top\\mathbf{X}, \\qquad \\nabla_{\\mathbf{b}}L = \\bar{\\mathbf{Y}}^\\top \\mathbf{1}_B',
        },
      ],
    },
    algorithmSteps: {
      title: 'Reverse-Mode Autograd Engine (Tape Execution)',
      inputs: 'Directed acyclic computation graph G, leaf parameters θ, loss node L',
      outputs: 'Exact gradient θ.grad = ∂L/∂θ for every leaf parameter',
      steps: [
        'Topological Sort: order nodes v₁,…,v_K so every parent appears strictly before all children that use it.',
        'Forward Pass (i = 1…K): compute primal value vᵢ = opᵢ(parents(vᵢ)) and save any tensors needed by opᵢ’s local derivative (e.g., X and W for matmul, mask for ReLU) on the activation tape.',
        'Initialize Adjoints: set v̄_K ← 1.0 (since ∂L/∂L = 1) and v̄ᵢ ← 0 for all i < K.',
        'Backward Pass (i = K down to 1): for each parent p of vᵢ, execute its VJP rule and ACCUMULATE (never overwrite!) p.grad += local_vjp(v̄ᵢ, saved_tensors).',
        'Zero gradients before the next training step (otherwise the next batch accumulates on top of old gradients).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Backward Pass Time', value: '≤ 3–5× forward', detail: 'Baur–Strassen theorem: computing ALL gradients costs only a small constant factor over one forward pass.' },
      { metric: 'Activation Memory', value: 'O(depth · width · B)', detail: 'Must store forward intermediates until backward visits them (checkpointing trades compute for memory).' },
      { metric: 'Numerical vs Analytic', value: 'O(ε²) central check', detail: 'Autograd gives exact machine-precision gradients with zero finite-difference truncation error.' },
      { metric: 'Hessian Cost', value: 'O(n²) memory', detail: 'Prohibitive for large nets; use Hessian-vector products (Hv) in O(n) instead.' },
    ],
    hyperparameters: [
      { name: 'Finite-diff ε (check)', typical: '1e-6 (float64)', tooLow: 'Catastrophic float cancellation noise.', tooHigh: 'Large O(ε²) curvature bias.' },
      { name: 'Gradient clip norm', typical: '1.0', tooLow: 'Slows learning by shrinking normal steps.', tooHigh: 'Lets rare exploding spikes corrupt weights.' },
    ],
    edgeCases: [
      {
        problem: 'In-place ops break saved activation tape',
        cause: 'Modifying a tensor in place (like x += 1) overwrites values that an earlier backward op still needs.',
        fix: 'Use out-of-place ops (x = x + 1) inside differentiable forward paths.',
      },
      {
        problem: 'Forgetting zero_grad() causes silent doubling',
        cause: 'Autograd accumulates gradients with += to support branching graphs and micro-batch accumulation.',
        fix: 'Always call optimizer.zero_grad(set_to_none=True) at the start of each step.',
      },
      {
        problem: 'Non-differentiable kinks (ReLU at 0, abs at 0, sqrt at 0)',
        cause: 'True derivative jumps or hits ∞ (d/dx √x = 1/(2√x) → ∞ at x = 0).',
        fix: 'ReLU uses subgradient 0 at x = 0; add small ε inside √(x + ε) and log(x + ε).',
      },
    ],
    misconceptions: [
      { myth: 'Autograd uses symbolic algebra like Mathematica.', reality: 'It records elementary numeric operations on a dynamic tape and executes tiny local numerical VJPs backward.' },
      { myth: 'Autograd approximates slopes with tiny finite steps (x + 0.0001).', reality: 'Finite differences are only for testing! Autograd computes exact analytical derivatives to machine precision.' },
      { myth: 'A zero gradient always means you found the minimum.', reality: '∇f = 0 also happens at saddle points and local maxima — check Hessian curvature or loss trajectory.' },
      { myth: 'Backpropagation is a learning algorithm by itself.', reality: 'Backprop only computes gradients ∂L/∂θ. Optimizers (SGD/AdamW) decide how to update weights using those gradients.' },
    ],
  },

  'probability-gaussians-bayes': {
    slug: 'probability-gaussians-bayes',
    headline: 'Probability Theory, Multivariate Gaussians, Bayes’ Rule, MLE & MAP Estimation',
    prerequisitesNote:
      'Self-contained treatment from basic probability axioms to multivariate normal algebra and Bayesian parameter estimation.',
    assumptions: [
      'Probabilities satisfy Kolmogorov axioms: P(A) ≥ 0, P(Ω) = 1, and additivity for disjoint events.',
      'Continuous variables use probability density functions p(x) ≥ 0 integrating to 1 (note: a density can exceed 1 at a narrow peak).',
      'Training observations x₁,…,x_N are modeled as independent and identically distributed (i.i.d.) draws unless noted.',
    ],
    coreSections: [
      {
        heading: 'Joint, Marginal, Conditional Probability & Bayes’ Theorem',
        summary: 'All probabilistic reasoning reduces to two rules: the Sum Rule (marginalization) and the Product Rule (conditioning).',
        paragraphs: [
          'The joint probability P(A, B) measures the chance both events occur together. Summing (or integrating) out B recovers the marginal P(A) = ∑_B P(A, B). Conditioning restricts our universe strictly to cases where B happened: P(A | B) = P(A, B) / P(B).',
          'Equating both ways to factor P(H, E) yields Bayes’ theorem: your updated belief (posterior) equals prior belief times likelihood of the evidence, normalized by the total probability of observing that evidence P(E) = ∑_{H′} P(E | H′)P(H′). Ignoring the prior P(H) produces the famous base-rate fallacy whenever testing for rare conditions.',
        ],
        equations: [
          { label: 'Sum, Product & Bayes’ Rules', tex: 'P(A) = \\sum_B P(A, B), \\qquad P(H\\mid E) = \\frac{P(E\\mid H)\\,P(H)}{\\sum_{H\'} P(E\\mid H\')\\,P(H\')}' },
        ],
      },
      {
        heading: 'Expectation, Covariance & The Multivariate Gaussian',
        summary: 'Gaussians are closed under sums, projections, marginals, and conditioning — making them the workhorse of ML.',
        paragraphs: [
          'The expectation E[X] measures the center of mass; variance Var(X) = E[(X − μ)²] measures average squared spread. For random vectors x ∈ ℝᵈ, the covariance matrix Σ = E[(x − μ)(x − μ)ᵀ] is symmetric positive semidefinite: diagonal entries hold variances σᵢ² and off-diagonal entries hold covariances ρ_{ij}σᵢσⱼ.',
          'The d-dimensional Gaussian density is completely described by μ and Σ. Its constant-density contours are tilted ellipses whose axes point along eigenvectors of Σ and widths scale with √λᵢ. Crucially, the quadratic exponent (x − μ)ᵀΣ⁻¹(x − μ) is the squared Mahalanobis distance — measuring how many standard deviations away x lies after removing scale and tilt.',
          'Note a subtle rule: independence implies zero covariance (ρ = 0), yet zero covariance only implies independence for jointly Gaussian variables (for example, y = x² with symmetric x has zero correlation despite being completely dependent!).',
        ],
        equations: [
          { label: 'Multivariate Gaussian Density', tex: '\\mathcal{N}(\\mathbf{x}\\mid\\boldsymbol{\\mu},\\boldsymbol{\\Sigma}) = \\frac{1}{(2\\pi)^{d/2}|\\boldsymbol{\\Sigma}|^{1/2}} \\exp\\!\\left(-\\frac{1}{2}(\\mathbf{x}-\\boldsymbol{\\mu})^\\top \\boldsymbol{\\Sigma}^{-1}(\\mathbf{x}-\\boldsymbol{\\mu})\\right)' },
        ],
      },
      {
        heading: 'Frequentist MLE vs Bayesian MAP vs Full Posterior',
        summary: 'Every common ML loss function corresponds directly to maximizing a probabilistic likelihood plus a prior.',
        paragraphs: [
          'Maximum Likelihood Estimation (MLE) chooses parameters θ maximizing the probability of observed data (equivalently minimizing negative log-likelihood, NLL). Under Gaussian noise, MLE gives Mean Squared Error (MSE); under categorical labels, MLE gives Cross-Entropy.',
          'Maximum A Posteriori (MAP) adds a log-prior term log p(θ). A Gaussian prior N(0, τ²I) yields Ridge (L2) regularization; a Laplace prior exp(−|θ|/b) yields Lasso (L1) sparsity! As dataset size N → ∞, the N likelihood terms dominate the single prior term, so MAP and MLE converge. Full Bayesian inference goes one step further and keeps the entire posterior distribution p(θ | D) rather than one point estimate, quantifying uncertainty on unfamiliar inputs.',
        ],
        equations: [
          { label: 'MLE vs MAP Objective', tex: '\\hat{\\theta}_{\\text{MLE}} = \\arg\\min_\\theta \\sum_{i=1}^N -\\log p(x_i\\mid\\theta), \\qquad \\hat{\\theta}_{\\text{MAP}} = \\arg\\min_\\theta \\left[\\sum_{i=1}^N -\\log p(x_i\\mid\\theta) - \\log p(\\theta)\\right]' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Conjugate Beta–Binomial Posterior (Coin Flip MLE vs MAP)',
      goal: 'Show algebraically why adding a Beta(α, β) prior acts like adding pseudo-counts to coin flips.',
      steps: [
        {
          title: 'Write the Binomial likelihood for h heads and t tails',
          explanation: 'Each heads occurs with probability θ and each tails with probability (1 − θ). Ignore the combinatorial constant C(n, h) since it does not depend on θ.',
          tex: 'P(\\mathcal{D}\\mid\\theta) \\propto \\theta^h (1 - \\theta)^t',
        },
        {
          title: 'Multiply by the conjugate Beta(α, β) prior',
          explanation: 'A Beta prior has the exact same functional form as the likelihood, so multiplying simply adds exponents! α = β = 1 is flat (uniform); α = β = 2 gently prefers fair coins near 0.5.',
          tex: 'p(\\theta\\mid\\mathcal{D}) \\propto \\theta^h (1-\\theta)^t \\cdot \\theta^{\\alpha-1}(1-\\theta)^{\\beta-1} = \\theta^{h+\\alpha-1}(1-\\theta)^{t+\\beta-1}',
        },
        {
          title: 'Differentiate the log-posterior and set to zero',
          explanation: 'Take the logarithm to turn products into sums, differentiate w.r.t. θ, and solve for the mode (MAP peak).',
          tex: '\\frac{h+\\alpha-1}{\\theta} - \\frac{t+\\beta-1}{1-\\theta} = 0',
        },
        {
          title: 'Compare MLE, MAP & Posterior Mean',
          explanation: 'Cross-multiplying yields the exact MAP point estimate. Notice α = β = 1 drops out to recover MLE = h / (h + t), while α = β = 2 adds exactly 1 imaginary head and 1 imaginary tail!',
          tex: '\\hat{\\theta}_{\\text{MLE}} = \\frac{h}{h+t}, \\qquad \\hat{\\theta}_{\\text{MAP}} = \\frac{h+\\alpha-1}{h+t+\\alpha+\\beta-2}, \\qquad \\mathbb{E}[\\theta\\mid\\mathcal{D}] = \\frac{h+\\alpha}{h+t+\\alpha+\\beta}',
        },
      ],
    },
    algorithmSteps: {
      title: 'Computing Log-Sum-Exp Stable Posterior Updates',
      inputs: 'Prior log-probabilities log P(H_k), likelihoods log P(E | H_k) for hypotheses k = 1…K',
      outputs: 'Normalized posterior probabilities P(H_k | E) summing to 1 without underflow',
      steps: [
        'For every hypothesis k, compute the unnormalized log-joint score s_k = log P(H_k) + log P(E | H_k) (summing in log-space prevents tiny products like 10⁻³⁰⁰ from flushing to 0).',
        'Find the maximum score m = max_k s_k for numerical shifting.',
        'Compute the stable log-evidence log P(E) = m + log(∑_k exp(s_k − m)).',
        'Return posterior probabilities P(H_k | E) = exp(s_k − log P(E)).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Discrete Bayes Update', value: 'O(K) time & space', detail: 'Linear in number of hypotheses K; exact normalization.' },
      { metric: 'Gaussian Density Eval', value: 'O(d³) once / O(d²)', detail: 'Cholesky factor L of Σ takes O(d³) once, then O(d²) per point.' },
      { metric: 'MLE Consistency', value: 'Converges as N → ∞', detail: 'Under well-specified models, MLE is asymptotically unbiased and efficient (Cramér–Rao bound).' },
      { metric: 'MAP → MLE Limit', value: 'O(1/N) prior gap', detail: 'Fixed prior influence vanishes smoothly as sample size grows.' },
    ],
    hyperparameters: [
      { name: 'Prior strength (α, β / 1/τ²)', typical: 'α = β = 2 (mild)', tooLow: 'No protection against small-sample extremes.', tooHigh: 'Stubbornly ignores real evidence even at moderate N.' },
      { name: 'Covariance jitter εI', typical: '1e-6', tooLow: 'Singular Σ fails inversion/Cholesky.', tooHigh: 'Artificially blurs tight correlations.' },
    ],
    edgeCases: [
      {
        problem: 'Probability underflow with long products',
        cause: 'Multiplying 500 probabilities around 0.2 yields 0.2⁵⁰⁰ ≈ 10⁻³⁵⁰, which rounds to exact 0.0 in float64.',
        fix: 'Work strictly in log-space (add log probabilities) and normalize with log-sum-exp.',
      },
      {
        problem: 'Zero probability kills Bayes’ rule permanently (Cromwell’s Rule)',
        cause: 'If prior P(H) = 0, no finite amount of future evidence can ever make P(H | E) nonzero.',
        fix: 'Use smooth priors / Laplace smoothing (+1 pseudo-count) unless an outcome is logically impossible.',
      },
    ],
    misconceptions: [
      { myth: 'P(A | B) equals P(B | A).', reality: 'Confusing the two is the Prosecutor’s Fallacy — e.g., P(positive | sick) ≠ P(sick | positive)!' },
      { myth: 'Zero correlation means two variables are independent.', reality: 'Zero correlation only rules out linear relationships; nonlinear patterns like y = x² can have ρ = 0.' },
      { myth: 'A continuous PDF value cannot be bigger than 1.', reality: 'The AREA under the curve must equal 1; a tall narrow bell curve easily peaks above 1.' },
      { myth: 'MAP is fully Bayesian.', reality: 'MAP returns only a single peak point, ignoring the width/uncertainty of the posterior distribution.' },
    ],
  },

  'information-theory-kl': {
    slug: 'information-theory-kl',
    headline: 'Complete Information Theory: Surprise, Entropy, Cross-Entropy, KL, JS & Mutual Information',
    prerequisitesNote:
      'Builds on discrete probabilities and expectation from Lesson 3. Connects coding theory directly to every ML classification and alignment loss.',
    assumptions: [
      'Distributions p and q are defined on the same discrete sample space (or continuous densities for differential entropy/KL).',
      'By continuity, 0 log 0 = 0 (an impossible event contributes zero average surprise).',
      'Log base 2 measures information in bits; natural log (ln) measures information in nats (1 bit = ln 2 ≈ 0.693 nats).',
    ],
    coreSections: [
      {
        heading: 'Axiomatic Surprise & Shannon Entropy',
        summary: 'Shannon proved that −log p(x) is the UNIQUE continuous formula turning independent probabilities into additive surprise.',
        paragraphs: [
          'Suppose we want a surprise score I(p) that is (1) zero when p = 1, (2) decreasing as events become more likely, (3) continuous, and (4) additive for independent events: I(p·q) = I(p) + I(q). The unique solution (up to log base) is I(x) = −log_b p(x).',
          'Shannon Entropy H(p) = E_{x~p}[I(x)] equals both the minimum average number of yes/no bits required to encode draws from p (Shannon’s Source Coding Theorem) and the purest measure of uncertainty. Among all distributions over K choices, entropy reaches its floor 0 on a deterministic point mass and its ceiling log₂(K) on the uniform distribution.',
        ],
        equations: [
          { label: 'Entropy Bounds (K outcomes)', tex: '0 \\le H(p) = -\\sum_{i=1}^{K} p_i \\log_2 p_i \\le \\log_2 K' },
        ],
      },
      {
        heading: 'Cross-Entropy, Forward KL (Mean-Seeking) vs Reverse KL (Mode-Seeking)',
        summary: 'Swapping p and q inside KL divergence fundamentally changes how a model handles multi-peak truths.',
        paragraphs: [
          'Cross-entropy H(p, q) = −∑ pᵢ log qᵢ is the average message length when reality follows p but your code/model expects q. Subtracting reality’s unavoidable entropy H(p) yields KL divergence: D_KL(p ‖ q) = H(p, q) − H(p) = ∑ pᵢ log(pᵢ / qᵢ). Notice D_KL is NOT symmetric and does NOT obey the triangle inequality, so it is a divergence rather than a true distance.',
          'Forward KL D_KL(p ‖ q) averages over true samples x ~ p. Wherever p(x) > 0, setting q(x) ≈ 0 explodes the penalty to +∞ — forcing q to stretch broadly across EVERY mode of p (“zero-avoiding” / mean-seeking, used in MLE & supervised cross-entropy).',
          'Reverse KL D_KL(q ‖ p) averages over model samples x ~ q. Wherever p(x) = 0, q is strongly penalized for putting mass there, yet ignoring a distant true peak where q ≈ 0 costs nothing — forcing q to lock crisply onto one high-density mode (“zero-forcing” / mode-seeking, used in variational inference & RLHF/GRPO KL penalties).',
        ],
        equations: [
          { label: 'Cross-Entropy Decomposition', tex: 'H(p, q) = -\\sum_i p_i \\log q_i = H(p) + D_{\\mathrm{KL}}(p \\Vert q)' },
          { label: 'Forward vs Reverse KL', tex: 'D_{\\mathrm{KL}}(p\\Vert q) = \\mathbb{E}_{p}\\!\\left[\\log\\frac{p}{q}\\right] \\neq \\mathbb{E}_{q}\\!\\left[\\log\\frac{q}{p}\\right] = D_{\\mathrm{KL}}(q\\Vert p)' },
        ],
      },
      {
        heading: 'Jensen–Shannon Divergence, Mutual Information & Data Processing Inequality',
        summary: 'JS fixes KL’s symmetry and infinity issues; Mutual Information measures nonlinear dependence of any kind.',
        paragraphs: [
          'Jensen–Shannon divergence builds the midpoint mixture m = ½(p + q) and averages both directions: JSD(p ‖ q) = ½ D_KL(p ‖ m) + ½ D_KL(q ‖ m). It is strictly symmetric, bounded inside [0, 1 bit] (when using log₂), smooth even when supports don’t overlap, and its square root √JSD is a genuine metric!',
          'Mutual Information I(X; Y) = D_KL(p(x, y) ‖ p(x)p(y)) = H(X) − H(X | Y) measures how many bits knowing Y removes from your uncertainty about X. Unlike linear correlation, I(X; Y) = 0 IF AND ONLY IF X and Y are completely independent. By the Data Processing Inequality, post-processing Y → Z without seeing X can never increase mutual information: I(X; Z) ≤ I(X; Y).',
        ],
        equations: [
          { label: 'Jensen–Shannon & Mutual Information', tex: '\\operatorname{JSD}(p\\Vert q) = \\frac{1}{2}D_{\\mathrm{KL}}(p\\Vert m) + \\frac{1}{2}D_{\\mathrm{KL}}(q\\Vert m), \\qquad I(X;Y) = H(X) - H(X\\mid Y)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Proof: Gibbs’ Inequality (Why D_KL(p ‖ q) ≥ 0 Always)',
      goal: 'Prove in 4 clean lines that KL divergence is never negative and equals 0 iff q = p identically.',
      steps: [
        {
          title: 'Start with the elementary inequality ln(u) ≤ u − 1',
          explanation: 'The curve y = ln(u) is strictly concave and touches the straight tangent line y = u − 1 only at u = 1. Everywhere else it lies strictly below the line.',
          tex: '\\ln(u) \\le u - 1 \\quad \\text{for all } u > 0, \\text{ with equality iff } u = 1',
        },
        {
          title: 'Substitute u = qᵢ / pᵢ inside −D_KL(p ‖ q)',
          explanation: 'Rewrite the negative KL divergence (in nats) by flipping the log fraction using −ln(a/b) = ln(b/a), restricting the sum to indices where pᵢ > 0.',
          tex: '-D_{\\mathrm{KL}}(p \\Vert q) = \\sum_{i: p_i > 0} p_i \\ln\\!\\left(\\frac{q_i}{p_i}\\right)',
        },
        {
          title: 'Apply the inequality term by term',
          explanation: 'Since every weight pᵢ > 0, applying ln(qᵢ/pᵢ) ≤ qᵢ/pᵢ − 1 preserves the inequality direction. Notice pᵢ cancels cleanly!',
          tex: '-D_{\\mathrm{KL}}(p \\Vert q) \\le \\sum_{i: p_i > 0} p_i\\!\\left(\\frac{q_i}{p_i} - 1\\right) = \\sum_{i: p_i > 0} q_i - \\sum_{i: p_i > 0} p_i \\le 1 - 1 = 0',
        },
        {
          title: 'Flip the sign and check equality',
          explanation: 'Multiplying by −1 reverses the inequality to D_KL(p ‖ q) ≥ 0. Equality holds iff qᵢ/pᵢ = 1 for every pᵢ > 0 AND ∑_{p_i > 0} qᵢ = 1 — forcing qᵢ = pᵢ everywhere.',
          tex: 'D_{\\mathrm{KL}}(p \\Vert q) \\ge 0, \\qquad D_{\\mathrm{KL}}(p \\Vert q) = 0 \\iff q = p',
        },
      ],
    },
    algorithmSteps: {
      title: 'Numerically Safe Entropy, Cross-Entropy & KL Computation',
      inputs: 'True probabilities p[1…K], model logits z[1…K], tiny clamp ε = 1e-12',
      outputs: 'Exact H(p), H(p, q), and D_KL(p ‖ q) without NaN or Inf',
      steps: [
        'Validate non-negativity and normalize p and q so both sum to 1 (reject invalid negative values).',
        'When given raw logits z (standard in PyTorch), compute log_q = log_softmax(z) directly instead of log(softmax(z)) to avoid precision loss.',
        'For H(p): sum −pᵢ log pᵢ strictly over terms where pᵢ > 0 (skip zero terms rather than computing 0 × −∞ = NaN!).',
        'For H(p, q): compute −∑ pᵢ log_qᵢ using log_softmax output; for D_KL(p ‖ q) return max(0, H(p, q) − H(p)) (clamping tiny −1e-16 float rounding dust).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Discrete Evaluation', value: 'O(K) time, O(1) extra', detail: 'Single linear pass over vocabulary/class size K.' },
      { metric: 'Gibbs’ Guarantee', value: 'D_KL(p ‖ q) ≥ 0', detail: 'Strict zero iff distributions match everywhere.' },
      { metric: 'JSD Bounds (bits)', value: '0 ≤ JSD ≤ 1 bit', detail: 'Always finite even when supports do not overlap.' },
      { metric: 'MI Independence', value: 'I(X;Y) = 0 ⇔ X ⊥ Y', detail: 'Detects arbitrary nonlinear dependence, unlike Pearson r.' },
    ],
    hyperparameters: [
      { name: 'Label smoothing α', typical: '0.0–0.1', tooLow: 'Can make logits overly confident on noisy labels.', tooHigh: 'Blurs true class boundaries and raises minimum loss.' },
      { name: 'Temperature T', typical: '0.7–1.5', tooLow: 'Sharpens softmax to near one-hot (low entropy).', tooHigh: 'Flattens guesses toward uniform (high entropy).' },
    ],
    edgeCases: [
      {
        problem: 'Computing 0 * log(0) yields NaN in code',
        cause: 'IEEE floating point returns −Infinity for log(0), and 0.0 × (−Infinity) is strictly NaN.',
        fix: 'Filter strictly for p > 0 before taking log(p) when computing entropy or KL.',
      },
      {
        problem: 'KL divergence explodes to +∞',
        cause: 'A single event with pᵢ > 0 and model probability qᵢ = 0 makes log(pᵢ/0) = +∞.',
        fix: 'Compute directly from logits using log_softmax or apply small probability floor ε / JSD.',
      },
    ],
    misconceptions: [
      { myth: 'KL divergence is a true distance metric.', reality: 'It is asymmetric (D_KL(p‖q) ≠ D_KL(q‖p)) and breaks the triangle inequality.' },
      { myth: 'Bits and nats give different training gradients.', reality: 'They differ only by a fixed constant ln(2) ≈ 0.693 — identical optimum and identical update direction.' },
      { myth: 'Cross-entropy loss of 0 means reality has zero noise.', reality: 'On soft noisy targets, the lowest possible cross-entropy equals H(p) > 0, never 0.' },
      { myth: 'High entropy means a model is bad.', reality: 'High entropy means healthy uncertainty when evidence is genuinely ambiguous — overconfidence is worse.' },
    ],
  },

  'optimization-sgd-adamw': {
    slug: 'optimization-sgd-adamw',
    headline: 'Convex & Non-Convex Optimization: Conditioning, Momentum, RMSProp, AdamW & Schedules',
    prerequisitesNote:
      'Builds on gradients & Hessians (Lesson 2). Covers every optimizer and learning-rate rule used from linear regression to frontier LLMs.',
    assumptions: [
      'Objective L(w) is L-smooth (gradients change at bounded speed: ‖∇L(x) − ∇L(y)‖ ≤ L‖x − y‖).',
      'Stochastic mini-batch gradients g_t are unbiased estimates of the full gradient: E[g_t] = ∇L(w_{t−1}).',
      'For convex guarantees, L(w) is μ-strongly convex (bounded minimum curvature μ > 0 everywhere).',
    ],
    coreSections: [
      {
        heading: 'Smoothness, Curvature & Why Condition Number Dictates Speed',
        summary: 'The ratio κ = L / μ between steepest and gentlest curvature sets a hard speed limit on plain gradient descent.',
        paragraphs: [
          'For a quadratic bowl ½ wᵀQw, eigenvalues of Q lie between μ (flattest valley axis) and L (steepest canyon wall). Gradient descent w_{t+1} = w_t − η∇L(w_t) shrinks errors along each eigenvector by factor |1 − ηλᵢ|. Stability requires |1 − ηL| < 1, capping the step size strictly below η < 2 / L.',
          'At that speed limit, the gentlest axis shrinks only by ≈ (1 − 2/κ) per step. If a neural network has κ = 10,000, plain SGD needs ~10,000× more steps than on a round bowl because it keeps slamming across the narrow canyon walls!',
        ],
        equations: [
          { label: 'SGD Stability & Optimal Rate', tex: '0 < \\eta < \\frac{2}{L}, \\qquad \\eta^* = \\frac{2}{L + \\mu}, \\qquad \\rho = \\frac{\\kappa - 1}{\\kappa + 1}' },
        ],
      },
      {
        heading: 'Momentum, RMSProp & AdamW (Decoupled Weight Decay)',
        summary: 'Momentum accelerates along consistent valleys; RMSProp normalizes axis steepness; AdamW fuses both cleanly.',
        paragraphs: [
          'Polyak Heavy-Ball Momentum keeps an exponential moving average of gradients m_t = β₁m_{t−1} + (1 − β₁)g_t. Opposite wall-to-wall oscillations cancel out while consistent downhill directions accumulate — cutting the quadratic iteration bound from O(κ) down to O(√κ)!',
          'RMSProp tracks squared gradient size v_t = β₂v_{t−1} + (1 − β₂)g_t² and divides each coordinate’s update by √v_t + ε, giving every parameter its own adaptive step scale regardless of gradient magnitude.',
          'Adam combines both moments AND adds cold-start bias correction (dividing by 1 − βᵗ so step 1 isn’t unfairly shrunk toward zero). AdamW fixes a famous flaw in classic Adam + L2 penalty: adding λw inside g_t causes Adam to divide the penalty by √v_t, starving regularization on active weights. Decoupling weight decay multiplies w ← (1 − ηλ)w outside the fraction so every weight decays identically.',
        ],
        equations: [
          { label: 'Bias-Corrected AdamW Update', tex: '\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}, \\qquad \\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}, \\qquad w_t = (1 - \\eta_t\\lambda)w_{t-1} - \\eta_t\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}' },
        ],
      },
      {
        heading: 'Non-Convex Landscapes, Saddles & Warmup + Cosine Decay',
        summary: 'Deep neural nets almost never trap you in bad local minima — saddles, steep cliffs, and early instability are the real risks.',
        paragraphs: [
          'In million-dimensional spaces, requiring all million eigenvalues of the Hessian to be positive (a true local minimum) is exceedingly rare at high loss values; almost every flat region at high loss is a saddle point with escape routes downhill. Mini-batch SGD noise naturally nudges parameters off saddles.',
          'Modern LLM training pairs AdamW with linear warmup followed by cosine decay: warmup ramps η from 0 → η_max over the first 1–5% of steps so early random weights and cold moment estimates don’t explode. Cosine decay smoothly cools η down toward ~0.1×η_max so the final weights settle cleanly into a broad, flat valley that generalizes well.',
        ],
        equations: [
          { label: 'Cosine Learning-Rate Schedule', tex: '\\eta_t = \\eta_{\\min} + \\frac{1}{2}(\\eta_{\\max} - \\eta_{\\min})\\!\\left(1 + \\cos\\!\\left(\\pi \\frac{t - T_w}{T - T_w}\\right)\\right)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why Adam’s Bias Correction Factor Is (1 − βᵗ)',
      goal: 'Prove mathematically that unrolling the exponential moving average starts biased toward 0 and dividing by (1 − βᵗ) restores the exact unbiased expectation.',
      steps: [
        {
          title: 'Unroll the recurrence starting from m₀ = 0',
          explanation: 'Expand m_t = β m_{t−1} + (1 − β) g_t recursively down to step 1.',
          tex: 'm_t = (1 - \\beta)\\sum_{i=1}^{t} \\beta^{t-i} g_i',
        },
        {
          title: 'Take expectation assuming stationary gradient mean E[g_i] = g',
          explanation: 'Pull the constant expected gradient g outside the finite geometric series sum.',
          tex: '\\mathbb{E}[m_t] = (1 - \\beta)\\,g \\sum_{i=1}^{t} \\beta^{t-i}',
        },
        {
          title: 'Evaluate the geometric sum ∑_{k=0}^{t−1} βᵏ',
          explanation: 'Recall the exact finite geometric series identity ∑_{k=0}^{t−1} βᵏ = (1 − βᵗ) / (1 − β). The (1 − β) factors cancel immediately!',
          tex: '\\mathbb{E}[m_t] = (1 - \\beta)\\,g \\cdot \\frac{1 - \\beta^t}{1 - \\beta} = (1 - \\beta^t)\\,g',
        },
        {
          title: 'Divide out (1 − βᵗ) — check step 1 and step ∞',
          explanation: 'At t = 1, m₁ = (1 − β)g₁, so dividing by (1 − β¹) yields EXACTLY g₁! As t → ∞, βᵗ → 0 so (1 − βᵗ) → 1 and the correction smoothly turns off.',
          tex: '\\hat{m}_t = \\frac{m_t}{1 - \\beta^t} \\implies \\mathbb{E}[\\hat{m}_t] = g',
        },
      ],
    },
    algorithmSteps: {
      title: 'Standard AdamW Training Loop (with Warmup, Cosine & Clipping)',
      inputs: 'Weights θ₀, loss L, steps T, warmup T_w, η_max, β₁=0.9, β₂=0.95–0.999, λ=0.01–0.1, ε=1e-8',
      outputs: 'Trained parameters θ_T',
      steps: [
        'Initialize m₀ ← 0 and v₀ ← 0 matching shape of θ₀ (note: do NOT apply weight decay to biases or norm scales!).',
        'For t = 1…T: compute mini-batch gradient g_t ← ∇L(θ_{t−1}) and optionally clip global norm to 1.0.',
        'Compute current learning rate η_t: linear ramp for t ≤ T_w, cosine decay to η_min afterward.',
        'Update moments: m_t ← β₁m_{t−1} + (1−β₁)g_t and v_t ← β₂v_{t−1} + (1−β₂)g_t².',
        'Bias-correct: m̂_t ← m_t / (1 − β₁ᵗ) and v̂_t ← v_t / (1 − β₂ᵗ).',
        'Apply decoupled decay and adaptive step: θ_t ← (1 − η_tλ)θ_{t−1} − η_t · m̂_t / (√v̂_t + ε).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'SGD vs Momentum Rate', value: 'O(κ) vs O(√κ)', detail: 'On convex quadratics, momentum drastically cuts steps in narrow valleys.' },
      { metric: 'AdamW Optimizer Memory', value: '2× parameter count', detail: 'Stores m_t and v_t per trainable weight (huge cost for large LLMs).' },
      { metric: 'Step Stability Bound', value: 'η < 2 / L (SGD)', detail: 'Exceeding twice the inverse smoothness causes geometric oscillation/divergence.' },
      { metric: 'Bias Correction', value: 'Unbiased at t = 1', detail: 'Eliminates cold-start zero bias when β₁, β₂ are near 1.' },
    ],
    hyperparameters: [
      { name: 'Learning rate η_max', typical: '1e-4 to 3e-3 (AdamW)', tooLow: 'Crawls painfully slow; wastes compute.', tooHigh: 'Loss spikes, oscillates, or explodes to NaN.' },
      { name: 'β₁ / β₂', typical: '0.9 / 0.95–0.999', tooLow: 'Noisy jerky updates from short memory.', tooHigh: 'Lags behind curvature changes when landscape shifts.' },
      { name: 'Weight decay λ', typical: '0.01–0.1', tooLow: 'Weights drift huge; mild overfitting.', tooHigh: 'Underfits by crushing useful weights toward zero.' },
    ],
    edgeCases: [
      {
        problem: 'Applying weight decay to LayerNorm/RMSNorm scales & biases',
        cause: 'Shrinking norm gain γ toward 0 fights normalization stability and hurts performance.',
        fix: 'Put 1D tensors (biases, norm weights) in a separate parameter group with weight_decay = 0.0.',
      },
      {
        problem: 'Loss explodes during the very first 20 steps',
        cause: 'High initial η collides with large random gradients and noisy early variance estimates.',
        fix: 'Add linear warmup (1–5% of steps) and global gradient norm clipping (max_norm = 1.0).',
      },
    ],
    misconceptions: [
      { myth: 'AdamW always beats SGD with momentum on generalization.', reality: 'On some vision tasks (e.g., ResNets on ImageNet), tuned SGD+Momentum reaches equally strong or flatter minima.' },
      { myth: 'AdamW with L2 loss equals Adam + L2 penalty.', reality: 'They differ mathematically because Adam divides L2 gradients by √v_t while AdamW decays weights independently.' },
      { myth: 'A tiny ε = 1e-8 never affects training.', reality: 'In very smooth layers or low precision (fp16), ε acts as a hidden damping knob that slows tiny steps.' },
      { myth: 'More steps at high η always beats cooling down.', reality: 'High η keeps bouncing around the valley bottom; cosine decay is needed to settle down into low loss.' },
    ],
  },
};
