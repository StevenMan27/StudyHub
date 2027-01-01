export function Error404Svg() {
  return (
    <svg
      viewBox="0 0 360 240"
      width="320"
      height="213"
      className="mx-auto block max-w-full"
      aria-hidden="true"
    >
      <circle cx="180" cy="120" r="96" fill="var(--svg-soft)" />
      <g className="anim-orbit-cw">
        <circle
          cx="180"
          cy="120"
          r="84"
          fill="none"
          stroke="var(--svg-primary)"
          strokeOpacity="0.32"
          strokeWidth="2"
          strokeDasharray="14 10 4 10"
        />
        <circle cx="264" cy="120" r="6" fill="var(--svg-secondary)" />
        <circle cx="96" cy="120" r="5" fill="var(--svg-primary)" />
      </g>
      <circle
        cx="180"
        cy="120"
        r="58"
        fill="var(--svg-surface)"
        stroke="var(--border-card)"
        strokeWidth="1.5"
      />
      <circle
        cx="180"
        cy="120"
        r="46"
        fill="none"
        stroke="var(--border-divider)"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <g className="anim-needle-scan">
        <polygon points="180,74 190,120 180,129 170,120" fill="var(--svg-primary)" />
        <polygon points="180,166 190,120 180,111 170,120" fill="var(--text-muted)" fillOpacity="0.55" />
        <circle cx="180" cy="120" r="6.5" fill="var(--text-primary)" stroke="var(--bg-surface)" strokeWidth="2" />
      </g>
      <g className="anim-float">
        <rect
          x="30"
          y="58"
          width="66"
          height="28"
          rx="14"
          fill="var(--svg-surface)"
          stroke="var(--svg-primary)"
          strokeOpacity="0.38"
        />
        <text
          x="63"
          y="76"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="700"
          fill="var(--svg-primary)"
        >
          /week
        </text>
      </g>
      <g className="anim-float-delay">
        <rect
          x="266"
          y="156"
          width="64"
          height="28"
          rx="14"
          fill="var(--svg-surface)"
          stroke="var(--svg-secondary)"
          strokeOpacity="0.6"
        />
        <text
          x="298"
          y="174"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="700"
          fill="var(--text-primary)"
        >
          ? 404
        </text>
      </g>
    </svg>
  );
}

export function ErrorCrashSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      width="320"
      height="213"
      className="mx-auto block max-w-full"
      aria-hidden="true"
    >
      <path
        d="M 30 120 H 112 M 248 120 H 330 M 180 22 V 62 M 180 178 V 218"
        stroke="var(--border-card)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        className="anim-trace"
        d="M 30 120 H 112 M 248 120 H 330"
        stroke="var(--error-fg)"
        strokeOpacity="0.65"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g className="anim-spin-ease">
        <circle
          cx="180"
          cy="120"
          r="76"
          fill="none"
          stroke="var(--svg-primary)"
          strokeOpacity="0.28"
          strokeWidth="2.5"
          strokeDasharray="105 68 28 68"
          strokeLinecap="round"
        />
        <circle
          cx="180"
          cy="120"
          r="76"
          fill="none"
          stroke="var(--error-fg)"
          strokeOpacity="0.65"
          strokeWidth="2.5"
          strokeDasharray="40 440"
          strokeLinecap="round"
        />
      </g>
      <g className="anim-prism">
        <polygon
          points="180,62 234,120 180,178 126,120"
          fill="var(--error-bg)"
          stroke="var(--error-fg)"
          strokeOpacity="0.55"
          strokeWidth="1.8"
        />
        <polygon points="180,78 218,120 180,162 142,120" fill="var(--svg-surface)" />
        <rect x="176" y="96" width="8" height="28" rx="4" fill="var(--error-fg)" />
        <circle cx="180" cy="136" r="5" fill="var(--error-fg)" />
      </g>
    </svg>
  );
}

export function ErrorOfflineSvg() {
  return (
    <svg
      viewBox="0 0 360 220"
      width="320"
      height="196"
      className="mx-auto block max-w-full"
      aria-hidden="true"
    >
      {/* Subtle ambient backdrop & clean dashed orbit outside tile (no messy overlap) */}
      <circle cx="180" cy="110" r="88" fill="var(--svg-soft)" />
      <g className="anim-orbit-cw">
        <circle
          cx="180"
          cy="110"
          r="78"
          fill="none"
          stroke="var(--border-card)"
          strokeWidth="1.4"
          strokeDasharray="6 8"
          strokeOpacity="0.85"
        />
      </g>

      {/* Minimalist floating accent geometry */}
      <g className="anim-float-delay">
        <circle cx="268" cy="56" r="5" fill="var(--svg-secondary)" fillOpacity="0.65" />
      </g>
      <g className="anim-float">
        <rect
          x="84"
          y="148"
          width="11"
          height="11"
          rx="3"
          fill="var(--svg-primary)"
          fillOpacity="0.38"
          transform="rotate(16 89.5 153.5)"
        />
      </g>

      {/* Clean opaque rounded glass tile holding centered WiFi-Off mark */}
      <g className="anim-float">
        <rect
          x="122"
          y="52"
          width="116"
          height="116"
          rx="30"
          fill="var(--bg-surface)"
          stroke="var(--border-card)"
          strokeWidth="1.6"
        />
        <rect
          x="130"
          y="60"
          width="100"
          height="100"
          rx="23"
          fill="var(--bg-subtle)"
          fillOpacity="0.65"
        />

        {/* Crisp balanced 3-arc WiFi icon */}
        <g transform="translate(180, 128)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M -34 -30 A 48 48 0 0 1 34 -30"
            stroke="var(--text-muted)"
            strokeOpacity="0.48"
            strokeWidth="4.6"
            className="anim-wifi-arc-3"
          />
          <path
            d="M -23 -18 A 32 32 0 0 1 23 -18"
            stroke="var(--svg-primary)"
            strokeOpacity="0.78"
            strokeWidth="4.6"
            className="anim-wifi-arc-2"
          />
          <path
            d="M -12 -6 A 16 16 0 0 1 12 -6"
            stroke="var(--svg-primary)"
            strokeWidth="4.6"
            className="anim-wifi-arc-1"
          />
          <circle cx="0" cy="7" r="4.5" fill="var(--svg-primary)" stroke="none" />

          {/* Clean knockout diagonal slash (matches tile surface so cuts are razor-sharp) */}
          <line
            x1="-29"
            y1="-39"
            x2="29"
            y2="16"
            stroke="var(--bg-surface)"
            strokeWidth="9.5"
          />
          <line
            x1="-29"
            y1="-39"
            x2="29"
            y2="16"
            stroke="var(--warning-fg)"
            strokeWidth="4.6"
          />
        </g>

        {/* Small clean corner status badge */}
        <circle
          cx="228"
          cy="158"
          r="15"
          fill="var(--warning-bg)"
          stroke="var(--bg-surface)"
          strokeWidth="3"
        />
        <rect x="226.2" y="149.5" width="3.6" height="9.5" rx="1.8" fill="var(--warning-fg)" />
        <circle cx="228" cy="164" r="2" fill="var(--warning-fg)" />
      </g>
    </svg>
  );
}

export function ErrorMissingFileSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      width="320"
      height="213"
      className="mx-auto block max-w-full"
      aria-hidden="true"
    >
      <rect
        className="anim-dash-march"
        x="108"
        y="30"
        width="124"
        height="156"
        rx="16"
        fill="var(--bg-subtle)"
        stroke="var(--border-control)"
        strokeWidth="1.8"
      />
      <g className="anim-float">
        <path
          d="M 134 46 H 214 L 246 78 V 198 C 246 206 240 212 232 212 H 134 C 126 212 120 206 120 198 V 60 C 120 52 126 46 134 46 Z"
          fill="var(--svg-surface)"
          stroke="var(--svg-primary)"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
        <path d="M 214 46 V 78 H 246" fill="var(--svg-soft)" stroke="var(--svg-primary)" strokeOpacity="0.35" strokeWidth="1.5" />
        <rect x="142" y="100" width="76" height="8" rx="4" fill="var(--svg-soft)" />
        <rect x="142" y="120" width="60" height="8" rx="4" fill="var(--border-divider)" />
        <rect x="142" y="140" width="68" height="8" rx="4" fill="var(--border-divider)" />
      </g>
      <g className="anim-float-delay">
        <circle cx="244" cy="176" r="30" fill="var(--svg-soft)" stroke="var(--svg-primary)" strokeWidth="2" />
        <rect x="232" y="174" width="24" height="18" rx="5" fill="var(--svg-primary)" />
        <path d="M 237 174 V 167 A 7 7 0 0 1 251 167 V 174" fill="none" stroke="var(--svg-primary)" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="244" cy="183" r="2.5" fill="var(--accent-fg)" />
      </g>
    </svg>
  );
}
