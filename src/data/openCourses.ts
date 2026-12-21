export type CourseCategory =
  | 'Math'
  | 'Classical ML'
  | 'Deep Learning'
  | 'Vision & Language'
  | 'Generative AI'
  | 'RL & Frontier';

export interface OpenCourse {
  id: string;
  name: string;
  institution: string;
  instructors: string;
  category: CourseCategory;
  format: string;
  url: string;
  summary: string;
  lessonSlugs: string[];
}

export interface LessonCourseNote {
  courseId: string;
  lectureTopic: string;
  takeaway: string;
}

export const COURSE_CATEGORIES: CourseCategory[] = [
  'Math',
  'Classical ML',
  'Deep Learning',
  'Vision & Language',
  'Generative AI',
  'RL & Frontier',
];

export const OPEN_COURSES: OpenCourse[] = [
  {
    id: 'mit-1806',
    name: 'MIT 18.06 Linear Algebra',
    institution: 'MIT OpenCourseWare',
    instructors: 'Gilbert Strang',
    category: 'Math',
    format: 'Video lectures & notes',
    url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/',
    summary: 'The classic geometric tour of column spaces, projections, orthogonality, eigenvalues, and singular value decomposition.',
    lessonSlugs: ['linear-algebra-svd', 'bias-variance-ols', 'pca-kmeans-gmm-em'],
  },
  {
    id: 'mit-18065',
    name: 'MIT 18.065 Matrix Methods in Data Analysis & ML',
    institution: 'MIT OpenCourseWare',
    instructors: 'Gilbert Strang',
    category: 'Math',
    format: 'Video lectures & notes',
    url: 'https://ocw.mit.edu/courses/18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/',
    summary: 'Connects SVD, low-rank compression, gradient descent, and deep learning layers directly to real data problems.',
    lessonSlugs: ['linear-algebra-svd', 'optimization-sgd-adamw', 'lora-sparse-moe'],
  },
  {
    id: 'mit-prob',
    name: 'MIT RES.6-012 Introduction to Probability',
    institution: 'MIT OpenCourseWare',
    instructors: 'John Tsitsiklis',
    category: 'Math',
    format: 'Video lectures & notes',
    url: 'https://ocw.mit.edu/courses/res-6-012-introduction-to-probability-spring-2018/',
    summary: 'Clear foundations for conditioning, Bayes’ rule, random variables, Gaussians, and inference.',
    lessonSlugs: ['probability-gaussians-bayes', 'information-theory-kl'],
  },
  {
    id: 'stanford-cvx',
    name: 'Stanford EE364A Convex Optimization',
    institution: 'Stanford University',
    instructors: 'Stephen Boyd',
    category: 'Math',
    format: 'Free textbook & lectures',
    url: 'https://web.stanford.edu/~boyd/cvxbook/',
    summary: 'The standard reference on convex bowls, Lagrange multipliers, duality, and constrained optimization.',
    lessonSlugs: ['optimization-sgd-adamw', 'ridge-lasso-elastic-net', 'svm-kernel-trick'],
  },
  {
    id: '3b1b-linalg',
    name: 'Essence of Linear Algebra',
    institution: '3Blue1Brown',
    instructors: 'Grant Sanderson',
    category: 'Math',
    format: 'Visual essays & videos',
    url: 'https://www.3blue1brown.com/topics/linear-algebra',
    summary: 'Animated geometric intuition turning matrices, determinants, dot products, and change of basis into moving grids.',
    lessonSlugs: ['linear-algebra-svd', 'pca-kmeans-gmm-em'],
  },
  {
    id: '3b1b-calc',
    name: 'Essence of Calculus',
    institution: '3Blue1Brown',
    instructors: 'Grant Sanderson',
    category: 'Math',
    format: 'Visual essays & videos',
    url: 'https://www.3blue1brown.com/topics/calculus',
    summary: 'Visual motivation for derivatives, local slopes, and the chain rule without memorization.',
    lessonSlugs: ['matrix-calculus-autograd'],
  },
  {
    id: '3b1b-prob',
    name: 'Probability & Bayes',
    institution: '3Blue1Brown',
    instructors: 'Grant Sanderson',
    category: 'Math',
    format: 'Visual essays & videos',
    url: 'https://www.3blue1brown.com/topics/probability',
    summary: 'Area-based intuition showing why Bayes’ rule and base rates beat raw gut feelings.',
    lessonSlugs: ['probability-gaussians-bayes'],
  },
  {
    id: 'seeing-theory',
    name: 'Seeing Theory',
    institution: 'Brown University',
    instructors: 'Daniel Kunin et al.',
    category: 'Math',
    format: 'Interactive textbook',
    url: 'https://seeing-theory.brown.edu/',
    summary: 'Hands-on visual simulations of chance, expectation, distributions, and Bayesian inference.',
    lessonSlugs: ['probability-gaussians-bayes', 'bias-variance-ols'],
  },
  {
    id: 'colah-info',
    name: 'Visual Information Theory',
    institution: 'colah.github.io',
    instructors: 'Chris Olah',
    category: 'Math',
    format: 'Illustrated essay',
    url: 'https://colah.github.io/posts/2015-09-Visual-Information/',
    summary: 'Turns Shannon entropy, coding lengths, cross-entropy, and KL divergence into intuitive visual blocks.',
    lessonSlugs: ['information-theory-kl'],
  },
  {
    id: 'mml',
    name: 'Mathematics for Machine Learning',
    institution: 'Cambridge University Press',
    instructors: 'Deisenroth, Faisal & Ong',
    category: 'Math',
    format: 'Open-access book',
    url: 'https://mml-book.github.io/',
    summary: 'Self-contained bridge covering linear algebra, matrix calculus, probability, and PCA/SVM/GMM derivations.',
    lessonSlugs: ['linear-algebra-svd', 'matrix-calculus-autograd', 'probability-gaussians-bayes', 'pca-kmeans-gmm-em'],
  },
  {
    id: 'probml',
    name: 'Probabilistic Machine Learning',
    institution: 'MIT Press',
    instructors: 'Kevin P. Murphy',
    category: 'Classical ML',
    format: 'Open-access books',
    url: 'https://probml.github.io/pml-book/',
    summary: 'Encyclopedic probabilistic view spanning information theory, linear models, kernels, VAEs, and diffusion.',
    lessonSlugs: ['probability-gaussians-bayes', 'information-theory-kl', 'logistic-softmax-regression', 'vae-elbo-gan'],
  },
  {
    id: 'stanford-cs229',
    name: 'Stanford CS229 Machine Learning',
    institution: 'Stanford University',
    instructors: 'Andrew Ng et al.',
    category: 'Classical ML',
    format: 'Lecture notes & videos',
    url: 'https://cs229.stanford.edu/',
    summary: 'Clear mathematical treatment of regression, logistic classification, SVMs, EM, clustering, and generalization.',
    lessonSlugs: [
      'bias-variance-ols',
      'ridge-lasso-elastic-net',
      'logistic-softmax-regression',
      'svm-kernel-trick',
      'pca-kmeans-gmm-em',
    ],
  },
  {
    id: 'cornell-cs4780',
    name: 'Cornell CS4780 Machine Learning',
    institution: 'Cornell University',
    instructors: 'Kilian Weinberger',
    category: 'Classical ML',
    format: 'Lecture notes & videos',
    url: 'https://www.cs.cornell.edu/courses/cs4780/2018fa/',
    summary: 'Lively, intuitive walkthroughs of bias-variance, margin maximization, kernels, trees, and boosting.',
    lessonSlugs: [
      'bias-variance-ols',
      'svm-kernel-trick',
      'decision-trees-random-forests',
      'adaboost-gradient-boosting',
    ],
  },
  {
    id: 'islr',
    name: 'An Introduction to Statistical Learning',
    institution: 'Springer (Open PDF)',
    instructors: 'James, Witten, Hastie & Tibshirani',
    category: 'Classical ML',
    format: 'Open-access book & labs',
    url: 'https://www.statlearning.com/',
    summary: 'Approachable textbook on overfitting, Ridge/Lasso shrinkage, classification, tree ensembles, and clustering.',
    lessonSlugs: [
      'bias-variance-ols',
      'ridge-lasso-elastic-net',
      'logistic-softmax-regression',
      'decision-trees-random-forests',
      'adaboost-gradient-boosting',
    ],
  },
  {
    id: 'mit-6s191',
    name: 'MIT 6.S191 Introduction to Deep Learning',
    institution: 'MIT',
    instructors: 'Alexander Amini & Ava Amini',
    category: 'Deep Learning',
    format: 'Lectures & labs',
    url: 'https://introtodeeplearning.com/',
    summary: 'Fast, modern overview of neural networks, CNNs, sequence models, attention, and generative modeling.',
    lessonSlugs: ['mlp-backprop-graph', 'cnn-receptive-field', 'rnn-lstm-gru', 'transformer-attention-rope'],
  },
  {
    id: 'karpathy-z2h',
    name: 'Neural Networks: Zero to Hero',
    institution: 'Andrej Karpathy',
    instructors: 'Andrej Karpathy',
    category: 'Deep Learning',
    format: 'Build-from-scratch videos',
    url: 'https://karpathy.ai/zero-to-hero.html',
    summary: 'Builds scalar autograd, normalization diagnostics, and GPT-style Transformers line by line in Python.',
    lessonSlugs: ['matrix-calculus-autograd', 'mlp-backprop-graph', 'batchnorm-layernorm-rmsnorm', 'transformer-attention-rope'],
  },
  {
    id: '3b1b-nn',
    name: 'Deep Learning & Transformers',
    institution: '3Blue1Brown',
    instructors: 'Grant Sanderson',
    category: 'Deep Learning',
    format: 'Visual essays & videos',
    url: 'https://www.3blue1brown.com/topics/neural-networks',
    summary: 'Crystal-clear visual stories of backpropagation, gradient descent, and query-key-value attention.',
    lessonSlugs: ['matrix-calculus-autograd', 'mlp-backprop-graph', 'transformer-attention-rope'],
  },
  {
    id: 'fastai',
    name: 'Practical Deep Learning for Coders',
    institution: 'fast.ai',
    instructors: 'Jeremy Howard',
    category: 'Deep Learning',
    format: 'Video course & notebooks',
    url: 'https://course.fast.ai/',
    summary: 'Top-down practical training covering regularization, CNNs, ResNets, collaborative filtering, and transformers.',
    lessonSlugs: ['decision-trees-random-forests', 'residual-highway-networks', 'optimization-sgd-adamw'],
  },
  {
    id: 'nyu-dl',
    name: 'NYU DS-GA 1008 Deep Learning',
    institution: 'New York University',
    instructors: 'Yann LeCun & Alfredo Canziani',
    category: 'Deep Learning',
    format: 'Video lectures & notes',
    url: 'https://atcold.github.io/NYU-DLSP21/',
    summary: 'Strong geometric intuition for optimization, convolutions, energy-based models, and latent world models.',
    lessonSlugs: ['cnn-receptive-field', 'residual-highway-networks', 'jepa-vjepa-2'],
  },
  {
    id: 'cmu-dl',
    name: 'CMU 11-785 Introduction to Deep Learning',
    institution: 'Carnegie Mellon University',
    instructors: 'Bhiksha Raj',
    category: 'Deep Learning',
    format: 'Full-semester lectures',
    url: 'https://deeplearning.cs.cmu.edu/',
    summary: 'Thorough engineering coverage of MLPs, batch/layer norm, recurrent nets, sequence alignment, and regularization.',
    lessonSlugs: ['batchnorm-layernorm-rmsnorm', 'rnn-lstm-gru', 'optimization-sgd-adamw'],
  },
  {
    id: 'epfl-dlc',
    name: 'EPFL EE-559 Deep Learning',
    institution: 'EPFL',
    instructors: 'François Fleuret',
    category: 'Deep Learning',
    format: 'Slides & exercises',
    url: 'https://fleuret.org/dlc/',
    summary: 'Crisp, compact slides explaining autograd, normalization, ResNets, attention, and generative models.',
    lessonSlugs: ['batchnorm-layernorm-rmsnorm', 'residual-highway-networks', 'kan-bspline'],
  },
  {
    id: 'd2l',
    name: 'Dive into Deep Learning (D2L)',
    institution: 'd2l.ai',
    instructors: 'Zhang, Lipton, Li & Smola',
    category: 'Deep Learning',
    format: 'Interactive book & code',
    url: 'https://d2l.ai/',
    summary: 'Runnable textbook pairing equations directly with PyTorch, covering CNNs, RNNs, attention, and optimization.',
    lessonSlugs: [
      'mlp-backprop-graph',
      'batchnorm-layernorm-rmsnorm',
      'cnn-receptive-field',
      'residual-highway-networks',
      'rnn-lstm-gru',
    ],
  },
  {
    id: 'udl',
    name: 'Understanding Deep Learning',
    institution: 'MIT Press (Open PDF)',
    instructors: 'Simon J. D. Prince',
    category: 'Deep Learning',
    format: 'Open-access book & figures',
    url: 'https://udlbook.github.io/udlbook/',
    summary: 'Exceptionally clear visual diagrams covering ReLU folding, transformers, VAEs, diffusion, and RL.',
    lessonSlugs: ['mlp-backprop-graph', 'vae-elbo-gan', 'ddpm-diffusion', 'kan-bspline'],
  },
  {
    id: 'colah-lstm',
    name: 'Understanding LSTM Networks',
    institution: 'colah.github.io',
    instructors: 'Chris Olah',
    category: 'Deep Learning',
    format: 'Illustrated essay',
    url: 'https://colah.github.io/posts/2015-08-Understanding-LSTMs/',
    summary: 'The classic conveyor-belt diagram explaining forget, input, and output gates inside LSTMs and GRUs.',
    lessonSlugs: ['rnn-lstm-gru'],
  },
  {
    id: 'stanford-cs231n',
    name: 'Stanford CS231n Deep Learning for Vision',
    institution: 'Stanford University',
    instructors: 'Fei-Fei Li et al.',
    category: 'Vision & Language',
    format: 'Notes & lectures',
    url: 'https://cs231n.github.io/',
    summary: 'Iconic visual guide to convolutions, receptive fields, ResNets, Vision Transformers, and hierarchical vision.',
    lessonSlugs: ['cnn-receptive-field', 'residual-highway-networks', 'vision-transformer-vit', 'swin-transformer'],
  },
  {
    id: 'stanford-cs224n',
    name: 'Stanford CS224n NLP with Deep Learning',
    institution: 'Stanford University',
    instructors: 'Christopher Manning',
    category: 'Vision & Language',
    format: 'Lectures & slides',
    url: 'https://web.stanford.edu/class/cs224n/',
    summary: 'Follows the evolution from recurrent sequence models to Transformers, efficient fine-tuning, and RL alignment.',
    lessonSlugs: ['rnn-lstm-gru', 'transformer-attention-rope', 'lora-sparse-moe', 'grpo-reasoning-rl'],
  },
  {
    id: 'stanford-cs336',
    name: 'Stanford CS336 Language Modeling from Scratch',
    institution: 'Stanford University',
    instructors: 'Percy Liang & Tatsunori Hashimoto',
    category: 'Vision & Language',
    format: 'Lectures & assignments',
    url: 'https://stanford-cs336.github.io/spring2025/',
    summary: 'Deep systems-and-math look at modern LLMs: RMSNorm, RoPE, MoE, sparse attention, scaling, and post-training.',
    lessonSlugs: [
      'batchnorm-layernorm-rmsnorm',
      'lora-sparse-moe',
      'native-sparse-attention',
      'llada-language-diffusion',
      'frontier-papers-queue',
    ],
  },
  {
    id: 'annotated-transformer',
    name: 'The Annotated Transformer',
    institution: 'Harvard NLP',
    instructors: 'Sasha Rush & collaborators',
    category: 'Vision & Language',
    format: 'Code walkthrough',
    url: 'https://nlp.seas.harvard.edu/annotated-transformer/',
    summary: 'Places every equation from Attention Is All You Need right beside working PyTorch tensor operations.',
    lessonSlugs: ['transformer-attention-rope', 'vision-transformer-vit'],
  },
  {
    id: 'hf-llm',
    name: 'Hugging Face Open LLM Course',
    institution: 'Hugging Face',
    instructors: 'Hugging Face team',
    category: 'Vision & Language',
    format: 'Interactive docs & labs',
    url: 'https://huggingface.co/learn/llm-course',
    summary: 'Hands-on path through Transformer architectures, tokenization, LoRA adapters, and reasoning fine-tuning.',
    lessonSlugs: ['transformer-attention-rope', 'lora-sparse-moe', 'grpo-reasoning-rl', 'llada-language-diffusion'],
  },
  {
    id: 'mit-6s184',
    name: 'MIT 6.S184 Flow Matching & Diffusion Models',
    institution: 'MIT CSAIL',
    instructors: 'Peter Holderrieth & Ezra Erives',
    category: 'Generative AI',
    format: 'Course notes & labs',
    url: 'https://diffusion.csail.mit.edu/',
    summary: 'Unified modern treatment of SDE diffusion, flow matching vector fields, guidance, and few-step samplers.',
    lessonSlugs: [
      'ddpm-diffusion',
      'ddim-cfg',
      'flow-matching-rectified-flow',
      'meanflow',
      'swin-dit',
    ],
  },
  {
    id: 'stanford-cs236',
    name: 'Stanford CS236 Deep Generative Models',
    institution: 'Stanford University',
    instructors: 'Stefano Ermon',
    category: 'Generative AI',
    format: 'Notes & videos',
    url: 'https://deepgenerativemodels.github.io/',
    summary: 'Rigorous tour of VAEs, ELBO bounds, GAN minimax games, score matching, and latent diffusion models.',
    lessonSlugs: ['vae-elbo-gan', 'ddpm-diffusion', 'latent-diffusion-dit', 'swin-dit'],
  },
  {
    id: 'hf-diffusion',
    name: 'Hugging Face Diffusion Models Course',
    institution: 'Hugging Face',
    instructors: 'Hugging Face team',
    category: 'Generative AI',
    format: 'Notebooks & guides',
    url: 'https://huggingface.co/learn/diffusion-course',
    summary: 'Practical guide to noise schedules, DDIM acceleration, classifier-free guidance, and latent diffusion.',
    lessonSlugs: ['ddpm-diffusion', 'ddim-cfg', 'latent-diffusion-dit', 'flow-matching-rectified-flow'],
  },
  {
    id: 'annotated-s4',
    name: 'The Annotated S4 & State Space Models',
    institution: 'Harvard NLP / Rush Lab',
    instructors: 'Sasha Rush & Siddharth Karamcheti',
    category: 'RL & Frontier',
    format: 'Illustrated code guide',
    url: 'https://srush.github.io/annotated-s4/',
    summary: 'Step-by-step mental model linking continuous ODEs, discretized recurrences, and fast parallel scans.',
    lessonSlugs: ['mamba-ssm', 'mamba-2-ssd', 'gated-deltanet', 'mamba-3', 'titans-test-time-memory'],
  },
  {
    id: 'berkeley-cs285',
    name: 'UC Berkeley CS285 Deep RL',
    institution: 'UC Berkeley',
    instructors: 'Sergey Levine',
    category: 'RL & Frontier',
    format: 'Video lectures & slides',
    url: 'https://rail.eecs.berkeley.edu/deeprlcourse/',
    summary: 'Deep dive into policy gradients, variance reduction, world models, and planning in latent space.',
    lessonSlugs: ['grpo-reasoning-rl', 'jepa-vjepa-2', 'frontier-papers-queue'],
  },
  {
    id: 'openai-spinup',
    name: 'OpenAI Spinning Up in Deep RL',
    institution: 'OpenAI',
    instructors: 'Joshua Achiam',
    category: 'RL & Frontier',
    format: 'Open guide & code',
    url: 'https://spinningup.openai.com/',
    summary: 'Clear explanation of policy gradient baselines, trust regions, clipping, and why variance kills learning.',
    lessonSlugs: ['grpo-reasoning-rl'],
  },
  {
    id: 'hf-rl',
    name: 'Hugging Face Deep RL Course',
    institution: 'Hugging Face',
    instructors: 'Thomas Simonini et al.',
    category: 'RL & Frontier',
    format: 'Interactive units & code',
    url: 'https://huggingface.co/learn/deep-rl-course',
    summary: 'Friendly progression from reward signals to policy gradient methods and group-based RL fine-tuning.',
    lessonSlugs: ['grpo-reasoning-rl', 'jepa-vjepa-2'],
  },
];

export const OPEN_COURSE_MAP: Record<string, OpenCourse> = Object.fromEntries(
  OPEN_COURSES.map((c) => [c.id, c])
);

export const LESSON_COURSE_NOTES: Record<string, LessonCourseNote[]> = {
  'linear-algebra-svd': [
    {
      courseId: '3b1b-linalg',
      lectureTopic: 'Linear transformations & SVD',
      takeaway: 'Read every matrix as a moving grid first: its columns tell you where the unit square corners land, so multiplication becomes composition of motions.',
    },
    {
      courseId: 'mit-1806',
      lectureTopic: 'Four fundamental subspaces & orthogonality',
      takeaway: 'Perpendicular unit axes turn messy projections into clean single-term dot products with zero cross-talk.',
    },
    {
      courseId: 'mit-18065',
      lectureTopic: 'Singular Value Decomposition & low rank',
      takeaway: 'Think of SVD as ranking a matrix’s independent patterns from loudest (largest σ) to quietest so you can keep the signal and drop the noise.',
    },
  ],
  'matrix-calculus-autograd': [
    {
      courseId: '3b1b-calc',
      lectureTopic: 'Derivatives & the chain rule',
      takeaway: 'A derivative is just local zoom-in linearity: zoom far enough onto any smooth curve and it behaves like a straight ramp.',
    },
    {
      courseId: 'karpathy-z2h',
      lectureTopic: 'Micrograd: reverse-mode autograd',
      takeaway: 'Every complicated backward pass reduces to tiny local rules saved on each node, multiplied together while walking from output back to inputs.',
    },
    {
      courseId: 'mml',
      lectureTopic: 'Vector & matrix calculus',
      takeaway: 'Checking matrix shapes on paper immediately catches transpose bugs in Jacobians and backward passes.',
    },
  ],
  'probability-gaussians-bayes': [
    {
      courseId: '3b1b-prob',
      lectureTopic: 'Visual Bayes’ theorem',
      takeaway: 'Never read a conditional probability alone—draw the whole population box so you can visually compare real hits against false alarms.',
    },
    {
      courseId: 'seeing-theory',
      lectureTopic: 'Distributions & Bayesian inference',
      takeaway: 'Updating beliefs is simply restricting your sample space to the evidence you actually saw and rescaling what remains to sum to 1.',
    },
    {
      courseId: 'mit-prob',
      lectureTopic: 'Normal laws & conditioning',
      takeaway: 'Adding many independent small effects naturally creates bell-curve uncertainty around a central mean.',
    },
  ],
  'information-theory-kl': [
    {
      courseId: 'colah-info',
      lectureTopic: 'Entropy, cross-entropy & optimal codes',
      takeaway: 'Entropy is the shortest average yes/no message length for reality; cross-entropy is how bloated your messages get when you design a code for the wrong guess.',
    },
    {
      courseId: 'probml',
      lectureTopic: 'KL divergence & asymmetry',
      takeaway: 'Forward KL forces your model to cover every place truth appears (no blind spots), while reverse KL concentrates sharply on one peak.',
    },
    {
      courseId: 'mit-prob',
      lectureTopic: 'Expectation & log likelihood',
      takeaway: 'Minimizing cross-entropy is mathematically identical to maximizing the log-likelihood of seeing the real labels.',
    },
  ],
  'optimization-sgd-adamw': [
    {
      courseId: 'stanford-cvx',
      lectureTopic: 'Descent directions & conditioning',
      takeaway: 'When a valley is narrow and steep in one direction, plain gradient steps ricochet across the walls instead of marching down the trough.',
    },
    {
      courseId: 'mit-18065',
      lectureTopic: 'Momentum & adaptive methods',
      takeaway: 'Smoothing gradients over time cancels oscillating directions while amplifying the consistent downhill push.',
    },
    {
      courseId: 'fastai',
      lectureTopic: 'Learning-rate schedules & weight decay',
      takeaway: 'Warmup stabilizes early noisy steps, cosine decay settles softly into wide valleys, and decoupled weight decay prevents runaway weights.',
    },
  ],
  'bias-variance-ols': [
    {
      courseId: 'islr',
      lectureTopic: 'Bias-variance tradeoff',
      takeaway: 'Flexible curves chase noise in a single sample (variance), while overly rigid lines systematically miss the real bend (bias).',
    },
    {
      courseId: 'mit-1806',
      lectureTopic: 'Least squares as projection',
      takeaway: 'The best-fit line drops a perpendicular shadow from the target vector onto the column space of your features.',
    },
    {
      courseId: 'stanford-cs229',
      lectureTopic: 'Normal equations & residuals',
      takeaway: 'At the optimum, the leftover prediction errors sit at right angles to every input feature.',
    },
  ],
  'ridge-lasso-elastic-net': [
    {
      courseId: 'islr',
      lectureTopic: 'Shrinkage & subset selection',
      takeaway: 'Ridge shrinks all correlated weights smoothly together, while Lasso snaps weak weights all the way to exact zero.',
    },
    {
      courseId: 'stanford-cvx',
      lectureTopic: 'L1 vs L2 constraint balls',
      takeaway: 'Pointy diamond corners on the L1 constraint ball sit right on the axes, which is why error contours hit sparse solutions first.',
    },
  ],
  'logistic-softmax-regression': [
    {
      courseId: 'stanford-cs229',
      lectureTopic: 'Logistic link & cross-entropy',
      takeaway: 'Instead of clipping straight lines at 0 and 1, pass the linear score through an S-curve so probabilities rise smoothly with evidence.',
    },
    {
      courseId: 'probml',
      lectureTopic: 'Softmax & calibrated classes',
      takeaway: 'Softmax turns raw class scores into competing shares that sum to 1, invariant to adding the same constant to every score.',
    },
  ],
  'svm-kernel-trick': [
    {
      courseId: 'cornell-cs4780',
      lectureTopic: 'Max-margin hyperplanes & kernels',
      takeaway: 'Rather than picking any line that separates the dots, place the widest possible safety street between the closest border points.',
    },
    {
      courseId: 'stanford-cs229',
      lectureTopic: 'Dual form & RBF similarity',
      takeaway: 'The kernel trick computes dot products inside a curved higher space directly from simple pairwise similarity checks.',
    },
  ],
  'decision-trees-random-forests': [
    {
      courseId: 'islr',
      lectureTopic: 'Tree splits & bagging variance',
      takeaway: 'A single deep tree memorizes quirky boundaries, so averaging many decorrelated trees cuts variance dramatically without losing flexibility.',
    },
    {
      courseId: 'fastai',
      lectureTopic: 'Feature importance in random forests',
      takeaway: 'Random feature subsets force trees to discover backup clues instead of leaning on one dominant column.',
    },
  ],
  'adaboost-gradient-boosting': [
    {
      courseId: 'cornell-cs4780',
      lectureTopic: 'Boosting weak learners sequentially',
      takeaway: 'Bagging trains independent voters in parallel; boosting trains a relay team where every new model focuses specifically on what the team got wrong.',
    },
    {
      courseId: 'islr',
      lectureTopic: 'Shrinkage & residual fitting',
      takeaway: 'Small learning rates on shallow trees act like taking cautious downhill steps in function space.',
    },
  ],
  'pca-kmeans-gmm-em': [
    {
      courseId: 'mml',
      lectureTopic: 'PCA variance maximization & EM',
      takeaway: 'PCA picks the directions where the cloud spreads widest; EM alternates between soft group guessing (E) and re-fitting bell curves (M).',
    },
    {
      courseId: 'stanford-cs229',
      lectureTopic: 'K-Means vs Gaussian Mixtures',
      takeaway: 'K-Means makes hard circular assignments, while GMMs give soft probabilities and tilted oval clusters.',
    },
  ],
  'mlp-backprop-graph': [
    {
      courseId: 'udl',
      lectureTopic: 'Piecewise linear folding with ReLU',
      takeaway: 'Each hidden layer folds the input space like origami; stacking folds lets simple hinges trace surprisingly intricate surfaces.',
    },
    {
      courseId: 'karpathy-z2h',
      lectureTopic: 'Building MLPs with backprop',
      takeaway: 'Check activation distributions early—dead ReLUs or saturated tangents quietly stop gradients from flowing.',
    },
    {
      courseId: '3b1b-nn',
      lectureTopic: 'Layer activations as features',
      takeaway: 'Hidden neurons learn reusable intermediate detectors instead of memorizing raw pixel patterns.',
    },
  ],
  'batchnorm-layernorm-rmsnorm': [
    {
      courseId: 'karpathy-z2h',
      lectureTopic: 'Keeping activations well-scaled',
      takeaway: 'Normalization keeps every layer’s signals near zero mean and steady spread so gradients neither fade away nor explode.',
    },
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'RMSNorm in modern Transformers',
      takeaway: 'Dropping mean-centering in RMSNorm cuts extra passes while keeping the stabilizing rescaling that deep attention blocks need.',
    },
  ],
  'cnn-receptive-field': [
    {
      courseId: 'stanford-cs231n',
      lectureTopic: 'Sliding filters & spatial hierarchy',
      takeaway: 'Sharing the same small stamp across every position lets early layers spot edges anywhere while deeper layers see whole objects.',
    },
    {
      courseId: 'd2l',
      lectureTopic: 'Stride, padding & receptive fields',
      takeaway: 'Each stacked convolution widens the patch of the original image a single neuron can “see.”',
    },
  ],
  'residual-highway-networks': [
    {
      courseId: 'stanford-cs231n',
      lectureTopic: 'Skip connections & identity paths',
      takeaway: 'Asking a block to learn only the leftover correction F(x) around x creates an unobstructed highway for gradients during backprop.',
    },
    {
      courseId: 'd2l',
      lectureTopic: 'Training very deep networks',
      takeaway: 'Adding the identity bypass ensures deeper networks can at least copy earlier features rather than degrading accuracy.',
    },
  ],
  'rnn-lstm-gru': [
    {
      courseId: 'colah-lstm',
      lectureTopic: 'Memory conveyor belt & gates',
      takeaway: 'Replacing repeated multiplication with an additive memory line protected by soft forget/write gates stops long-range clues from vanishing.',
    },
    {
      courseId: 'stanford-cs224n',
      lectureTopic: 'Vanishing gradients in sequences',
      takeaway: 'Standard RNNs compress the entire past into one hidden state each step, forcing early clues to survive many squashing multiplications.',
    },
  ],
  'transformer-attention-rope': [
    {
      courseId: '3b1b-nn',
      lectureTopic: 'Q/K/V attention intuition',
      takeaway: 'Every word broadcasts a question (Q) and a tag (K); matching scores decide how much of each word’s value (V) to blend in.',
    },
    {
      courseId: 'annotated-transformer',
      lectureTopic: 'Scaled dot-product & masks',
      takeaway: 'Dividing dot products by √d keeps scores out of flat softmax regions, and causal masks block tokens from peeking at the future.',
    },
    {
      courseId: 'stanford-cs224n',
      lectureTopic: 'Multi-head context & RoPE',
      takeaway: 'Rotating Q and K pairs lets attention measure relative word distance directly through their dot product.',
    },
  ],
  'vision-transformer-vit': [
    {
      courseId: 'stanford-cs231n',
      lectureTopic: 'Patchification & ViT scaling',
      takeaway: 'Cutting an image into non-overlapping squares turns a photo into a short sequence of “visual words” any Transformer can read.',
    },
    {
      courseId: 'annotated-transformer',
      lectureTopic: 'Quadratic self-attention cost',
      takeaway: 'Doubling image resolution quadruples patch count and multiplies global attention memory by 16×.',
    },
  ],
  'swin-transformer': [
    {
      courseId: 'stanford-cs231n',
      lectureTopic: 'Hierarchical vision backbones',
      takeaway: 'Restricting attention to local windows makes cost grow linearly with image pixels; shifting windows next layer reconnects the borders.',
    },
    {
      courseId: 'd2l',
      lectureTopic: 'Patch merging pyramids',
      takeaway: 'Merging neighboring 2×2 patches down each stage builds multi-scale feature maps just like a CNN pyramid.',
    },
  ],
  'vae-elbo-gan': [
    {
      courseId: 'stanford-cs236',
      lectureTopic: 'ELBO & reparameterization',
      takeaway: 'Pull random noise outside the network weights (μ + σ·ε) so gradients can flow straight through the encoder.',
    },
    {
      courseId: 'udl',
      lectureTopic: 'Autoencoders vs adversarial games',
      takeaway: 'VAEs trade slight blur for stable probability bounds, while GANs sharpen samples via a tug-of-war between generator and critic.',
    },
  ],
  'ddpm-diffusion': [
    {
      courseId: 'mit-6s184',
      lectureTopic: 'Forward noising & reverse denoising',
      takeaway: 'Destroying an image with Gaussian static is trivial; learning to guess the small noise step back at every level turns static into structure.',
    },
    {
      courseId: 'hf-diffusion',
      lectureTopic: 'Closed-form noise schedules',
      takeaway: 'Because sums of Gaussians stay Gaussian, training can jump directly to any random noise level t without looping from 0.',
    },
  ],
  'ddim-cfg': [
    {
      courseId: 'mit-6s184',
      lectureTopic: 'Deterministic ODE steps & guidance',
      takeaway: 'DDIM swaps noisy hops for a smooth glide so you can skip steps safely, while CFG extrapolates away from the generic unguided prediction.',
    },
    {
      courseId: 'hf-diffusion',
      lectureTopic: 'Guidance scale tradeoff',
      takeaway: 'Higher guidance sharpens prompt fidelity, yet pushing too far oversaturates colors and shrinks sample variety.',
    },
  ],
  'latent-diffusion-dit': [
    {
      courseId: 'stanford-cs236',
      lectureTopic: 'Perceptual latent compression',
      takeaway: 'Running diffusion inside a compact autoencoder latent space removes invisible pixel clutter and slashes compute.',
    },
    {
      courseId: 'hf-diffusion',
      lectureTopic: 'Replacing U-Net with DiT',
      takeaway: 'Patchified latent tokens + adaLN-Zero time conditioning let Transformers scale smoothly like language models.',
    },
  ],
  'flow-matching-rectified-flow': [
    {
      courseId: 'mit-6s184',
      lectureTopic: 'Conditional vector fields & straight paths',
      takeaway: 'Instead of wandering along curved noise trajectories, regress the direct velocity arrow pointing straight from noise toward data.',
    },
    {
      courseId: 'hf-diffusion',
      lectureTopic: 'Why straighter lines need fewer steps',
      takeaway: 'A simple Euler step stays accurate on a nearly straight highway, dropping inference from 50 steps down to a handful.',
    },
  ],
  meanflow: [
    {
      courseId: 'mit-6s184',
      lectureTopic: 'Average vs instantaneous velocity',
      takeaway: 'Instantaneous velocity tells you the tangent right now; average velocity summarizes the entire chord needed to jump in a single step.',
    },
    {
      courseId: 'stanford-cs236',
      lectureTopic: 'Consistent multi-step distillation',
      takeaway: 'Training a model to agree with its own short sub-steps removes the slow teacher-student distillation phase.',
    },
  ],
  'swin-dit': [
    {
      courseId: 'stanford-cs231n',
      lectureTopic: 'Windowed attention efficiency',
      takeaway: 'Bringing shifted local windows into Diffusion Transformers keeps high-resolution image generation fast without sacrificing global coherence.',
    },
    {
      courseId: 'mit-6s184',
      lectureTopic: 'Scalable DiT backbones',
      takeaway: 'Channel allocation and pseudo-shifted windows balance local texture detail with long-range layout consistency.',
    },
  ],
  'llada-language-diffusion': [
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'Non-autoregressive text modeling',
      takeaway: 'Instead of writing strictly left to right, masked diffusion reveals the most confident blanks anywhere in the sentence in parallel.',
    },
    {
      courseId: 'hf-llm',
      lectureTopic: 'Bidirectional context & sparsity',
      takeaway: 'Every masked slot sees both left and right neighbors simultaneously, letting sparse MoE routers specialize cleanly.',
    },
  ],
  'lora-sparse-moe': [
    {
      courseId: 'hf-llm',
      lectureTopic: 'Parameter-efficient LoRA adapters',
      takeaway: 'Fine-tuning mostly nudges a low-dimensional slice of weights, so freezing W and training two thin factors A·B matches full training cheaply.',
    },
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'Sparse Mixture-of-Experts routing',
      takeaway: 'Activating only the top-k expert sub-networks per token grows total capacity without raising per-token FLOPs.',
    },
  ],
  'mamba-ssm': [
    {
      courseId: 'annotated-s4',
      lectureTopic: 'Discretizing continuous state spaces',
      takeaway: 'An SSM updates a fixed-size summary vector token by token in linear time while still allowing parallel training scans.',
    },
    {
      courseId: 'stanford-cs224n',
      lectureTopic: 'Input-dependent selection',
      takeaway: 'Making the step valve Δ depend on the current word lets Mamba ignore filler text and lock onto key facts.',
    },
  ],
  'mamba-2-ssd': [
    {
      courseId: 'annotated-s4',
      lectureTopic: 'Structured State Space Duality',
      takeaway: 'Multiplying a causal decay mask with a low-rank sequence matrix reveals that SSMs and masked linear attention are two views of the same math.',
    },
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'Tensor-core friendly chunking',
      takeaway: 'Chunking sequences lets hardware matrix-multiply units run state-space models dramatically faster than pure scans.',
    },
  ],
  'gated-deltanet': [
    {
      courseId: 'annotated-s4',
      lectureTopic: 'Fast-weight associative memory',
      takeaway: 'Plain addition smears old and new facts together; the delta rule subtracts the old value first before writing the corrected entry.',
    },
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'Gating long-context memory',
      takeaway: 'Combining decay gating with targeted key-value overwrites keeps fixed memory sharp over very long prompts.',
    },
  ],
  'mamba-3': [
    {
      courseId: 'annotated-s4',
      lectureTopic: 'Higher-order discretization & complex states',
      takeaway: 'Exponential-trapezoidal steps track curved signals more accurately than one-sided Euler updates, while rotary state pairs preserve phase.',
    },
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'Decoding throughput vs state size',
      takeaway: 'Multi-input multi-output state updates raise GPU arithmetic intensity during token-by-token generation.',
    },
  ],
  'titans-test-time-memory': [
    {
      courseId: 'annotated-s4',
      lectureTopic: 'Neural memory as test-time learning',
      takeaway: 'Think of memory as a tiny neural net updated on the fly: unexpected (“surprising”) tokens trigger large gradient writes while predictable text fades.',
    },
    {
      courseId: 'nyu-dl',
      lectureTopic: 'Associative memory & forgetting',
      takeaway: 'A gentle decay term acts like human forgetting, freeing space when a context drifts into a new topic.',
    },
  ],
  'native-sparse-attention': [
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'Hardware-aligned sparse patterns',
      takeaway: 'Random sparsity wastes GPU memory bandwidth; grouping selected tokens into contiguous blocks unlocks real wall-clock speedups.',
    },
    {
      courseId: 'annotated-transformer',
      lectureTopic: 'Local + compressed + top-k branches',
      takeaway: 'Combining recent local words with coarse summaries and a few important blocks preserves long-range accuracy cheaply.',
    },
  ],
  'kan-bspline': [
    {
      courseId: 'udl',
      lectureTopic: 'Universal function approximation',
      takeaway: 'MLPs fix the curve shape and learn flat weights; KANs place flexible learnable B-spline curves right on the edges.',
    },
    {
      courseId: 'epfl-dlc',
      lectureTopic: 'Smooth basis functions & interpretability',
      takeaway: 'Local bell-shaped B-spline pieces mean dragging one handle only tweaks its neighborhood instead of breaking the whole curve.',
    },
  ],
  'jepa-vjepa-2': [
    {
      courseId: 'nyu-dl',
      lectureTopic: 'Joint-embedding world models',
      takeaway: 'Predicting unpredictable pixel details (every leaf blowing) wastes capacity—predicting high-level latent meaning ignores noise.',
    },
    {
      courseId: 'berkeley-cs285',
      lectureTopic: 'Planning in learned latent spaces',
      takeaway: 'Rolling imaginary futures forward inside a compact representation lets an agent compare actions before moving.',
    },
  ],
  'grpo-reasoning-rl': [
    {
      courseId: 'openai-spinup',
      lectureTopic: 'Policy gradients & variance baselines',
      takeaway: 'Subtracting a baseline separates genuinely better actions from lucky noise; GRPO uses the average score of a sampled group as that free baseline.',
    },
    {
      courseId: 'berkeley-cs285',
      lectureTopic: 'Clipping & KL anchors',
      takeaway: 'Clipped ratios and a gentle KL leash prevent a single lucky rollout from wrecking the base model’s language ability.',
    },
    {
      courseId: 'hf-rl',
      lectureTopic: 'Reasoning rewards without a critic',
      takeaway: 'Skipping the extra value network cuts memory in half when verifiable math or code rewards are available.',
    },
  ],
  'frontier-papers-queue': [
    {
      courseId: 'stanford-cs336',
      lectureTopic: 'Reading frontier architecture papers',
      takeaway: 'Always trace three things first: what memory bottleneck the parent hit, what exact tensor shape changed, and whether speedups hold at scale.',
    },
    {
      courseId: 'berkeley-cs285',
      lectureTopic: 'Research habits & ablation checks',
      takeaway: 'Separate core algorithmic gains from extra compute or data so you can judge each new paper fairly.',
    },
  ],
};
