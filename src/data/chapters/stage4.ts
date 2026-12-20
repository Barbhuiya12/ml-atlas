import type { ChapterSpec } from '../../types/chapter';

export const STAGE4_CHAPTERS: Record<string, ChapterSpec> = {
  'vae-elbo-gan': {
    slug: 'vae-elbo-gan',
    labId: 'vae-gan',
    storyHeading: 'Two classic ways to invent brand-new images',
    storyParagraphs: [
      'A Variational Autoencoder (VAE) compresses an image into a smooth bell curve (mean μ, spread σ) instead of a single dot — letting you pick random points in latent space and decode clean new images. The "reparameterization trick" (z = μ + σ·ε) pushes randomness outside so gradients flow smoothly!',
      'A GAN plays a lively two-player game instead: a Generator (forger) paints fake images while a Discriminator (detective) tries to spot fakes until they become indistinguishable.',
    ],
    mathFlow: [
      { step: 'Encode', formula: '\\mu, \\sigma = E(x)', note: 'Map image to bell curve' },
      { step: 'Sample', formula: 'z = \\mu + \\sigma \\odot \\varepsilon', note: 'Keep gradients alive!' },
      { step: 'Decode', formula: '\\hat{x} = D(z)', note: 'Rebuild clean image' },
      { step: 'Balance', formula: '\\text{Recon} + \\beta D_{\\mathrm{KL}}', note: 'Sharp vs smooth latents' },
    ],
    tryThis: [
      'Slide KL penalty weight (β) up — watch the blue bell curve pull closer to the standard gray N(0, 1) prior!',
    ],
    keyEquations: [
      { label: 'VAE ELBO Objective', tex: '\\mathcal{L}_{\\text{ELBO}} = \\mathbb{E}[\\log p(x \\mid z)] - D_{\\mathrm{KL}}(q(z \\mid x) \\Vert p(z))' },
    ],
    formulaRows: [
      { symbol: '\\mu, \\sigma', meaning: 'Center and width of latent bell curve', example: '0.3, 0.7' },
      { symbol: '\\varepsilon', meaning: 'Fresh standard noise N(0, 1) independent of weights', example: '−0.42' },
      { symbol: 'D_{\\mathrm{KL}}', meaning: 'Pulls latent clouds together with no gaps', example: 'regularizes z' },
    ],
    workedExample: {
      title: 'Math by Hand: One reparameterized sample',
      subtitle: 'μ = 2.0, σ = 0.5, random draw ε = −1.0',
      steps: [
        { label: 'Compute z', detail: 'z = μ + σ·ε = 2.0 + 0.5×(−1.0) = 1.5.' },
        { label: 'Take gradients cleanly', detail: 'dz/dμ = 1.0 and dz/dσ = ε = −1.0 — totally differentiable!' },
      ],
      takeaway: 'Writing randomness as an external input ε lets backpropagation train probabilistic encoders effortlessly.',
    },
    proof: {
      title: 'Why GANs converge to matching distributions',
      subtitle: 'Two-player minimax balance',
      body: 'With an optimal discriminator, minimizing the generator loss is equivalent to minimizing the symmetric Jensen-Shannon divergence between real and fake distributions.',
    },
    quiz: [
      {
        prompt: 'Why do VAEs use the reparameterization trick (z = μ + σ·ε)?',
        options: ['So backpropagation gradients can flow through μ and σ cleanly', 'To skip decoding', 'To delete the KL term', 'To double image size'],
        answerIndex: 0,
        explanation: 'You cannot differentiate directly through a random dice roll; moving ε outside makes z a smooth function of μ and σ.',
      },
      {
        prompt: 'What happens if β = 0 (no KL penalty) in a VAE?',
        options: ['The latent space breaks into disconnected islands, hurting new sampling', 'Images turn into pure noise', 'Nothing changes', 'GAN mode collapse stops'],
        answerIndex: 0,
        explanation: 'Without KL regularization, the encoder behaves like a plain lookup table with empty gaps between samples.',
      },
      {
        prompt: 'What is the famous weakness of classic GANs?',
        options: ['Unstable minimax training & mode collapse', 'Always blurry', 'Cannot generate faces', 'Zero GPU usage'],
        answerIndex: 0,
        explanation: 'Adversarial training oscillates easily and can collapse onto generating just a few repeated outputs.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Standard autoencoders cannot smoothly generate brand-new samples from empty latent regions.',
      keyInnovation: 'ELBO variational bounds (VAEs) and adversarial feedback (GANs) opened modern generative AI.',
      applications: ['Latent VAE compressors inside Stable Diffusion & Flux', 'Fast image/audio synthesis'],
      pitfalls: ['Pure VAEs can look slightly blurry; pure GANs are hard to stabilize'],
    },
    codeFilename: 'vae_reparam.py',
    codePy: `import torch\n\ndef reparameterize(mu: torch.Tensor, logvar: torch.Tensor) -> torch.Tensor:\n    std = torch.exp(0.5 * logvar)\n    eps = torch.randn_like(std)\n    return mu + std * eps\n`,
  },

  'ddpm-diffusion': {
    slug: 'ddpm-diffusion',
    labId: 'ddpm',
    storyHeading: 'Sculpting a crisp photo out of pure TV static',
    storyParagraphs: [
      'Imagine taking a clear photo and adding a tiny sprinkle of random static 1,000 times until only pure snow remains. That forward process is totally automatic — and thanks to Gaussian math, you can jump straight to ANY noise level t in one single equation!',
      'To generate brand-new art, a DDPM trains a neural network to look at noisy static xₜ and simply guess WHICH random noise ε was mixed in. Subtract a little bit of that guessed noise, repeat step by step, and a crisp image emerges out of static!',
    ],
    mathFlow: [
      { step: 'Clean', formula: '\\mathbf{x}_0', shape: '[B, C, H, W]', note: 'Original training image' },
      { step: 'Mix static', formula: '\\sqrt{\\bar{\\alpha}_t}\\mathbf{x}_0 + \\sqrt{1-\\bar{\\alpha}_t}\\boldsymbol{\\varepsilon}', note: 'Closed-form jump to step t' },
      { step: 'Predict ε', formula: '\\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t)', note: 'Model spots the noise' },
      { step: 'Denoise', formula: '\\mathbf{x}_{t-1}', note: 'Subtract noise step by step' },
    ],
    tryThis: [
      'Drag Noise step t from 0 → 100 and watch the blue ring dissolve into an orange Gaussian cloud!',
      'Watch the signal vs noise bar below shift smoothly from 100% signal to 100% static.',
    ],
    keyEquations: [
      { label: 'Closed-Form Forward Noising', tex: '\\mathbf{x}_t = \\sqrt{\\bar{\\alpha}_t}\\,\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\boldsymbol{\\varepsilon}, \\qquad \\boldsymbol{\\varepsilon} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})' },
      { label: 'Simple Training Loss', tex: '\\mathcal{L}_{\\text{simple}} = \\mathbb{E}_{t,\\mathbf{x}_0,\\boldsymbol{\\varepsilon}}\\bigl[\\|\\boldsymbol{\\varepsilon} - \\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, t)\\|_2^2\\bigr]' },
    ],
    formulaRows: [
      { symbol: '\\bar{\\alpha}_t', meaning: 'Fraction of original image signal left at step t', example: '1.0 → 0.01' },
      { symbol: '\\boldsymbol{\\varepsilon}', meaning: 'Exact Gaussian static mixed into the photo', example: 'N(0, I)' },
      { symbol: '\\boldsymbol{\\varepsilon}_\\theta', meaning: 'Neural network trained to spot the static', example: 'U-Net or DiT' },
    ],
    workedExample: {
      title: 'Math by Hand: Blending one pixel with static',
      subtitle: 'Pixel x₀ = 1.0, random noise ε = −0.5, ᾱₜ = 0.64',
      steps: [
        { label: 'Compute signal & noise weights', detail: '√0.64 = 0.80 (signal) and √(1 − 0.64) = √0.36 = 0.60 (noise).' },
        { label: 'Notice variance stays 1.0!', detail: '0.80² + 0.60² = 0.64 + 0.36 = 1.00 — keeps numbers calm!' },
        { label: 'Compute noisy pixel xₜ', detail: 'xₜ = (0.80 × 1.0) + (0.60 × −0.5) = 0.80 − 0.30 = 0.50!' },
      ],
      takeaway: 'During training we already know ε = −0.5, so we just ask the model "guess the noise inside 0.50!" using plain MSE error.',
    },
    proof: {
      title: 'Why you never have to run 1,000 forward steps to train',
      subtitle: 'Sum of independent Gaussians is still Gaussian',
      body: 'Composing t Gaussian noising steps preserves Gaussianity with combined signal factor ᾱₜ = ∏ αₛ, letting training pick random steps t uniformly in O(1) time!',
    },
    quiz: [
      {
        prompt: 'What is a DDPM neural network trained to predict in the standard ε-parameterization?',
        options: ['The random Gaussian noise ε that was added', 'Just the filename', 'The JPEG header', 'A single label 0/1'],
        answerIndex: 0,
        explanation: 'Predicting the added noise ε with simple squared error produces stable, high-quality image generation.',
      },
      {
        prompt: 'Why do the weights √ᾱₜ and √(1 − ᾱₜ) satisfy (√ᾱₜ)² + (√(1−ᾱₜ))² = 1?',
        options: ['So total variance stays steady around 1 instead of blowing up', 'To make images black and white', 'No reason', 'To turn images into text'],
        answerIndex: 0,
        explanation: 'This Variance-Preserving (VP) scaling smoothly morphs data into a standard N(0, I) bell curve.',
      },
      {
        prompt: 'What is the main downside of classic DDPM sampling?',
        options: ['It needs hundreds to 1,000 slow sequential denoising steps', 'It cannot generate diverse images', 'It cannot handle color', 'It only works in 1D'],
        answerIndex: 0,
        explanation: 'Slow multi-step sampling inspired DDIM, Flow Matching, and 1-step MeanFlow!',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'GANs suffer training instability and mode collapse; VAEs can blur fine textures.',
      keyInnovation: 'Simple MSE denoising objective across noise levels yields rock-solid training and stunning fidelity.',
      applications: ['Stable Diffusion, Imagen, Sora foundations', 'Protein & molecule generation', 'Audio & robotics'],
      pitfalls: ['Naive DDPM requires too many sampling steps at inference time'],
    },
    codeFilename: 'ddpm_loss.py',
    codePy: `import torch\nimport torch.nn.functional as F\n\ndef ddpm_loss(model, x0: torch.Tensor, alpha_bar: torch.Tensor) -> torch.Tensor:\n    # x0: [B, C, H, W], alpha_bar: [T]\n    t = torch.randint(0, len(alpha_bar), (x0.shape[0],), device=x0.device)\n    ab = alpha_bar[t].view(-1, 1, 1, 1)\n    eps = torch.randn_like(x0)\n    x_t = torch.sqrt(ab) * x0 + torch.sqrt(1.0 - ab) * eps\n    eps_pred = model(x_t, t)\n    return F.mse_loss(eps_pred, eps)\n`,
  },

  'ddim-cfg': {
    slug: 'ddim-cfg',
    labId: 'ddim-cfg',
    storyHeading: 'Faster denoising & steering images toward your prompt',
    storyParagraphs: [
      'DDIM realized you can skip 95% of DDPM’s noisy wandering steps by turning the random walk into a smooth deterministic curve — cutting 1,000 steps down to 20–50 steps with the exact same trained model!',
      'Classifier-Free Guidance (CFG) lets you crank up prompt obedience: run the model once WITH your prompt ("cat") and once WITH an empty prompt, then push extra far in the prompt’s direction!',
    ],
    mathFlow: [
      { step: 'Two guesses', formula: '\\varepsilon_{\\text{uncond}}, \\varepsilon_{\\text{cond}}', note: 'Blank vs prompted' },
      { step: 'Steer', formula: '\\varepsilon_{\\text{u}} + w(\\varepsilon_{\\text{c}} - \\varepsilon_{\\text{u}})', note: 'Boost prompt direction!' },
      { step: 'Jump', formula: '\\text{DDIM}(x_t \\to x_{t-\\Delta})', note: 'Skip many steps cleanly' },
    ],
    tryThis: [
      'Drag CFG guidance scale (w) from 0 to 9 — watch the orange sample dot move from generic average straight into the "Cat" cluster (and overshoot when too high)!',
    ],
    keyEquations: [
      { label: 'Classifier-Free Guidance (CFG)', tex: '\\tilde{\\boldsymbol{\\varepsilon}} = \\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, \\varnothing) + w\\bigl(\\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, c) - \\boldsymbol{\\varepsilon}_\\theta(\\mathbf{x}_t, \\varnothing)\\bigr)' },
    ],
    formulaRows: [
      { symbol: 'w', meaning: 'Guidance scale (higher = obeys prompt harder)', example: '3.0 to 7.5' },
      { symbol: '\\varnothing', meaning: 'Empty prompt for unconditional average', example: 'dropout 10%' },
    ],
    workedExample: {
      title: 'Math by Hand: CFG steering on a single number',
      subtitle: 'Unconditional = 1.0, Conditional = 2.0, scale w = 3.0',
      steps: [
        { label: 'Find prompt difference', detail: '2.0 − 1.0 = +1.0.' },
        { label: 'Amplify by w = 3', detail: '1.0 + 3.0 × (1.0) = 4.0 (pushed strongly toward prompt!).' },
      ],
      takeaway: 'Setting w = 1 gives normal conditional sampling; w > 1 sharpens prompt alignment at the cost of lower diversity.',
    },
    proof: {
      title: 'Same model, zero extra classifier needed',
      subtitle: 'Training with random prompt dropout',
      body: 'Randomly dropping the text prompt 10–15% of the time during training teaches one single network both ε_uncond and ε_cond!',
    },
    quiz: [
      {
        prompt: 'What happens if you set CFG guidance scale w = 1.0?',
        options: ['Pure unconditional noise', 'Standard conditional prediction', '100× overshoot', 'Crashes'],
        answerIndex: 1,
        explanation: 'ε_u + 1·(ε_c − ε_u) simplifies directly to ε_c.',
      },
      {
        prompt: 'Why is DDIM faster than classic DDPM?',
        options: ['Deterministic non-Markovian updates allow large step skips (e.g., 25 steps vs 1000)', 'It skips training', 'Uses grayscale only', 'No neural network'],
        answerIndex: 0,
        explanation: 'DDIM keeps the same marginal noise levels while removing unnecessary per-step randomness.',
      },
      {
        prompt: 'What visual artifact appears when CFG scale w is cranked way too high (e.g., w = 20)?',
        options: ['Oversaturated, fried, unnatural contrast', 'Completely empty canvas', 'Faster runtime', 'Exact photo realism'],
        answerIndex: 0,
        explanation: 'Over-amplifying the conditional vector pushes samples past the true data manifold.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'DDPM took ~1,000 steps and needed a separate noisy classifier for guidance.',
      keyInnovation: 'Deterministic skipping (DDIM) + built-in prompt amplification (CFG).',
      applications: ['Nearly every text-to-image / video diffusion product'],
      pitfalls: ['CFG requires 2 forward passes per step (unconditional + conditional)'],
    },
    codeFilename: 'cfg_guide.py',
    codePy: `def cfg_combine(eps_uncond, eps_cond, guidance_scale: float = 7.5):\n    return eps_uncond + guidance_scale * (eps_cond - eps_uncond)\n`,
  },

  'latent-diffusion-dit': {
    slug: 'latent-diffusion-dit',
    labId: 'dit',
    storyHeading: 'Replacing U-Nets with scalable Transformers inside diffusion',
    storyParagraphs: [
      'Running diffusion directly on 1024×1024 raw pixels is huge. Latent Diffusion first shrinks the photo into a compact latent grid (via a VAE), runs denoising there, and decodes back at the end!',
      'DiT (Diffusion Transformer) swaps the old CNN U-Net denoiser for a clean ViT-style Transformer — using adaLN-Zero gates (α, β, γ) initialized at ZERO so every layer starts as a calm pass-through and learns smoothly with scale.',
    ],
    mathFlow: [
      { step: 'Compress', formula: 'x \\to z', shape: '[B, 4, H/8, W/8]', note: 'VAE latent space' },
      { step: 'Patchify', formula: 'z \\to N', shape: '[B, N, D]', note: 'Turn latent into tokens' },
      { step: 'Modulate', formula: '(1+\\gamma)\\mathrm{LN}+\\beta', note: 'Inject time t & class c' },
      { step: 'Gate', formula: 'x + \\alpha F(x)', note: 'α starts at exact 0!' },
    ],
    tryThis: [
      'Slide the gate α from 0.00 to 1.00 — watch how zero-init safely opens each Transformer block as training progresses!',
    ],
    keyEquations: [
      { label: 'adaLN-Zero Modulation', tex: '\\mathbf{h} = \\mathbf{x} + \\boldsymbol{\\alpha} \\odot F\\bigl((1 + \\boldsymbol{\\gamma})\\odot\\mathrm{LN}(\\mathbf{x}) + \\boldsymbol{\\beta}\\bigr)' },
    ],
    formulaRows: [
      { symbol: '\\boldsymbol{\\gamma}, \\boldsymbol{\\beta}', meaning: 'Scale & shift predicted from timestep t + prompt', example: 'adaptive norm' },
      { symbol: '\\boldsymbol{\\alpha}', meaning: 'Residual gate initialized to 0', example: 'identity at start!' },
    ],
    workedExample: {
      title: 'Math by Hand: Why α = 0 makes training rock-solid',
      subtitle: 'Step 0 of training a 28-layer DiT',
      steps: [
        { label: 'Plug α = 0 into the block', detail: 'h = x + 0 · F(...) = x!' },
        { label: 'Result for deep stacks', detail: 'Every single block starts clean without exploding random outputs — gradients glide smoothly immediately.' },
      ],
      takeaway: 'Zero-initialized gating lets giant image and video Diffusion Transformers scale predictably just like LLMs.',
    },
    proof: {
      title: 'Scaling laws transfer cleanly to DiT',
      subtitle: 'More compute reliably lowers FID',
      body: 'Replacing U-Net heuristics with uniform Transformer blocks lets compute (GFLOPs) predict image quality smoothly across model sizes from DiT-S to DiT-XL.',
    },
    quiz: [
      {
        prompt: 'Why do modern image generators run diffusion in VAE latent space instead of raw pixels?',
        options: ['Compresses spatial size dramatically (e.g., 8× per side = 64× fewer pixels) for fast training', 'Pixels cannot be floats', 'Removes colors', 'No reason'],
        answerIndex: 0,
        explanation: 'Diffusion focuses on semantic structure while the frozen VAE restores sharp pixel details.',
      },
      {
        prompt: 'What does a DiT block do at initialization when gate α = 0?',
        options: ['Outputs pure noise', 'Behaves as a clean identity function (h = x)', 'Divides by zero', 'Deletes tokens'],
        answerIndex: 1,
        explanation: 'Zero-initializing the final residual gate ensures smooth optimization from step 0.',
      },
      {
        prompt: 'How do timestep t and class label c control a DiT block?',
        options: ['Via adaptive LayerNorm scale/shift (adaLN-Zero)', 'Only through the filename', 'Via batch size', 'They do not'],
        answerIndex: 0,
        explanation: 'An MLP maps (t, c) into γ, β, and α modulating every attention and FFN block.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'CNN U-Nets hit awkward scaling limits when scaling up to huge video & image models.',
      keyInnovation: 'Latent ViT backbone + adaLN-Zero conditioning powers Sora, Flux, SD3, and modern video AI.',
      applications: ['Text-to-image & long video generation', 'Multimodal world generators'],
      pitfalls: ['Isotropic global attention still costs O(N²) at very high resolution (motivating Swin-DiT!)'],
    },
    codeFilename: 'dit_adaln.py',
    codePy: `import torch\n\ndef adaln_zero(x, norm_x, gamma, beta, alpha, block_fn):\n    # gamma, beta, alpha: [B, 1, D] predicted from timestep + prompt\n    mod = (1.0 + gamma) * norm_x + beta\n    return x + alpha * block_fn(mod)\n`,
  },

  'flow-matching-rectified-flow': {
    slug: 'flow-matching-rectified-flow',
    labId: 'flow',
    storyHeading: 'Taking the straight highway from noise to data',
    storyParagraphs: [
      'Traditional diffusion pushes noise along a curved, wobbly road toward clean images. When you try taking big jumps to go faster, you drift off the road!',
      'Flow Matching & Rectified Flow draw the simplest possible path instead: a STRAIGHT line xₜ = (1 − t)x₀ + t·x₁ connecting random noise (t=0) to a real photo (t=1). The target velocity is constant everywhere — literally (data − noise)!',
    ],
    mathFlow: [
      { step: 'Mix', formula: 'x_t = (1-t)x_0 + t x_1', note: 'Straight-line bridge' },
      { step: 'Target v', formula: 'v^* = x_1 - x_0', note: 'Constant straight arrow!' },
      { step: 'Predict', formula: 'v_\\theta(x_t, t)', note: 'Match velocity via MSE' },
      { step: 'Integrate', formula: 'x_{t+\\Delta} = x_t + \\Delta v_\\theta', note: 'Fast Euler steps!' },
    ],
    tryThis: [
      'Drag Time t from 0.00 to 1.00 — compare the curved orange diffusion road with the straight blue Flow Matching highway!',
    ],
    keyEquations: [
      { label: 'Straight-Line Path & Velocity Loss', tex: 'x_t = (1 - t)x_0 + t x_1, \\qquad \\mathcal{L}_{\\text{FM}} = \\mathbb{E}\\bigl[\\|v_\\theta(x_t, t) - (x_1 - x_0)\\|_2^2\\bigr]' },
    ],
    formulaRows: [
      { symbol: 't \\in [0, 1]', meaning: '0 = pure noise, 1 = clean image', example: 't = 0.5 (halfway)' },
      { symbol: 'x_1 - x_0', meaning: 'Constant straight velocity pointing from noise to photo', example: 'clean − noise' },
    ],
    workedExample: {
      title: 'Math by Hand: Straight path from noise 0 to data 4',
      subtitle: 'Checking exact point and velocity',
      steps: [
        { label: 'Constant target velocity', detail: 'v* = x₁ − x₀ = 4 − 0 = +4 everywhere!' },
        { label: 'Halfway position (t = 0.5)', detail: 'x₀.₅ = (1 − 0.5)×0 + 0.5×4 = 2.0.' },
        { label: 'Jump in 1 single Euler step (Δt = 1.0)', detail: 'x₁ = x₀ + 1.0 × v* = 0 + 4 = 4.0 (zero drift!).' },
      ],
      takeaway: 'Straight lines let numerical solvers take huge accurate steps — powering Flux, SD3, and modern video models.',
    },
    proof: {
      title: 'Why straight conditional paths still match the true marginal',
      subtitle: 'Conditional Flow Matching identity',
      body: 'Minimizing MSE against individual easy straight targets (x₁ − x₀) has the exact same gradient as matching the intractable true marginal vector field!',
    },
    quiz: [
      {
        prompt: 'What is the target velocity in straight-line Optimal-Transport Flow Matching?',
        options: ['x₁ − x₀ (clean data minus noise)', 'Always zero', 'Random cosine wave', 'Second derivative'],
        answerIndex: 0,
        explanation: 'Differentiating (1 − t)x₀ + t·x₁ with respect to t yields the constant vector x₁ − x₀.',
      },
      {
        prompt: 'Why are straight paths easier to sample than curved diffusion paths?',
        options: ['Large Euler steps stay right on the line with minimal discretization error', 'They use integers only', 'They drop all layers', 'No GPU required'],
        answerIndex: 0,
        explanation: 'Curved paths require tiny steps to stay accurate; straight lines let you finish in far fewer evaluations (NFEs).',
      },
      {
        prompt: 'Which recent flagship image models use Flow Matching / Rectified Flow?',
        options: ['Flux and Stable Diffusion 3', 'K-Means', 'OLS', 'Decision Trees'],
        answerIndex: 0,
        explanation: 'Flow Matching has largely replaced classic DDPM schedules in modern image and video generators.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Curved DDPM schedules need many denoising steps to avoid drifting off course.',
      keyInnovation: 'Direct velocity regression along straight linear interpolants simplifies training & speeds sampling.',
      applications: ['SD3, Flux, modern video synthesis', 'Robotics action policies (Flow Policy)'],
      pitfalls: ['Crossing paths from different noise-to-data pairs still bend the marginal field slightly unless rectified'],
    },
    codeFilename: 'flow_matching.py',
    codePy: `import torch\nimport torch.nn.functional as F\n\ndef flow_matching_loss(model, x1: torch.Tensor) -> torch.Tensor:\n    # x1: clean data [B, C, H, W]\n    x0 = torch.randn_like(x1)\n    t = torch.rand(x1.shape[0], 1, 1, 1, device=x1.device)\n    x_t = (1.0 - t) * x0 + t * x1\n    target_v = x1 - x0\n    return F.mse_loss(model(x_t, t.squeeze()), target_v)\n`,
  },

  'meanflow': {
    slug: 'meanflow',
    labId: 'meanflow',
    storyHeading: 'Jumping straight from noise to art in ONE single step',
    storyParagraphs: [
      'Even Flow Matching still takes ~20 tiny steps because a model learns the instantaneous speed v(zₜ, t) at one single moment. MeanFlow asks a genius question: why not learn the AVERAGE velocity u(zₜ, r, t) across the whole trip from time t back to time r?',
      'Using a neat calculus identity (computed cleanly with a JVP from Stage 0 Lesson 2!), MeanFlow trains directly from scratch for 1-step (1-NFE) generation — no extra teacher model or distillation needed!',
    ],
    mathFlow: [
      { step: 'Interval', formula: '[r, t]', note: 'Start & end times' },
      { step: 'Average v', formula: 'u(z_t, r, t)', note: 'Mean speed over trip' },
      { step: 'Identity', formula: 'v - (t-r)\\,\\frac{du}{dt}', note: 'Exact target via JVP!' },
      { step: '1-Step gen', formula: 'z_0 = z_1 - u(z_1,0,1)', note: 'Instant 1-NFE output!' },
    ],
    tryThis: [
      'Notice the step counter is locked at 1! Drag Time t to watch one average vector jump straight across the entire gap.',
    ],
    keyEquations: [
      { label: 'MeanFlow Identity', tex: 'u(z_t, r, t) = v(z_t, t) - (t - r)\\frac{d}{dt} u(z_t, r, t)' },
    ],
    formulaRows: [
      { symbol: 'u(z_t, r, t)', meaning: 'Average velocity across interval [r, t]', example: 'single jump!' },
      { symbol: 'v(z_t, t)', meaning: 'Instantaneous speed at moment t', example: 'classic Flow' },
      { symbol: '1\\text{-NFE}', meaning: 'One Neural Function Evaluation (1 forward pass)', example: '20× faster!' },
    ],
    workedExample: {
      title: 'Math by Hand: Average speed vs instantaneous speed',
      subtitle: 'Road trip covering 120 miles in 2 hours',
      steps: [
        { label: 'Instantaneous speed', detail: 'Your speedometer fluctuates (40 mph, 80 mph, 55 mph) — you need many check-ins.' },
        { label: 'Average velocity u', detail: '120 miles / 2 hours = 60 mph — lets you jump from home to destination in 1 single multiplication!' },
      ],
      takeaway: 'By predicting average velocity across the whole interval, MeanFlow achieves high-quality generation in just 1 forward pass.',
    },
    proof: {
      title: 'Differentiating the average velocity definition',
      subtitle: 'Where the MeanFlow identity comes from',
      body: 'Since (t − r)·u(zₜ, r, t) = ∫ v ds, differentiating both sides with respect to t yields u + (t − r)·du/dt = v — rearrange and you get the exact training target!',
    },
    quiz: [
      {
        prompt: 'What is the core idea that lets MeanFlow generate in 1 step?',
        options: ['Predicting the average velocity over an interval [r, t] instead of instantaneous velocity', 'Deleting the neural network', 'Using 1000 DDPM steps', 'Training a GAN critic'],
        answerIndex: 0,
        explanation: 'Average velocity integrates the curved flow path directly so z₀ = z₁ − u(z₁, 0, 1) completes in 1 step.',
      },
      {
        prompt: 'Which Stage 0 calculus tool computes the time derivative du/dt efficiently?',
        options: ['Forward-mode JVP (Jacobian-Vector Product)', 'Gram-Schmidt', 'Gini impurity', 'K-Means'],
        answerIndex: 0,
        explanation: 'The directional derivative along (v, 0, 1) is computed cleanly with one JVP call.',
      },
      {
        prompt: 'Does MeanFlow require distilling a separate pre-trained teacher model?',
        options: ['No — it is self-contained and trains directly from scratch', 'Yes, always 3 teachers', 'Yes, only via RL', 'Only on audio'],
        answerIndex: 0,
        explanation: 'The MeanFlow identity supplies a self-consistent target directly during training.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Flow Matching still requires 10–50 sequential steps (NFEs) for high quality.',
      keyInnovation: 'Average-velocity modeling + JVP identity enables standalone 1-NFE generation from scratch.',
      applications: ['Real-time image & video synthesis', 'Low-latency interactive robotics'],
      pitfalls: ['JVP computation adds minor per-step training overhead compared to plain Flow Matching'],
    },
    codeFilename: 'meanflow_target.py',
    codePy: `import torch\n\ndef meanflow_jump_1step(model, z1: torch.Tensor) -> torch.Tensor:\n    # One single forward pass from noise (t=1) straight to data (r=0)\n    r = torch.zeros(z1.shape[0], device=z1.device)\n    t = torch.ones(z1.shape[0], device=z1.device)\n    return z1 - model(z1, r, t)\n`,
  },

  'swin-dit': {
    slug: 'swin-dit',
    labId: 'swin-dit',
    storyHeading: 'Bringing Swin’s fast windows inside Diffusion Transformers',
    storyParagraphs: [
      'Standard Diffusion Transformers (DiT) run global all-to-all attention on every latent patch — spending huge GPU time comparing distant noisy pixels that barely help each other yet!',
      'Swin-DiT introduces Pseudo Shifted Window Attention (PSWA) plus a lightweight high-frequency bridging branch — preserving global layout while cutting redundant compute sharply.',
    ],
    mathFlow: [
      { step: 'Latents', formula: 'z_t', shape: '[B, H, W, C]', note: 'Noisy latent map' },
      { step: 'PSWA', formula: '\\text{Local windows}', note: 'Fast spatial attention' },
      { step: 'Bridge', formula: '+\\text{HF bridge}', note: 'Links global structure' },
      { step: 'Denoise', formula: 'v_\\theta', shape: '[B, H, W, C]', note: 'Clean velocity/noise' },
    ],
    tryThis: [
      'Compare the orange dense DiT grid (256 links) with the colored Swin-DiT windows (64 local links + lightweight bridge).',
    ],
    keyEquations: [
      { label: 'Window Savings', tex: 'N^2 \\longrightarrow M^2 N + \\text{bridge cost}' },
    ],
    formulaRows: [
      { symbol: '\\text{PSWA}', meaning: 'Pseudo Shifted Window Attention tailored for DiT', example: 'local + aligned' },
      { symbol: '\\text{PCCA}', meaning: 'Progressive Coverage Channel Allocation across depth', example: 'smarter capacity' },
    ],
    workedExample: {
      title: 'Math by Hand: Compute drop on a 32×32 latent grid',
      subtitle: '1,024 tokens with 8×8 windows (M² = 64)',
      steps: [
        { label: 'Standard DiT pairs', detail: '1,024 × 1,024 = 1,048,576 attention pairs.' },
        { label: 'Windowed pairs', detail: '64 × 1,024 = 65,536 pairs — 16× cheaper attention!' },
      ],
      takeaway: 'Combining Swin’s spatial efficiency with DiT’s scalability unlocks much higher-resolution image & video generation.',
    },
    proof: {
      title: 'Why local + global bridging works best for diffusion',
      subtitle: 'Early coarse noise vs fine local edges',
      body: 'Textures and edges are strongly local inside images, so most DiT attention heads waste work on faraway corners. Dedicated bridging channels carry the low-cost global layout.',
    },
    quiz: [
      {
        prompt: 'What problem in standard DiT does Swin-DiT directly solve?',
        options: ['Redundant quadratic global attention cost across latent patches', 'Removing all text prompts', 'Eliminating VAEs', 'Switching to 1D text'],
        answerIndex: 0,
        explanation: 'Replacing all-to-all attention with PSWA windows slashes compute on high-res latent maps.',
      },
      {
        prompt: 'What keeps Swin-DiT from losing global image coherence?',
        options: ['The bridging branch connecting information across windows', 'Setting LR = 10', 'Deleting half the image', 'Random shuffling'],
        answerIndex: 0,
        explanation: 'Shifted windows + bridging channels preserve global structure across the canvas.',
      },
      {
        prompt: 'Which two earlier ML Atlas chapters combine to form Swin-DiT?',
        options: ['Swin Transformer + Latent Diffusion / DiT', 'K-Means + OLS', 'RNN + Gini', 'SVD + Coin Flips'],
        answerIndex: 0,
        explanation: 'Swin-DiT brings Swin-style window efficiency straight into the DiT generative architecture.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Isotropic DiT scales quadratically in latent token count.',
      keyInnovation: 'PSWA + Progressive Coverage Channel Allocation cuts compute while boosting generation efficiency.',
      applications: ['Fast high-resolution image synthesis', 'Scalable video diffusion'],
      pitfalls: ['Window sizing must match latent spatial resolution cleanly'],
    },
    codeFilename: 'swin_dit_sketch.py',
    codePy: `def window_attention_ratio(h: int, w: int, win: int = 8) -> float:\n    # Ratio of local window pairs vs global all-to-all pairs\n    return (win * win) / (h * w)\n`,
  },

  'llada-language-diffusion': {
    slug: 'llada-language-diffusion',
    labId: 'llada',
    storyHeading: 'Writing a sentence by unmasking blanks from both ends',
    storyParagraphs: [
      'Normal LLMs (GPT-style) write strictly left to right — one word after another, never revising earlier words. LLaDA brings diffusion to LANGUAGE by starting with a blank sentence of [MASK] tokens and gradually filling in the most confident words first, reading left AND right at the same time!',
      'LLaDA-MoE pairs this bidirectional masked diffusion with sparse Mixture-of-Experts routing so large models stay super fast during inference.',
    ],
    mathFlow: [
      { step: 'Mask', formula: '[M], [M], \\dots, [M]', note: 'Start fully masked (t=1)' },
      { step: 'Score', formula: 'p_\\theta(x_i \\mid x_t)', note: 'Bidirectional Transformer' },
      { step: 'Unmask', formula: '\\text{top-k conf}', note: 'Fill surest blanks first' },
      { step: 'Repeat', formula: 't: 1 \\to 0', note: 'Complete sentence emerges!' },
    ],
    tryThis: [
      'Click Unmask step repeatedly to watch the most confident words appear out of order from both sides!',
    ],
    keyEquations: [
      { label: 'Masked Diffusion Loss', tex: '\\mathcal{L} = -\\mathbb{E}_{t, x_0}\\left[\\frac{1}{t}\\sum_{i:\\,x_t^i=\\text{MASK}} \\log p_\\theta(x_0^i \\mid x_t)\\right]' },
    ],
    formulaRows: [
      { symbol: 't \\in (0, 1]', meaning: 'Fraction of words randomly replaced by [MASK]', example: '0.5 = half hidden' },
      { symbol: 'p_\\theta', meaning: 'Bidirectional Transformer guessing masked words', example: 'no causal mask!' },
    ],
    workedExample: {
      title: 'Math by Hand: Why 1/t weights sparse masks fairly',
      subtitle: '10-word sentence with t = 0.2 (2 blanks) vs t = 0.8 (8 blanks)',
      steps: [
        { label: 'With t = 0.2', detail: 'Only 2 words masked, weighted by 1/0.2 = 5× so every noise level counts equally!' },
        { label: 'With t = 0.8', detail: '8 words masked, weighted by 1/0.8 = 1.25× — keeping loss balanced across all difficulty levels.' },
      ],
      takeaway: 'Dividing by mask fraction t makes masked diffusion a true principled likelihood bound for language.',
    },
    proof: {
      title: 'Why LLaDA avoids left-to-right reversal limits',
      subtitle: 'Full bidirectional context',
      body: 'Because every token attends both left and right, reasoning backwards (e.g., matching poem endings or reversal tasks) works natively without causal blinders!',
    },
    quiz: [
      {
        prompt: 'How does LLaDA generate text differently from a classic GPT model?',
        options: ['It iteratively unmasks [MASK] tokens in parallel from both directions', 'It reads right-to-left only', 'It uses zero attention', 'It never predicts words'],
        answerIndex: 0,
        explanation: 'Masked diffusion fills in the most confident tokens anywhere in the canvas across steps.',
      },
      {
        prompt: 'Does LLaDA use a causal mask?',
        options: ['Yes, always', 'No — it uses full bidirectional attention', 'Only on punctuation', 'Only on step 0'],
        answerIndex: 1,
        explanation: 'Every unmasked word helps predict masked words both before and after it.',
      },
      {
        prompt: 'What does LLaDA-MoE add on top of LLaDA?',
        options: ['Sparse Mixture-of-Experts routing so only a small fraction of parameters activate per token', 'Bigger CNNs', 'K-Means clustering', 'Slower dense layers'],
        answerIndex: 0,
        explanation: 'MoE boosts total knowledge capacity while keeping per-token active compute small.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Autoregressive LLMs must commit to every word left-to-right and cannot revise in parallel.',
      keyInnovation: 'Full bidirectional masked diffusion scales cleanly from scratch (and with sparse MoE).',
      applications: ['Parallel text infilling & editing', 'Bidirectional reasoning tasks'],
      pitfalls: ['Standard KV-caching works differently than causal AR models because unmasked context shifts'],
    },
    codeFilename: 'llada_mask_loss.py',
    codePy: `import torch\nimport torch.nn.functional as F\n\ndef masked_diffusion_step(logits, targets, mask_idx: torch.Tensor, t: float):\n    # Only score masked tokens, weighted by 1/t\n    ce = F.cross_entropy(logits[mask_idx], targets[mask_idx], reduction='mean')\n    return ce / max(t, 1e-3)\n`,
  },
};
