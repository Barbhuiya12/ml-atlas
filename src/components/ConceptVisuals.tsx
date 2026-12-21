export type VisualId =
  // Stage 0 — Linear Algebra & SVD
  | 'vector-arrow'
  | 'dot-projection'
  | 'right-angle-basis'
  | 'svd-3moves'
  | 'low-rank-layers'
  // Stage 0 — Matrix Calculus & Autograd
  | 'slope-tangent'
  | 'chain-gears'
  | 'forward-backward-pass'
  | 'hessian-bowl-saddle'
  // Stage 0 — Probability, Gaussians & Bayes
  | 'bayes-area'
  | 'bell-curve-sigma'
  | 'correlation-tilt'
  | 'mle-vs-map-curves'
  // Stage 0 — Information Theory & KL
  | 'surprise-curve'
  | 'entropy-wheel'
  | 'cross-entropy-bars'
  | 'kl-subtraction'
  | 'kl-asymmetry'
  | 'js-mutual-info'
  // Stage 0 — Optimization
  | 'canyon-zigzag'
  | 'momentum-ball'
  | 'adaptive-scale'
  | 'warmup-cosine-curve'
  // Stage 1 — Classical ML
  | 'bias-variance-u'
  | 'l1-diamond-vs-l2-circle'
  | 'sigmoid-scurve'
  | 'margin-street'
  | 'tree-split-cut'
  | 'boosting-residuals'
  | 'pca-shadow-line'
  // Stage 2 — Core Deep Learning
  | 'relu-hinges'
  | 'norm-axes'
  | 'conv-sliding'
  | 'skip-highway'
  | 'lstm-conveyor'
  | 'qkv-library'
  // Stage 3 — Vision & Hierarchical Transformers
  | 'vit-tiles'
  | 'swin-shift'
  // Stage 4 — Generative Modeling
  | 'vae-reparam'
  | 'diffusion-denoise'
  | 'cfg-steer'
  | 'straight-vs-curved'
  | 'one-step-jump'
  | 'mask-unmask'
  // Stage 5 — Efficient Sequence, Memory & Backbones
  | 'lora-skinny'
  | 'ssm-valve'
  | 'ssd-triangle'
  | 'delta-overwrite'
  | 'surprise-memory'
  | 'sparse-blocks'
  | 'spline-hills'
  // Stage 6 — World Models & Reasoning RL
  | 'jepa-latent'
  | 'grpo-group';

const BLUE = '#1D4ED8';
const BLUE_SOFT = 'rgba(29, 78, 216, 0.14)';
const ORANGE = '#EA580C';
const ORANGE_SOFT = 'rgba(234, 88, 12, 0.15)';
const GREEN = '#047857';
const GREEN_SOFT = 'rgba(4, 120, 87, 0.15)';
const AMBER = '#B45309';
const AMBER_SOFT = 'rgba(180, 83, 9, 0.16)';

function ArrowDefs() {
  return (
    <defs>
      <marker id="cv-arr-blue" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 1 L7 4 L0 7 Z" fill={BLUE} />
      </marker>
      <marker id="cv-arr-orange" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 1 L7 4 L0 7 Z" fill={ORANGE} />
      </marker>
      <marker id="cv-arr-green" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 1 L7 4 L0 7 Z" fill={GREEN} />
      </marker>
      <marker id="cv-arr-ink" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 1 L7 4 L0 7 Z" fill="currentColor" />
      </marker>
    </defs>
  );
}

function Label({
  x,
  y,
  children,
  fill = 'currentColor',
  anchor = 'middle',
  size = 9,
  weight = 600,
}: {
  x: number;
  y: number;
  children: string;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
  weight?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={fill}
      fontSize={size}
      fontWeight={weight}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {children}
    </text>
  );
}

export function ConceptVisual({ id }: { id: VisualId }) {
  return (
    <svg
      viewBox="0 0 220 92"
      className="h-full w-full text-slate-500 dark:text-slate-400"
      role="img"
      aria-hidden="true"
    >
      <ArrowDefs />
      {renderDiagram(id)}
    </svg>
  );
}

function renderDiagram(id: VisualId) {
  switch (id) {
    case 'vector-arrow':
      return (
        <>
          <line x1="28" y1="74" x2="192" y2="74" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="42" y1="82" x2="42" y2="12" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="42" y1="74" x2="152" y2="74" stroke={ORANGE} strokeDasharray="3 3" strokeWidth="1.4" />
          <line x1="152" y1="74" x2="152" y2="24" stroke={GREEN} strokeDasharray="3 3" strokeWidth="1.4" />
          <line x1="42" y1="74" x2="148" y2="26" stroke={BLUE} strokeWidth="2.6" markerEnd="url(#cv-arr-blue)" />
          <circle cx="42" cy="74" r="3" fill="currentColor" />
          <Label x={98} y={85} fill={ORANGE}>3 steps right</Label>
          <Label x={160} y={52} fill={GREEN} anchor="start">2 up</Label>
          <Label x={90} y={38} fill={BLUE}>v = (3, 2)</Label>
        </>
      );

    case 'dot-projection':
      return (
        <>
          <line x1="26" y1="70" x2="192" y2="70" stroke="currentColor" strokeWidth="1.6" markerEnd="url(#cv-arr-ink)" />
          <line x1="36" y1="70" x2="128" y2="70" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <line x1="36" y1="70" x2="126" y2="22" stroke={BLUE} strokeWidth="2.4" markerEnd="url(#cv-arr-blue)" />
          <line x1="128" y1="22" x2="128" y2="70" stroke={GREEN} strokeDasharray="3 2.5" strokeWidth="1.4" />
          <rect x="122" y="64" width="6" height="6" fill="none" stroke={GREEN} strokeWidth="1.1" />
          <Label x={82} y={84} fill={ORANGE}>shadow on b</Label>
          <Label x={135} y={46} fill={GREEN} anchor="start">90°</Label>
          <Label x={78} y={34} fill={BLUE}>x</Label>
          <Label x={182} y={62}>b</Label>
        </>
      );

    case 'right-angle-basis':
      return (
        <>
          <g transform="translate(56, 70)">
            <line x1="0" y1="0" x2="46" y2="-10" stroke={ORANGE} strokeWidth="2" markerEnd="url(#cv-arr-orange)" />
            <line x1="0" y1="0" x2="26" y2="-38" stroke={ORANGE} strokeWidth="2" markerEnd="url(#cv-arr-orange)" />
            <path d="M16 -3 A16 16 0 0 0 11 -14" fill="none" stroke={ORANGE} strokeWidth="1.1" />
            <Label x={8} y={14}>tilted</Label>
          </g>
          <line x1="108" y1="48" x2="128" y2="48" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#cv-arr-ink)" />
          <g transform="translate(152, 70)">
            <line x1="0" y1="0" x2="44" y2="0" stroke={BLUE} strokeWidth="2.2" markerEnd="url(#cv-arr-blue)" />
            <line x1="0" y1="0" x2="0" y2="-44" stroke={GREEN} strokeWidth="2.2" markerEnd="url(#cv-arr-green)" />
            <rect x="0" y="-9" width="9" height="9" fill="none" stroke={GREEN} strokeWidth="1.2" />
            <Label x={18} y={14} fill={BLUE}>q₁, q₂ (90°)</Label>
          </g>
        </>
      );

    case 'svd-3moves':
      return (
        <>
          <g transform="translate(30, 44)">
            <circle cx="0" cy="0" r="18" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
            <line x1="0" y1="0" x2="14" y2="-10" stroke={ORANGE} strokeWidth="1.8" />
            <Label x={0} y={32} fill={ORANGE}>1. Vᵀ turn</Label>
          </g>
          <line x1="54" y1="44" x2="72" y2="44" stroke="currentColor" strokeWidth="1.3" markerEnd="url(#cv-arr-ink)" />
          <g transform="translate(110, 44)">
            <ellipse cx="0" cy="0" rx="28" ry="12" fill={AMBER_SOFT} stroke={AMBER} strokeWidth="1.6" />
            <line x1="-26" y1="0" x2="26" y2="0" stroke={AMBER} strokeWidth="1.2" strokeDasharray="2 2" />
            <Label x={0} y={32} fill={AMBER}>2. Σ stretch</Label>
          </g>
          <line x1="146" y1="44" x2="164" y2="44" stroke="currentColor" strokeWidth="1.3" markerEnd="url(#cv-arr-ink)" />
          <g transform="translate(188, 44)">
            <ellipse cx="0" cy="0" rx="24" ry="11" transform="rotate(-32)" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.6" />
            <Label x={0} y={32} fill={GREEN}>3. U turn</Label>
          </g>
        </>
      );

    case 'low-rank-layers':
      return (
        <>
          <g transform="translate(22, 16)">
            <rect x="0" y="0" width="44" height="50" rx="4" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
            <Label x={22} y={29} fill={BLUE}>Full A</Label>
            <Label x={22} y={64}>many numbers</Label>
          </g>
          <Label x={80} y={45} size={13}>≈</Label>
          <g transform="translate(96, 16)">
            <rect x="0" y="0" width="22" height="44" rx="3" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.5" />
            <Label x={11} y={25} fill={GREEN}>σ₁</Label>
            <Label x={11} y={64} fill={GREEN}>big</Label>
          </g>
          <Label x={127} y={45} size={12}>+</Label>
          <g transform="translate(136, 16)">
            <rect x="0" y="10" width="22" height="34" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.3" />
            <Label x={11} y={30} fill={BLUE}>σ₂</Label>
            <Label x={11} y={64} fill={BLUE}>mid</Label>
          </g>
          <Label x={167} y={45} size={12}>+</Label>
          <g transform="translate(176, 16)">
            <rect x="0" y="28" width="22" height="16" rx="3" fill="none" stroke="currentColor" strokeDasharray="3 2" strokeWidth="1.2" />
            <Label x={11} y={39} size={8}>σ₃</Label>
            <Label x={11} y={64}>drop!</Label>
          </g>
        </>
      );

    case 'slope-tangent':
      return (
        <>
          <path d="M22 72 Q110 86 196 14" fill="none" stroke={BLUE} strokeWidth="2.4" />
          <line x1="76" y1="74" x2="178" y2="28" stroke={ORANGE} strokeWidth="2" />
          <circle cx="128" cy="51" r="4.2" fill={ORANGE} />
          <line x1="128" y1="51" x2="156" y2="51" stroke={GREEN} strokeWidth="1.4" />
          <line x1="156" y1="51" x2="156" y2="38" stroke={GREEN} strokeWidth="1.4" />
          <Label x={142} y={63} fill={GREEN} size={8}>run</Label>
          <Label x={163} y={46} fill={GREEN} anchor="start" size={8}>rise</Label>
          <Label x={78} y={30} fill={ORANGE}>slope = rise / run</Label>
        </>
      );

    case 'chain-gears':
      return (
        <>
          <rect x="18" y="28" width="44" height="28" rx="6" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <Label x={40} y={45} fill={BLUE}>knob w</Label>
          <line x1="62" y1="42" x2="86" y2="42" stroke={GREEN} strokeWidth="1.8" markerEnd="url(#cv-arr-green)" />
          <Label x={74} y={24} fill={GREEN}>×3</Label>
          <rect x="88" y="28" width="44" height="28" rx="6" fill={AMBER_SOFT} stroke={AMBER} strokeWidth="1.5" />
          <Label x={110} y={45} fill={AMBER}>mid z</Label>
          <line x1="132" y1="42" x2="156" y2="42" stroke={ORANGE} strokeWidth="1.8" markerEnd="url(#cv-arr-orange)" />
          <Label x={144} y={24} fill={ORANGE}>×2</Label>
          <rect x="158" y="28" width="44" height="28" rx="6" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
          <Label x={180} y={45} fill={ORANGE}>error L</Label>
          <Label x={110} y={76}>total effect: 3 × 2 = 6×</Label>
        </>
      );

    case 'forward-backward-pass':
      return (
        <>
          <line x1="30" y1="26" x2="188" y2="26" stroke={BLUE} strokeWidth="2.2" markerEnd="url(#cv-arr-blue)" />
          <Label x={110} y={16} fill={BLUE}>Forward: compute guess (L → R)</Label>
          <rect x="30" y="36" width="38" height="20" rx="4" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.2" />
          <rect x="91" y="36" width="38" height="20" rx="4" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.2" />
          <rect x="152" y="36" width="38" height="20" rx="4" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.2" />
          <Label x={49} y={49} fill={BLUE}>x, w</Label>
          <Label x={110} y={49} fill={BLUE}>layer</Label>
          <Label x={171} y={49} fill={ORANGE}>loss</Label>
          <line x1="190" y1="68" x2="32" y2="68" stroke={ORANGE} strokeWidth="2.2" markerEnd="url(#cv-arr-orange)" />
          <Label x={110} y={83} fill={ORANGE}>Backward: pass blame once (R → L)</Label>
        </>
      );

    case 'hessian-bowl-saddle':
      return (
        <>
          <g transform="translate(56, 46)">
            <path d="M-34 -18 Q0 32 34 -18" fill="none" stroke={GREEN} strokeWidth="2.4" />
            <circle cx="0" cy="7" r="3.6" fill={GREEN} />
            <Label x={0} y={32} fill={GREEN}>bowl (+, +)</Label>
          </g>
          <g transform="translate(162, 46)">
            <path d="M-34 12 Q0 -26 34 12" fill="none" stroke={ORANGE} strokeWidth="2.2" />
            <path d="M-24 -16 Q0 24 24 -16" fill="none" stroke={BLUE} strokeWidth="1.8" strokeDasharray="3 2" />
            <circle cx="0" cy="-7" r="3.6" fill={ORANGE} />
            <Label x={0} y={32} fill={ORANGE}>saddle (+, −)</Label>
          </g>
        </>
      );

    case 'bayes-area':
      return (
        <>
          <rect x="24" y="18" width="172" height="50" rx="6" fill={BLUE_SOFT} stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" />
          <rect x="24" y="18" width="24" height="50" rx="6" fill={GREEN} opacity="0.72" />
          <rect x="48" y="18" width="38" height="50" fill={ORANGE} opacity="0.58" />
          <Label x={36} y={47} fill="#ffffff" size={8}>real</Label>
          <Label x={67} y={47} fill="#ffffff" size={8}>false</Label>
          <Label x={142} y={47} fill={BLUE}>healthy (no alarm)</Label>
          <Label x={55} y={82} fill={ORANGE}>compare real vs all alarms</Label>
        </>
      );

    case 'bell-curve-sigma':
      return (
        <>
          <path d="M22 68 C58 68 72 16 110 16 C148 16 162 68 198 68 Z" fill={BLUE_SOFT} />
          <path d="M22 68 C58 68 72 16 110 16 C148 16 162 68 198 68" fill="none" stroke={BLUE} strokeWidth="2.3" />
          <line x1="110" y1="16" x2="110" y2="72" stroke={ORANGE} strokeDasharray="3 2" strokeWidth="1.5" />
          <line x1="80" y1="48" x2="140" y2="48" stroke={GREEN} strokeWidth="1.8" markerStart="url(#cv-arr-green)" markerEnd="url(#cv-arr-green)" />
          <Label x={110} y={84} fill={ORANGE}>mean μ</Label>
          <Label x={110} y={42} fill={GREEN}>spread σ</Label>
        </>
      );

    case 'correlation-tilt':
      return (
        <>
          <g transform="translate(56, 46)">
            <circle cx="0" cy="0" r="21" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
            <circle cx="-6" cy="5" r="2" fill={BLUE} />
            <circle cx="7" cy="-4" r="2" fill={BLUE} />
            <circle cx="3" cy="9" r="2" fill={BLUE} />
            <circle cx="-8" cy="-7" r="2" fill={BLUE} />
            <Label x={0} y={35}>ρ = 0 (round)</Label>
          </g>
          <g transform="translate(162, 46)">
            <ellipse cx="0" cy="0" rx="28" ry="10" transform="rotate(-32)" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
            <circle cx="-13" cy="8" r="2" fill={ORANGE} />
            <circle cx="-4" cy="2" r="2" fill={ORANGE} />
            <circle cx="6" cy="-4" r="2" fill={ORANGE} />
            <circle cx="14" cy="-9" r="2" fill={ORANGE} />
            <Label x={0} y={35} fill={ORANGE}>ρ = 0.8 (tilted)</Label>
          </g>
        </>
      );

    case 'mle-vs-map-curves':
      return (
        <>
          <line x1="20" y1="70" x2="200" y2="70" stroke="currentColor" strokeOpacity="0.4" />
          <path d="M90 70 Q155 68 184 18" fill="none" stroke={ORANGE} strokeWidth="2.2" />
          <path d="M52 70 C85 68 106 20 132 20 C156 20 168 62 190 70" fill="none" stroke={BLUE} strokeWidth="2.2" />
          <Label x={174} y={14} fill={ORANGE}>MLE</Label>
          <Label x={122} y={14} fill={BLUE}>MAP (calmer)</Label>
          <Label x={110} y={84}>small data pulls MAP toward prior</Label>
        </>
      );

    case 'surprise-curve':
      return (
        <>
          <line x1="30" y1="70" x2="196" y2="70" stroke="currentColor" strokeOpacity="0.4" />
          <line x1="30" y1="12" x2="30" y2="70" stroke="currentColor" strokeOpacity="0.4" />
          <path d="M36 14 C48 44 82 60 186 68" fill="none" stroke={ORANGE} strokeWidth="2.5" />
          <circle cx="46" cy="30" r="3.5" fill={ORANGE} />
          <circle cx="182" cy="67" r="3.5" fill={GREEN} />
          <Label x={96} y={24} fill={ORANGE}>rare → HUGE surprise</Label>
          <Label x={148} y={56} fill={GREEN}>certain → 0 bits</Label>
          <Label x={114} y={84}>probability p (0 → 1)</Label>
        </>
      );

    case 'entropy-wheel':
      return (
        <>
          <g transform="translate(56, 44)">
            <rect x="-24" y="-12" width="12" height="32" rx="2" fill={GREEN} />
            <rect x="-8" y="14" width="12" height="6" rx="2" fill={GREEN} opacity="0.45" />
            <rect x="8" y="16" width="12" height="4" rx="2" fill={GREEN} opacity="0.3" />
            <Label x={0} y={35} fill={GREEN}>low entropy</Label>
          </g>
          <g transform="translate(162, 44)">
            <rect x="-24" y="-2" width="12" height="22" rx="2" fill={ORANGE} />
            <rect x="-8" y="-2" width="12" height="22" rx="2" fill={ORANGE} />
            <rect x="8" y="-2" width="12" height="22" rx="2" fill={ORANGE} />
            <Label x={0} y={35} fill={ORANGE}>high entropy</Label>
          </g>
        </>
      );

    case 'cross-entropy-bars':
      return (
        <>
          <Label x={58} y={18} fill={GREEN}>Reality p</Label>
          <rect x="34" y="26" width="20" height="40" rx="3" fill={GREEN} opacity="0.82" />
          <rect x="60" y="56" width="20" height="10" rx="3" fill={GREEN} opacity="0.4" />
          <Label x={44} y={78} size={8}>cat</Label>
          <Label x={70} y={78} size={8}>dog</Label>

          <Label x={160} y={18} fill={ORANGE}>Guess q</Label>
          <rect x="136" y="56" width="20" height="10" rx="3" fill={ORANGE} opacity="0.55" />
          <rect x="162" y="26" width="20" height="40" rx="3" fill={ORANGE} opacity="0.85" />
          <Label x={146} y={78} size={8}>cat</Label>
          <Label x={172} y={78} size={8}>dog</Label>

          <line x1="90" y1="44" x2="126" y2="44" stroke="currentColor" strokeDasharray="3 2" strokeWidth="1.4" />
          <Label x={108} y={38} fill={ORANGE} size={8}>big loss</Label>
        </>
      );

    case 'kl-subtraction':
      return (
        <>
          <rect x="22" y="24" width="176" height="22" rx="5" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.4" />
          <rect x="22" y="24" width="96" height="22" rx="5" fill={GREEN} opacity="0.72" />
          <rect x="118" y="24" width="80" height="22" rx="5" fill={ORANGE} opacity="0.82" />
          <Label x={70} y={38} fill="#ffffff" size={9}>H(p) true bits</Label>
          <Label x={158} y={38} fill="#ffffff" size={9}>KL wasted</Label>
          <line x1="22" y1="58" x2="198" y2="58" stroke="currentColor" strokeWidth="1.2" />
          <Label x={110} y={74}>H(p, q) = H(p) + KL(p ‖ q)</Label>
        </>
      );

    case 'kl-asymmetry':
      return (
        <>
          <g transform="translate(56, 46)">
            <path d="M-32 18 Q-16 -22 -4 4 Q8 -22 30 18" fill="none" stroke={GREEN} strokeWidth="2" />
            <path d="M-28 18 Q0 -14 28 18" fill="none" stroke={BLUE} strokeWidth="2" strokeDasharray="3 2" />
            <Label x={0} y={34} fill={BLUE}>KL(p‖q) wide</Label>
          </g>
          <g transform="translate(162, 46)">
            <path d="M-32 18 Q-16 -22 -4 4 Q8 -22 30 18" fill="none" stroke={GREEN} strokeWidth="2" />
            <path d="M-28 18 Q-16 -18 -4 18" fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="3 2" />
            <Label x={0} y={34} fill={ORANGE}>KL(q‖p) 1 peak</Label>
          </g>
        </>
      );

    case 'js-mutual-info':
      return (
        <>
          <circle cx="88" cy="44" r="24" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <circle cx="132" cy="44" r="24" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.6" />
          <Label x={72} y={47} fill={BLUE}>X</Label>
          <Label x={148} y={47} fill={ORANGE}>Y</Label>
          <Label x={110} y={47} fill={GREEN} size={8}>shared</Label>
          <Label x={110} y={82}>overlap = mutual info I(X; Y)</Label>
        </>
      );

    case 'canyon-zigzag':
      return (
        <>
          <ellipse cx="110" cy="46" rx="86" ry="26" fill={BLUE_SOFT} stroke={BLUE} strokeOpacity="0.35" />
          <ellipse cx="110" cy="46" rx="54" ry="15" fill="none" stroke={BLUE} strokeOpacity="0.45" />
          <polyline points="34,30 62,62 94,32 126,60 154,36 174,48" fill="none" stroke={ORANGE} strokeWidth="2.1" />
          <circle cx="176" cy="46" r="4" fill={GREEN} />
          <Label x={110} y={84} fill={ORANGE}>SGD bounces across steep walls</Label>
        </>
      );

    case 'momentum-ball':
      return (
        <>
          <ellipse cx="110" cy="46" rx="86" ry="26" fill={GREEN_SOFT} stroke={GREEN} strokeOpacity="0.35" />
          <path d="M32 34 C72 56 122 40 174 46" fill="none" stroke={GREEN} strokeWidth="2.6" markerEnd="url(#cv-arr-green)" />
          <circle cx="32" cy="34" r="5" fill={ORANGE} />
          <Label x={110} y={84} fill={GREEN}>heavy ball glides smoothly downhill</Label>
        </>
      );

    case 'adaptive-scale':
      return (
        <>
          <Label x={60} y={20} fill={ORANGE}>steep wall (g=10)</Label>
          <rect x="44" y="28" width="32" height="36" rx="3" fill={ORANGE} opacity="0.35" />
          <rect x="44" y="52" width="32" height="12" rx="3" fill={BLUE} />
          <Label x={160} y={20} fill={GREEN}>flat road (g=0.1)</Label>
          <rect x="144" y="56" width="32" height="8" rx="3" fill={GREEN} opacity="0.45" />
          <rect x="144" y="52" width="32" height="12" rx="3" fill={BLUE} />
          <Label x={110} y={82} fill={BLUE}>÷ √v gives both balanced steps</Label>
        </>
      );

    case 'warmup-cosine-curve':
      return (
        <>
          <line x1="22" y1="68" x2="198" y2="68" stroke="currentColor" strokeOpacity="0.4" />
          <path d="M22 68 L56 18 C108 18 144 64 196 66" fill="none" stroke={BLUE} strokeWidth="2.4" />
          <line x1="56" y1="14" x2="56" y2="68" stroke={ORANGE} strokeDasharray="3 2" strokeWidth="1.3" />
          <Label x={40} y={82} fill={ORANGE}>warmup</Label>
          <Label x={132} y={82} fill={BLUE}>cosine cool-down</Label>
        </>
      );

    case 'bias-variance-u':
      return (
        <>
          <path d="M24 20 Q72 64 196 68" fill="none" stroke={BLUE} strokeWidth="1.7" strokeDasharray="3 2" />
          <path d="M24 68 Q144 64 196 20" fill="none" stroke={ORANGE} strokeWidth="1.7" strokeDasharray="3 2" />
          <path d="M24 44 Q110 80 196 42" fill="none" stroke={GREEN} strokeWidth="2.4" />
          <circle cx="110" cy="61" r="4" fill={GREEN} />
          <Label x={46} y={16} fill={BLUE}>bias</Label>
          <Label x={174} y={16} fill={ORANGE}>variance</Label>
          <Label x={110} y={84} fill={GREEN}>sweet spot in the middle</Label>
        </>
      );

    case 'l1-diamond-vs-l2-circle':
      return (
        <>
          <g transform="translate(58, 46)">
            <circle cx="0" cy="0" r="22" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="2" />
            <circle cx="15" cy="-16" r="3.4" fill={ORANGE} />
            <Label x={0} y={36} fill={BLUE}>L2 circle (tiny)</Label>
          </g>
          <g transform="translate(162, 46)">
            <polygon points="0,-24 24,0 0,24 -24,0" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="2" />
            <circle cx="0" cy="-24" r="3.8" fill={ORANGE} />
            <Label x={0} y={36} fill={GREEN}>L1 diamond (zero!)</Label>
          </g>
        </>
      );

    case 'sigmoid-scurve':
      return (
        <>
          <line x1="22" y1="68" x2="198" y2="68" stroke="currentColor" strokeOpacity="0.3" />
          <line x1="22" y1="42" x2="198" y2="42" stroke="currentColor" strokeDasharray="2 3" strokeOpacity="0.4" />
          <path d="M24 66 C82 66 96 18 196 18" fill="none" stroke={BLUE} strokeWidth="2.5" />
          <circle cx="110" cy="42" r="3.6" fill={ORANGE} />
          <Label x={34} y={58}>0%</Label>
          <Label x={182} y={14} fill={BLUE}>100%</Label>
          <Label x={110} y={82}>squashes any score into 0 → 1</Label>
        </>
      );

    case 'margin-street':
      return (
        <>
          <line x1="34" y1="74" x2="160" y2="12" stroke={GREEN} strokeWidth="1.2" strokeDasharray="4 3" />
          <line x1="50" y1="80" x2="176" y2="18" stroke={BLUE} strokeWidth="2.2" />
          <line x1="66" y1="86" x2="192" y2="24" stroke={GREEN} strokeWidth="1.2" strokeDasharray="4 3" />
          <circle cx="62" cy="46" r="4" fill={BLUE} />
          <circle cx="46" cy="30" r="4" fill={BLUE} />
          <circle cx="144" cy="54" r="4" fill={ORANGE} />
          <circle cx="164" cy="68" r="4" fill={ORANGE} />
          <Label x={122} y={15} fill={GREEN}>widest safe street</Label>
        </>
      );

    case 'tree-split-cut':
      return (
        <>
          <rect x="30" y="16" width="160" height="54" rx="4" fill={BLUE_SOFT} stroke="currentColor" strokeOpacity="0.35" />
          <rect x="30" y="16" width="76" height="54" rx="4" fill={ORANGE_SOFT} />
          <line x1="106" y1="16" x2="106" y2="70" stroke={ORANGE} strokeWidth="2.2" />
          <circle cx="52" cy="32" r="3.5" fill={ORANGE} />
          <circle cx="78" cy="52" r="3.5" fill={ORANGE} />
          <circle cx="140" cy="30" r="3.5" fill={BLUE} />
          <circle cx="162" cy="50" r="3.5" fill={BLUE} />
          <Label x={110} y={84}>one clean yes/no cut lowers chaos</Label>
        </>
      );

    case 'boosting-residuals':
      return (
        <>
          <g transform="translate(36, 42)">
            <rect x="-18" y="-18" width="36" height="36" rx="5" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
            <Label x={0} y={4} fill={BLUE}>tree 1</Label>
          </g>
          <Label x={68} y={45} size={13}>+</Label>
          <g transform="translate(106, 42)">
            <rect x="-24" y="-18" width="48" height="36" rx="5" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.4" />
            <Label x={0} y={4} fill={ORANGE}>fix error</Label>
          </g>
          <Label x={144} y={45} size={13}>+</Label>
          <g transform="translate(182, 42)">
            <rect x="-24" y="-18" width="48" height="36" rx="5" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.4" />
            <Label x={0} y={4} fill={GREEN}>fix left</Label>
          </g>
          <Label x={110} y={82}>each new tree chases leftover mistakes</Label>
        </>
      );

    case 'pca-shadow-line':
      return (
        <>
          <line x1="28" y1="68" x2="192" y2="18" stroke={BLUE} strokeWidth="2.2" />
          <circle cx="62" cy="40" r="3.2" fill={ORANGE} />
          <circle cx="96" cy="58" r="3.2" fill={ORANGE} />
          <circle cx="132" cy="22" r="3.2" fill={ORANGE} />
          <circle cx="164" cy="40" r="3.2" fill={ORANGE} />
          <line x1="62" y1="40" x2="67" y2="56" stroke={GREEN} strokeDasharray="2 2" />
          <line x1="132" y1="22" x2="137" y2="35" stroke={GREEN} strokeDasharray="2 2" />
          <Label x={110} y={84} fill={BLUE}>flatten points onto best spread line</Label>
        </>
      );

    case 'relu-hinges':
      return (
        <>
          <line x1="26" y1="66" x2="194" y2="66" stroke="currentColor" strokeOpacity="0.35" />
          <polyline points="26,66 106,66 184,18" fill="none" stroke={BLUE} strokeWidth="2.8" />
          <circle cx="106" cy="66" r="4" fill={ORANGE} />
          <Label x={66} y={56}>flat (0)</Label>
          <Label x={156} y={32} fill={BLUE}>slope 1</Label>
          <Label x={110} y={82}>stack hinges to bend into any curve</Label>
        </>
      );

    case 'norm-axes':
      return (
        <>
          <g transform="translate(56, 44)">
            <rect x="-26" y="-22" width="14" height="44" rx="2" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
            <rect x="-7" y="-22" width="14" height="44" rx="2" fill="none" stroke="currentColor" strokeOpacity="0.3" />
            <rect x="12" y="-22" width="14" height="44" rx="2" fill="none" stroke="currentColor" strokeOpacity="0.3" />
            <Label x={0} y={36} fill={BLUE}>BatchNorm</Label>
          </g>
          <g transform="translate(162, 44)">
            <rect x="-26" y="-22" width="52" height="14" rx="2" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
            <rect x="-26" y="-4" width="52" height="14" rx="2" fill="none" stroke="currentColor" strokeOpacity="0.3" />
            <rect x="-26" y="14" width="52" height="10" rx="2" fill="none" stroke="currentColor" strokeOpacity="0.3" />
            <Label x={0} y={36} fill={ORANGE}>LayerNorm</Label>
          </g>
        </>
      );

    case 'conv-sliding':
      return (
        <>
          <g transform="translate(42, 16)">
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={c * 14}
                  y={r * 14}
                  width="13"
                  height="13"
                  fill={r < 2 && c < 2 ? ORANGE_SOFT : 'none'}
                  stroke="currentColor"
                  strokeOpacity="0.35"
                />
              ))
            )}
            <rect x="0" y="0" width="27" height="27" fill="none" stroke={ORANGE} strokeWidth="2.2" />
          </g>
          <line x1="106" y1="44" x2="132" y2="44" stroke={BLUE} strokeWidth="2" markerEnd="url(#cv-arr-blue)" />
          <g transform="translate(142, 22)">
            <rect x="0" y="0" width="42" height="42" rx="4" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
            <Label x={21} y={24} fill={BLUE}>map</Label>
          </g>
          <Label x={110} y={84}>tiny stamp slides across the image</Label>
        </>
      );

    case 'skip-highway':
      return (
        <>
          <rect x="74" y="42" width="72" height="24" rx="6" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
          <Label x={110} y={57} fill={ORANGE}>layer F(x)</Label>
          <path d="M24 54 L72 54" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#cv-arr-ink)" />
          <path d="M40 54 L40 22 L172 22 L172 48" fill="none" stroke={GREEN} strokeWidth="2.4" markerEnd="url(#cv-arr-green)" />
          <circle cx="172" cy="54" r="9" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.6" />
          <Label x={172} y={57} fill={GREEN} size={11}>+</Label>
          <Label x={106} y={14} fill={GREEN}>direct skip highway (+x)</Label>
          <Label x={110} y={82}>output = x + F(x)</Label>
        </>
      );

    case 'lstm-conveyor':
      return (
        <>
          <line x1="22" y1="26" x2="196" y2="26" stroke={GREEN} strokeWidth="3.2" markerEnd="url(#cv-arr-green)" />
          <Label x={110} y={14} fill={GREEN}>long-term memory belt</Label>
          <rect x="52" y="42" width="34" height="24" rx="4" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.4" />
          <rect x="94" y="42" width="34" height="24" rx="4" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
          <rect x="136" y="42" width="34" height="24" rx="4" fill={AMBER_SOFT} stroke={AMBER} strokeWidth="1.4" />
          <Label x={69} y={57} fill={ORANGE} size={8}>forget</Label>
          <Label x={111} y={57} fill={BLUE} size={8}>write</Label>
          <Label x={153} y={57} fill={AMBER} size={8}>read</Label>
          <Label x={110} y={82}>three gates control what stays</Label>
        </>
      );

    case 'qkv-library':
      return (
        <>
          <rect x="20" y="24" width="46" height="32" rx="6" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <Label x={43} y={40} fill={BLUE}>Q</Label>
          <Label x={43} y={51} size={7}>question</Label>
          <line x1="66" y1="40" x2="86" y2="40" stroke="currentColor" markerEnd="url(#cv-arr-ink)" />
          <rect x="88" y="24" width="46" height="32" rx="6" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
          <Label x={111} y={40} fill={ORANGE}>K</Label>
          <Label x={111} y={51} size={7}>label</Label>
          <line x1="134" y1="40" x2="154" y2="40" stroke="currentColor" markerEnd="url(#cv-arr-ink)" />
          <rect x="156" y="24" width="46" height="32" rx="6" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.5" />
          <Label x={179} y={40} fill={GREEN}>V</Label>
          <Label x={179} y={51} size={7}>content</Label>
          <Label x={110} y={80}>match Q to K, then blend V</Label>
        </>
      );

    case 'vit-tiles':
      return (
        <>
          <g transform="translate(24, 20)">
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={c * 16} y={r * 16} width="14" height="14" rx="2" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.2" />
              ))
            )}
          </g>
          <line x1="80" y1="44" x2="104" y2="44" stroke="currentColor" markerEnd="url(#cv-arr-ink)" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={112 + i * 18} y="32" width="14" height="24" rx="3" fill={i === 0 ? ORANGE_SOFT : GREEN_SOFT} stroke={i === 0 ? ORANGE : GREEN} strokeWidth="1.3" />
          ))}
          <Label x={110} y={82}>chop image into patch tokens</Label>
        </>
      );

    case 'swin-shift':
      return (
        <>
          <g transform="translate(26, 18)">
            <rect x="0" y="0" width="24" height="24" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
            <rect x="24" y="0" width="24" height="24" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
            <rect x="0" y="24" width="24" height="24" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
            <rect x="24" y="24" width="24" height="24" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
            <Label x={24} y={62}>W-MSA</Label>
          </g>
          <line x1="88" y1="42" x2="122" y2="42" stroke={ORANGE} strokeWidth="2" markerEnd="url(#cv-arr-orange)" />
          <Label x={105} y={32} fill={ORANGE} size={8}>shift</Label>
          <g transform="translate(134, 18)">
            <rect x="0" y="0" width="48" height="48" fill="none" stroke="currentColor" strokeOpacity="0.3" />
            <rect x="12" y="12" width="24" height="24" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.8" />
            <Label x={24} y={62} fill={ORANGE}>bridges edges</Label>
          </g>
        </>
      );

    case 'vae-reparam':
      return (
        <>
          <rect x="18" y="28" width="44" height="28" rx="6" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
          <Label x={40} y={45} fill={BLUE}>μ, σ</Label>
          <line x1="62" y1="42" x2="88" y2="42" stroke="currentColor" markerEnd="url(#cv-arr-ink)" />
          <rect x="90" y="28" width="60" height="28" rx="6" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.5" />
          <Label x={120} y={45} fill={GREEN}>μ + σ·ε</Label>
          <line x1="150" y1="42" x2="174" y2="42" stroke="currentColor" markerEnd="url(#cv-arr-ink)" />
          <circle cx="188" cy="42" r="12" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
          <Label x={188} y={45} fill={ORANGE}>z</Label>
          <Label x={110} y={80}>keep randomness outside (ε)</Label>
        </>
      );

    case 'diffusion-denoise':
      return (
        <>
          <circle cx="38" cy="42" r="16" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.8" />
          <Label x={38} y={72} fill={BLUE}>clean</Label>
          <line x1="60" y1="42" x2="90" y2="42" stroke={ORANGE} strokeWidth="1.8" markerEnd="url(#cv-arr-orange)" />
          <circle cx="110" cy="42" r="16" fill={AMBER_SOFT} stroke={AMBER} strokeDasharray="3 2" strokeWidth="1.6" />
          <Label x={110} y={72} fill={AMBER}>blurry</Label>
          <line x1="132" y1="42" x2="162" y2="42" stroke={GREEN} strokeWidth="1.8" markerEnd="url(#cv-arr-green)" />
          <circle cx="182" cy="42" r="16" fill="none" stroke="currentColor" strokeDasharray="1.5 2" strokeWidth="1.5" />
          <circle cx="177" cy="37" r="1.5" fill={ORANGE} />
          <circle cx="186" cy="46" r="1.5" fill={BLUE} />
          <circle cx="181" cy="40" r="1.5" fill={GREEN} />
          <Label x={182} y={72}>static</Label>
          <Label x={110} y={14}>learn to walk backward ←</Label>
        </>
      );

    case 'cfg-steer':
      return (
        <>
          <line x1="36" y1="62" x2="108" y2="40" stroke="currentColor" strokeWidth="1.8" markerEnd="url(#cv-arr-ink)" />
          <line x1="36" y1="62" x2="152" y2="30" stroke={BLUE} strokeWidth="2.2" markerEnd="url(#cv-arr-blue)" />
          <line x1="108" y1="40" x2="188" y2="16" stroke={ORANGE} strokeDasharray="4 2" strokeWidth="2.2" markerEnd="url(#cv-arr-orange)" />
          <Label x={92} y={62}>uncond</Label>
          <Label x={162} y={44} fill={ORANGE}>stronger prompt</Label>
          <Label x={110} y={84}>scale w pushes further along prompt</Label>
        </>
      );

    case 'straight-vs-curved':
      return (
        <>
          <circle cx="34" cy="52" r="6" fill={ORANGE} />
          <circle cx="186" cy="28" r="6" fill={GREEN} />
          <path d="M40 50 C70 10 130 82 180 30" fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="4 2" />
          <line x1="40" y1="51" x2="178" y2="29" stroke={BLUE} strokeWidth="2.6" markerEnd="url(#cv-arr-blue)" />
          <Label x={84} y={24} fill={ORANGE}>curved (many steps)</Label>
          <Label x={122} y={76} fill={BLUE}>straight flow (few steps)</Label>
        </>
      );

    case 'one-step-jump':
      return (
        <>
          <circle cx="34" cy="46" r="10" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.8" />
          <path d="M48 40 C86 14 134 14 174 40" fill="none" stroke={BLUE} strokeWidth="2.6" markerEnd="url(#cv-arr-blue)" />
          <circle cx="186" cy="46" r="10" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.8" />
          <Label x={110} y={18} fill={BLUE}>average velocity: 1 big jump</Label>
          <Label x={34} y={72}>noise</Label>
          <Label x={186} y={72} fill={GREEN}>image</Label>
        </>
      );

    case 'mask-unmask':
      return (
        <>
          {['The', '[?]', 'sat', '[?]'].map((tok, i) => (
            <rect key={i} x={24 + i * 44} y="24" width="38" height="24" rx="4" fill={tok === '[?]' ? ORANGE_SOFT : BLUE_SOFT} stroke={tok === '[?]' ? ORANGE : BLUE} strokeWidth="1.4" />
          ))}
          {['The', '[?]', 'sat', '[?]'].map((tok, i) => (
            <Label key={i} x={43 + i * 44} y={39} fill={tok === '[?]' ? ORANGE : BLUE} size={9}>{tok}</Label>
          ))}
          <Label x={110} y={72}>unmask the surest blanks first</Label>
        </>
      );

    case 'lora-skinny':
      return (
        <>
          <rect x="26" y="18" width="46" height="48" rx="4" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
          <Label x={49} y={45}>frozen W</Label>
          <Label x={90} y={45} size={13}>+</Label>
          <rect x="110" y="18" width="14" height="48" rx="3" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.6" />
          <Label x={135} y={45} size={11}>×</Label>
          <rect x="146" y="34" width="48" height="14" rx="3" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.6" />
          <Label x={110} y={82} fill={BLUE}>train two skinny matrices A · B</Label>
        </>
      );

    case 'ssm-valve':
      return (
        <>
          <rect x="20" y="28" width="42" height="26" rx="5" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.4" />
          <Label x={41} y={44} fill={BLUE}>token x</Label>
          <line x1="62" y1="41" x2="86" y2="41" stroke="currentColor" markerEnd="url(#cv-arr-ink)" />
          <rect x="88" y="22" width="54" height="38" rx="6" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.8" />
          <Label x={115} y={39} fill={GREEN}>state h</Label>
          <Label x={115} y={51} size={7}>valve Δ(x)</Label>
          <line x1="142" y1="41" x2="166" y2="41" stroke="currentColor" markerEnd="url(#cv-arr-ink)" />
          <rect x="168" y="28" width="32" height="26" rx="5" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.4" />
          <Label x={184} y={44} fill={ORANGE}>y</Label>
          <Label x={110} y={80}>fixed-size memory, selective gate</Label>
        </>
      );

    case 'ssd-triangle':
      return (
        <>
          <polygon points="34,18 34,68 94,68" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.8" />
          <Label x={58} y={56} fill={BLUE} size={8}>SSD</Label>
          <Label x={110} y={45} size={13}>=</Label>
          <rect x="130" y="22" width="60" height="44" rx="4" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.5" />
          <Label x={160} y={47} fill={GREEN} size={8}>fast tiles</Label>
          <Label x={110} y={84}>SSM = masked linear attention</Label>
        </>
      );

    case 'delta-overwrite':
      return (
        <>
          <rect x="24" y="24" width="54" height="30" rx="5" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
          <Label x={51} y={42} fill={ORANGE}>old fact</Label>
          <line x1="78" y1="39" x2="114" y2="39" stroke={GREEN} strokeWidth="2" markerEnd="url(#cv-arr-green)" />
          <Label x={96} y={28} fill={GREEN} size={8}>edit</Label>
          <rect x="116" y="24" width="80" height="30" rx="5" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <Label x={156} y={42} fill={BLUE}>erase + write</Label>
          <Label x={110} y={76}>surgical overwrite in memory</Label>
        </>
      );

    case 'surprise-memory':
      return (
        <>
          <line x1="22" y1="64" x2="198" y2="64" stroke="currentColor" strokeOpacity="0.35" />
          <path d="M26 58 L70 56 L84 20 L100 56 L150 54 L190 56" fill="none" stroke={ORANGE} strokeWidth="2.3" />
          <circle cx="84" cy="20" r="4.2" fill={ORANGE} />
          <Label x={126} y={24} fill={ORANGE}>surprise spike → save!</Label>
          <Label x={110} y={82}>boring tokens fade away</Label>
        </>
      );

    case 'sparse-blocks':
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={26 + i * 28}
              y="26"
              width="24"
              height="24"
              rx="4"
              fill={i === 1 || i === 4 || i === 5 ? BLUE_SOFT : 'none'}
              stroke={i === 1 || i === 4 || i === 5 ? BLUE : 'currentColor'}
              strokeOpacity={i === 1 || i === 4 || i === 5 ? 1 : 0.25}
              strokeWidth="1.6"
            />
          ))}
          <Label x={110} y={74} fill={BLUE}>attend only to key blocks + local</Label>
        </>
      );

    case 'spline-hills':
      return (
        <>
          <path d="M22 60 C60 12 108 78 148 26 C168 6 184 36 198 44" fill="none" stroke={BLUE} strokeWidth="2.4" />
          <circle cx="62" cy="36" r="4" fill={ORANGE} />
          <circle cx="116" cy="52" r="4" fill={ORANGE} />
          <circle cx="164" cy="20" r="4" fill={ORANGE} />
          <Label x={110} y={82} fill={ORANGE}>drag handles to shape each edge</Label>
        </>
      );

    case 'jepa-latent':
      return (
        <>
          <rect x="20" y="24" width="46" height="30" rx="5" fill={BLUE_SOFT} stroke={BLUE} strokeWidth="1.5" />
          <Label x={43} y={42} fill={BLUE}>idea x</Label>
          <line x1="66" y1="39" x2="94" y2="39" stroke={GREEN} strokeWidth="2" markerEnd="url(#cv-arr-green)" />
          <rect x="96" y="24" width="48" height="30" rx="5" fill={GREEN_SOFT} stroke={GREEN} strokeWidth="1.5" />
          <Label x={120} y={42} fill={GREEN}>predict</Label>
          <line x1="144" y1="39" x2="160" y2="39" stroke={GREEN} strokeWidth="2" />
          <rect x="162" y="24" width="38" height="30" rx="5" fill={ORANGE_SOFT} stroke={ORANGE} strokeWidth="1.5" />
          <Label x={181} y={42} fill={ORANGE}>idea y</Label>
          <Label x={110} y={76}>skip noisy pixels — match meaning</Label>
        </>
      );

    case 'grpo-group':
      return (
        <>
          <rect x="24" y="42" width="34" height="24" rx="3" fill={ORANGE} opacity="0.72" />
          <rect x="66" y="32" width="34" height="34" rx="3" fill={BLUE} opacity="0.6" />
          <rect x="108" y="18" width="34" height="48" rx="3" fill={GREEN} opacity="0.82" />
          <rect x="150" y="48" width="34" height="18" rx="3" fill={ORANGE} opacity="0.55" />
          <line x1="18" y1="38" x2="196" y2="38" stroke="currentColor" strokeDasharray="3 2" strokeWidth="1.4" />
          <Label x={125} y={13} fill={GREEN} size={8}>boost</Label>
          <Label x={41} y={78} fill={ORANGE} size={8}>lower</Label>
          <Label x={132} y={78}>compare answers to group average</Label>
        </>
      );
  }
}
