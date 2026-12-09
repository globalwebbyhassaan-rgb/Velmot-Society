/* Velmont Society emblem & rank insignia — original SVG artwork.
   Metallic gold line-work on black enamel, drawn for exclusive use on this site. */

export function Emblem({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 236" className={className} role="img" aria-label="Velmont Society emblem" fill="none">
      <defs>
        <linearGradient id="em-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8a6d2f" />
          <stop offset="35%" stopColor="#e9d189" />
          <stop offset="55%" stopColor="#f7ecc8" />
          <stop offset="75%" stopColor="#c6a15b" />
          <stop offset="100%" stopColor="#7c6224" />
        </linearGradient>
      </defs>
      <g stroke="url(#em-gold)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {/* Crown */}
        <path d="M74 44 L82 24 L94 38 L100 18 L106 38 L118 24 L126 44 Z" fill="rgba(198,161,91,0.10)" />
        <circle cx="82" cy="20" r="3" fill="url(#em-gold)" stroke="none" />
        <circle cx="100" cy="13" r="3.4" fill="url(#em-gold)" stroke="none" />
        <circle cx="118" cy="20" r="3" fill="url(#em-gold)" stroke="none" />
        <path d="M74 50 H126" strokeWidth="2.4" />
        {/* Shield */}
        <path d="M100 62 L152 76 V132 C152 172 130 196 100 208 C70 196 48 172 48 132 V76 Z" fill="rgba(10,9,8,0.65)" />
        <path d="M100 71 L143 82.5 V131 C143 165 125 186 100 197 C75 186 57 165 57 131 V82.5 Z" strokeWidth="1.4" opacity="0.75" />
        {/* Star above the V */}
        <path d="M100 88 l3.4 7 7.6 1 -5.5 5.3 1.3 7.5 -6.8 -3.6 -6.8 3.6 1.3 -7.5 -5.5 -5.3 7.6 -1 Z" fill="url(#em-gold)" stroke="none" />
        {/* Letter V */}
        <path d="M76 118 L100 172 L124 118" strokeWidth="5" />
        <path d="M70 112 H84 M116 112 H130" strokeWidth="3" />
        {/* Laurel branches */}
        <path d="M44 176 C30 158 26 132 32 108" strokeWidth="2.2" />
        <path d="M156 176 C170 158 174 132 168 108" strokeWidth="2.2" />
        <g strokeWidth="2">
          <path d="M38 162 l-12 -3 8 10 Z" fill="rgba(198,161,91,0.25)" />
          <path d="M33 142 l-12 -5 7 11 Z" fill="rgba(198,161,91,0.25)" />
          <path d="M33 121 l-11 -7 5 12 Z" fill="rgba(198,161,91,0.25)" />
          <path d="M162 162 l12 -3 -8 10 Z" fill="rgba(198,161,91,0.25)" />
          <path d="M167 142 l12 -5 -7 11 Z" fill="rgba(198,161,91,0.25)" />
          <path d="M167 121 l11 -7 -5 12 Z" fill="rgba(198,161,91,0.25)" />
        </g>
        {/* Banner */}
        <path d="M52 214 H148 L140 228 H60 Z" fill="rgba(198,161,91,0.10)" strokeWidth="2" />
        <circle cx="82" cy="221" r="2.2" fill="url(#em-gold)" stroke="none" />
        <circle cx="100" cy="221" r="2.6" fill="url(#em-gold)" stroke="none" />
        <circle cx="118" cy="221" r="2.2" fill="url(#em-gold)" stroke="none" />
      </g>
    </svg>
  );
}

/** Official Google "G" logo (brand colours). */
export function GoogleLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google logo">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export type RankId = "aspirant" | "squire" | "knight" | "grandmaster";

const rankMeta: Record<RankId, { numeral: string }> = {
  aspirant: { numeral: "I" },
  squire: { numeral: "II" },
  knight: { numeral: "III" },
  grandmaster: { numeral: "IV" },
};

export function RankBadge({ rank, className = "h-28 w-28" }: { rank: RankId; className?: string }) {
  const gid = `rb-${rank}`;
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={`${rank} rank insignia`} fill="none">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8a6d2f" />
          <stop offset="35%" stopColor="#e9d189" />
          <stop offset="55%" stopColor="#f7ecc8" />
          <stop offset="75%" stopColor="#c6a15b" />
          <stop offset="100%" stopColor="#7c6224" />
        </linearGradient>
        <radialGradient id={`${gid}-enamel`} cx="0.38" cy="0.3" r="0.95">
          <stop offset="0%" stopColor="#221c13" />
          <stop offset="60%" stopColor="#100d09" />
          <stop offset="100%" stopColor="#060505" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill={`url(#${gid}-enamel)`} stroke={`url(#${gid})`} strokeWidth="2.6" />
      <circle cx="60" cy="60" r="49.5" stroke={`url(#${gid})`} strokeWidth="0.9" opacity="0.65" />
      <g stroke={`url(#${gid})`} strokeLinecap="round" strokeLinejoin="round">
        {rank === "aspirant" && (
          <g>
            <path d="M60 30 l5.2 10.6 11.7 1.7 -8.5 8.2 2 11.6 -10.4 -5.5 -10.4 5.5 2 -11.6 -8.5 -8.2 11.7 -1.7 Z" fill="rgba(198,161,91,0.14)" strokeWidth="2.2" />
            <path d="M42 82 L60 72 L78 82" strokeWidth="2.6" />
            <path d="M46 90 L60 82 L74 90" strokeWidth="2" opacity="0.7" />
          </g>
        )}
        {rank === "squire" && (
          <g>
            <path d="M60 26 V78" strokeWidth="3" />
            <path d="M60 26 l-6 10 h12 Z" fill={`url(#${gid})`} stroke="none" />
            <path d="M48 52 H72" strokeWidth="2.6" />
            <circle cx="60" cy="82" r="3" fill={`url(#${gid})`} stroke="none" />
            <path d="M60 40 L80 47 V66 C80 80 71 89 60 94 C49 89 40 80 40 66 V47 Z" strokeWidth="2.2" fill="rgba(198,161,91,0.07)" />
          </g>
        )}
        {rank === "knight" && (
          <g>
            <path d="M38 34 L74 82 M82 34 L46 82" strokeWidth="2.4" opacity="0.9" />
            <path d="M38 34 l-3 -8 M38 34 l8 -3 M82 34 l3 -8 M82 34 l-8 -3" strokeWidth="2" />
            <path d="M60 30 L78 37 V60 C78 76 70 86 60 91 C50 86 42 76 42 60 V37 Z" fill="rgba(10,9,8,0.82)" strokeWidth="2.4" />
            <path d="M60 42 l3.2 6.5 7.2 1 -5.2 5 1.2 7.1 -6.4 -3.4 -6.4 3.4 1.2 -7.1 -5.2 -5 7.2 -1 Z" fill={`url(#${gid})`} stroke="none" />
            <path d="M52 74 H68" strokeWidth="2.2" />
          </g>
        )}
        {rank === "grandmaster" && (
          <g>
            <path d="M42 36 L47 24 L55 32 L60 20 L65 32 L73 24 L78 36 Z" fill="rgba(198,161,91,0.16)" strokeWidth="2.2" />
            <path d="M42 41 H78" strokeWidth="2" />
            <path d="M60 48 L76 54 V72 C76 84 69 91 60 95 C51 91 44 84 44 72 V54 Z" fill="rgba(198,161,91,0.08)" strokeWidth="2.2" />
            <path d="M52 62 L60 78 L68 62" strokeWidth="3" />
            <path d="M33 88 C26 74 26 58 32 46 M87 88 C94 74 94 58 88 46" strokeWidth="2" opacity="0.85" />
            <path d="M31 76 l-8 -2 6 7 Z M32 62 l-8 -4 5 8 Z M89 76 l8 -2 -6 7 Z M88 62 l8 -4 -5 8 Z" fill="rgba(198,161,91,0.3)" strokeWidth="1.4" />
            <circle cx="48" cy="102" r="1.8" fill={`url(#${gid})`} stroke="none" />
            <circle cx="60" cy="104" r="2.2" fill={`url(#${gid})`} stroke="none" />
            <circle cx="72" cy="102" r="1.8" fill={`url(#${gid})`} stroke="none" />
          </g>
        )}
      </g>
      <text x="60" y="113.5" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="8.5" letterSpacing="2.5" fill={`url(#${gid})`}>
        {rankMeta[rank].numeral}
      </text>
    </svg>
  );
}
