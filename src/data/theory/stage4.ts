import type { CompleteTheory } from '../../types/theory';

export const STAGE4_THEORY: Record<string, CompleteTheory> = {
  'vae-elbo-gan': {
    slug: 'vae-elbo-gan',
    headline: 'Generative Foundations: VAE Evidence Lower Bound (ELBO), Reparameterization & GAN Game',
    prerequisitesNote: 'Builds on Bayes’ Rule (Lesson 3), KL divergence (Lesson 4), and backprop (Lesson 2).',
    assumptions: [
      'Data x is generated from latent code z ~ p(z) = N(0, I) via decoder p_θ(x | z).',
      'Approximate encoder posterior q_φ(z | x) = N(μ_φ(x), diag(σ_φ(x)²)) is diagonal Gaussian.',
    ],
    coreSections: [
      {
        heading: 'Why Exact Likelihood Is Intractable & How ELBO Solves It',
        summary: 'Maximizing the Evidence Lower Bound pushes true data likelihood up while keeping latent codes smooth and gap-free.',
        paragraphs: [
          'Directly computing log p_θ(x) = log ∫ p_θ(x | z)p(z) dz is impossible in high dimensions because almost all random draws of z yield garbage images. Introducing an encoder q_φ(z | x) lets us bound log p(x) tightly from below using Jensen’s inequality (or the KL identity): ELBO = E_q[log p_θ(x | z)] − D_KL(q_φ(z | x) ‖ p(z)).',
          'The two terms pull in healthy tension: Reconstruction pushes z clouds to stay tight and separate so images decode sharply, while the KL penalty pulls every cloud gently back toward N(0, I) so random sampling finds ZERO empty dead gaps. Note β-VAE scales KL by β > 1 to encourage cleaner, disentangled latent axes.',
        ],
        equations: [
          { label: 'Gaussian KL Closed Form (Exact)', tex: 'D_{\\mathrm{KL}}\\bigl(\\mathcal{N}(\\mu,\\sigma^2)\\,\\Vert\\,\\mathcal{N}(0,1)\\bigr) = \\frac{1}{2}\\sum_{j=1}^{d}\\bigl(\\mu_j^2 + \\sigma_j^2 - 1 - \\log\\sigma_j^2\\bigr)' },
        ],
      },
      {
        heading: 'GAN Minimax Game & Mode Collapse',
        summary: 'GANs skip explicit likelihood completely, pitting a Generator against a Discriminator.',
        paragraphs: [
          'The Discriminator D(x) ∈ (0, 1) trains with binary cross-entropy to classify real data as 1 and fakes G(z) as 0. The Generator G(z) trains to push D(G(z)) toward 1. For a fixed G, the optimal critic is D*(x) = p_data(x) / (p_data(x) + p_g(x)), reducing the generator loss strictly to 2·JSD(p_data ‖ p_g) − log 4 — achieving exact equality iff p_g = p_data.',
          'In practice, training two competing networks simultaneously causes oscillations and mode collapse (where G repeatedly outputs just 1–2 foolproof samples instead of covering full diversity).',
        ],
        equations: [
          { label: 'GAN Minimax Objective', tex: '\\min_G \\max_D \\; \\mathbb{E}_{x\\sim p_{\\text{data}}}[\\log D(x)] + \\mathbb{E}_{z\\sim p(z)}[\\log(1 - D(G(z)))]' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Exact ELBO Identity & Closed-Form VAE KL Term',
      goal: 'Prove log p(x) = ELBO + D_KL(q(z|x) ‖ p(z|x)) and derive the exact variance-ready KL formula.',
      steps: [
        { title: 'Multiply and divide inside log p(x)', explanation: 'Rewrite log p(x) as an expectation over q(z|x) using Bayes’ rule p(x, z) = p(z|x)p(x).', tex: '\\log p(x) = \\mathbb{E}_{q(z\\mid x)}\\!\\left[\\log\\frac{p(x,z)}{q(z\\mid x)}\\right] + \\mathbb{E}_{q(z\\mid x)}\\!\\left[\\log\\frac{q(z\\mid x)}{p(z\\mid x)}\\right]' },
        { title: 'Recognize the non-negative KL gap', explanation: 'The second term is D_KL(q(z|x) ‖ p(z|x)) ≥ 0, proving the first term (ELBO) is strictly ≤ log p(x)!', tex: '\\operatorname{ELBO} = \\mathbb{E}_{q}[\\log p(x\\mid z)] - D_{\\mathrm{KL}}(q(z\\mid x)\\,\\Vert\\,p(z)) \\le \\log p(x)' },
        { title: 'Evaluate KL for 1D N(μ, σ²) vs N(0, 1)', explanation: 'Subtract log densities: −½log σ² − (z−μ)²/(2σ²) + z²/2, and take expectation under z ~ N(μ, σ²).', tex: '\\mathbb{E}_q\\!\\left[\\frac{z^2}{2} - \\frac{(z-\\mu)^2}{2\\sigma^2} - \\log\\sigma\\right]' },
        { title: 'Plug in E[z²] = μ² + σ² and E[(z−μ)²] = σ²', explanation: 'Simplifying produces the exact differentiable formula implemented inside every VAE!', tex: 'D_{\\mathrm{KL}} = \\frac{\\mu^2 + \\sigma^2}{2} - \\frac{1}{2} - \\frac{1}{2}\\log\\sigma^2 = \\frac{1}{2}(\\mu^2 + \\sigma^2 - 1 - \\log\\sigma^2)' },
      ],
    },
    algorithmSteps: {
      title: 'Standard VAE Training Step',
      inputs: 'Batch x ∈ ℝ^{B×D}, encoder (μ, log σ²), decoder D, KL weight β = 1',
      outputs: 'ELBO loss and updated encoder/decoder weights',
      steps: [
        'Run encoder: μ, logvar = E(x) (predicting log σ² avoids negative std bugs!).',
        'Sample external noise ε ~ N(0, I) and compute z = μ + exp(0.5 · logvar) · ε.',
        'Decode reconstruction x̂ = D(z) and compute reconstruction loss (MSE or BCE).',
        'Compute exact KL = −0.5 · sum(1 + logvar − μ² − exp(logvar)).',
        'Minimize total loss = recon + β · KL via backprop.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'VAE Generation Speed', value: '1 forward pass', detail: 'Very fast sampling compared to multi-step diffusion.' },
      { metric: 'Likelihood Bound', value: 'ELBO ≤ log p(x)', detail: 'Exact lower bound with closed-form Gaussian KL.' },
      { metric: 'GAN Equilibrium', value: 'p_g = p_data', detail: 'Global minimax optimum under infinite capacity.' },
    ],
    hyperparameters: [
      { name: 'KL weight β', typical: '1.0 (smaller inside LDM)', tooLow: 'Disconnected islands, bad random samples.', tooHigh: 'Posterior collapse — decoder ignores z!' },
      { name: 'Latent dim d_z', typical: '16–512 (spatial for LDM)', tooLow: 'Severe blurry bottleneck.', tooHigh: 'Harder to sample compactly.' },
    ],
    edgeCases: [
      { problem: 'Posterior collapse (KL drops to exact 0)', cause: 'A powerful decoder ignores latent code z entirely, letting encoder set q(z|x) = N(0, I) trivially.', fix: 'Use KL warmup (anneal β from 0 → 1) or free-bits minimum KL floor.' },
      { problem: 'GAN vanishing generator gradients', cause: 'If D gets 100% accurate early, log(1 − D(G(z))) flattens near 0.', fix: 'Maximize log D(G(z)) (non-saturating loss) and use spectral normalization.' },
    ],
    misconceptions: [
      { myth: 'VAE outputs μ directly during training.', reality: 'It samples z = μ + σ·ε every step; deterministic μ is only for clean inspection/reconstruction.' },
      { myth: 'GAN loss going down means image quality is improving.', reality: 'GAN losses oscillate relative to the opponent — evaluate with FID/precision/recall, not raw loss!' },
    ],
  },

  'ddpm-diffusion': {
    slug: 'ddpm-diffusion',
    headline: 'DDPM Diffusion Models: Closed-Form Noising, Variational Bound & Reverse Sampling',
    prerequisitesNote: 'Builds directly on Gaussians (Lesson 3), ELBO (Ch. 16), and MSE loss.',
    assumptions: [
      'Forward Markov chain adds tiny Gaussian noise steps with variance schedule 0 < β₁ < … < β_T < 1.',
      'Total steps T (typically 1,000) is large enough that final signal ᾱ_T ≈ 0 so x_T ≈ N(0, I).',
    ],
    coreSections: [
      {
        heading: 'Forward Variance-Preserving Chain & Closed-Form Jump',
        summary: 'Setting α_t = 1 − β_t and ᾱ_t = ∏_{s=1}^t α_s keeps variance steady at 1.0 and collapses t steps into one.',
        paragraphs: [
          'At each step, q(x_t | x_{t−1}) = N(√(1 − β_t) x_{t−1}, β_t I). Notice that scaling signal by √α_t and adding noise of variance (1 − α_t) preserves total variance identically: α_t + (1 − α_t) = 1. Repeating this T times smoothly dissolves ANY arbitrary image distribution into standard Gaussian noise N(0, I).',
          'Because linear combinations of independent Gaussians stay Gaussian, training never simulates t steps sequentially! One equation samples x_t directly from clean x₀ at ANY random timestep t ∈ {1,…,T}.',
        ],
        equations: [
          { label: 'Closed-Form Marginal & Cosine vs Linear Schedule', tex: 'q(\\mathbf{x}_t\\mid\\mathbf{x}_0) = \\mathcal{N}\\bigl(\\sqrt{\\bar{\\alpha}_t}\\,\\mathbf{x}_0,\\; (1 - \\bar{\\alpha}_t)\\mathbf{I}\\bigr)' },
        ],
      },
      {
        heading: 'Reverse Posterior, ε-Prediction, x₀-Prediction & Score Equivalence',
        summary: 'Predicting added noise ε, clean image x₀, and the score function ∇ log p_t(x_t) are all linear rescalings of each other!',
        paragraphs: [
          'Conditioned on clean x₀, the true reverse step q(x_{t−1} | x_t, x₀) is ALSO an exact Gaussian with closed-form mean μ̃_t and variance β̃_t! Substituting x̂₀ = (x_t − √(1 − ᾱ_t) ε_θ) / √ᾱ_t into μ̃_t gives the classic DDPM denoising step.',
          'Crucially, Tweedie’s formula reveals that predicting noise ε directly estimates the score vector: ε_θ(x_t, t) ≈ −√(1 − ᾱ_t) ∇_{x_t} log p_t(x_t). Simplifying the ELBO weighting yields Ho et al.’s famously effective unweighted MSE loss: E[‖ε − ε_θ(x_t, t)‖²].',
        ],
        equations: [
          { label: 'Score Equivalence & DDPM Reverse Step', tex: '\\nabla_{\\mathbf{x}_t}\\log p_t(\\mathbf{x}_t) \\approx -\\frac{\\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t)}{\\sqrt{1-\\bar{\\alpha}_t}}, \\qquad \\mathbf{x}_{t-1} = \\frac{1}{\\sqrt{\\alpha_t}}\\left(\\mathbf{x}_t - \\frac{\\beta_t}{\\sqrt{1-\\bar{\\alpha}_t}}\\boldsymbol{\\varepsilon}_\\theta\\right) + \\sigma_t\\mathbf{z}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Closed-Form Jump q(x_t | x₀) & ε-Prediction Loss',
      goal: 'Prove the closed-form formula recursively and derive exact x₀ recovery from ε̂.',
      steps: [
        { title: 'Unroll two consecutive forward steps', explanation: 'Write x_t = √α_t x_{t−1} + √(1−α_t)ε_t and plug in x_{t−1} = √α_{t−1} x_{t−2} + √(1−α_{t−1})ε_{t−1}.', tex: '\\mathbf{x}_t = \\sqrt{\\alpha_t\\alpha_{t-1}}\\,\\mathbf{x}_{t-2} + \\sqrt{\\alpha_t(1-\\alpha_{t-1})}\\,\\boldsymbol{\\varepsilon}_{t-1} + \\sqrt{1-\\alpha_t}\\,\\boldsymbol{\\varepsilon}_t' },
        { title: 'Merge two independent Gaussians', explanation: 'Sum variances: α_t(1 − α_{t−1}) + (1 − α_t) = α_t − α_tα_{t−1} + 1 − α_t = 1 − α_tα_{t−1}! By induction to step 0, replace the product with ᾱ_t.', tex: '\\mathbf{x}_t = \\sqrt{\\bar{\\alpha}_t}\\,\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\boldsymbol{\\varepsilon}, \\qquad \\boldsymbol{\\varepsilon} \\sim \\mathcal{N}(\\mathbf{0},\\mathbf{I})' },
        { title: 'Solve directly for predicted clean image x̂₀', explanation: 'Given network noise estimate ε_θ(x_t, t), rearrange the exact closed-form equation.', tex: '\\hat{\\mathbf{x}}_0 = \\frac{\\mathbf{x}_t - \\sqrt{1-\\bar{\\alpha}_t}\\,\\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t)}{\\sqrt{\\bar{\\alpha}_t}}' },
        { title: 'Substitute into tractable reverse posterior mean', explanation: 'Plug x̂₀ into μ̃_t = (√ᾱ_{t−1}β_t x₀ + √α_t(1−ᾱ_{t−1})x_t)/(1−ᾱ_t); algebra cancels cleanly to give the iconic DDPM mean!', tex: '\\boldsymbol{\\mu}_\\theta(\\mathbf{x}_t, t) = \\frac{1}{\\sqrt{\\alpha_t}}\\left(\\mathbf{x}_t - \\frac{\\beta_t}{\\sqrt{1-\\bar{\\alpha}_t}}\\,\\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t)\\right)' },
      ],
    },
    algorithmSteps: {
      title: 'DDPM Training & Reverse Sampling Loop',
      inputs: 'Clean dataset x₀ ∈ [−1, 1], variance schedule β₁…β_T, denoising net ε_θ(x_t, t)',
      outputs: 'Generated sample x₀ from pure static x_T',
      steps: [
        'Train: sample x₀ from data, uniform t ∈ {1…T}, and ε ~ N(0, I).',
        'Construct x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε and minimize MSE(ε_θ(x_t, t), ε).',
        'Sample: start from pure Gaussian noise x_T ~ N(0, I).',
        'For t = T down to 1: predict ε̂ = ε_θ(x_t, t), draw z ~ N(0, I) if t > 1 (else z = 0), and step x_{t−1} = μ_θ(x_t, t) + σ_t z.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Training Step', value: 'O(1) random t jump', detail: 'No sequential loop needed during training.' },
      { metric: 'Naive Sampling', value: 'T = 1,000 NFEs', detail: 'Slowest part of DDPM — solved by DDIM, Flow Matching & MeanFlow.' },
      { metric: 'Mode Coverage', value: 'High (no collapse)', detail: 'Variational bound covers all data modes reliably.' },
    ],
    hyperparameters: [
      { name: 'Noise schedule', typical: 'cosine or scaled-linear', tooLow: 'End step x_T still leaks clean image signal (train/test gap!).', tooHigh: 'Destroys details too fast in early timesteps.' },
      { name: 'EMA decay', typical: '0.999–0.9999', tooLow: 'Noisier generated samples.', tooHigh: 'Lags behind training progress.' },
    ],
    edgeCases: [
      { problem: 'SNR ≠ 0 at final step t = T leaks brightness bias', cause: 'Classic linear schedules leave √ᾱ_T ≈ 0.06, so models expect slight data signal instead of pure N(0, I).', fix: 'Use zero-terminal-SNR rescaling or v-prediction.' },
      { problem: 'Images stay gray or noisy when forgetting input scaling', cause: 'Images in [0, 1] instead of [−1, 1] mismatch zero-mean N(0, I) noise.', fix: 'Rescale clean inputs strictly to [−1, 1].' },
    ],
    misconceptions: [
      { myth: 'Training runs 1,000 sequential denoising steps per image.', reality: 'Training draws ONE random timestep t per image and takes ONE closed-form jump.' },
      { myth: 'DDPM cannot generate diverse images like GANs.', reality: 'DDPM actually covers far MORE modes than GANs with zero adversarial collapse.' },
    ],
  },

  'ddim-cfg': {
    slug: 'ddim-cfg',
    headline: 'DDIM Deterministic Sampling & Classifier-Free Guidance (CFG)',
    prerequisitesNote: 'Builds directly on DDPM (Ch. 17). Uses the EXACT same pretrained ε_θ network — zero retraining required for DDIM!',
    assumptions: [
      'A trained noise/score estimator ε_θ(x_t, t) is available over timesteps t ∈ [1, T].',
      'For CFG, the model was trained with random condition dropout (typically 10–20% empty prompt ∅).',
    ],
    coreSections: [
      {
        heading: 'Non-Markovian DDIM & Skipping 95% of Steps',
        summary: 'DDIM shares identical marginals q(x_t | x₀) with DDPM yet turns the random walk into a smooth deterministic ODE.',
        paragraphs: [
          'DDPM assumed a Markov forward process, forcing 1,000 tiny noisy steps at inference. Song et al. noticed the training objective depends ONLY on the marginals q(x_t | x₀), NOT the step-by-step joint! Choosing a non-Markovian family controlled by stochasticity parameter η ∈ [0, 1] lets η = 1 recover DDPM and η = 0 produce a purely deterministic mapping (DDIM).',
          'Because deterministic ODE paths curve smoothly, DDIM can stride cleanly across subsets of 20–50 steps (e.g., t = 1000, 950, …, 50, 0) using the exact same checkpoint. Determinism also enables DDIM inversion: running the ODE backward maps a real photo right back to its latent noise seed x_T for editing!',
        ],
        equations: [
          { label: 'DDIM Update Step (η = 0 deterministic)', tex: '\\mathbf{x}_{t-\\Delta} = \\sqrt{\\bar{\\alpha}_{t-\\Delta}}\\,\\hat{\\mathbf{x}}_0 + \\sqrt{1 - \\bar{\\alpha}_{t-\\Delta} - \\sigma_t^2}\\,\\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t) + \\sigma_t\\mathbf{z}' },
        ],
      },
      {
        heading: 'Classifier-Free Guidance (CFG) Score Extrapolation',
        summary: 'CFG amplifies the conditional log-likelihood direction ∇ log p(c | x_t) without training a separate classifier.',
        paragraphs: [
          'By Bayes’ rule, ∇_x log p(x_t | c) = ∇_x log p(x_t) + ∇_x log p(c | x_t), so the pure class-steering signal equals the DIFFERENCE between conditional and unconditional scores! Multiplying that difference by guidance scale w > 1 sharpens generation toward p(x_t) · p(c | x_t)^w — trading global sample diversity for crisp prompt alignment.',
        ],
        equations: [
          { label: 'CFG Guided Noise Estimate', tex: '\\tilde{\\boldsymbol{\\varepsilon}}_\\theta(\\mathbf{x}_t, t, c) = \\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t, \\varnothing) + w\\bigl(\\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t, c) - \\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t, \\varnothing)\\bigr)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why CFG Approximates Implicit Classifier Gradients',
      goal: 'Show Bayes’ rule turns a linear blend of ε_cond and ε_uncond into sharpened posterior sampling.',
      steps: [
        { title: 'Apply Bayes’ rule to conditional distribution p(x_t | c)', explanation: 'Take log of p(x_t | c) = p(c | x_t)p(x_t) / p(c).', tex: '\\log p(x_t\\mid c) = \\log p(c\\mid x_t) + \\log p(x_t) - \\log p(c)' },
        { title: 'Take gradient w.r.t. x_t (log p(c) drops out)', explanation: 'Solve directly for the implicit classifier gradient ∇ log p(c | x_t).', tex: '\\nabla_{x_t}\\log p(c\\mid x_t) = \\nabla_{x_t}\\log p(x_t\\mid c) - \\nabla_{x_t}\\log p(x_t)' },
        { title: 'Weight the classifier gradient by scale w', explanation: 'Build a sharper tilted score matching p(x_t) · p(c | x_t)^w.', tex: '\\tilde{s} = s_{\\varnothing} + w(s_c - s_{\\varnothing})' },
        { title: 'Convert scores back to noise predictions', explanation: 'Since ε_θ ∝ −s, multiplying by −√(1 − ᾱ_t) gives exact CFG formula — note w = 1 recovers normal conditional sampling, w = 0 gives unconditional!', tex: '\\tilde{\\boldsymbol{\\varepsilon}} = \\boldsymbol{\\varepsilon}_{\\varnothing} + w(\\boldsymbol{\\varepsilon}_c - \\boldsymbol{\\varepsilon}_{\\varnothing})' },
      ],
    },
    algorithmSteps: {
      title: 'CFG-Guided DDIM Sampling Loop',
      inputs: 'Prompt c, schedule subset t_S > … > t₁, guidance scale w, noise x_T',
      outputs: 'Steered sample x₀',
      steps: [
        'Duplicate latent batch [x_t, x_t] paired with [c, ∅] to run both conditional and unconditional passes in ONE batched forward call.',
        'Combine predictions: ε̃ = ε_uncond + w · (ε_cond − ε_uncond).',
        'Estimate clean image x̂₀ = (x_t − √(1 − ᾱ_t) ε̃) / √ᾱ_t (optionally clamp/rescale).',
        'Step deterministically to x_{t_prev} = √ᾱ_prev · x̂₀ + √(1 − ᾱ_prev) · ε̃; repeat S times.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Sampling Speedup', value: '20–50× faster vs DDPM', detail: 'High quality at 20–50 NFEs using the exact same checkpoint.' },
      { metric: 'CFG Inference Cost', value: '2× per step', detail: 'Needs both conditional and unconditional model evaluations.' },
      { metric: 'Deterministic Seed', value: 'η = 0 invertible', detail: 'Same noise x_T maps cleanly to same image x₀.' },
    ],
    hyperparameters: [
      { name: 'CFG scale w', typical: '4.0–8.5 (lower for Flow)', tooLow: 'Ignores prompt details; blurry average outputs.', tooHigh: 'Oversaturated neon burn-out; loses diversity.' },
      { name: 'DDIM steps S', typical: '20–50', tooLow: 'Artifacts/glitches from large curvature error.', tooHigh: 'Diminishing quality gain past ~50 steps.' },
    ],
    edgeCases: [
      { problem: 'Oversaturated "fried" colors at high CFG', cause: 'Exaggerated guidance vector norm exceeds valid image range [−1, 1].', fix: 'Use CFG rescaling (match std of guided output to conditional output) or dynamic thresholding.' },
      { problem: 'Forgetting prompt dropout during training', cause: 'Model never saw ∅ token, producing nonsense when querying ε_uncond.', fix: 'Drop conditioning randomly 10% of the time during training.' },
    ],
    misconceptions: [
      { myth: 'You have to retrain DDPM specifically to use DDIM.', reality: 'DDIM works out-of-the-box on any trained DDPM checkpoint!' },
      { myth: 'Higher CFG weight always means better images.', reality: 'Past the sweet spot, sharpness turns into garish saturation and collapses variety.' },
    ],
  },

  'latent-diffusion-dit': {
    slug: 'latent-diffusion-dit',
    headline: 'Latent Diffusion & DiT: Perceptual Compression, Patch Tokens & adaLN-Zero Conditioning',
    prerequisitesNote: 'Combines VAEs (Ch. 16), ViT (Ch. 14), and DDPM/Flow (Ch. 17).',
    assumptions: [
      'A frozen pretrained VAE compresses images by spatial factor f = 8 (e.g., 512×512×3 → 64×64×4).',
      'All diffusion/denoising happens strictly inside latent space z, decoded once at the very end.',
    ],
    coreSections: [
      {
        heading: 'Two-Stage Latent Diffusion Architecture',
        summary: 'Separating perceptual compression (VAE) from semantic generation (DiT) slashes compute by ~48×.',
        paragraphs: [
          'Running diffusion directly on 1024×1024×3 pixels wastes massive capacity modeling invisible single-pixel noise. Latent Diffusion first trains a perceptual autoencoder (reconstruction + gentle KL + PatchGAN loss) turning [3, 512, 512] into a crisp spatial latent [4, 64, 64] (or 16 channels in newer models like Flux/SD3).',
          'Second, the generative denoiser runs purely inside [C_z, H/8, W/8] — reducing values from 786,432 down to 16,384 while keeping all layout, color, and semantics intact!',
        ],
        equations: [
          { label: 'Latent Diffusion Objective', tex: '\\mathcal{L}_{\\text{LDM}} = \\mathbb{E}_{\\mathcal{E}(x),\\,\\varepsilon,\\,t}\\bigl[\\|\\varepsilon - \\varepsilon_\\theta(\\mathbf{z}_t, t, \\mathbf{c})\\|_2^2\\bigr]' },
        ],
      },
      {
        heading: 'Replacing U-Net with Diffusion Transformer (DiT) & adaLN-Zero',
        summary: 'Peebles & Xie proved standard Transformer blocks with zero-initialized adaptive LayerNorm scale cleanly with FLOPs.',
        paragraphs: [
          'DiT patchifies the noisy latent z_t just like ViT, flattens it to N tokens, and processes it with uniform Transformer blocks. Conditioning (timestep t + class/text embedding c) enters via adaLN-Zero: a tiny MLP predicts 6 vectors per block — shift (β₁, β₂), scale (γ₁, γ₂), and residual gates (α₁, α₂) applied around Attention and MLP.',
          'Initializing the final MLP layer producing (α₁, α₂) to EXACT zero makes every DiT block start training as a pure identity skip connection y = x, dramatically speeding convergence and stabilizing very large models (Sora, SD3, Flux).',
        ],
        equations: [
          { label: 'adaLN-Zero Block Modulation', tex: '\\mathbf{h} = \\mathbf{x} + \\boldsymbol{\\alpha}_1 \\odot \\operatorname{Attn}\\bigl((1+\\boldsymbol{\\gamma}_1)\\odot\\mathrm{LN}(\\mathbf{x}) + \\boldsymbol{\\beta}_1\\bigr)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Token Compression Ratio & adaLN-Zero Gradient Init',
      goal: 'Calculate exact compute savings of latent patchification and verify zero-init identity gradients.',
      steps: [
        { title: 'Compare raw pixel vs latent element count', explanation: 'For 512×512×3 RGB with VAE f=8, C_z=4.', tex: '\\text{Pixels: } 512^2 \\cdot 3 = 786{,}432, \\qquad \\text{Latent: } 64^2 \\cdot 4 = 16{,}384 \\;\\;(48\\times \\text{ smaller!})' },
        { title: 'Patchify latent z_t with DiT patch size p = 2', explanation: 'A 64×64 latent with p=2 yields 32×32 = 1,024 tokens — ideal length for FlashAttention.', tex: 'N = (64/2)^2 = 1{,}024 \\text{ tokens}' },
        { title: 'Check DiT block output at step 0 with α₁ = α₂ = 0', explanation: 'With gate weights initialized to 0, residual branches contribute exact zero at step 0.', tex: '\\mathbf{x}_{l+1} = \\mathbf{x}_l + \\mathbf{0} = \\mathbf{x}_l' },
        { title: 'Check gradient w.r.t. gate α₁ at step 0', explanation: 'Even though α₁ = 0, ∂x_{l+1}/∂α₁ = Attn(...) ≠ 0! So α₁ wakes up cleanly on step 1 without blocking gradients.', tex: '\\frac{\\partial \\mathcal{L}}{\\partial \\boldsymbol{\\alpha}_1} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}_{l+1}}\\odot\\operatorname{Attn}(\\dots) \\neq \\mathbf{0}' },
      ],
    },
    algorithmSteps: {
      title: 'DiT Forward Pass (Noise Prediction)',
      inputs: 'Noisy latent z_t ∈ ℝ^{B×C_z×H×W}, timestep t, conditioning c',
      outputs: 'Predicted noise (or velocity) matching z_t shape',
      steps: [
        'Patchify z_t via Conv2d(C_z, D, p, p) → [B, N, D] and add 2D sin-cos position embedding.',
        'Build conditioning vector y = TimeEmbed(t) + CondEmbed(c).',
        'For each DiT block: regress (β₁, γ₁, α₁, β₂, γ₂, α₂) from SiLU(y); apply adaLN-Zero Attention and adaLN-Zero MLP.',
        'Apply final adaLN + linear unpatchify back to [B, C_z, H, W].',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Scaling Property', value: 'Log-linear FID vs GFLOPs', detail: 'Bigger DiT models consistently lower FID at identical data.' },
      { metric: 'VAE Bottleneck', value: 'f = 8× spatial', detail: 'Fixes upper ceiling on tiny text/micro-texture fidelity.' },
      { metric: 'Inference Decode', value: '1 VAE decode pass', detail: 'Only run at final step t = 0.' },
    ],
    hyperparameters: [
      { name: 'Latent scale factor', typical: '0.18215 / per-channel std', tooLow: 'Noise swamps latent signal.', tooHigh: 'Poor Gaussian alignment at t = T.' },
      { name: 'DiT patch size p', typical: '2 (balanced)', tooLow: 'p=1 gives 4× tokens (16× attn!).', tooHigh: 'p=4 blurs fine composition.' },
    ],
    edgeCases: [
      { problem: 'Forgetting to multiply/divide by VAE scaling_factor', cause: 'Raw VAE latents may have std = 5.4 instead of 1.0, wrecking noise schedule SNR.', fix: 'Normalize latents to unit std before diffusion and undo before decoding.' },
      { problem: 'Garbled tiny text or eyes in 4-channel VAEs', cause: 'Aggressive 48× spatial compression loses micro-detail irreversibly.', fix: 'Upgrade to 16-channel VAEs (Flux/SD3 style) or higher resolution.' },
    ],
    misconceptions: [
      { myth: 'DiT needs a U-Net skip hierarchy to generate sharp images.', reality: 'Flat-resolution patch tokens scale just as strongly — and far more uniformly — across image/video/audio.' },
      { myth: 'Zero-initializing gates α traps them at zero forever.', reality: '∂L/∂α = (∂L/∂x_out) · sublayer(x) is non-zero immediately on step 1.' },
    ],
  },

  'flow-matching-rectified-flow': {
    slug: 'flow-matching-rectified-flow',
    headline: 'Flow Matching & Rectified Flow: Straight-Line Optimal Transport & Fast ODE Sampling',
    prerequisitesNote: 'Builds directly on DDPM/DDIM (Ch. 17–18) and calculus derivatives (Lesson 2).',
    assumptions: [
      'Continuous time t runs 0 → 1 connecting source noise x₀ ~ N(0, I) to clean data x₁ ~ p_data.',
      'Target velocity field v_θ(x_t, t) is modeled by a neural network (typically DiT / U-Net).',
    ],
    coreSections: [
      {
        heading: 'Conditional Flow Matching (CFM) vs Curved Diffusion Paths',
        summary: 'Instead of curved variance-preserving arcs, linear interpolation builds the simplest possible highway: straight lines!',
        paragraphs: [
          'Flow Matching frames generation as a Continuous Normalizing Flow solving ODE dx_t/dt = v_θ(x_t, t) from t = 0 (noise) to t = 1 (data). The true marginal field u_t(x) is intractable, yet Lipman et al. (and Rectified Flow, Liu et al.) proved a remarkable theorem: regressing against simple conditional straight-line velocity (x₁ − x₀) has the EXACT SAME gradient as regressing against the true intractable marginal field!',
          'Why do straight paths win over classic VP diffusion? Curved paths force ODE solvers (Euler / Heun) to take tiny steps so they don’t drift off the bend. Nearly straight transport lines keep Euler steps accurate even with 10–25 steps — powering SD3, Flux, and modern video models.',
        ],
        equations: [
          { label: 'Linear Interpolation & Velocity Regression Loss', tex: '\\mathbf{x}_t = (1 - t)\\mathbf{x}_0 + t\\mathbf{x}_1, \\qquad \\mathcal{L}_{\\text{CFM}} = \\mathbb{E}_{t,\\mathbf{x}_0,\\mathbf{x}_1}\\bigl[\\|\\mathbf{v}_\\theta(\\mathbf{x}_t, t) - (\\mathbf{x}_1 - \\mathbf{x}_0)\\|_2^2\\bigr]' },
        ],
      },
      {
        heading: 'Reflow Straightening & Crossing Elimination',
        summary: 'Random (x₀, x₁) pairs cross in space, forcing curved average velocities; Reflow uncrosses them iteratively!',
        paragraphs: [
          'Because random training pairs (x₀, x₁) cross inside x_t, the optimal MSE predictor learns the conditional average E[x₁ − x₀ | x_t] — curving smoothly around intersections so ODE trajectories never collide. Rectified Flow’s Reflow trick generates synthetic deterministic pairs (x₀, x̂₁) by running the trained ODE once, then retrains a fresh flow directly on those uncrossed pairs — making paths dramatically straighter for 1–4 step inference!',
        ],
        equations: [
          { label: 'Euler ODE Step (t → t + Δt)', tex: '\\mathbf{x}_{t+\\Delta t} = \\mathbf{x}_t + \\Delta t\\,\\mathbf{v}_\\theta(\\mathbf{x}_t, t)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why Conditional MSE Recovers the True Marginal Velocity Field',
      goal: 'Prove E[‖v_θ(x_t, t) − (x₁ − x₀)‖²] has exact global minimizer u_t(x) = E[x₁ − x₀ | x_t = x].',
      steps: [
        { title: 'Condition the MSE loss on intermediate point x_t', explanation: 'Apply the law of iterated expectations E[·] = E_{x_t}[E[· | x_t]].', tex: '\\mathbb{E}\\bigl[\\|v_\\theta(x_t,t) - v^*\\|^2\\bigr] = \\mathbb{E}_{x_t}\\Bigl[\\mathbb{E}\\bigl[\\|v_\\theta(x_t,t) - v^*\\|^2 \\mid x_t\\bigr]\\Bigr]' },
        { title: 'Differentiate pointwise w.r.t. v_θ(x, t) and set to zero', explanation: 'At any fixed point x and time t, v_θ(x, t) is a constant vector w.r.t. the inner expectation.', tex: '2\\,\\mathbb{E}[v_\\theta(x, t) - v^* \\mid x_t = x] = 0' },
        { title: 'Solve for optimal velocity field v*(x, t)', explanation: 'The unique minimizer equals the exact conditional expectation of straight-line arrows passing through (x, t)!', tex: 'v^*(x, t) = \\mathbb{E}[\\mathbf{x}_1 - \\mathbf{x}_0 \\mid \\mathbf{x}_t = x]' },
        { title: 'Note the continuity equation guarantee', explanation: 'By the transport continuity theorem, this conditional average velocity preserves the exact marginal density p_t(x) all the way from N(0, I) to p_data!', tex: '\\frac{\\partial p_t}{\\partial t} + \\nabla\\cdot(p_t v^*) = 0' },
      ],
    },
    algorithmSteps: {
      title: 'Flow Matching Training & Euler Sampling',
      inputs: 'Data x₁, source noise x₀ ~ N(0, I), timestep distribution (uniform or logit-normal)',
      outputs: 'Generated sample x₁ in S Euler steps',
      steps: [
        'Train: draw t ∈ [0, 1] (logit-normal concentrates steps near the tricky middle t ≈ 0.5!).',
        'Interpolate x_t = (1 − t)x₀ + t x₁ and target velocity u = x₁ − x₀.',
        'Minimize MSE(v_θ(x_t, t), u).',
        'Sample: start x ← x₀ ~ N(0, I), set Δt = 1 / S; for s = 0…S−1 update x ← x + Δt · v_θ(x, s/S).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Sampling Steps', value: '10–30 Euler NFEs', detail: '2–5× fewer steps than typical DDPM for crisp images.' },
      { metric: 'Optimal Target', value: 'Exact marginal flow', detail: 'Conditional MSE has identical gradient to true marginal objective.' },
      { metric: 'Reflow Effect', value: 'Monotonic straightness', detail: 'Never increases expected transport cost E[‖x₁ − x₀‖²].' },
    ],
    hyperparameters: [
      { name: 'Time sampling', typical: 'Logit-Normal (0, 1)', tooLow: 'Uniform wastes budget on easy t≈0 / t≈1.', tooHigh: 'Too sharp misses boundary details.' },
      { name: 'Shift factor (res)', typical: '1.0–3.0 (high res)', tooLow: 'High-res noise lingers late.', tooHigh: 'Under-trains fine texture.' },
    ],
    edgeCases: [
      { problem: 'Sign convention confusion between papers', cause: 'Some papers run t = 0 (data) → 1 (noise) so target is (x₀ − x₁), others run 0 (noise) → 1 (data)!', fix: 'Verify endpoint t=0 vs t=1 before plugging Euler sign (+Δt vs −Δt).' },
      { problem: 'High-resolution images need shifted timesteps', cause: 'At 1024², redundant pixels preserve structure under noise much longer than 64².', fix: 'Apply resolution-dependent time shift t′ = s·t / (1 + (s − 1)t).' },
    ],
    misconceptions: [
      { myth: 'Flow Matching is completely unrelated to diffusion.', reality: 'Under Gaussian paths, DDPM/VP diffusion and Flow Matching share identical score/velocity math — Flow simply chooses straighter schedules.' },
      { myth: 'Straight training lines mean 1 Euler step works immediately.', reality: 'Because random pairs cross, the averaged field still bends slightly — Reflow or MeanFlow handles 1-step jumps!' },
    ],
  },

  meanflow: {
    slug: 'meanflow',
    headline: 'MeanFlow: Average Velocity Identity & Single-Step (1-NFE) Generative Modeling',
    prerequisitesNote: 'Builds on Flow Matching (Ch. 20) and Forward-Mode JVP derivatives (Lesson 2).',
    assumptions: [
      'Model predicts average velocity u_θ(z_t, r, t) spanning ANY interval [r, t] with 0 ≤ r ≤ t ≤ 1.',
      'Framework supports forward-mode Jacobian–Vector Products (torch.func.jvp).',
    ],
    coreSections: [
      {
        heading: 'Instantaneous Velocity v vs Average Velocity u',
        summary: 'Standard Flow predicts speedometer speed right now; MeanFlow predicts average trip speed over the whole interval [r, t].',
        paragraphs: [
          'If a particle follows ODE dz_τ/dτ = v(z_τ, τ) from time t backward to time r, its exact displacement is ∫_r^t v(z_τ, τ) dτ. Dividing by (t − r) defines the average velocity u(z_t, r, t). Notice two magical endpoints: when r = t, u collapses to instantaneous velocity v(z_t, t); when r = 0, t = 1, ONE SINGLE jump z₀ = z₁ − u(z₁, 0, 1) generates a clean image from pure noise in 1 NFE!',
          'Unlike Consistency Distillation, MeanFlow trains from scratch in ONE stage with no separate teacher model — achieving competitive 1-step FID cleanly.',
        ],
        equations: [
          { label: 'Average Velocity Definition', tex: 'u(\\mathbf{z}_t, r, t) \\triangleq \\frac{1}{t - r}\\int_{r}^{t} v(\\mathbf{z}_\\tau, \\tau)\\,d\\tau, \\qquad \\mathbf{z}_0 = \\mathbf{z}_1 - u(\\mathbf{z}_1, 0, 1)' },
        ],
      },
      {
        heading: 'The MeanFlow Identity & Stop-Gradient Target',
        summary: 'Differentiating the integral definition links u directly to v and its total derivative du/dt — computed cleanly with one JVP!',
        paragraphs: [
          'Multiplying both sides by (t − r) and differentiating with respect to t yields the exact MeanFlow Identity: u = v − (t − r) · du/dt, where the total derivative du/dt = (∂u/∂z)v + ∂u/∂t is literally ONE forward-mode Jacobian–Vector Product along tangent (v, 0, 1)!',
          'Regressing u_θ toward stopgrad(v − (t − r)·du_θ/dt) bootstraps consistent average velocities across every interval size simultaneously.',
        ],
        equations: [
          { label: 'MeanFlow Identity & Training Loss', tex: 'u = v - (t - r)\\frac{du}{dt}, \\qquad \\mathcal{L} = \\mathbb{E}\\bigl[\\|u_\\theta(\\mathbf{z}_t, r, t) - \\operatorname{sg}(v - (t-r)\\dot{u}_\\theta)\\|_2^2\\bigr]' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: The MeanFlow Identity via Fundamental Theorem of Calculus',
      goal: 'Derive u = v − (t − r)·du/dt line by line and express du/dt as a single JVP call.',
      steps: [
        { title: 'Multiply definition of u by (t − r)', explanation: 'Clear the denominator before differentiating.', tex: '(t - r)\\,u(\\mathbf{z}_t, r, t) = \\int_{r}^{t} v(\\mathbf{z}_\\tau, \\tau)\\,d\\tau' },
        { title: 'Differentiate both sides w.r.t. t', explanation: 'Left side uses product rule; right side uses Fundamental Theorem of Calculus yielding v(z_t, t).', tex: 'u(\\mathbf{z}_t, r, t) + (t - r)\\frac{d}{dt}u(\\mathbf{z}_t, r, t) = v(\\mathbf{z}_t, t)' },
        { title: 'Rearrange to isolate u', explanation: 'Move the derivative term right.', tex: 'u(\\mathbf{z}_t, r, t) = v(\\mathbf{z}_t, t) - (t - r)\\frac{d}{dt}u(\\mathbf{z}_t, r, t)' },
        { title: 'Expand total derivative as one JVP', explanation: 'Chain rule along (z_t, r, t) with dz_t/dt = v, dr/dt = 0, dt/dt = 1 equals JVP(u_θ, (z_t, r, t), (v, 0, 1))!', tex: '\\frac{du}{dt} = (\\nabla_{\\mathbf{z}} u)\\cdot v + \\frac{\\partial u}{\\partial t} = \\operatorname{JVP}\\bigl(u,\\; (\\mathbf{z}_t,r,t),\\; (v,0,1)\\bigr)' },
      ],
    },
    algorithmSteps: {
      title: 'One-Stage MeanFlow Training Step',
      inputs: 'Data x, noise ε ~ N(0, I), sampled pair r ≤ t ∈ [0, 1], model u_θ(z, r, t)',
      outputs: 'Single-step generator u_θ',
      steps: [
        'Form z_t = (1 − t)x + tε and instantaneous conditional target v = ε − x.',
        'Compute u, du_dt = torch.func.jvp(u_θ, (z_t, r, t), (v, 0, 1)).',
        'Build stop-gradient target u_tgt = stop_grad(v − (t − r) * du_dt).',
        'Minimize MSE(u, u_tgt) (adaptive weighting helps balance large vs small intervals!).',
        'At inference (1-NFE): draw z₁ ~ N(0, I) and return x̂ = z₁ − u_θ(z₁, 0, 1).',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Inference Cost', value: '1 NFE (single step!)', detail: 'Eliminates 20–50× sequential sampling loops.' },
      { metric: 'Training Overhead', value: '~1 JVP per step', detail: 'Needs forward-mode AD support (disable FlashAttn if JVP unsupported).' },
      { metric: 'Exactness at r = t', value: 'Recovers Flow Matching', detail: 'When r = t, (t−r) = 0 so identity reduces cleanly to u = v.' },
    ],
    hyperparameters: [
      { name: 'Fraction r = t', typical: '25–50% of batch', tooLow: 'Weak anchor to true instantaneous field v.', tooHigh: 'Slows learning of big jump intervals r ≪ t.' },
      { name: 'Adaptive loss power p', typical: '0.5–1.0', tooLow: 'High-variance outliers dominate MSE.', tooHigh: 'Under-weights hard steps.' },
    ],
    edgeCases: [
      { problem: 'FlashAttention kernel crashes inside torch.func.jvp', cause: 'Some fused CUDA kernels lack forward-mode JVP rules.', fix: 'Use math SDPA backend inside the JVP scope.' },
      { problem: 'Missing stop_gradient destabilizes training', cause: 'Backpropagating through du/dt creates unstable second-order recursion.', fix: 'Always detach u_tgt before computing MSE loss.' },
    ],
    misconceptions: [
      { myth: 'MeanFlow requires a pretrained diffusion teacher.', reality: 'It trains end-to-end from scratch in one unified stage.' },
      { myth: 'It can only ever run 1 step.', reality: 'Setting intermediate splits (e.g., 1→0.5→0) supports 2–4 step refinement cleanly for extra sharpness.' },
    ],
  },

  'swin-dit': {
    slug: 'swin-dit',
    headline: 'Swin-DiT: Pseudo Shifted Window Attention (PSWA) & Progressive Channel Allocation (PCCA)',
    prerequisitesNote: 'Combines Swin Transformer (Ch. 15) and Diffusion Transformers (Ch. 19).',
    assumptions: [
      'Latent tokens sit on a 2D spatial grid H×W matching diffusion timestep denoising.',
      'High-resolution generation is dominated by global quadratic self-attention inside vanilla DiT.',
    ],
    coreSections: [
      {
        heading: 'Why Naive Window Attention Breaks Diffusion Coherence',
        summary: 'Local windows slash DiT FLOPs, yet pure windowing risks visible seams and inconsistent global layouts across denoising steps.',
        paragraphs: [
          'Dropping straight Swin cyclic shifts inside a generative DiT exposes a subtle artifact: hard masked window boundaries create grid seams during early high-noise steps when global layout matters most! Swin-DiT introduces Pseudo Shifted Window Attention (PSWA) to exchange cross-window signals smoothly and cheaply without rigid cyclic rolling artifacts.',
          'Meanwhile, Progressive Coverage Channel Allocation (PCCA) recognizes that different channels and stages carry different spatial needs — smoothly shifting channel capacity between fine local window mixing and wide-coverage global context across depth/channels.',
        ],
        equations: [
          { label: 'Windowed vs Global DiT Scaling', tex: '\\text{DiT: } O(N^2 C), \\qquad \\text{Windowed: } O(N M^2 C) \\quad (M^2 \\ll N)' },
        ],
      },
      {
        heading: 'Balancing Speed & Layout Quality Across Resolutions',
        summary: 'Pairing local attention with compact global mixing keeps megapixel synthesis tractable.',
        paragraphs: [
          'At 256² or 512², N = 256–1024 tokens makes global attention manageable. At 1024²–2048², N jumps to 4,096–16,384 tokens — pushing vanilla DiT attention cost up by 16×–256×! Hybrid window + progressive channel allocation brings throughput back toward linear growth while maintaining smooth object proportions.',
        ],
        equations: [
          { label: 'Progressive Channel Partition', tex: 'C = C_{\\text{local}}^{(l)} + C_{\\text{global}}^{(l)}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Attention Compute Savings at Megapixel Latent Grids',
      goal: 'Quantify exact FLOP savings moving from global DiT to M×M windowed DiT blocks at 1024×1024.',
      steps: [
        { title: 'Compute token count N for 1024×1024 image', explanation: 'With VAE f=8 (128×128 latent) and DiT patch p=2, grid is 64×64.', tex: 'N = 64 \\times 64 = 4{,}096 \\text{ tokens}' },
        { title: 'Compute vanilla DiT attention pairs per head', explanation: 'Global all-to-all multiplies N by N.', tex: 'N^2 = 4{,}096^2 = 16{,}777{,}216 \\text{ pairs}' },
        { title: 'Compute windowed attention pairs (M = 8)', explanation: '64 windows of 8×8 = 64 tokens each.', tex: 'N \\cdot M^2 = 4{,}096 \\times 64 = 262{,}144 \\text{ pairs}' },
        { title: 'Compare ratio directly', explanation: 'Windowed mixing cuts attention pairs by 64× — freeing compute for deeper or higher-resolution generation!', tex: '\\frac{16{,}777{,}216}{262{,}144} = 64\\times \\text{ reduction}' },
      ],
    },
    algorithmSteps: {
      title: 'Swin-DiT Denoising Block',
      inputs: 'Latent tokens X ∈ ℝ^{B×H×W×C}, timestep/prompt cond y, window size M',
      outputs: 'Updated latent tokens with cross-window coherence',
      steps: [
        'Apply adaLN-Zero shift/scale driven by timestep t and text/class condition c.',
        'Allocate channels progressively into local window branches and broader cross-window branches (PCCA).',
        'Run Pseudo Shifted Window Attention (PSWA) so adjacent windows share boundary context smoothly.',
        'Merge outputs, scale by adaLN gate α, add residual skip, and pass through adaLN-gated FFN.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Attention Cost', value: 'O(N · M²C)', detail: 'Avoids N² explosion on high-res images & video frames.' },
      { metric: 'Seam Mitigation', value: 'PSWA mixing', detail: 'Smooths cross-window borders compared to rigid cyclic cuts.' },
      { metric: 'Multi-Scale Balance', value: 'PCCA allocation', detail: 'Matches local texture vs global structure across depth.' },
    ],
    hyperparameters: [
      { name: 'Window size M', typical: '8 (for 64×64 grid)', tooLow: 'Fragmented global silhouettes.', tooHigh: 'Reverts toward expensive global DiT.' },
      { name: 'Local/Global split', typical: 'Progressive across layers', tooLow: 'Slow at high resolution.', tooHigh: 'Disconnected composition across image halves.' },
    ],
    edgeCases: [
      { problem: 'Grid seam lines appearing on early noisy samples', cause: 'Windows stop talking to distant regions during crucial early layout timesteps.', fix: 'Ensure cross-window / pseudo-shifted mixing stays active every layer pair.' },
      { problem: 'Non-square aspect ratios break fixed reshape', cause: 'Hard-coding H = W = √N crashes on 16:9 widescreen latents.', fix: 'Pass explicit (H, W) spatial dims into window partition/reverse helpers.' },
    ],
    misconceptions: [
      { myth: 'Windowed DiT sacrifices all global consistency.', reality: 'Layered pseudo-shifting + progressive channel allocation still coordinate whole-scene layout across depth.' },
      { myth: 'Swin-DiT replaces the VAE entirely.', reality: 'It still operates cleanly inside compressed latent space for speed.' },
    ],
  },

  'llada-language-diffusion': {
    slug: 'llada-language-diffusion',
    headline: 'Discrete & Language Diffusion: LLaDA Masked Diffusion & Sparse LLaDA-MoE',
    prerequisitesNote: 'Builds on Transformers (Ch. 13), Cross-Entropy (Lesson 4), and MoE routing (Ch. 24).',
    assumptions: [
      'Text operates over a discrete vocabulary V augmented with a special [MASK] token.',
      'Unlike causal LLMs, LLaDA uses FULL bidirectional attention across the entire sequence.',
    ],
    coreSections: [
      {
        heading: 'Forward Masking & Bidirectional Reverse Unmasking',
        summary: 'Replacing continuous Gaussian noise with random [MASK] blanks brings diffusion cleanly to discrete language!',
        paragraphs: [
          'Autoregressive LLMs must write strictly left to right — they can never peek ahead or fill in the middle. LLaDA replaces Gaussian noise with a simple discrete corruption: pick a random ratio t ∈ (0, 1] and independently swap each token with [MASK] with probability t. At t = 1, the whole sequence is blank [MASK] tokens.',
          'A bidirectional Transformer predicts all masked token distributions simultaneously. Minimizing weighted cross-entropy (1/t) · ∑_{masked} −log p_θ(xᵢ | x_t) gives a true variational upper bound on negative log-likelihood — making LLaDA mathematically principled just like AR LLMs!',
        ],
        equations: [
          { label: 'LLaDA Variational Training Loss', tex: '\\mathcal{L}(\\theta) = -\\mathbb{E}_{t\\sim U(0,1),\\,x_0,\\,x_t}\\!\\left[\\frac{1}{t}\\sum_{i=1}^{L} \\mathbf{1}[x_t^i = \\text{MASK}]\\,\\log p_\\theta(x_0^i \\mid x_t)\\right]' },
        ],
      },
      {
        heading: 'Confidence-Based Parallel Decoding & LLaDA-MoE',
        summary: 'At inference, reveal the highest-confidence words first — unlocking non-linear editing and parallel token steps.',
        paragraphs: [
          'Instead of generating one token at a time left-to-right, reverse sampling runs S steps (t = 1 → 0). At each step, the model predicts probabilities for all remaining [MASK] slots, keeps the highest-confidence predictions, and re-masks the uncertain ones for the next refinement pass! This naturally fixes left-to-right blind spots (like the famous reversal curse).',
          'LLaDA-MoE pairs masked diffusion with sparse Top-k Mixture-of-Experts FFN layers, expanding total model knowledge massively while activating only a small fraction of parameters per token step.',
        ],
        equations: [
          { label: 'Masking Marginals', tex: 'q(x_t^i \\mid x_0^i) = (1 - t)\\,\\delta_{x_t^i,\\,x_0^i} + t\\,\\delta_{x_t^i,\\,\\text{MASK}}' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Why Weighting Cross-Entropy by 1/t Gives a True Likelihood Bound',
      goal: 'Show why dividing by masking probability t makes expected per-token weighting uniform across all sequence difficulties.',
      steps: [
        { title: 'Compute probability token i is masked at ratio t', explanation: 'Each token is masked independently with probability t.', tex: 'P(x_t^i = \\text{MASK}) = t' },
        { title: 'Check expected loss contribution at fixed ratio t', explanation: 'Summing over L tokens gives on average t · L masked positions!', tex: '\\mathbb{E}\\!\\left[\\sum_{i=1}^L \\mathbf{1}[x_t^i = \\text{MASK}]\\right] = tL' },
        { title: 'Divide by t to normalize difficulty', explanation: 'Without 1/t, nearly-blank sequences (t = 0.9) would dominate training by 9× over lightly masked sequences (t = 0.1). Dividing by t puts every t ∈ (0, 1] on equal ELBO footing!', tex: '\\frac{1}{t} \\cdot (tL) = L \\quad (\\text{constant expected weight across all } t)' },
        { title: 'Connect continuous-time limit to exact ELBO', explanation: 'Integrating over t ∈ [0, 1] matches the continuous-time absorbing-state diffusion bound on −log p(x₀)!', tex: '-\\log p_\\theta(x_0) \\le \\int_0^1 \\frac{1}{t}\\,\\mathbb{E}_{x_t}\\!\\left[\\sum_{i:\\,x_t^i=\\text{MASK}} -\\log p_\\theta(x_0^i\\mid x_t)\\right] dt' },
      ],
    },
    algorithmSteps: {
      title: 'LLaDA Confidence-Scheduled Sampling',
      inputs: 'Prompt tokens P, answer length L_ans, refinement steps S',
      outputs: 'Completed answer tokens',
      steps: [
        'Initialize canvas x ← [P, [MASK], [MASK], …, [MASK]] (L_ans blanks).',
        'For step s = 1…S: run bidirectional Transformer on x to obtain logits for every [MASK] slot.',
        'Sample candidate tokens x̂_i and record confidence c_i = p_θ(x̂_i | x).',
        'Unmask the top k_s most confident positions permanently (optionally inside semi-autoregressive blocks) and keep the rest [MASK] for step s + 1.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Context Visibility', value: 'Bidirectional', detail: 'Every slot attends to both earlier and future anchor tokens.' },
      { metric: 'Decode Flexibility', value: 'Any order / parallel', detail: 'Can unmask multiple confident tokens per forward step.' },
      { metric: 'KV Cache Tradeoff', value: 'No trivial AR cache', detail: 'Bidirectional updates modify all positions unless block-cached.' },
    ],
    hyperparameters: [
      { name: 'Sampling steps S', typical: 'L_ans / 2 to L_ans', tooLow: 'Grammar incoherence from unmasking too many at once.', tooHigh: 'Diminishing quality gain; slower decode.' },
      { name: 'Remasking strategy', typical: 'Low-confidence first', tooLow: 'Random order hurts logic chains.', tooHigh: 'Greedy argmax loses diversity.' },
    ],
    edgeCases: [
      { problem: 'Fixed output canvas length L_ans required up front', cause: 'Standard masked diffusion initializes a fixed number of [MASK] slots.', fix: 'Predict/reserve generous canvas length with trailing [EOS] padding.' },
      { problem: 'Cannot reuse standard causal KV cache naively', cause: 'Changing one unmasked word alters key/value representations for all neighbors.', fix: 'Use semi-autoregressive block diffusion to cache finalized earlier blocks.' },
    ],
    misconceptions: [
      { myth: 'BERT masked LM and LLaDA are identical.', reality: 'BERT masks a fixed 15% ratio for representation learning; LLaDA samples ALL t ∈ (0, 1] with 1/t ELBO weighting for full generation.' },
      { myth: 'Language diffusion only works on tiny toy sentences.', reality: 'Scaled LLaDA and LLaDA-MoE match strong autoregressive LLMs on reasoning and coding benchmarks.' },
    ],
  },
};
