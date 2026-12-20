# Mathematical Notation Conventions

Every module in ML Atlas follows the conventions below so equations, tensor-shape badges, visual labels, and PyTorch code agree across the entire curriculum.

## Core Symbols

| Object | Notation | Example |
| --- | --- | --- |
| Scalar | Lowercase italic | $x, y, \alpha, \eta, \lambda$ |
| Column vector | Lowercase bold upright | $\mathbf{x} \in \mathbb{R}^d$, $\mathbf{w} \in \mathbb{R}^P$ |
| Matrix | Uppercase bold upright | $\mathbf{X} \in \mathbb{R}^{n \times d}$, $\mathbf{A} \in \mathbb{R}^{m \times n}$ |
| Tensor shape badge | Monospace bracketed dims | `[B, T, C]`, `[B, H, W, C]` |
| Transpose | Superscript $\top$ | $\mathbf{A}^\top$, $\mathbf{x}^\top \mathbf{y}$ |
| Identity matrix | Uppercase bold $\mathbf{I}$ | $\mathbf{I}_n \in \mathbb{R}^{n \times n}$ |
| Loss / objective | Calligraphic $\mathcal{L}$ | $\mathcal{L}(\boldsymbol{\theta})$ |
| Expectation | Blackboard $\mathbb{E}$ | $\mathbb{E}_{\mathbf{x} \sim p}[\cdot]$ |
| Variance / Covariance | $\mathrm{Var}$, $\mathrm{Cov}$ | $\mathrm{Cov}(\mathbf{x}) = \boldsymbol{\Sigma}$ |
| KL divergence | $D_{\mathrm{KL}}(p \Vert q)$ | $D_{\mathrm{KL}}(q_\phi(\mathbf{z}\vert\mathbf{x}) \Vert p(\mathbf{z}))$ |
| Euclidean / $L_2$ norm | $\|\mathbf{x}\|_2$ | $\|\mathbf{x}\|_2 = \sqrt{\sum_i x_i^2}$ |
| $L_1$ norm | $\|\mathbf{x}\|_1$ | $\|\mathbf{x}\|_1 = \sum_i \lvert x_i \rvert$ |
| Frobenius norm | $\|\mathbf{A}\|_F$ | $\|\mathbf{A}\|_F = \sqrt{\sum_{i,j} A_{ij}^2} = \sqrt{\mathrm{tr}(\mathbf{A}^\top \mathbf{A})}$ |
| Spectral norm | $\|\mathbf{A}\|_2$ | $\|\mathbf{A}\|_2 = \sigma_1(\mathbf{A})$ |
| Condition number | $\kappa(\mathbf{A})$ | $\kappa(\mathbf{A}) = \sigma_1 / \sigma_r$ |
| Complexity bounds | $O(\cdot), \Omega(\cdot)$ | $O(T^2 d)$ attention, $\Omega(\text{W-MSA})$ |

## Matrix Decompositions

- **Singular Value Decomposition (SVD):** $\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top$ with $\mathbf{U} \in \mathbb{R}^{m \times m}$, $\mathbf{V} \in \mathbb{R}^{n \times n}$ orthogonal, and singular values $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$ along the main diagonal of $\boldsymbol{\Sigma} \in \mathbb{R}^{m \times n}$.
- **Symmetric Eigendecomposition:** $\mathbf{A} = \mathbf{Q}\boldsymbol{\Lambda}\mathbf{Q}^\top$ for real symmetric $\mathbf{A} = \mathbf{A}^\top$, with orthonormal columns $\mathbf{q}_i$ and real eigenvalues $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n$.
- **QR Decomposition:** $\mathbf{A} = \mathbf{Q}\mathbf{R}$ with orthonormal columns in $\mathbf{Q}$ and upper-triangular $\mathbf{R}$.

## Calculus & Automatic Differentiation Layout

- **Jacobian (numerator layout):** For $\mathbf{y} = f(\mathbf{x})$ with $\mathbf{x} \in \mathbb{R}^n$ and $\mathbf{y} \in \mathbb{R}^m$,
  $$\mathbf{J}_f(\mathbf{x}) \in \mathbb{R}^{m \times n}, \qquad [\mathbf{J}_f(\mathbf{x})]_{ij} = \frac{\partial y_i}{\partial x_j}.$$
- **Gradient (column vector matching PyTorch parameters):** For scalar output $f: \mathbb{R}^n \to \mathbb{R}$,
  $$\nabla_{\mathbf{x}} f(\mathbf{x}) = \mathbf{J}_f(\mathbf{x})^\top = \begin{bmatrix} \frac{\partial f}{\partial x_1} & \cdots & \frac{\partial f}{\partial x_n} \end{bmatrix}^\top \in \mathbb{R}^n.$$
- **Hessian:** For twice-differentiable scalar $f: \mathbb{R}^n \to \mathbb{R}$,
  $$\mathbf{H}_f(\mathbf{x}) \in \mathbb{R}^{n \times n}, \qquad [\mathbf{H}_f(\mathbf{x})]_{ij} = \frac{\partial^2 f}{\partial x_i \partial x_j}.$$
- **Reverse-mode adjoint:** $\bar{v}_i = \frac{\partial \mathcal{L}}{\partial v_i}$ has the same shape as primal variable $v_i$.

## Sequence, Vision & Generative Modeling

- **Batch / Sequence / Channel dims:** `B` (batch), `T` (sequence length), `C` or `d` (embedding/channel dim), `H, W` (spatial height/width), `h` (number of attention heads), `d_k` (head dim).
- **Attention:** $\mathrm{Attn}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \mathrm{softmax}\!\left(\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}} + \mathbf{M}\right)\mathbf{V}$.
- **Diffusion:** Variance schedule $\beta_t$, $\alpha_t = 1 - \beta_t$, cumulative product $\bar{\alpha}_t = \prod_{s=1}^t \alpha_s$, noisy state $\mathbf{x}_t = \sqrt{\bar{\alpha}_t}\,\mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\,\boldsymbol{\varepsilon}$ with $\boldsymbol{\varepsilon} \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$.
- **Flow Matching / Rectified Flow:** Time $t \in [0, 1]$, interpolation path $\mathbf{x}_t$, velocity field $\mathbf{v}_\theta(\mathbf{x}_t, t)$.
