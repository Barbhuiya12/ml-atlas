import { useMemo, useState } from 'react';
import { jacobiEigenSymmetric } from '../lib/mathEngine';
import { useApp } from '../lib/progressContext';

const CLUSTER_PTS: [number, number][] = [
  [-1.1, -0.8], [-0.9, -0.5], [-1.3, -0.4], [-0.7, -0.9], [-1.0, -0.7],
  [0.9, 0.8], [1.1, 0.5], [0.7, 1.0], [1.2, 0.9], [0.8, 0.6],
  [0.0, 0.1], [-0.2, 0.3], [0.3, -0.1], [0.1, -0.3], [-0.1, 0.0],
];

export function UnsupervisedClusterLab() {
  const [tab, setTab] = useState<'pca' | 'kmeans' | 'em'>('pca');
  const [kIter, setKIter] = useState(2);
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const pca = useMemo(() => {
    const mx = CLUSTER_PTS.reduce((s, p) => s + p[0], 0) / CLUSTER_PTS.length;
    const my = CLUSTER_PTS.reduce((s, p) => s + p[1], 0) / CLUSTER_PTS.length;
    let cxx = 0, cxy = 0, cyy = 0;
    for (const [x, y] of CLUSTER_PTS) {
      cxx += (x - mx) ** 2;
      cxy += (x - mx) * (y - my);
      cyy += (y - my) ** 2;
    }
    const { eigenvalues, eigenvectors } = jacobiEigenSymmetric([
      [cxx / CLUSTER_PTS.length, cxy / CLUSTER_PTS.length],
      [cxy / CLUSTER_PTS.length, cyy / CLUSTER_PTS.length],
    ]);
    const v1: [number, number] = [eigenvectors[0][0], eigenvectors[1][0]];
    const varPct = (eigenvalues[0] / (eigenvalues[0] + eigenvalues[1])) * 100;
    return { mx, my, v1, varPct };
  }, []);

  const km = useMemo(() => {
    let centroids: [number, number][] = [
      [-1.3, 0.9],
      [0.2, -1.0],
      [1.3, 0.1],
    ];
    let assign: number[] = CLUSTER_PTS.map(() => 0);
    for (let it = 0; it <= kIter; it++) {
      assign = CLUSTER_PTS.map(([x, y]) => {
        let best = 0;
        let bd = Infinity;
        centroids.forEach(([cx, cy], cIdx) => {
          const d = (x - cx) ** 2 + (y - cy) ** 2;
          if (d < bd) {
            bd = d;
            best = cIdx;
          }
        });
        return best;
      });
      if (it < kIter) {
        centroids = centroids.map((c, cIdx) => {
          const group = CLUSTER_PTS.filter((_, i) => assign[i] === cIdx);
          if (group.length === 0) return c;
          return [
            group.reduce((s, p) => s + p[0], 0) / group.length,
            group.reduce((s, p) => s + p[1], 0) / group.length,
          ];
        });
      }
    }
    return { centroids, assign };
  }, [kIter]);

  const toPx = (x: number, y: number): [number, number] => [140 + x * 78, 120 - y * 78];
  const palette = ['#1d4ed8', '#ea580c', '#047857'];

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border border-line bg-subtle/70 p-1 dark:border-night-line dark:bg-night-subtle">
        {[
          ['pca', 'PCA (1 Line)'],
          ['kmeans', 'K-Means'],
          ['em', 'GMM-EM (Soft)'],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id as 'pca' | 'kmeans' | 'em')} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium ${tab === id ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light' : 'text-muted'}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="flex justify-center rounded-xl border border-line bg-paper p-2 dark:border-night-line dark:bg-night">
        <svg viewBox="0 0 280 240" className="h-auto w-full max-w-[300px]">
          <line x1={15} y1={120} x2={265} y2={120} stroke={isDark ? '#334155' : '#e6e1d6'} />
          <line x1={140} y1={15} x2={140} y2={225} stroke={isDark ? '#334155' : '#e6e1d6'} />

          {tab === 'pca' && (
            <>
              <line
                x1={toPx(pca.mx - pca.v1[0] * 1.6, pca.my - pca.v1[1] * 1.6)[0]}
                y1={toPx(pca.mx - pca.v1[0] * 1.6, pca.my - pca.v1[1] * 1.6)[1]}
                x2={toPx(pca.mx + pca.v1[0] * 1.6, pca.my + pca.v1[1] * 1.6)[0]}
                y2={toPx(pca.mx + pca.v1[0] * 1.6, pca.my + pca.v1[1] * 1.6)[1]}
                stroke="#1d4ed8"
                strokeWidth={2.2}
              />
              {CLUSTER_PTS.map(([x, y], i) => {
                const t = (x - pca.mx) * pca.v1[0] + (y - pca.my) * pca.v1[1];
                const projX = pca.mx + t * pca.v1[0];
                const projY = pca.my + t * pca.v1[1];
                const [px, py] = toPx(x, y);
                const [qx, qy] = toPx(projX, projY);
                return (
                  <g key={i}>
                    <line x1={px} y1={py} x2={qx} y2={qy} stroke="#ea580c" strokeOpacity={0.5} strokeDasharray="2 2" />
                    <circle cx={px} cy={py} r={4.5} fill="#047857" />
                    <circle cx={qx} cy={qy} r={2.8} fill="#1d4ed8" />
                  </g>
                );
              })}
            </>
          )}

          {(tab === 'kmeans' || tab === 'em') && (
            <>
              {tab === 'em' &&
                km.centroids.map(([cx, cy], idx) => {
                  const [px, py] = toPx(cx, cy);
                  return (
                    <circle
                      key={idx}
                      cx={px}
                      cy={py}
                      r={44}
                      fill={palette[idx]}
                      fillOpacity={0.12}
                      stroke={palette[idx]}
                      strokeDasharray="4 3"
                    />
                  );
                })}
              {CLUSTER_PTS.map(([x, y], i) => {
                const [px, py] = toPx(x, y);
                return <circle key={i} cx={px} cy={py} r={5} fill={palette[km.assign[i]]} stroke="#fff" strokeWidth={1.2} />;
              })}
              {km.centroids.map(([cx, cy], idx) => {
                const [px, py] = toPx(cx, cy);
                return <rect key={idx} x={px - 6} y={py - 6} width={12} height={12} rx={3} fill={palette[idx]} stroke="#fff" strokeWidth={2} />;
              })}
            </>
          )}
        </svg>
      </div>

      {tab === 'pca' ? (
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          PCA draws the single best line keeping <strong>{pca.varPct.toFixed(1)}%</strong> of the spread! Notice the short orange error shadows.
        </div>
      ) : (
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setKIter((s) => (s >= 4 ? 0 : s + 1))} className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white dark:bg-blue-600">
              Next step ({kIter}/4)
            </button>
            <span className="text-muted">
              {tab === 'kmeans' ? 'Hard colors: each dot picks its nearest center.' : 'Soft ovals (EM): dots share % membership across bell curves.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
