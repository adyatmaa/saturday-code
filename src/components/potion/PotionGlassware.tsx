import React, { useId } from "react";

interface BeakerGlassSvgProps {
  value: number | null;
  maxScale?: number;
  fillHex: string;
  surfaceHex: string;
  isUpdating: boolean;
  isPouring: boolean;
  label: string;
}

export const BeakerGlassSvg: React.FC<BeakerGlassSvgProps> = ({
  value,
  maxScale = 100,
  fillHex,
  surfaceHex,
  isUpdating,
  isPouring,
  label,
}) => {
  const rawId = useId().replace(/:/g, "-");
  const clipId = `beaker-clip-${rawId}`;

  const ratio =
    value === null
      ? 0
      : Math.max(0, Math.min(1, value / Math.max(1, maxScale)));
  const cavityTop = 20;
  const cavityBottom = 82;
  const cavityHeight = cavityBottom - cavityTop;
  const liquidHeight = ratio * cavityHeight;
  const liquidY = cavityBottom - liquidHeight;

  return (
    <svg
      viewBox="0 0 84 96"
      role="img"
      aria-label={`${label} glass beaker showing ${value === null ? "empty" : `${value} ml`}`}
      className={`w-16 h-[74px] shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
        isPouring ? "-rotate-12 -translate-y-0.5" : "rotate-0"
      }`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="20" y={cavityTop} width="44" height={cavityHeight} rx="6" />
        </clipPath>
      </defs>

      {/* Faint liquid shadow inside empty beaker */}
      <rect
        x="20"
        y={cavityTop}
        width="44"
        height={cavityHeight}
        rx="6"
        fill="#09090b"
        fillOpacity="0.85"
      />

      {/* Clipped rising liquid */}
      <g clipPath={`url(#${clipId})`}>
        <rect
          x="18"
          y={liquidY}
          width="48"
          height={liquidHeight + 4}
          fill={fillHex}
          fillOpacity="0.82"
          className="transition-all duration-500 ease-out motion-reduce:transition-none"
        />
        {liquidHeight > 2 && (
          <rect
            x="18"
            y={liquidY}
            width="48"
            height="3.5"
            fill={surfaceHex}
            className={`transition-all duration-500 ease-out motion-reduce:transition-none ${
              isUpdating ? "potion-wave-active" : ""
            }`}
          />
        )}
      </g>

      {/* Glass outline with top-left pouring spout */}
      <path
        d="M 13 15 L 18 19 L 18 76 Q 18 84 26 84 L 58 84 Q 66 84 66 76 L 66 19 L 69 15"
        fill="none"
        stroke="#a1a1aa"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle glass highlight */}
      <line
        x1="24"
        y1="26"
        x2="24"
        y2="74"
        stroke="#ffffff"
        strokeOpacity="0.18"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Graduated ticks */}
      <line
        x1="56"
        y1="67"
        x2="64"
        y2="67"
        stroke="#d4d4d8"
        strokeWidth="1.3"
        strokeOpacity="0.6"
      />
      <line
        x1="53"
        y1="51"
        x2="64"
        y2="51"
        stroke="#d4d4d8"
        strokeWidth="1.5"
        strokeOpacity="0.75"
      />
      <line
        x1="56"
        y1="35"
        x2="64"
        y2="35"
        stroke="#d4d4d8"
        strokeWidth="1.3"
        strokeOpacity="0.6"
      />
    </svg>
  );
};

interface TargetFlaskSvgProps {
  targetMl: number;
  pouredMl: number | undefined;
  isPouring: boolean;
  matchesTarget: boolean;
  hasMismatch: boolean;
  streamHex: string;
  sourceLabel?: string;
  flaskLabel: string;
}

export const TargetFlaskSvg: React.FC<TargetFlaskSvgProps> = ({
  targetMl,
  pouredMl,
  isPouring,
  matchesTarget,
  hasMismatch,
  streamHex,
  sourceLabel,
  flaskLabel,
}) => {
  const rawId = useId().replace(/:/g, "-");
  const clipId = `flask-clip-${rawId}`;
  const miniClipId = `mini-beaker-clip-${rawId}`;

  const hasPoured = pouredMl !== undefined;
  const maxScale = Math.max(100, targetMl + 15, (pouredMl ?? 0) + 10);

  const cavityTop = 48;
  const cavityBottom = 138;
  const cavityHeight = cavityBottom - cavityTop;

  const targetRatio = Math.max(0, Math.min(1, targetMl / maxScale));
  const targetY = cavityBottom - targetRatio * cavityHeight;

  const fillRatio = hasPoured
    ? Math.max(0, Math.min(1, pouredMl / maxScale))
    : 0;
  const liquidHeight = fillRatio * cavityHeight;
  const liquidY = cavityBottom - liquidHeight;

  const liquidColor = hasMismatch
    ? "#f43f5e"
    : matchesTarget
      ? "#10b981"
      : isPouring
        ? streamHex
        : "#10b981";
  const surfaceColor = hasMismatch
    ? "#fda4af"
    : matchesTarget
      ? "#6ee7b7"
      : "#7dd3fc";

  const goalStroke = matchesTarget ? "#34d399" : "#fbbf24";

  // Conical interior outline shared by glass shell and clip path
  const cavityPath =
    "M 55 44 L 55 68 L 21 124 Q 17 132 23 136 Q 26 138 30 138 L 98 138 Q 102 138 105 136 Q 111 132 107 124 L 73 68 L 73 44 Z";

  return (
    <svg
      viewBox="0 0 158 152"
      role="img"
      aria-label={`${flaskLabel} filled to ${hasPoured ? pouredMl : 0} ml with target ${targetMl} ml`}
      className="w-40 h-[150px] mx-auto overflow-visible"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={cavityPath} />
        </clipPath>
        <clipPath id={miniClipId}>
          <rect x="0" y="0" width="24" height="28" rx="3" />
        </clipPath>
      </defs>

      {/* Pouring animation: tilted beaker + falling liquid stream */}
      {isPouring && (
        <g>
          {/* Tilted pouring beaker hovering above right of flask neck */}
          <g transform="translate(88, 12) rotate(-36)">
            <g clipPath={`url(#${miniClipId})`}>
              <rect
                x="0"
                y="0"
                width="24"
                height="28"
                fill="#09090b"
                fillOpacity="0.7"
              />
              <rect
                x="0"
                y="10"
                width="24"
                height="18"
                fill={streamHex}
                fillOpacity="0.88"
              />
            </g>
            <path
              d="M -3 0 L 0 2 L 0 25 Q 0 28 3 28 L 21 28 Q 24 28 24 25 L 24 0"
              fill="none"
              stroke="#d4d4d8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {sourceLabel && (
            <text
              x="120"
              y="18"
              fill="#e4e4e7"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="600"
            >
              {sourceLabel}
            </text>
          )}

          {/* Falling dashed liquid stream into flask neck */}
          <line
            x1="64"
            y1="22"
            x2="64"
            y2={Math.max(52, liquidY + 2)}
            stroke={streamHex}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="7 5"
            className="potion-stream-active"
          />

          {/* Splash droplets near liquid surface */}
          <circle
            cx="57"
            cy={Math.max(58, liquidY - 4)}
            r="2"
            fill={surfaceColor}
          />
          <circle
            cx="71"
            cy={Math.max(58, liquidY - 6)}
            r="1.8"
            fill={surfaceColor}
          />
        </g>
      )}

      {/* Dark flask interior */}
      <path d={cavityPath} fill="#09090b" fillOpacity="0.88" />

      {/* Clipped rising liquid inside flask */}
      <g clipPath={`url(#${clipId})`}>
        <rect
          x="14"
          y={liquidY}
          width="100"
          height={liquidHeight + 6}
          fill={liquidColor}
          fillOpacity="0.82"
          className="transition-all duration-500 ease-out motion-reduce:transition-none"
        />

        {liquidHeight > 2 && (
          <rect
            x="14"
            y={liquidY}
            width="100"
            height="4"
            fill={surfaceColor}
            className={`transition-all duration-500 ease-out motion-reduce:transition-none ${
              isPouring ? "potion-wave-active" : ""
            }`}
          />
        )}

        {/* Rising bubbles when actively pouring */}
        {isPouring && (
          <g>
            <circle
              cx="50"
              cy={Math.min(132, Math.max(liquidY + 12, 126))}
              r="2.5"
              fill="#ffffff"
              fillOpacity="0.7"
              className="potion-bubble"
            />
            <circle
              cx="74"
              cy={Math.min(134, Math.max(liquidY + 18, 128))}
              r="2"
              fill="#ffffff"
              fillOpacity="0.65"
              style={{ animationDelay: "0.28s" }}
              className="potion-bubble"
            />
            <circle
              cx="63"
              cy={Math.min(130, Math.max(liquidY + 14, 120))}
              r="2.2"
              fill="#ffffff"
              fillOpacity="0.65"
              style={{ animationDelay: "0.52s" }}
              className="potion-bubble"
            />
          </g>
        )}
      </g>

      {/* Glass flask outer outline & rim */}
      <path
        d="M 50 44 L 78 44 M 55 44 L 55 68 L 21 124 Q 17 132 23 136 Q 26 138 30 138 L 98 138 Q 102 138 105 136 Q 111 132 107 124 L 73 68 L 73 44"
        fill="none"
        stroke={matchesTarget ? "#6ee7b7" : hasMismatch ? "#fda4af" : "#a1a1aa"}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Glass reflection */}
      <path
        d="M 52 78 L 29 118"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Dashed target goal line spanning the flask */}
      <line
        x1="22"
        y1={targetY}
        x2="112"
        y2={targetY}
        stroke={goalStroke}
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <circle cx="112" cy={targetY} r="2.5" fill={goalStroke} />
      <text
        x="116"
        y={targetY + 3.5}
        fill={goalStroke}
        fontSize="10.5"
        fontFamily="monospace"
        fontWeight="700"
      >
        {targetMl} ml
      </text>
    </svg>
  );
};
