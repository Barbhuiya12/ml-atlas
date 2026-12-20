import { useMemo, useState } from 'react';
import { createRng, sampleMultivariateGaussian2D } from '../../lib/mathEngine';
import { useApp } from '../../lib/progressContext';

type LabMode = 'bayes' | 'gaussian' | 'mle-map';

function fmt(n: number, digits = 1): string {
  return (Math.abs(n) < 1e-9 ? 0 : n).toFixed(digits);
}

function logBetaPdf(p: number, a: number, b: number): number {
  const safe = Math.max(1e-4, Math.min(1 - 1e-4, p));
  return (a - 1) * Math.log(safe) + (b - 1) * Math.log(1 - safe);
}

export function Sandbox() {
  const [mode, setMode] = useState<LabMode>('bayes');
  const { theme } = useApp();
  const isDark = theme === 'dark';

  // Bayes state (percentages)
  const [prevalence, setPrevalence] = useState(5); // %
  const [sensitivity, setSensitivity] = useState(90); // %
  const [falseAlarm, setFalseAlarm] = useState(10); // %

  // 2D Gaussian state
  const [sigmaX, setSigmaX] = useState(1.1);
  const [sigmaY, setSigmaY] = useState(0.8);
  const [rho, setRho] = useState(0.65);

  // Coin flip MLE vs MAP state
  const [heads, setHeads] = useState(3);
  const [tails, setTails] = useState(0);
  const [priorAlpha, setPriorAlpha] = useState(3);

  // Bayes counts out of 100 people
  const bayes = useMemo(() => {
    const pH = prevalence / 100;
    const pEGivenH = sensitivity / 100;
    const pEGivenNotH = falseAlarm / 100;
    const tp = pH * pEGivenH * 100;
    const fn = pH * (1 - pEGivenH) * 100;
    const fp = (1 - pH) * pEGivenNotH * 100;
    const tn = (1 - pH) * (1 - pEGivenNotH) * 100;
    const posterior = tp + fp > 0 ? tp / (tp + fp) : 0;

    // Integer cells for 100-dot grid (preserving total = 100)
    const tpCount = Math.round(tp);
    const fnCount = Math.round(fn);
    const fpCount = Math.round(fp);
    const tnCount = Math.max(0, 100 - tpCount - fnCount - fpCount);
    const cells: ('tp' | 'fn' | 'fp' | 'tn')[] = [
      ...Array(tpCount).fill('tp'),
      ...Array(fnCount).fill('fn'),
      ...Array(fpCount).fill('fp'),
      ...Array(tnCount).fill('tn'),
    ].slice(0, 100);
    while (cells.length < 100) cells.push('tn');

    return { tp, fn, fp, tn, posterior, cells, tpCount, fpCount };
  }, [prevalence, sensitivity, falseAlarm]);

  // 2D Gaussian samples & covariance ellipse
  const gauss = useMemo(() => {
    const rng = createRng(2025);
    const cov: [[number, number], [number, number]] = [
      [sigmaX * sigmaX, rho * sigmaX * sigmaY],
      [rho * sigmaX * sigmaY, sigmaY * sigmaY],
    ];
    const samples = Array.from({ length: 140 }, () =>
      sampleMultivariateGaussian2D(rng, [0, 0], cov)
    );
    const ellipsePts = (k: number) => {
      const pts: string[] = [];
      for (let i = 0; i <= 72; i++) {
        const t = (i / 72) * Math.PI * 2;
        const z1 = Math.cos(t) * k;
        const z2 = Math.sin(t) * k;
        const x = sigmaX * z1;
        const y = sigmaY * (rho * z1 + Math.sqrt(Math.max(0, 1 - rho * rho)) * z2);
        const px = 140 + x * 46;
        const py = 140 - y * 46;
        pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      }
      return pts.join(' ');
    };
    return { samples, e1: ellipsePts(1), e2: ellipsePts(2) };
  }, [sigmaX, sigmaY, rho]);

  // Coin curves (MLE likelihood vs Beta MAP posterior)
  const coin = useMemo(() => {
    const total = heads + tails;
    const mle = total > 0 ? heads / total : 0.5;
    const mapDenom = total + 2 * priorAlpha - 2;
    const map = mapDenom > 0 ? (heads + priorAlpha - 1) / mapDenom : 0.5;

    const xs = Array.from({ length: 81 }, (_, i) => i / 80);
    const likeLogs = xs.map((p) => logBetaPdf(p, heads + 1, tails + 1));
    const maxLike = Math.max(...likeLogs);
    const likeVals = likeLogs.map((lv) => Math.exp(lv - maxLike));

    const postLogs = xs.map((p) => logBetaPdf(p, heads + priorAlpha, tails + priorAlpha));
    const maxPost = Math.max(...postLogs);
    const postVals = postLogs.map((lv) => Math.exp(lv - maxPost));

    const toPath = (vals: number[]) =>
      vals
        .map((v, i) => {
          const x = 32 + xs[i] * 276;
          const y = 145 - v * 118;
          return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ');

    return { mle, map, likePath: toPath(likeVals), postPath: toPath(postVals) };
  }, [heads, tails, priorAlpha]);

  const cellColor = (kind: 'tp' | 'fn' | 'fp' | 'tn') => {
    if (kind === 'tp') return '#047857';
    if (kind === 'fp') return '#ea580c';
    if (kind === 'fn') return '#be123c';
    return isDark ? '#334155' : '#e6e1d6';
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
        {(
          [
            ['bayes', "1. Bayes' 100 People"],
            ['gaussian', '2. 2D Bell Curve'],
            ['mle-map', '3. Coin Flip (MLE vs MAP)'],
          ] as [LabMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              mode === id
                ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
                : 'text-muted hover:text-ink dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'bayes' && (
        <>
          <div className="flex justify-center rounded-xl border border-line bg-paper p-4 dark:border-night-line dark:bg-night">
            <div className="grid grid-cols-10 gap-2">
              {bayes.cells.map((kind, idx) => (
                <div
                  key={idx}
                  className="h-5 w-5 rounded-full transition-colors duration-200 sm:h-6 sm:w-6"
                  style={{ backgroundColor: cellColor(kind) }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 text-[11px] text-muted dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-700" /> True match ({fmt(bayes.tp, 1)})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-600" /> False alarm ({fmt(bayes.fp, 1)})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-700" /> Missed ({fmt(bayes.fn, 1)})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-stone-300 dark:bg-slate-600" /> Clear ({fmt(bayes.tn, 1)})
            </span>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            If the test says <strong>Positive</strong>, the real chance it&apos;s true is only{' '}
            <strong className="font-mono text-sm">{fmt(bayes.posterior * 100, 1)}%</strong>{' '}
            ({fmt(bayes.tp, 1)} green ÷ {fmt(bayes.tp + bayes.fp, 1)} total alarms).
            {bayes.posterior < 0.5
              ? ' Most alarms are false alarms because the condition is rare!'
              : ' Because the condition is common or false alarms are low, most positives are real.'}
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-muted dark:text-slate-400">How rare is it? (Base rate)</span>
                <span className="font-mono font-medium">{prevalence}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                value={prevalence}
                onChange={(e) => setPrevalence(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-muted dark:text-slate-400">Test catches real cases (Sensitivity)</span>
                <span className="font-mono font-medium">{sensitivity}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={99}
                value={sensitivity}
                onChange={(e) => setSensitivity(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-muted dark:text-slate-400">False alarm rate (on healthy people)</span>
                <span className="font-mono font-medium">{falseAlarm}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={falseAlarm}
                onChange={(e) => setFalseAlarm(Number(e.target.value))}
                className="w-full accent-orange-600"
              />
            </label>
          </div>
        </>
      )}

      {mode === 'gaussian' && (
        <>
          <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
            <svg viewBox="0 0 280 280" className="h-auto w-full max-w-[300px]">
              <line x1={140} y1={10} x2={140} y2={270} stroke={isDark ? '#334155' : '#e6e1d6'} />
              <line x1={10} y1={140} x2={270} y2={140} stroke={isDark ? '#334155' : '#e6e1d6'} />
              <polygon
                points={gauss.e2}
                fill="#1d4ed8"
                fillOpacity={0.07}
                stroke="#1d4ed8"
                strokeOpacity={0.45}
                strokeDasharray="4 3"
              />
              <polygon
                points={gauss.e1}
                fill="#1d4ed8"
                fillOpacity={0.14}
                stroke="#1d4ed8"
                strokeWidth={1.8}
              />
              {gauss.samples.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={140 + x * 46}
                  cy={140 - y * 46}
                  r={2.8}
                  fill={isDark ? '#60a5fa' : '#1d4ed8'}
                  fillOpacity={0.62}
                />
              ))}
              <circle cx={140} cy={140} r={4} fill="#ea580c" stroke="#fff" strokeWidth={1.2} />
            </svg>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            {Math.abs(rho) < 0.15
              ? 'Zero correlation: knowing X tells you nothing about Y, so the cloud is straight up and down.'
              : rho > 0
              ? 'Positive correlation: when X goes up, Y tends to go up too (tilted upward).'
              : 'Negative correlation: when X goes up, Y tends to go down (tilted downward).'}
            {' '}About 68% of points fall in the inner oval (1σ) and 95% in the outer ring (2σ).
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Spread X (σₓ)</span>
                <span className="font-mono">{fmt(sigmaX, 2)}</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.5}
                step={0.05}
                value={sigmaX}
                onChange={(e) => setSigmaX(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Spread Y (σᵧ)</span>
                <span className="font-mono">{fmt(sigmaY, 2)}</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.5}
                step={0.05}
                value={sigmaY}
                onChange={(e) => setSigmaY(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Tilt (ρ)</span>
                <span className="font-mono">{fmt(rho, 2)}</span>
              </div>
              <input
                type="range"
                min={-0.95}
                max={0.95}
                step={0.05}
                value={rho}
                onChange={(e) => setRho(Number(e.target.value))}
                className="w-full accent-orange-600"
              />
            </label>
          </div>
        </>
      )}

      {mode === 'mle-map' && (
        <>
          <div className="flex justify-center rounded-xl border border-line bg-paper p-3 dark:border-night-line dark:bg-night">
            <svg viewBox="0 0 340 175" className="h-auto w-full max-w-[360px]">
              <line x1={32} y1={145} x2={308} y2={145} stroke={isDark ? '#475569' : '#d6d3d1'} />
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const x = 32 + t * 276;
                return (
                  <g key={t}>
                    <line x1={x} y1={145} x2={x} y2={150} stroke={isDark ? '#475569' : '#a8a29e'} />
                    <text
                      x={x}
                      y={162}
                      textAnchor="middle"
                      fontSize={9}
                      fill={isDark ? '#94a3b8' : '#78716c'}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {Math.round(t * 100)}%
                    </text>
                  </g>
                );
              })}
              {/* MLE Likelihood */}
              <path
                d={coin.likePath}
                fill="none"
                stroke="#ea580c"
                strokeWidth={2.2}
                strokeDasharray="5 3"
              />
              {/* MAP Posterior */}
              <path d={coin.postPath} fill="none" stroke="#1d4ed8" strokeWidth={2.6} />
              {/* Peak markers */}
              <line
                x1={32 + coin.mle * 276}
                y1={22}
                x2={32 + coin.mle * 276}
                y2={145}
                stroke="#ea580c"
                strokeOpacity={0.35}
                strokeDasharray="2 3"
              />
              <line
                x1={32 + coin.map * 276}
                y1={22}
                x2={32 + coin.map * 276}
                y2={145}
                stroke="#1d4ed8"
                strokeOpacity={0.45}
              />
            </svg>
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-xs">
            <span className="font-medium text-orange-700 dark:text-orange-400">
              --- MLE guess (data only): <span className="font-mono">{fmt(coin.mle * 100, 0)}%</span>
            </span>
            <span className="font-medium text-accent dark:text-accent-light">
              ― MAP guess (prior + data): <span className="font-mono">{fmt(coin.map * 100, 0)}%</span>
            </span>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            After {heads} heads and {tails} tails, MLE blindly jumps to{' '}
            <strong>{fmt(coin.mle * 100, 0)}%</strong> heads. MAP remembers your prior belief that
            coins are usually fair, giving a calmer estimate of{' '}
            <strong>{fmt(coin.map * 100, 0)}%</strong>!
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHeads((h) => h + 1)}
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 dark:bg-blue-600"
            >
              + Flip Heads ({heads})
            </button>
            <button
              type="button"
              onClick={() => setTails((t) => t + 1)}
              className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-700"
            >
              + Flip Tails ({tails})
            </button>
            <button
              type="button"
              onClick={() => {
                setHeads(3);
                setTails(0);
              }}
              className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium dark:border-night-line dark:bg-night-subtle"
            >
              Reset
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Prior confidence in a fair coin (α)</span>
              <span className="font-mono">{priorAlpha}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={priorAlpha}
              onChange={(e) => setPriorAlpha(Number(e.target.value))}
              className="w-full accent-blue-700"
            />
          </label>
        </>
      )}
    </div>
  );
}
