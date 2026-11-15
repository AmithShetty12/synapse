import { forwardRef, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

function readCssColor(varName, fallback) {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return value || fallback;
}

function nodeRadius(node) {
  const base = 4.5;
  const citations = node.citationCount || 0;
  return base + Math.min(10, Math.sqrt(citations) * 0.55);
}

/**
 * Shared force-directed graph canvas used by both the full Graph Explorer
 * and the mini collection-scoped graph. Encodes: fill = saved vs. outline =
 * stub, radius = citation count, opacity = recency (older papers fade), and
 * `mutedIds` dims (never removes) nodes that don't match active filters so
 * the layout stays stable while filtering.
 */
export const GraphCanvas = forwardRef(function GraphCanvas(
  { nodes, edges, onNodeClick, onLinkClick, mutedIds, focusedId, height = 600, cooldownTicks = 100 },
  ref
) {
  const graphData = useMemo(() => {
    const years = nodes.map((n) => n.year).filter(Boolean);
    const minYear = years.length ? Math.min(...years) : null;
    const maxYear = years.length ? Math.max(...years) : null;
    return {
      nodes: nodes.map((n) => ({
        ...n,
        __recency:
          n.year && minYear !== null && maxYear !== minYear ? (n.year - minYear) / (maxYear - minYear) : 1,
      })),
      links: edges.map((e) => ({ ...e, source: e.source, target: e.target })),
    };
  }, [nodes, edges]);

  return (
    <ForceGraph2D
      ref={ref}
      graphData={graphData}
      height={height}
      cooldownTicks={cooldownTicks}
      linkDirectionalArrowLength={4}
      linkDirectionalArrowRelPos={1}
      linkCurvature={0.08}
      linkColor={(link) => {
        const muted = mutedIds?.has(link.source?.id ?? link.source) || mutedIds?.has(link.target?.id ?? link.target);
        return muted ? 'rgba(148,155,190,0.12)' : readCssColor('--color-teal', '#2dd4bf') + 'aa';
      }}
      linkWidth={1.1}
      onNodeClick={onNodeClick}
      onLinkClick={onLinkClick}
      nodeLabel={(n) => `${n.title} (${n.year ?? 'n.d.'})`}
      nodeCanvasObject={(node, ctx, globalScale) => {
        const r = nodeRadius(node);
        const muted = mutedIds?.has(node.id);
        const isFocused = focusedId === node.id;
        const violet = readCssColor('--color-violet', '#8b7dff');
        const ink = readCssColor('--color-ink', '#0d1120');
        const opacity = muted ? 0.16 : 0.35 + node.__recency * 0.65;

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
        if (node.isSaved) {
          ctx.fillStyle = violet;
          ctx.fill();
        } else {
          ctx.fillStyle = ink;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = violet;
          ctx.stroke();
        }

        if (isFocused) {
          ctx.globalAlpha = Math.min(1, opacity + 0.3);
          ctx.lineWidth = 2;
          ctx.strokeStyle = readCssColor('--color-coral', '#ff85a6');
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 3, 0, 2 * Math.PI);
          ctx.stroke();
        }

        if (globalScale > 1.6 && !muted) {
          ctx.globalAlpha = Math.min(1, opacity + 0.2);
           ctx.font = `${11 / globalScale}px "DM Sans", sans-serif`;
          ctx.fillStyle = readCssColor('--color-text', '#eceefa');
          ctx.textAlign = 'center';
          ctx.fillText(truncate(node.title, 28), node.x, node.y + r + 10 / globalScale);
        }
        ctx.restore();
      }}
      nodePointerAreaPaint={(node, color, ctx) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius(node) + 2, 0, 2 * Math.PI);
        ctx.fill();
      }}
    />
  );
});

function truncate(str, n) {
  if (!str) return '';
  return str.length > n ? `${str.slice(0, n - 1)}…` : str;
}
