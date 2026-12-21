import type { CompleteTheory } from '../../types/theory';

export const STAGE3_THEORY: Record<string, CompleteTheory> = {
  'vision-transformer-vit': {
    slug: 'vision-transformer-vit',
    headline: 'Vision Transformer (ViT): Patch Tokenization, Scaling Laws & Global Self-Attention',
    prerequisitesNote: 'Builds directly on Transformers (Ch. 13) and CNNs (Ch. 10).',
    assumptions: [
      'Input image X ∈ ℝ^{B×C×H×W} has H and W cleanly divisible by patch size P (e.g., 224 ÷ 16 = 14).',
      'Standard ViT uses bidirectional (unmasked) self-attention so every patch sees the full image.',
    ],
    coreSections: [
      {
        heading: 'Turning Pixels Into a Token Sequence',
        summary: 'One strided P×P convolution slices an image into N = HW/P² non-overlapping visual tokens.',
        paragraphs: [
          'Running pixel-level attention on a 224×224 photo creates N = 50,176 tokens — over 2.5 billion attention pairs per layer! ViT solves this by chopping the photo into P×P squares (typically 14×14 or 16×16), flattening each tile of length P²C, and projecting linearly into dimension D. Mathematically, this is identical to Conv2d(in_ch=C, out_ch=D, kernel_size=P, stride=P).',
          'A learnable [CLS] token prepended at index 0 gathers global evidence across layers to feed the classification head (alternatively, modern variants average all patch tokens via Global Average Pooling). Learned 1D position embeddings e_pos are added to every token so spatial layout survives self-attention’s permutation symmetry.',
        ],
        equations: [
          { label: 'Patch Sequence Length & Embedding', tex: 'N = \\frac{H W}{P^2}, \\qquad \\mathbf{z}_0 = \\bigl[\\mathbf{x}_{\\text{cls}};\; \\mathbf{x}_p^1\\mathbf{E};\\; \\dots;\\; \\mathbf{x}_p^N\\mathbf{E}\\bigr] + \\mathbf{E}_{\\text{pos}}' },
        ],
      },
      {
        heading: 'Inductive Bias vs Data Scaling Tradeoff',
        summary: 'CNNs win on small datasets thanks to built-in locality; ViTs dominate at large scale thanks to global flexibility.',
        paragraphs: [
          'Convolutions hard-wire locality and translation equivariance right into every layer. ViTs discard those assumptions: only the patch projection and MLP layers are local, while self-attention lets top-left sky attend directly to bottom-right grass right at Layer 1! Without massive pretraining (or strong augmentation / self-supervision like DINO/MAE), ViTs overfit small datasets like CIFAR-10 more easily than ResNets.',
          'At higher test resolutions (e.g., training at 224² and fine-tuning at 384²), the patch grid grows from 14×14 to 24×24. ViT adapts seamlessly by 2D bicubic interpolation of the learned position embedding grid.',
        ],
        equations: [
          { label: 'Quadratic Resolution Scaling', tex: '\\text{Cost} = O(N^2 D) = O\\!\\left(\\frac{H^2 W^2}{P^4} D\\right)' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Patch Embedding = Strided Convolution & Scaling Impact of P',
      goal: 'Calculate exact tensor shapes, token count sensitivity to P, and global attention cost vs CNN.',
      steps: [
        { title: 'Compute token count N for 224×224 with P = 16 vs P = 8', explanation: 'Halving patch size P quadruples the number of tokens N!', tex: 'P = 16: N = (224/16)^2 = 196, \\qquad P = 8: N = (224/8)^2 = 784' },
        { title: 'Compute attention score matrix entries N²', explanation: 'Self-attention memory and FLOPs grow as N², so halving P multiplies attention cost by 16×!', tex: 'P = 16: 196^2 = 38{,}416, \\qquad P = 8: 784^2 = 614{,}656 \\;\\;(16\\times)' },
        { title: 'Verify projection equivalence', explanation: 'Each flattened patch vector x_p ∈ ℝ^{P²C} multiplied by E ∈ ℝ^{P²C×D} computes exact inner products with D filters of shape [C, P, P] advancing by stride P.', tex: '\\mathbf{x}_p \\mathbf{E} \\equiv \\operatorname{Conv2d}_{k=P,\\,s=P}(\\mathbf{X})' },
        { title: 'Include [CLS] token shape across L blocks', explanation: 'Sequence length stays constant at (N + 1) across every encoder layer — unlike hierarchical CNN pyramids.', tex: '[B, C, H, W] \\to [B, N, D] \\to [B, N+1, D] \\xrightarrow{\\text{L blocks}} [B, N+1, D]' },
      ],
    },
    algorithmSteps: {
      title: 'ViT Encoder Forward Pass',
      inputs: 'Image X ∈ ℝ^{B×3×H×W}, patch size P, depth L, dim D, heads h',
      outputs: 'Class logits [B, num_classes] (or dense patch tokens [B, N, D])',
      steps: [
        'Run Conv2d(3, D, kernel=P, stride=P) and flatten spatial grid to [B, N, D].',
        'Prepend learnable [CLS] token → [B, N+1, D] and add E_pos.',
        'Repeat L times: X ← X + MHSA(LN(X)); then X ← X + MLP(LN(X)) (expansion ratio 4×).',
        'Apply final LayerNorm and feed X[:, 0] (the CLS vector) into the linear classification head.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Attention Cost', value: 'O(N² D)', detail: 'Scales as 4th power of image side length (H⁴).' },
      { metric: 'Parameter Scale', value: 'ViT-B: 86M, L: 307M', detail: 'Clean scaling laws match LLM compute-optimal curves.' },
      { metric: 'Dense Task Fit', value: 'Flat resolution', detail: 'Single coarse stride lacks native multi-scale pyramid (motivating Swin).' },
    ],
    hyperparameters: [
      { name: 'Patch size P', typical: '14 or 16', tooLow: 'Attention explodes (16× cost at P/2).', tooHigh: 'Blurs small objects and thin edges.' },
      { name: 'DropPath / Aug', typical: '0.1–0.3 + RandAug/Mixup', tooLow: 'Overfits quickly on medium datasets.', tooHigh: 'Underfits small ViT-Tiny/Small models.' },
    ],
    edgeCases: [
      { problem: 'Inference resolution differs from training size', cause: 'Learned E_pos only holds fixed N positions.', fix: 'Reshape E_pos back to [√N, √N, D], bicubic-interpolate to new grid, flatten again.' },
      { problem: 'Non-divisible image height/width', cause: 'H % P ≠ 0 silently drops border pixels.', fix: 'Resize or pad image cleanly to nearest multiple of P.' },
    ],
    misconceptions: [
      { myth: 'ViT uses 2D positional encodings by default.', reality: 'Standard ViT uses simple learned 1D vectors — it rediscovers 2D neighbor structure entirely from data!' },
      { myth: 'ViT beats ResNet automatically on small datasets.', reality: 'Without pretraining or heavy augmentation, ResNets often beat vanilla ViT on small datasets.' },
    ],
  },

  'swin-transformer': {
    slug: 'swin-transformer',
    headline: 'Swin Transformer: Linear Window Attention, Cyclic Shift Masking & Patch Merging Hierarchy',
    prerequisitesNote: 'Builds directly on Vision Transformer (Ch. 14) and Transformer Attention (Ch. 13).',
    assumptions: [
      'Feature map dimensions (H, W) are padded/divisible by window size M (typically M = 7).',
      'W-MSA and SW-MSA blocks strictly alternate in pairs so every border patch exchanges info across windows.',
    ],
    coreSections: [
      {
        heading: 'W-MSA Linear Complexity vs ViT Quadratic Cost',
        summary: 'Computing self-attention inside small non-overlapping M×M windows turns O((HW)²) into linear O(HW · M²).',
        paragraphs: [
          'For a 56×56 Stage-1 feature map (3,136 tokens), global ViT attention needs ~9.8 million pairs per head! Swin partitions the grid into 64 non-overlapping 7×7 windows (49 tokens each). Total attention pairs drop to 64 × 49² ≈ 153,664 — a 64× reduction! Doubling image height/width simply adds more fixed-size windows, scaling linearly with pixel count.',
          'The obvious downside of isolated windows is zero communication across window borders. Swin fixes this by alternating regular Window Attention (W-MSA) with Shifted Window Attention (SW-MSA), shifting the grid by (⌊M/2⌋, ⌊M/2⌋) pixels so every new window bridges across the seams of four previous windows.',
        ],
        equations: [
          { label: 'Exact Complexity Comparison (Liu et al., 2021)', tex: '\\Omega(\\text{MSA}) = 4hwC^2 + 2(hw)^2C, \\qquad \\Omega(\\text{W-MSA}) = 4hwC^2 + 2M^2hwC' },
        ],
      },
      {
        heading: 'Efficient Cyclic Shift + Attention Mask & Relative Position Bias',
        summary: 'Rolling the feature map avoids jagged edge windows while a block mask stops fake wrapped connections.',
        paragraphs: [
          'Shifting windows naively splits a 2×2 grid of windows into 3×3 awkward partial boxes (some tiny, some full), wasting GPU batch efficiency. Swin executes torch.roll upward and left by (M/2, M/2), keeping EVERY window strictly M×M! Because bottom/right pixels wrapped around from opposite image corners, they are logically unrelated — so a precomputed binary attention mask assigns −100 (softmax ≈ 0) to every cross-region pair inside the wrapped windows, then rolls the output back.',
          'Instead of adding absolute E_pos vectors, Swin adds a learned relative position bias B ∈ ℝ^{M²×M²} indexed from a compact (2M−1)×(2M−1) lookup table depending purely on relative grid offset (Δy, Δx) — capturing spatial relationships naturally inside every window!',
        ],
        equations: [
          { label: 'Window Attention with Relative Position Bias', tex: '\\operatorname{Attn}(\\mathbf{Q},\\mathbf{K},\\mathbf{V}) = \\operatorname{softmax}\\!\\left(\\frac{\\mathbf{Q}\\mathbf{K}^\\top}{\\sqrt{d}} + \\mathbf{B}\\right)\\mathbf{V}' },
        ],
      },
      {
        heading: 'Hierarchical 2×2 Patch Merging Pyramid',
        summary: 'Downsampling between 4 stages lets Swin serve as a drop-in backbone for detection and segmentation.',
        paragraphs: [
          'Between stages, Patch Merging groups each 2×2 neighborhood of tokens, concatenates their channels (H×W×C → H/2 × W/2 × 4C), and projects linearly down to 2C channels. Across Stages 1 → 4, resolution shrinks 56→28→14→7 while channels double C→2C→4C→8C — giving multi-scale feature pyramids identical to ResNet/FPN!',
        ],
        equations: [
          { label: 'Stage Hierarchy Shapes (224×224 input)', tex: '\\tfrac{H}{4}\\!\\times\\!\\tfrac{W}{4}\\!\\times\\!C \\;\\to\\; \\tfrac{H}{8}\\!\\times\\!\\tfrac{W}{8}\\!\\times\\!2C \\;\\to\\; \\tfrac{H}{16}\\!\\times\\!\\tfrac{W}{16}\\!\\times\\!4C \\;\\to\\; \\tfrac{H}{32}\\!\\times\\!\\tfrac{W}{32}\\!\\times\\!8C' },
        ],
      },
    ],
    fullDerivation: {
      title: 'Full Derivation: Relative Bias Table Size & Masked Cyclic Shift Count',
      goal: 'Verify exact table size (2M−1)² and why the cyclic shift creates 9 distinct region IDs grouped into 4 window types.',
      steps: [
        { title: 'Enumerate all relative row/col offsets inside M×M window', explanation: 'Coordinates run from 0 to M − 1. Minimum difference (yᵢ − yⱼ) is −(M − 1); maximum is +(M − 1).', tex: '\\Delta y, \\Delta x \\in [-(M-1),\\; +(M-1)] \\implies (2M - 1) \\text{ values each}' },
        { title: 'Count total unique bias parameters per head', explanation: 'For M = 7, instead of storing 49² = 2,401 arbitrary weights, we share only 13² = 169 learnable numbers per head!', tex: '\\text{table size} = (2M - 1)^2 = (2\\cdot 7 - 1)^2 = 169' },
        { title: 'Assign region IDs [0…8] before cyclic roll', explanation: 'Slice image grid by indices (0, −M, −M/2, end) along height and width, labeling the 3×3 slices 0…8.', tex: 'h_{\\text{slices}} = (0:-M,\\; -M:-M/2,\\; -M/2:\\text{end})' },
        { title: 'Build exact mask for each shifted window', explanation: 'For every pair (a, b) inside a window, mask = 0 if region_id(a) == region_id(b) else −100.0 (blocking unrelated wrapped corners cleanly!).', tex: '\\text{mask}[a, b] = \\begin{cases} 0 & \\text{id}(a) = \\text{id}(b) \\\\ -100 & \\text{id}(a) \\neq \\text{id}(b) \\end{cases}' },
      ],
    },
    algorithmSteps: {
      title: 'Swin Two-Block Pair (W-MSA → SW-MSA)',
      inputs: 'Feature map X ∈ ℝ^{B×H×W×C}, window size M = 7, shift S = 3',
      outputs: 'Updated feature map Y ∈ ℝ^{B×H×W×C}',
      steps: [
        'Block 1 (W-MSA): LayerNorm → partition into [B·num_win, M², C] → attention + relative bias B → reverse partition → add residual + MLP.',
        'Block 2 (SW-MSA): LayerNorm → torch.roll(shifts=(−S, −S)) along (H, W).',
        'Partition rolled map into M×M windows → run attention adding B AND cyclic-shift mask.',
        'Reverse partition → torch.roll(shifts=(+S, +S)) to restore original pixel positions → add residual + MLP.',
      ],
    },
    complexityAndGuarantees: [
      { metric: 'Scaling w.r.t. Pixels', value: 'O(HW · M²C)', detail: 'Strictly linear in image area HW for fixed window size M.' },
      { metric: 'Stage-1 Speedup vs ViT', value: '64× fewer pairs', detail: 'At 56×56 with M = 7: 154K vs 9.8M pairs per head.' },
      { metric: 'Cross-Window Coverage', value: 'Every 2 layers', detail: 'Alternating W-MSA and SW-MSA grows receptive field across the entire grid.' },
    ],
    hyperparameters: [
      { name: 'Window size M', typical: '7 (12 in SwinV2)', tooLow: 'Tiny local context; slow receptive growth.', tooHigh: 'Approaches expensive quadratic ViT cost.' },
      { name: 'Shift size S', typical: '⌊M / 2⌋', tooLow: 'Windows stay isolated (no border mixing).', tooHigh: 'S = M reproduces original unshifted grid!' },
    ],
    edgeCases: [
      { problem: 'Forgetting to reverse-roll after SW-MSA', cause: 'Features stay shifted diagonally from their residual skip X, corrupting spatial alignment.', fix: 'Always apply torch.roll(+(M/2), +(M/2)) BEFORE adding the residual skip.' },
      { problem: 'H or W not divisible by window size M', cause: 'window_partition reshape fails with size mismatch error.', fix: 'Right/bottom pad feature map to multiple of M, then crop padding after reversing windows.' },
    ],
    misconceptions: [
      { myth: 'Cyclic shift leaks top-left sky pixels into bottom-right road attention.', reality: 'The attention mask blocks all cross-region pairs inside rolled windows — zero unrelated pixels mix.' },
      { myth: 'Swin uses global self-attention anywhere.', reality: 'Stages 1–3 use strictly local windows; only when Stage 4 shrinks to 7×7 does one window cover the whole feature map.' },
    ],
  },
};
