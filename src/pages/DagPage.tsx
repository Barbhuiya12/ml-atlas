import * as d3 from 'd3';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/progressContext';
import { CATALOG, STAGE_INFO } from '../lib/registry';
import type { StageNumber } from '../types/module';

interface NodePos {
  id: string;
  slug: string;
  label: string;
  stage: StageNumber;
  x: number;
  y: number;
  hasLab: boolean;
  year: number;
}

interface EdgeItem {
  source: NodePos;
  target: NodePos;
}

export function DagPage() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const navigate = useNavigate();
  const { theme } = useApp();
  const [edgeKind, setEdgeKind] = useState<'prereq' | 'lineage'>('prereq');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { nodes, edges, width, height } = useMemo(() => {
    const colWidth = 220;
    const rowHeight = 66;
    const padX = 95;
    const padY = 64;

    const byStage = new Map<StageNumber, typeof CATALOG>();
    for (const st of [0, 1, 2, 3, 4, 5, 6] as StageNumber[]) {
      byStage.set(
        st,
        CATALOG.filter((m) => m.stage === st)
      );
    }

    const maxRows = Math.max(...Array.from(byStage.values()).map((arr) => arr.length));
    const width = padX * 2 + 6 * colWidth + 140;
    const height = padY * 2 + maxRows * rowHeight;

    const nodeList: NodePos[] = [];
    for (const [st, items] of byStage.entries()) {
      const colHeight = items.length * rowHeight;
      const offsetY = (maxRows * rowHeight - colHeight) / 2;
      items.forEach((item, idx) => {
        nodeList.push({
          id: item.id,
          slug: item.slug,
          label: item.shortTitle,
          stage: st,
          x: padX + st * colWidth,
          y: padY + offsetY + idx * rowHeight + 24,
          hasLab: item.hasInteractiveLab,
          year: item.year,
        });
      });
    }

    const map = new Map(nodeList.map((n) => [n.id, n]));
    const edgeList: EdgeItem[] = [];
    for (const item of CATALOG) {
      const target = map.get(item.id);
      if (!target) continue;
      const refs = edgeKind === 'prereq' ? item.prerequisites : item.lineageParentIds;
      for (const refId of refs) {
        const source = map.get(refId);
        if (source) edgeList.push({ source, target });
      }
    }

    return { nodes: nodeList, edges: edgeList, width, height };
  }, [edgeKind]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const sel = d3.select(svg);
    const g = sel.select<SVGGElement>('g.zoom-layer');
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.45, 2.2])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });
    sel.call(zoom);
    return () => {
      sel.on('.zoom', null);
    };
  }, []);

  const related = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set<string>([hoveredId]);
    for (const e of edges) {
      if (e.source.id === hoveredId) set.add(e.target.id);
      if (e.target.id === hoveredId) set.add(e.source.id);
    }
    return set;
  }, [hoveredId, edges]);

  const isDark = theme === 'dark';

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink dark:text-slate-50 sm:text-3xl">
            Prerequisite &amp; Paper Lineage DAG
          </h1>
          <p className="mt-1 text-sm text-muted dark:text-slate-400">
            Scroll to zoom, drag to pan, hover any node to highlight its direct neighborhood, or
            click to open the module.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-line bg-subtle/60 p-1 text-xs dark:border-night-line dark:bg-night-subtle">
          <button
            type="button"
            onClick={() => setEdgeKind('prereq')}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              edgeKind === 'prereq'
                ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
                : 'text-muted hover:text-ink dark:text-slate-400'
            }`}
          >
            Prerequisites
          </button>
          <button
            type="button"
            onClick={() => setEdgeKind('lineage')}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              edgeKind === 'lineage'
                ? 'bg-surface text-accent shadow-xs dark:bg-night-surface dark:text-accent-light'
                : 'text-muted hover:text-ink dark:text-slate-400'
            }`}
          >
            Paper Lineage
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm dark:border-night-line dark:bg-night-surface">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="h-[68vh] min-h-[460px] w-full cursor-grab active:cursor-grabbing"
        >
          <defs>
            <marker
              id="dag-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={isDark ? '#64748b' : '#94a3b8'} />
            </marker>
          </defs>
          <g className="zoom-layer">
            {/* Stage headers */}
            {([0, 1, 2, 3, 4, 5, 6] as StageNumber[]).map((st) => {
              const info = STAGE_INFO[st];
              const x = 95 + st * 220;
              return (
                <g key={st}>
                  <text
                    x={x + 80}
                    y={30}
                    textAnchor="middle"
                    fill={info.color}
                    fontSize={12}
                    fontWeight={700}
                    fontFamily="Inter, sans-serif"
                  >
                    Stage {st}: {info.shortLabel}
                  </text>
                  <line
                    x1={x + 80}
                    y1={42}
                    x2={x + 80}
                    y2={height - 20}
                    stroke={isDark ? '#1e293b' : '#f1efe9'}
                    strokeDasharray="4 6"
                  />
                </g>
              );
            })}

            {/* Edges */}
            {edges.map((e, idx) => {
              const x1 = e.source.x + 162;
              const y1 = e.source.y;
              const x2 = e.target.x - 4;
              const y2 = e.target.y;
              const mx = (x1 + x2) / 2;
              const isHighlighted =
                !related || (related.has(e.source.id) && related.has(e.target.id));
              const isDirect =
                hoveredId && (e.source.id === hoveredId || e.target.id === hoveredId);
              return (
                <path
                  key={`${e.source.id}-${e.target.id}-${idx}`}
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={
                    isDirect
                      ? '#6366f1'
                      : isDark
                      ? '#475569'
                      : '#cbd5e1'
                  }
                  strokeWidth={isDirect ? 2.2 : 1.25}
                  strokeOpacity={isHighlighted ? (isDirect ? 0.95 : 0.65) : 0.12}
                  markerEnd="url(#dag-arrow)"
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const color = STAGE_INFO[node.stage].color;
              const dim = related && !related.has(node.id);
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y - 21})`}
                  opacity={dim ? 0.22 : 1}
                  className="cursor-pointer transition-opacity"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => navigate(`/algo/${node.slug}`)}
                >
                  <rect
                    width={162}
                    height={42}
                    rx={10}
                    fill={isDark ? '#111827' : '#ffffff'}
                    stroke={node.hasLab ? color : isDark ? '#334155' : '#d4d0c5'}
                    strokeWidth={node.hasLab ? 2 : 1.2}
                    strokeDasharray={node.hasLab ? undefined : '4 3'}
                  />
                  <circle
                    cx={14}
                    cy={21}
                    r={4}
                    fill={node.hasLab ? '#14b8a6' : isDark ? '#475569' : '#cbd5e1'}
                  />
                  <text
                    x={25}
                    y={19}
                    fontSize={11}
                    fontWeight={600}
                    fill={isDark ? '#f1f5f9' : '#18181b'}
                    fontFamily="Inter, sans-serif"
                  >
                    {node.label.length > 20 ? `${node.label.slice(0, 19)}…` : node.label}
                  </text>
                  <text
                    x={25}
                    y={33}
                    fontSize={9.5}
                    fill={isDark ? '#94a3b8' : '#71717a'}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.year} · {node.hasLab ? 'LIVE' : 'QUEUED'}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
