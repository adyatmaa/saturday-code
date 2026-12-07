import React from "react";
import type { ChefIngredient, ChefPrepStep } from "@/lib/chef/levels";
import type { ChefVessel } from "@/lib/chef/menuAssets";

interface VisualFoodLayer {
  id: string;
  ingredient: ChefIngredient;
  isToasted: boolean;
  isGrilled: boolean;
  isTopBun: boolean;
}

const foldVisualLayers = (
  layers: ChefPrepStep[],
): { visualLayers: VisualFoodLayer[]; orphanCook: "toasted" | "grilled" | null } => {
  const visualLayers: VisualFoodLayer[] = [];
  let bunCount = 0;
  let orphanCook: "toasted" | "grilled" | null = null;

  layers.forEach((step, idx) => {
    if (step === "toasted") {
      if (visualLayers.length > 0) {
        visualLayers[visualLayers.length - 1].isToasted = true;
      } else {
        orphanCook = "toasted";
      }
      return;
    }

    if (step === "grilled") {
      if (visualLayers.length > 0) {
        visualLayers[visualLayers.length - 1].isGrilled = true;
      } else {
        orphanCook = "grilled";
      }
      return;
    }

    const isTopBun = step === "bun" && bunCount > 0;
    if (step === "bun") {
      bunCount += 1;
    }

    visualLayers.push({
      id: `${step}-${idx}`,
      ingredient: step,
      isToasted: false,
      isGrilled: false,
      isTopBun,
    });
  });

  return { visualLayers, orphanCook };
};

const renderFoodLayerShape = (layer: VisualFoodLayer, y: number): React.ReactNode => {
  switch (layer.ingredient) {
    case "bread": {
      const crust = layer.isToasted ? "#92400e" : "#d97706";
      const crumb = layer.isToasted ? "#f59e0b" : "#fde68a";
      const highlight = layer.isToasted ? "#fbbf24" : "#fef3c7";
      return (
        <g>
          <rect
            x="58"
            y={y - 12}
            width="104"
            height="14"
            rx="5"
            fill={crust}
            stroke="#78350f"
            strokeWidth="1.5"
          />
          <rect
            x="62"
            y={y - 10}
            width="96"
            height="9"
            rx="3.5"
            fill={crumb}
          />
          <line
            x1="70"
            y1={y - 8}
            x2="148"
            y2={y - 8}
            stroke={highlight}
            strokeWidth="1.4"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
          {layer.isToasted && (
            <g stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8">
              <line x1="76" y1={y - 9} x2="84" y2={y - 3} />
              <line x1="94" y1={y - 9} x2="102" y2={y - 3} />
              <line x1="112" y1={y - 9} x2="120" y2={y - 3} />
              <line x1="130" y1={y - 9} x2="138" y2={y - 3} />
            </g>
          )}
        </g>
      );
    }

    case "bun": {
      if (layer.isTopBun) {
        return (
          <g>
            <path
              d={`M 54 ${y + 2} Q 58 ${y - 24} 110 ${y - 24} Q 162 ${y - 24} 166 ${y + 2} Z`}
              fill={layer.isToasted ? "#d97706" : "#f59e0b"}
              stroke="#b45309"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d={`M 68 ${y - 5} Q 78 ${y - 18} 110 ${y - 18} Q 134 ${y - 18} 146 ${y - 10}`}
              fill="none"
              stroke="#fde68a"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.55"
            />
            <ellipse cx="86" cy={y - 13} rx="3" ry="1.6" transform={`rotate(-15 86 ${y - 13})`} fill="#fef3c7" />
            <ellipse cx="110" cy={y - 16} rx="3" ry="1.6" fill="#fef3c7" />
            <ellipse cx="134" cy={y - 13} rx="3" ry="1.6" transform={`rotate(15 134 ${y - 13})`} fill="#fef3c7" />
            <ellipse cx="98" cy={y - 7} rx="2.8" ry="1.5" transform={`rotate(-8 98 ${y - 7})`} fill="#fef3c7" />
            <ellipse cx="122" cy={y - 7} rx="2.8" ry="1.5" transform={`rotate(8 122 ${y - 7})`} fill="#fef3c7" />
          </g>
        );
      }

      return (
        <g>
          <path
            d={`M 58 ${y - 11} L 162 ${y - 11} L 159 ${y + 2} Q 157 ${y + 6} 148 ${y + 6} L 72 ${y + 6} Q 63 ${y + 6} 61 ${y + 2} Z`}
            fill={layer.isToasted ? "#b45309" : "#d97706"}
            stroke="#92400e"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="64" y={y - 9} width="92" height="3.5" rx="1.5" fill="#fbbf24" fillOpacity="0.7" />
        </g>
      );
    }

    case "patty": {
      const pattyFill = layer.isGrilled ? "#7c2d12" : "#9a3412";
      return (
        <g>
          <rect
            x="55"
            y={y - 12}
            width="110"
            height="15"
            rx="7"
            fill={pattyFill}
            stroke="#451a03"
            strokeWidth="1.6"
          />
          <line
            x1="65"
            y1={y - 8}
            x2="155"
            y2={y - 8}
            stroke="#c2410c"
            strokeWidth="1.6"
            strokeOpacity="0.5"
            strokeLinecap="round"
          />
          {layer.isGrilled && (
            <g stroke="#290f07" strokeWidth="2.8" strokeLinecap="round">
              <line x1="74" y1={y - 10} x2="82" y2={y + 1} />
              <line x1="96" y1={y - 10} x2="104" y2={y + 1} />
              <line x1="118" y1={y - 10} x2="126" y2={y + 1} />
              <line x1="140" y1={y - 10} x2="148" y2={y + 1} />
            </g>
          )}
        </g>
      );
    }

    case "cheese": {
      return (
        <g>
          <path
            d={`M 56 ${y - 8} L 164 ${y - 8} L 162 ${y - 1} L 128 ${y - 1} L 114 ${y + 9} L 98 ${y - 1} L 58 ${y - 1} Z`}
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line
            x1="64"
            y1={y - 5}
            x2="152"
            y2={y - 5}
            stroke="#fef08a"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case "butter": {
      return (
        <g>
          <path
            d={`M 78 ${y - 4} Q 72 ${y + 3} 86 ${y + 4} L 134 ${y + 4} Q 148 ${y + 3} 142 ${y - 4} Z`}
            fill="#fde047"
            fillOpacity="0.55"
          />
          <rect
            x="84"
            y={y - 11}
            width="52"
            height="12"
            rx="3"
            fill="#fef08a"
            stroke="#eab308"
            strokeWidth="1.4"
          />
          <line
            x1="90"
            y1={y - 7}
            x2="128"
            y2={y - 7}
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case "egg": {
      return (
        <g>
          <path
            d={`M 66 ${y - 4} Q 62 ${y - 12} 80 ${y - 12} Q 96 ${y - 16} 114 ${y - 12} Q 134 ${y - 14} 148 ${y - 8} Q 158 ${y - 2} 142 ${y + 3} Q 112 ${y + 6} 76 ${y + 3} Q 62 ${y + 2} 66 ${y - 4} Z`}
            fill="#fafafa"
            stroke="#d4d4d8"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <ellipse cx="110" cy={y - 6} rx="14" ry="8" fill="#f59e0b" stroke="#d97706" strokeWidth="1.2" />
          <ellipse cx="110" cy={y - 7.5} rx="11" ry="5.5" fill="#fbbf24" />
          <ellipse cx="105" cy={y - 9} rx="3.5" ry="1.8" fill="#fef9c3" />
        </g>
      );
    }

    case "lettuce": {
      return (
        <g>
          <path
            d={`M 50 ${y - 4} Q 60 ${y - 12} 70 ${y - 5} Q 80 ${y - 12} 90 ${y - 5} Q 100 ${y - 12} 110 ${y - 5} Q 120 ${y - 12} 130 ${y - 5} Q 140 ${y - 12} 150 ${y - 5} Q 160 ${y - 12} 170 ${y - 4} Q 166 ${y + 4} 150 ${y + 2} Q 130 ${y + 5} 110 ${y + 2} Q 90 ${y + 5} 70 ${y + 2} Q 54 ${y + 4} 50 ${y - 4} Z`}
            fill="#22c55e"
            stroke="#15803d"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d={`M 62 ${y - 3} Q 86 ${y - 7} 110 ${y - 3} Q 134 ${y - 7} 158 ${y - 3}`}
            fill="none"
            stroke="#86efac"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </g>
      );
    }

    case "tomato": {
      return (
        <g>
          <rect
            x="64"
            y={y - 9}
            width="92"
            height="10"
            rx="5"
            fill="#ef4444"
            stroke="#b91c1c"
            strokeWidth="1.4"
          />
          <rect x="70" y={y - 7} width="80" height="4" rx="2" fill="#fca5a5" fillOpacity="0.45" />
          <circle cx="88" cy={y - 4} r="1.4" fill="#fef08a" />
          <circle cx="110" cy={y - 4} r="1.4" fill="#fef08a" />
          <circle cx="132" cy={y - 4} r="1.4" fill="#fef08a" />
        </g>
      );
    }

    case "sauce": {
      return (
        <g>
          <path
            d={`M 64 ${y - 3} Q 76 ${y - 11} 88 ${y - 3} Q 100 ${y + 4} 112 ${y - 4} Q 124 ${y - 11} 136 ${y - 3} Q 148 ${y + 3} 156 ${y - 4}`}
            fill="none"
            stroke="#ea580c"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d={`M 64 ${y - 4} Q 76 ${y - 12} 88 ${y - 4} Q 100 ${y + 3} 112 ${y - 5} Q 124 ${y - 12} 136 ${y - 4} Q 148 ${y + 2} 156 ${y - 5}`}
            fill="none"
            stroke="#fb923c"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="84" cy={y - 7} r="1.3" fill="#fed7aa" />
          <circle cx="128" cy={y - 7} r="1.3" fill="#fed7aa" />
        </g>
      );
    }

    case "noodle": {
      return (
        <g>
          <ellipse cx="110" cy={y - 4} rx="48" ry="12" fill="#f59e0b" stroke="#d97706" strokeWidth="1.4" />
          <path
            d={`M 68 ${y - 5} Q 82 ${y - 13} 96 ${y - 5} Q 110 ${y + 2} 124 ${y - 6} Q 138 ${y - 13} 152 ${y - 4}`}
            fill="none"
            stroke="#fde68a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d={`M 74 ${y + 1} Q 90 ${y - 6} 106 ${y + 1} Q 122 ${y + 6} 146 ${y - 1}`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d={`M 82 ${y - 10} Q 98 ${y - 16} 114 ${y - 10} Q 128 ${y - 5} 140 ${y - 10}`}
            fill="none"
            stroke="#fef08a"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      );
    }
  }
};

interface DishStackSvgProps {
  layers: ChefPrepStep[];
  vessel: ChefVessel;
  size?: "stage" | "mini";
  animateLatest?: boolean;
  activeCookEffect?: "toasted" | "grilled" | null;
  isAddingLayer?: boolean;
  isServing?: boolean;
  stepSeq?: number;
  label: string;
}

export const DishStackSvg: React.FC<DishStackSvgProps> = ({
  layers,
  vessel,
  size = "stage",
  animateLatest = false,
  activeCookEffect = null,
  isAddingLayer = false,
  isServing = false,
  stepSeq = 0,
  label,
}) => {
  const { visualLayers, orphanCook } = foldVisualLayers(layers);
  const count = visualLayers.length;

  const baseY = vessel === "bowl" ? 124 : 136;
  const stepPitch =
    count <= 4
      ? 16
      : count === 5
        ? 14
        : Math.max(7, Math.floor(78 / Math.max(1, count)));

  const topLayerY = count > 0 ? baseY - (count - 1) * stepPitch : baseY - 8;
  const effectiveCookEffect =
    activeCookEffect ?? (size === "stage" ? orphanCook : null);

  const svgViewBox = size === "mini" ? "36 30 148 132" : "0 0 220 176";
  const svgClass =
    size === "mini"
      ? "w-24 h-[84px] mx-auto shrink-0 overflow-visible"
      : "w-full max-w-[230px] h-auto mx-auto overflow-visible";

  return (
    <svg
      viewBox={svgViewBox}
      role="img"
      aria-label={label}
      className={svgClass}
    >
      {/* Dish + Vessel group (slides toward counter when serving) */}
      <g
        key={isServing ? `serve-${stepSeq}` : "idle"}
        className={isServing && size === "stage" ? "chef-serve-slide" : undefined}
      >
        {/* Table shadow under vessel */}
        <ellipse
          cx="110"
          cy={vessel === "bowl" ? 152 : 149}
          rx={vessel === "bowl" ? 56 : 78}
          ry="10"
          fill="#09090b"
          fillOpacity="0.65"
        />

        {/* Grilled flames beneath the plate */}
        {size === "stage" && effectiveCookEffect === "grilled" && (
          <g>
            <path
              d="M 80 156 Q 74 146 82 138 Q 88 145 86 156 Z"
              fill="#f97316"
              className="chef-flame-flicker"
            />
            <path
              d="M 110 157 Q 102 144 111 135 Q 119 144 116 157 Z"
              fill="#fbbf24"
              style={{ animationDelay: "0.09s" }}
              className="chef-flame-flicker"
            />
            <path
              d="M 138 156 Q 132 146 140 138 Q 146 145 144 156 Z"
              fill="#f97316"
              style={{ animationDelay: "0.18s" }}
              className="chef-flame-flicker"
            />
          </g>
        )}

        {/* Toaster warm amber glow bars flanking the dish */}
        {size === "stage" && effectiveCookEffect === "toasted" && (
          <g>
            <path
              d="M 42 104 Q 36 118 42 132"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="4"
              strokeLinecap="round"
              strokeOpacity="0.85"
              className="chef-flame-flicker"
            />
            <path
              d="M 178 104 Q 184 118 178 132"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="4"
              strokeLinecap="round"
              strokeOpacity="0.85"
              style={{ animationDelay: "0.12s" }}
              className="chef-flame-flicker"
            />
          </g>
        )}

        {/* Ceramic plate or back rim of bowl */}
        {vessel === "plate" ? (
          <g>
            <ellipse
              cx="110"
              cy="141"
              rx="82"
              ry="16"
              fill="#27272a"
              stroke="#d4d4d8"
              strokeWidth="2.2"
            />
            <ellipse
              cx="110"
              cy="140"
              rx="63"
              ry="10.5"
              fill="#18181b"
              stroke="#52525b"
              strokeWidth="1.4"
            />
            {count === 0 && (
              <ellipse
                cx="110"
                cy="140"
                rx="42"
                ry="6.5"
                fill="none"
                stroke="#52525b"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
            )}
          </g>
        ) : (
          <g>
            <ellipse
              cx="110"
              cy="115"
              rx="66"
              ry="14"
              fill="#18181b"
              stroke="#71717a"
              strokeWidth="1.8"
            />
            {count === 0 && (
              <ellipse
                cx="110"
                cy="115"
                rx="40"
                ry="7"
                fill="none"
                stroke="#52525b"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
            )}
          </g>
        )}

        {/* Stacked food layers rendered bottom to top */}
        {visualLayers.map((layer, idx) => {
          const y = baseY - idx * stepPitch;
          const isLatest = idx === count - 1 && animateLatest && size === "stage";
          return (
            <g
              key={isLatest ? `${layer.id}-drop-${stepSeq}` : layer.id}
              className={isLatest ? "chef-layer-drop" : undefined}
            >
              {renderFoodLayerShape(layer, y)}
            </g>
          );
        })}

        {/* Front bowl wall overlapping lower edge of bowl ingredients */}
        {vessel === "bowl" && (
          <g>
            <path
              d="M 44 115 Q 48 152 110 152 Q 172 152 176 115 Q 144 128 110 128 Q 76 128 44 115 Z"
              fill="#27272a"
              stroke="#d4d4d8"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M 52 120 Q 110 132 168 120"
              fill="none"
              stroke="#52525b"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M 68 136 Q 110 144 152 136"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>

      {/* Robot chef dipping spatula / tongs arm above newest ingredient */}
      {size === "stage" && isAddingLayer && (
        <g key={`arm-${stepSeq}`} className="chef-arm-dip">
          <rect
            x="105"
            y="2"
            width="10"
            height="24"
            rx="3"
            fill="#52525b"
            stroke="#e4e4e7"
            strokeWidth="1.4"
          />
          <circle cx="110" cy="26" r="5" fill="#10b981" stroke="#e4e4e7" strokeWidth="1.3" />
          <path
            d="M 107 30 L 96 44 M 113 30 L 124 44"
            fill="none"
            stroke="#d4d4d8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Rising cooking steam wisps during toast / grill */}
      {size === "stage" && effectiveCookEffect !== null && (
        <g>
          <path
            d={`M 86 ${Math.max(26, topLayerY - 12)} Q 81 ${Math.max(18, topLayerY - 22)} 88 ${Math.max(10, topLayerY - 32)}`}
            fill="none"
            stroke="#e4e4e7"
            strokeWidth="2"
            strokeLinecap="round"
            className="chef-steam-rise"
          />
          <path
            d={`M 110 ${Math.max(24, topLayerY - 16)} Q 105 ${Math.max(15, topLayerY - 27)} 112 ${Math.max(7, topLayerY - 37)}`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ animationDelay: "0.22s" }}
            className="chef-steam-rise"
          />
          <path
            d={`M 134 ${Math.max(26, topLayerY - 12)} Q 129 ${Math.max(18, topLayerY - 22)} 136 ${Math.max(10, topLayerY - 32)}`}
            fill="none"
            stroke="#e4e4e7"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ animationDelay: "0.42s" }}
            className="chef-steam-rise"
          />
        </g>
      )}

      {/* Serving bell ring badge when dish is served */}
      {size === "stage" && isServing && (
        <g key={`bell-${stepSeq}`} className="chef-plate-enter">
          <path
            d="M 176 42 Q 176 26 190 26 Q 204 26 204 42 Z"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="1.6"
          />
          <rect x="172" y="42" width="36" height="5" rx="2" fill="#d4d4d8" />
          <circle cx="190" cy="23" r="3" fill="#fde047" />
          <path
            d="M 167 24 Q 163 29 166 35 M 213 24 Q 217 29 214 35"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};

interface CashRegisterSvgProps {
  targetBill: number | undefined;
  servedBill: number | undefined;
  lastReturn: { name: string; value: number } | null;
  isReturning: boolean;
  isServingBill: boolean;
  matchesTarget: boolean;
  hasMismatch: boolean;
  stepSeq: number;
  orderLabel: string;
}

export const CashRegisterSvg: React.FC<CashRegisterSvgProps> = ({
  targetBill,
  servedBill,
  lastReturn,
  isReturning,
  isServingBill,
  matchesTarget,
  hasMismatch,
  stepSeq,
  orderLabel,
}) => {
  const lcdColor = hasMismatch
    ? "#fda4af"
    : matchesTarget
      ? "#34d399"
      : "#34d399";

  const lcdText =
    servedBill !== undefined
      ? `${servedBill} coins`
      : lastReturn
        ? `${lastReturn.value} coins`
        : "READY";

  const receiptHeader = isReturning && lastReturn
    ? `${lastReturn.name}()`
    : "ORDER BILL";
  const receiptValue =
    servedBill !== undefined
      ? `${servedBill}c`
      : lastReturn
        ? `-> ${lastReturn.value}c`
        : targetBill !== undefined
          ? `Goal: ${targetBill}c`
          : "---";

  return (
    <svg
      viewBox="0 0 220 168"
      role="img"
      aria-label={`Cash register for ${orderLabel}: billed ${servedBill ?? 0} coins, target ${targetBill ?? 0} coins`}
      className="w-full max-w-[230px] h-auto mx-auto overflow-visible"
    >
      {/* Receipt paper emerging from top slot */}
      <g
        key={isReturning || isServingBill ? `rcpt-${stepSeq}` : "rcpt-idle"}
        className={isReturning || isServingBill ? "chef-receipt-print" : undefined}
      >
        <path
          d="M 74 12 L 146 12 L 146 66 L 74 66 Z"
          fill="#f4f4f5"
          stroke="#a1a1aa"
          strokeWidth="1.5"
        />
        <text
          x="110"
          y="28"
          textAnchor="middle"
          fill="#18181b"
          fontFamily="monospace"
          fontSize="9.5"
          fontWeight="700"
        >
          {receiptHeader}
        </text>
        <line x1="83" y1="34" x2="137" y2="34" stroke="#a1a1aa" strokeWidth="1" strokeDasharray="3 2" />
        <text
          x="110"
          y="50"
          textAnchor="middle"
          fill="#18181b"
          fontFamily="monospace"
          fontSize="12"
          fontWeight="700"
        >
          {receiptValue}
        </text>
      </g>

      {/* Register upper chassis */}
      <rect
        x="40"
        y="58"
        width="140"
        height="58"
        rx="7"
        fill="#3f3f46"
        stroke={matchesTarget ? "#34d399" : hasMismatch ? "#fda4af" : "#a1a1aa"}
        strokeWidth="2"
      />

      {/* Emerald LCD screen */}
      <rect
        x="52"
        y="70"
        width="74"
        height="32"
        rx="4"
        fill="#052e16"
        stroke={lcdColor}
        strokeWidth="1.4"
      />
      <text
        x="89"
        y="90"
        textAnchor="middle"
        fill={lcdColor}
        fontFamily="monospace"
        fontSize="11.5"
        fontWeight="700"
      >
        {lcdText}
      </text>

      {/* Keypad buttons */}
      <rect x="136" y="70" width="14" height="9" rx="2" fill="#d4d4d8" />
      <rect x="154" y="70" width="14" height="9" rx="2" fill="#d4d4d8" />
      <rect x="136" y="82" width="14" height="9" rx="2" fill="#d4d4d8" />
      <rect x="154" y="82" width="14" height="9" rx="2" fill="#10b981" />
      <rect x="136" y="94" width="32" height="9" rx="2" fill="#10b981" />

      {/* Cash drawer base */}
      <rect
        x="30"
        y="116"
        width="160"
        height="34"
        rx="5"
        fill="#27272a"
        stroke="#a1a1aa"
        strokeWidth="2"
      />
      <rect x="86" y="129" width="48" height="8" rx="3" fill="#e4e4e7" />

      {/* Dropping golden coin animation when bill is served */}
      {isServingBill && (
        <g key={`coin-${stepSeq}`} className="chef-coin-drop">
          <circle cx="186" cy="54" r="14" fill="#facc15" stroke="#d97706" strokeWidth="2.2" />
          <circle cx="186" cy="54" r="9.5" fill="none" stroke="#b45309" strokeWidth="1.4" />
          <text
            x="186"
            y="58.5"
            textAnchor="middle"
            fill="#78350f"
            fontFamily="monospace"
            fontSize="12"
            fontWeight="700"
          >
            C
          </text>
        </g>
      )}
    </svg>
  );
};

interface MiniReceiptSvgProps {
  bill: number;
  passed: boolean;
  label: string;
}

export const MiniReceiptSvg: React.FC<MiniReceiptSvgProps> = ({
  bill,
  passed,
  label,
}) => {
  return (
    <svg
      viewBox="0 0 88 76"
      role="img"
      aria-label={label}
      className="w-20 h-[68px] mx-auto shrink-0 overflow-visible"
    >
      <path
        d="M 14 8 L 64 8 L 64 66 L 56 60 L 48 66 L 40 60 L 32 66 L 24 60 L 14 66 Z"
        fill="#f4f4f5"
        stroke={passed ? "#34d399" : "#fda4af"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="22" y1="20" x2="54" y2="20" stroke="#71717a" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="28" x2="46" y2="28" stroke="#a1a1aa" strokeWidth="1.8" strokeLinecap="round" />
      <text
        x="39"
        y="48"
        textAnchor="middle"
        fill="#18181b"
        fontFamily="monospace"
        fontSize="14"
        fontWeight="700"
      >
        {bill}c
      </text>
      <circle cx="67" cy="22" r="11" fill="#facc15" stroke="#d97706" strokeWidth="1.8" />
      <text
        x="67"
        y="26"
        textAnchor="middle"
        fill="#78350f"
        fontFamily="monospace"
        fontSize="10"
        fontWeight="700"
      >
        C
      </text>
    </svg>
  );
};
