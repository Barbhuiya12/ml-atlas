import type { ChapterSpec } from '../../types/chapter';

export const STAGE3_CHAPTERS: Record<string, ChapterSpec> = {
  'vision-transformer-vit': {
    slug: 'vision-transformer-vit',
    labId: 'vit',
    storyHeading: 'Reading a photo like a sentence of puzzle tiles',
    storyParagraphs: [
      'Before 2020, nearly all computer vision used CNNs sliding small 3×3 stencils. Vision Transformer (ViT) asked a bold question: what if we chop an image into 16×16 square patches and feed them straight into a standard Transformer as if each patch were a word?',
      'With a special summary token ([CLS]) tacked onto the front, every patch can talk to every other patch in layer 1 — catching global context immediately, though at quadratic O(N²) cost for high-resolution photos.',
    ],
    mathFlow: [
      { step: 'Chop', formula: 'H\\times W \\to N', shape: '[N, P²·3]', note: 'Split into square tiles' },
      { step: 'Embed', formula: '\\mathbf{E}\\mathbf{p}_i + \\mathbf{pos}_i', shape: '[N+1, D]', note: 'Add tile positions + CLS' },
      { step: 'Attend', formula: '\\mathrm{MSA}', shape: '[N+1, D]', note: 'Every tile sees all tiles' },
      { step: 'Classify', formula: '\\mathrm{MLP}(\\mathbf{z}_{\\text{CLS}})', shape: '[K]', note: 'Final label vote' },
    ],
    tryThis: [
      'Slide Patch size down to 1×1 — watch the number of attention pairs explode quadratically!',
    ],
    keyEquations: [
      { label: 'Patch Token Count', tex: 'N = \\frac{H \\cdot W}{P^2}, \\qquad \\text{Attention cost} = O(N^2 d)' },
    ],
    formulaRows: [
      { symbol: 'P', meaning: 'Width of each square patch tile', example: '16 pixels' },
      { symbol: 'N', meaning: 'Total number of tiles (sequence length)', example: '224×224 → 196' },
      { symbol: '[\\mathrm{CLS}]', meaning: 'Extra summary tile collecting global answer', example: '+1 token' },
    ],
    workedExample: {
      title: 'Math by Hand: Token count of a 224×224 photo',
      subtitle: 'Patch size P = 16 vs P = 8',
      steps: [
        { label: 'With P = 16', detail: '224 / 16 = 14 tiles across → 14 × 14 = 196 tokens (196² = 38,416 pairs).' },
        { label: 'Halving to P = 8', detail: '28 × 28 = 784 tokens (4× more tiles → 784² = 614,656 pairs — 16× more work!).' },
      ],
      takeaway: 'Global attention works wonderfully on small token counts, but gets very expensive for crisp high-res images — inspiring Swin!',
    },
    proof: {
      title: 'Why positional embeddings are required',
      subtitle: 'Attention alone ignores tile order',
      body: 'If you shuffle image patches, pure self-attention returns the exact same mixed features (permutation equivariant). Adding position vectors tells the model which tile is top-left vs bottom-right.',
    },
    quiz: [
      {
        prompt: 'What happens to attention compute when you cut patch size P in half?',
        options: ['Stays the same', 'Grows 2×', 'Grows 4×', 'Grows 16×'],
        answerIndex: 3,
        explanation: 'Halving P quadruples token count N, and quadratic attention N² grows 4² = 16×!',
      },
      {
        prompt: 'Why does ViT need positional embeddings?',
        options: ['To turn grayscale to RGB', 'Because attention has no built-in sense of where each tile sits', 'To replace ReLU', 'To halve memory'],
        answerIndex: 1,
        explanation: 'Without position info, shuffling patches gives identical attention outputs.',
      },
      {
        prompt: 'What is the role of the extra [CLS] token in classic ViT?',
        options: ['Stores a global summary for final classification', 'Hides future pixels', 'Adds noise', 'Counts edges'],
        answerIndex: 0,
        explanation: 'It attends to every image patch across layers and feeds into the classification head.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'CNNs take many stacked layers to link far-apart regions of an image.',
      keyInnovation: 'Direct patch tokenization applies pure scalable Transformer blocks to vision.',
      applications: ['CLIP & multimodal VLMs', 'DINOv2 representation encoders', 'Foundation backbone of DiT'],
      pitfalls: ['Quadratic O(N²) cost hurts dense detection & high-resolution segmentation'],
    },
    codeFilename: 'vit_patchify.py',
    codePy: `import torch.nn as nn\n\nclass PatchEmbed(nn.Module):\n    def __init__(self, patch: int = 16, in_ch: int = 3, dim: int = 768):\n        super().__init__()\n        # Stride=patch splits the image into non-overlapping tiles in one op\n        self.proj = nn.Conv2d(in_ch, dim, kernel_size=patch, stride=patch)\n    def forward(self, x):\n        # x: [B, 3, H, W] -> [B, N, D]\n        return self.proj(x).flatten(2).transpose(1, 2)\n`,
  },

  'swin-transformer': {
    slug: 'swin-transformer',
    labId: 'swin',
    storyHeading: 'Fast vision by sliding attention windows like a checkerboard',
    storyParagraphs: [
      'ViT compares every single tile with every other tile — super expensive on big photos. Swin Transformer fixes that with two simple ideas: first, only run attention inside small local windows (W-MSA), turning quadratic work into fast LINEAR work!',
      'Second, on the very next layer, shift those windows diagonally by half a tile (SW-MSA) so neighboring windows now share information — and use a smart cyclic-shift mask so unrelated wrapped edges never accidentally talk to each other.',
    ],
    mathFlow: [
      { step: 'W-MSA', formula: 'M\\times M', shape: '[nW, M², C]', note: 'Fast local box attention' },
      { step: 'Cyclic shift', formula: '\\text{roll}(-M/2)', shape: '[H, W, C]', note: 'Shift grid half a window' },
      { step: 'Mask', formula: '+\\mathbf{M}_{\\text{attn}}', shape: '[M², M²]', note: 'Block fake wrapped edges' },
      { step: 'Merge', formula: '2\\times 2 \\to 1', shape: '[H/2, W/2, 2C]', note: 'Build multi-scale pyramid' },
    ],
    tryThis: [
      'Toggle between W-MSA (Regular Windows) and SW-MSA (Shifted + Masked).',
      'Watch the blue/gray Attention Mask matrix — blue squares allow neighbors to talk while gray squares block wrapped fake neighbors!',
    ],
    keyEquations: [
      { label: 'Global vs Window Attention Complexity', tex: '\\Omega(\\text{MSA}) = 4hwC^2 + 2(hw)^2 C, \\qquad \\Omega(\\text{W-MSA}) = 4hwC^2 + 2M^2 hw C' },
    ],
    formulaRows: [
      { symbol: 'M', meaning: 'Window side length (fixed, e.g., 7×7)', example: 'M = 7' },
      { symbol: 'hw', meaning: 'Total image patches (grows with photo size)', example: '56×56 = 3136' },
      { symbol: 'B_{\\text{rel}}', meaning: 'Relative position bias table inside each window', example: '(2M−1)²' },
    ],
    workedExample: {
      title: 'Math by Hand: Swin vs ViT cost on a 56×56 feature map',
      subtitle: 'Window size M = 7 (49 tiles per box)',
      steps: [
        { label: 'ViT global pairs (hw)²', detail: '3,136 × 3,136 = 9,834,496 pairs!' },
        { label: 'Swin local window pairs (M² · hw)', detail: '49 × 3,136 = 153,664 pairs — 64× fewer comparisons!' },
      ],
      takeaway: 'Because M stays fixed (7×7), doubling the image size only grows Swin linearly instead of quadratically!',
    },
    proof: {
      title: 'Why cyclic shift needs an attention mask',
      subtitle: 'Keeping GPU batch shapes clean without padding',
      body: 'Rolling the top/left edges to the bottom/right keeps every window an exact M×M square for fast GPU batching. The mask puts −100 on attention pairs from originally opposite sides of the image so they get 0% weight.',
    },
    quiz: [
      {
        prompt: 'Why does Swin alternate between regular (W-MSA) and shifted (SW-MSA) windows?',
        options: ['To delete half the pixels', 'So information flows across window borders across layers', 'To slow down inference', 'To remove positional bias'],
        answerIndex: 1,
        explanation: 'Regular windows alone isolate tiles inside boxes; shifting half a window connects neighboring boxes cheaply.',
      },
      {
        prompt: 'What is the role of the attention mask inside SW-MSA?',
        options: ['Blocks unrelated pixels that wrapped around during cyclic shift from talking', 'Brightens dark pixels', 'Drops gradients', 'Doubles channels'],
        answerIndex: 0,
        explanation: 'Cyclic rolling places opposite borders next to each other; masking sets their cross-attention weight to zero.',
      },
      {
        prompt: 'How does Swin build a multi-scale pyramid like a CNN?',
        options: ['By 2×2 patch merging (halving H, W while doubling channels C)', 'By deleting 90% of tiles', 'By using 1D RNNs', 'It stays flat'],
        answerIndex: 0,
        explanation: 'Patch merging concatenates 2×2 neighbors and linearly projects 4C → 2C at every stage.',
      },
    ],
    lineageComparison: {
      parentBottleneck: 'Isotropic ViT has quadratic O(N²) cost and lacks a multi-scale feature pyramid.',
      keyInnovation: 'Shifted local window attention + patch merging restores linear scaling & hierarchical vision features.',
      applications: ['Object detection & segmentation backbones', 'High-resolution Earth/weather & medical models', 'Parent of Swin-DiT'],
      pitfalls: ['Single-layer receptive field is local — needs stacked shifted layers for global context'],
    },
    codeFilename: 'swin_shift_mask.py',
    codePy: `import torch\n\ndef cyclic_shift(x: torch.Tensor, shift: int) -> torch.Tensor:\n    # x: [B, H, W, C]\n    return torch.roll(x, shifts=(-shift, -shift), dims=(1, 2))\n\ndef build_region_mask(region_ids: torch.Tensor) -> torch.Tensor:\n    # region_ids: [num_win, M*M] -> mask: [num_win, M*M, M*M]\n    diff = region_ids.unsqueeze(1) - region_ids.unsqueeze(2)\n    return diff.masked_fill(diff != 0, -100.0).masked_fill(diff == 0, 0.0)\n`,
  },
};
