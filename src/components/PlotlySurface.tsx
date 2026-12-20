import type Plotly from 'plotly.js';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/progressContext';

export interface PlotlySurfaceProps {
  x: number[];
  y: number[];
  z: number[][];
  marker?: { x: number; y: number; z: number; label?: string };
  title?: string;
  height?: number;
}

/**
 * Dynamically loads plotly.js-dist-min on demand so the initial bundle stays small.
 */
export function PlotlySurface({
  x,
  y,
  z,
  marker,
  title = 'Loss Surface',
  height = 340,
}: PlotlySurfaceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme } = useApp();

  useEffect(() => {
    let active = true;
    let plotlyRef: typeof import('plotly.js-dist-min') | null = null;
    const el = containerRef.current;
    if (!el) return;

    (async () => {
      try {
        const mod = await import('plotly.js-dist-min');
        plotlyRef = (mod as unknown as { default?: typeof mod }).default ?? mod;
        if (!active || !containerRef.current) return;

        const isDark = theme === 'dark';
        const traces: Plotly.Data[] = [
          {
            type: 'surface',
            x,
            y,
            z,
            colorscale: isDark ? 'Viridis' : 'Portland',
            opacity: 0.88,
            showscale: false,
            contours: {
              z: { show: true, usecolormap: true, highlightcolor: '#6366f1', project: { z: true } },
            },
          } as Plotly.Data,
        ];

        if (marker) {
          traces.push({
            type: 'scatter3d',
            mode: 'markers',
            x: [marker.x],
            y: [marker.y],
            z: [marker.z],
            marker: { size: 6, color: '#f43f5e', line: { color: '#ffffff', width: 1.5 } },
            name: marker.label ?? 'w',
          } as Plotly.Data);
        }

        const layout: Partial<Plotly.Layout> = {
          title: {
            text: title,
            font: { size: 12, color: isDark ? '#cbd5e1' : '#334155', family: 'Inter, sans-serif' },
          },
          autosize: true,
          height,
          margin: { l: 0, r: 0, b: 0, t: 32 },
          paper_bgcolor: isDark ? '#111827' : '#ffffff',
          plot_bgcolor: isDark ? '#111827' : '#ffffff',
          scene: {
            xaxis: {
              title: { text: 'w1' },
              color: isDark ? '#94a3b8' : '#475569',
              gridcolor: isDark ? '#243045' : '#e2e8f0',
            },
            yaxis: {
              title: { text: 'w2' },
              color: isDark ? '#94a3b8' : '#475569',
              gridcolor: isDark ? '#243045' : '#e2e8f0',
            },
            zaxis: {
              title: { text: 'f(w)' },
              color: isDark ? '#94a3b8' : '#475569',
              gridcolor: isDark ? '#243045' : '#e2e8f0',
            },
            camera: { eye: { x: 1.5, y: 1.5, z: 1.2 } },
          },
        };

        await plotlyRef.react(containerRef.current, traces, layout, {
          displayModeBar: false,
          responsive: true,
        });
        if (active) setLoading(false);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load 3D renderer');
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
      if (plotlyRef && el) {
        try {
          plotlyRef.purge(el);
        } catch {
          // Ignore cleanup errors.
        }
      }
    };
  }, [x, y, z, marker, title, height, theme]);

  if (error) {
    return (
      <div className="flex h-[240px] items-center justify-center rounded-xl border border-line bg-subtle/40 text-xs text-muted dark:border-night-line dark:bg-night-subtle">
        {error}
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-surface dark:border-night-line dark:bg-night-surface">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/80 text-xs text-muted dark:bg-night-surface/80">
          Loading 3D surface engine…
        </div>
      )}
      <div ref={containerRef} style={{ height }} className="w-full" />
    </div>
  );
}
