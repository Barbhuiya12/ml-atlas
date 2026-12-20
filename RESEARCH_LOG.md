# Research Log

Dated record of textbooks, chapters, papers, arXiv versions, verified equations, tensor shapes, and known numerical subtleties checked before implementing each module.

---

## 2026-12-21 — `linear-algebra-svd` (Stage 0, Module 1)

### Primary Sources Checked
1. **Deisenroth, Faisal & Ong (2020)**, *Mathematics for Machine Learning*, Cambridge University Press (open-access PDF: `https://mml-book.github.io/book/mml-book.pdf`):
   - Chapter 2: Linear Algebra (2.1–2.8: linear systems, matrices, vector spaces, rank, linear mappings)
   - Chapter 3: Analytic Geometry (3.1–3.8: norms, inner products, angles/orthogonality, 3.5 Orthonormal Basis / Gram-Schmidt, 3.8 Orthogonal Projections)
   - Chapter 4: Matrix Decompositions (4.1–4.6: determinant/trace, 4.2 eigenvalues/eigenvectors, 4.4 eigendecomposition, 4.5 Singular Value Decomposition, 4.6 Matrix Approximation)
2. **Goodfellow, Bengio & Courville (2016)**, *Deep Learning*, MIT Press (`https://www.deeplearningbook.org/contents/linear_algebra.html`):
   - Chapter 2: Linear Algebra (2.1–2.12, specifically 2.7 Eigendecomposition, 2.8 Singular Value Decomposition, 2.9 Moore-Penrose pseudoinverse, 2.12 PCA preview)
3. **Murphy (2022)**, *Probabilistic Machine Learning: An Introduction*, MIT Press (`https://probml.github.io/pml-book/book1.html`):
   - Chapter 7: Linear Algebra (7.1–7.7: vector spaces, matrix decompositions, SVD, condition number)

### Verified Equations & Key Subtleties
- **Orthogonal projection onto non-zero vector $\mathbf{b}$:** $\mathrm{proj}_{\mathbf{b}}(\mathbf{x}) = \frac{\mathbf{b}^\top \mathbf{x}}{\mathbf{b}^\top \mathbf{b}}\,\mathbf{b}$.
- **Classical vs Modified Gram-Schmidt (MGS):** Both produce $\mathbf{A} = \mathbf{Q}\mathbf{R}$ in exact arithmetic ($O(2mn^2)$ flops), but MGS updates the remaining working vector after each single projection step $\mathbf{v}_j \leftarrow \mathbf{v}_j - (\mathbf{q}_i^\top \mathbf{v}_j)\mathbf{q}_i$, yielding dramatically better numerical orthogonality $\|\mathbf{Q}^\top \mathbf{Q} - \mathbf{I}\|_2$ for ill-conditioned inputs.
- **Full SVD:** $\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top$ with $\mathbf{A} \in \mathbb{R}^{m \times n}$, orthogonal $\mathbf{U} \in \mathbb{R}^{m \times m}$ and $\mathbf{V} \in \mathbb{R}^{n \times n}$, and diagonal singular values $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$.
- **Geometric sign subtlety in $2\times 2$ SVD:** When forming $\mathbf{u}_i = \frac{1}{\sigma_i}\mathbf{A}\mathbf{v}_i$, degenerate or rank-1 matrices require constructing the orthogonal complement $\mathbf{u}_2$ cleanly and verifying $\det(\mathbf{U})$ matches the orientation needed so $\mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top = \mathbf{A}$ holds to machine precision even for reflections ($\det(\mathbf{A}) < 0$) and singular matrices.
- **Eckart-Young-Mirsky theorem:** The best rank-$k$ approximation in both Frobenius and spectral norm is $\mathbf{A}_k = \sum_{i=1}^k \sigma_i \mathbf{u}_i \mathbf{v}_i^\top$, with exact error $\|\mathbf{A} - \mathbf{A}_k\|_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}$ and $\|\mathbf{A} - \mathbf{A}_k\|_2 = \sigma_{k+1}$.
- **Condition number:** $\kappa(\mathbf{A}) = \sigma_1 / \sigma_r$ (infinite for singular matrices relative to tolerance).

---

## 2026-12-21 — `matrix-calculus-autograd` (Stage 0, Module 2)

### Primary Sources Checked
1. **Deisenroth, Faisal & Ong (2020)**, *Mathematics for Machine Learning*, Cambridge University Press:
   - Chapter 5: Vector Calculus (5.1–5.8: partial differentiation, 5.3 gradients of vector-valued functions, 5.4 gradients of matrices, 5.5 useful identities, 5.6 backpropagation and automatic differentiation, 5.7 higher-order derivatives, 5.8 Taylor series)
2. **Goodfellow, Bengio & Courville (2016)**, *Deep Learning*, MIT Press (`https://www.deeplearningbook.org/contents/mlp.html`):
   - Chapter 6.5: Back-Propagation and Other Differentiation Algorithms (6.5.1–6.5.7)
3. **Murphy (2022)**, *Probabilistic Machine Learning: An Introduction*, MIT Press:
   - Chapter 7.8: Matrix Calculus (7.8.1 Derivatives, 7.8.2 Gradients, 7.8.3 Directional derivative, 7.8.4 Total derivative, 7.8.5 Jacobian, 7.8.6 Hessian, 7.8.7 Gradients of commonly used functions)
4. **Baydin, Pearlmutter, Radul & Siskind (2018)**, *Automatic Differentiation in Machine Learning: a Survey*, JMLR (`arXiv:1502.05767v4`, `https://arxiv.org/abs/1502.05767`).

### Verified Equations & Key Subtleties
- **Layout convention:** Jacobian $\mathbf{J}_f(\mathbf{x}) \in \mathbb{R}^{m \times n}$ uses numerator layout $[\mathbf{J}_f]_{ij} = \partial y_i / \partial x_j$; scalar-output gradients $\nabla_{\mathbf{x}} f(\mathbf{x}) = \mathbf{J}_f(\mathbf{x})^\top \in \mathbb{R}^n$ are stored as column vectors matching PyTorch parameter shapes.
- **Central finite-difference error:** $\frac{f(x + \epsilon) - f(x - \epsilon)}{2\epsilon} = f'(x) + O(\epsilon^2)$, optimal step $\epsilon \approx 10^{-6}$ for IEEE-754 float64 first derivatives and $\epsilon \approx 10^{-5}$ for second derivatives (balancing truncation and rounding cancellation).
- **Reverse-mode adjoint accumulation:** On a DAG where node $v_i$ fans out to children $j \in \mathrm{children}(i)$, the adjoint must **accumulate** (`+=`): $\bar{v}_i = \sum_{j \in \mathrm{children}(i)} \bar{v}_j \frac{\partial v_j}{\partial v_i}$.
- **Complexity asymmetry for $f: \mathbb{R}^n \to \mathbb{R}^m$:** Forward-mode (JVP) computes one Jacobian column per pass ($n$ passes total); reverse-mode (VJP) computes one Jacobian row per pass ($m$ passes total). For scalar ML losses ($m = 1, n \gg 1$), reverse-mode computes the entire gradient in 1 forward + 1 backward pass at a small constant factor over primal evaluation.
- **Linear layer backward pass:** Given $\mathbf{Y} = \mathbf{X}\mathbf{W}^\top + \mathbf{b}$ with $\mathbf{X} \in \mathbb{R}^{B \times d_{\mathrm{in}}}$, $\mathbf{W} \in \mathbb{R}^{d_{\mathrm{out}} \times d_{\mathrm{in}}}$, $\mathbf{b} \in \mathbb{R}^{d_{\mathrm{out}}}$, and upstream $\bar{\mathbf{Y}} \in \mathbb{R}^{B \times d_{\mathrm{out}}}$:
  - $\bar{\mathbf{X}} = \bar{\mathbf{Y}}\mathbf{W} \in \mathbb{R}^{B \times d_{\mathrm{in}}}$
  - $\bar{\mathbf{W}} = \bar{\mathbf{Y}}^\top \mathbf{X} \in \mathbb{R}^{d_{\mathrm{out}} \times d_{\mathrm{in}}}$
  - $\bar{\mathbf{b}} = \sum_{i=1}^B \bar{\mathbf{Y}}_{i,:} \in \mathbb{R}^{d_{\mathrm{out}}}$
- **Newton step & curvature:** For symmetric Hessian $\mathbf{H} \in \mathbb{R}^{n \times n}$, $\mathbf{H} \succ 0$ implies local strict convexity (all $\lambda_i > 0$); mixed signs indicate a saddle point where unregularized Newton steps $-\mathbf{H}^{-1}\nabla f$ may move toward the saddle rather than descend.
