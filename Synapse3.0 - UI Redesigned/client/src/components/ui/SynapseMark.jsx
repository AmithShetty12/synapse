/**
 * The Synapse signature motif: a central node firing along three synapses to
 * smaller nodes. Reused deliberately in exactly three places — the logo
 * (static), the loading spinner (pulsing), and empty-state illustrations
 * (larger, muted) — rather than scattered around as generic decoration.
 */
export function SynapseMark({ size = 28, pulse = false, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      role="img"
      aria-label="Synapse"
    >
      <g stroke="var(--color-violet)" strokeWidth="1.6" strokeLinecap="round">
        <line x1="20" y1="20" x2="8" y2="10" />
        <line x1="20" y1="20" x2="32" y2="11" />
        <line x1="20" y1="20" x2="12" y2="32" />
        <line x1="20" y1="20" x2="30" y2="30" />
      </g>
      <circle cx="20" cy="20" r="5.5" fill="var(--color-violet)">
        {pulse && (
          <animate attributeName="r" values="5.5;7;5.5" dur="1.6s" repeatCount="indefinite" />
        )}
      </circle>
      <circle cx="8" cy="10" r="2.6" fill="var(--color-teal)" />
      <circle cx="32" cy="11" r="2.2" fill="var(--color-coral)" />
      <circle cx="12" cy="32" r="2.2" fill="var(--color-coral)" />
      <circle cx="30" cy="30" r="2.6" fill="var(--color-teal)" />
      {pulse && (
        <circle cx="20" cy="20" r="5.5" fill="none" stroke="var(--color-violet)" strokeWidth="1.2" opacity="0.6">
          <animate attributeName="r" values="5.5;16;5.5" dur="1.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0;0.6" dur="1.6s" repeatCount="indefinite" />
        </circle>
      )}
    </svg>
  );
}
