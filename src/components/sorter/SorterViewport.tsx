import React from "react";
import {
  type SorterItemPhase,
  type SorterItemResult,
} from "@/lib/sorter/helper";
import {
  COLOR_LABELS,
  type SorterBinDefinition,
  type SorterColor,
  type SorterItem,
} from "@/lib/sorter/levels";
import {
  AlertOctagon,
  Check,
  Cylinder,
  Gauge,
  Package,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  X,
} from "lucide-react";

const SPEED_LABELS: Record<number, string> = {
  1: "Slow",
  2: "Steady",
  3: "Normal",
  4: "Fast",
  5: "Instant",
};

const COLOR_STYLES: Record<
  SorterColor,
  { dot: string; badge: string; iconBox: string; iconText: string }
> = {
  emerald: {
    dot: "bg-emerald-400",
    badge: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300",
    iconBox: "bg-emerald-500/15 border-emerald-400/60 text-emerald-300",
    iconText: "text-emerald-400",
  },
  amber: {
    dot: "bg-amber-400",
    badge: "bg-amber-500/15 border-amber-500/40 text-amber-300",
    iconBox: "bg-amber-500/15 border-amber-400/60 text-amber-300",
    iconText: "text-amber-400",
  },
  crimson: {
    dot: "bg-rose-400",
    badge: "bg-rose-500/15 border-rose-500/40 text-rose-300",
    iconBox: "bg-rose-500/15 border-rose-400/60 text-rose-300",
    iconText: "text-rose-400",
  },
  sky: {
    dot: "bg-sky-400",
    badge: "bg-sky-500/15 border-sky-500/40 text-sky-300",
    iconBox: "bg-sky-500/15 border-sky-400/60 text-sky-300",
    iconText: "text-sky-400",
  },
};

type SorterTrait = "priority" | "fragile" | "verified" | "hazardous";

const TRAIT_STYLES: Record<
  SorterTrait,
  { badge: string; compact: string; dot: string }
> = {
  priority: {
    badge: "bg-blue-500/20 border-blue-400/50 text-blue-200",
    compact: "bg-blue-500/20 border-blue-400/45 text-blue-200",
    dot: "bg-blue-400",
  },
  fragile: {
    badge: "bg-amber-500/20 border-amber-400/55 text-amber-200",
    compact: "bg-amber-500/20 border-amber-400/50 text-amber-200",
    dot: "bg-amber-400",
  },
  verified: {
    badge: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200",
    compact: "bg-emerald-500/15 border-emerald-400/45 text-emerald-200",
    dot: "bg-emerald-400",
  },
  hazardous: {
    badge: "bg-red-500/20 border-red-400/60 text-red-200",
    compact: "bg-red-500/20 border-red-400/55 text-red-200",
    dot: "bg-red-400",
  },
};

const NEUTRAL_TRAIT_BADGE = "bg-zinc-900 border-zinc-700 text-zinc-300";

interface PackageTraitBadgesProps {
  item: SorterItem;
  compact?: boolean;
  showNotFragile?: boolean;
}

const PackageTraitBadges: React.FC<PackageTraitBadgesProps> = ({
  item,
  compact = false,
  showNotFragile = false,
}) => {
  const pillSize = compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]";

  return (
    <>
      <span
        className={`inline-flex items-center gap-1 rounded border ${pillSize} ${
          compact ? TRAIT_STYLES.priority.compact : TRAIT_STYLES.priority.badge
        }`}
      >
        <span>{compact ? `P${item.priority}` : `Priority ${item.priority}`}</span>
      </span>

      {item.fragile ? (
        <span
          className={`inline-flex items-center gap-1 rounded border ${pillSize} ${
            compact ? TRAIT_STYLES.fragile.compact : TRAIT_STYLES.fragile.badge
          }`}
        >
          <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
          <span>Fragile</span>
        </span>
      ) : (
        showNotFragile && (
          <span
            className={`inline-flex items-center gap-1 rounded border ${pillSize} ${NEUTRAL_TRAIT_BADGE}`}
          >
            <span>Not Fragile</span>
          </span>
        )
      )}

      {item.verified ? (
        <span
          className={`inline-flex items-center gap-1 rounded border ${pillSize} ${
            compact ? TRAIT_STYLES.verified.compact : TRAIT_STYLES.verified.badge
          }`}
        >
          <ShieldCheck className="size-3 shrink-0" aria-hidden="true" />
          <span>Verified</span>
        </span>
      ) : (
        <span
          className={`inline-flex items-center gap-1 rounded border ${pillSize} ${NEUTRAL_TRAIT_BADGE}`}
        >
          <span>Unverified</span>
        </span>
      )}

      {item.hazardous && (
        <span
          className={`inline-flex items-center gap-1 rounded border ${pillSize} ${
            compact
              ? TRAIT_STYLES.hazardous.compact
              : TRAIT_STYLES.hazardous.badge
          }`}
        >
          <AlertOctagon className="size-3 shrink-0" aria-hidden="true" />
          <span>{compact ? "Hazard" : "Hazardous"}</span>
        </span>
      )}
    </>
  );
};

interface SorterViewportProps {
  levelIndex: number;
  bins: SorterBinDefinition[];
  items: SorterItem[];
  activeItemIndex: number | null;
  activePhase: SorterItemPhase | null;
  routingPreview: SorterItemResult | null;
  stepDurationMs: number;
  itemResults: SorterItemResult[];
  isRunning: boolean;
  speed: number;
  passedCount: number;
  failedCount: number;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
  onRun: () => void;
  onStop: () => void;
}

export const SorterViewport: React.FC<SorterViewportProps> = ({
  levelIndex,
  bins,
  items,
  activeItemIndex,
  activePhase,
  routingPreview,
  stepDurationMs,
  itemResults,
  isRunning,
  speed,
  passedCount,
  failedCount,
  onSpeedChange,
  onReset,
  onRun,
  onStop,
}) => {
  const activeItem: SorterItem | null =
    activeItemIndex !== null ? (items[activeItemIndex] ?? null) : null;
  const displayItem: SorterItem | null = activeItem ?? items[0] ?? null;

  const completedCount = itemResults.length;
  const upcomingItems =
    activeItemIndex !== null
      ? items.slice(activeItemIndex + 1)
      : items.slice(completedCount);

  const hasRunResults = completedCount > 0;
  const statusLabel = isRunning
    ? "Sorting"
    : hasRunResults && failedCount === 0 && completedCount === items.length
      ? "Passed"
      : hasRunResults
        ? "Check Rules"
        : "Ready";

  const beltLeftPercent =
    activePhase === "routing"
      ? "85%"
      : activePhase === "scanning"
        ? "50%"
        : "14%";

  const moveTransitionMs =
    activePhase === "entering" || stepDurationMs <= 0
      ? 0
      : Math.max(120, Math.round(stepDurationMs * 0.42));

  const isScanning = isRunning && activePhase === "scanning";
  const isRouting = isRunning && activePhase === "routing";

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col">
      {/* Viewport Header */}
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300 min-w-0">
          <span
            className={`size-2 rounded-full shrink-0 ${
              isRunning ? "bg-emerald-400" : "bg-emerald-500"
            }`}
          />
          <span className="truncate">
            level_{String(levelIndex + 1).padStart(2, "0")}.sorter
          </span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-400 shrink-0">{items.length} items</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </button>

          {isRunning ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Square className="size-3 fill-current" aria-hidden="true" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRun}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Play className="size-3 fill-current" aria-hidden="true" />
              <span>Run Batch</span>
            </button>
          )}
        </div>
      </div>

      {/* Conveyor Belt & Bins Area */}
      <div className="p-4 sm:p-5 bg-zinc-950/70 space-y-5">
        {/* Incoming Queue */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span>Incoming Queue</span>
            <span>{upcomingItems.length} waiting</span>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5 flex flex-col gap-1.5">
            {upcomingItems.length === 0 ? (
              <span className="py-1 text-center text-[11px] font-mono text-zinc-400">
                Queue empty
              </span>
            ) : (
              [...upcomingItems].reverse().map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border border-zinc-700/80 bg-zinc-900 text-[11px] font-mono text-zinc-200"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Package
                      className={`size-3.5 shrink-0 ${COLOR_STYLES[pkg.color].iconText}`}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-zinc-100 shrink-0">
                      {pkg.id}
                    </span>
                    <span className="text-zinc-300 truncate">
                      {COLOR_LABELS[pkg.color]} · {pkg.weight}kg
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <PackageTraitBadges item={pkg} compact />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Animated Conveyor Belt Path */}
        <div className="rounded-lg border border-zinc-700/80 bg-zinc-900/70 p-4 space-y-3.5">
          {/* Active Package Details Header */}
          <div className="space-y-2 text-[11px] font-mono">
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-300 font-semibold">
                {activeItem
                  ? `Active: ${activeItem.id}`
                  : displayItem
                    ? `Next: ${displayItem.id}`
                    : "Belt Ready"}
              </span>

              {displayItem && (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${COLOR_STYLES[displayItem.color].badge}`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${COLOR_STYLES[displayItem.color].dot}`}
                    />
                    <span>{COLOR_LABELS[displayItem.color]}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded border border-zinc-700 bg-zinc-950 text-zinc-200">
                    {displayItem.weight} kg
                  </span>
                </div>
              )}
            </div>

            {displayItem && (
              <div className="flex flex-wrap items-center gap-1.5">
                <PackageTraitBadges item={displayItem} showNotFragile />
              </div>
            )}
          </div>

          {/* Belt Track Stage */}
          <div className="relative h-36 rounded-lg border border-zinc-800 bg-zinc-950/90 px-4 pt-2.5 pb-4 flex flex-col justify-between overflow-hidden">
            {/* Stage Labels */}
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 z-10">
              <span>Feed</span>
              <span
                className={
                  isScanning
                    ? "text-emerald-400 font-semibold"
                    : "text-zinc-400"
                }
              >
                IF Sensor
              </span>
              <span
                className={
                  isRouting ? "text-emerald-300 font-semibold" : "text-zinc-400"
                }
              >
                Drop Chute
              </span>
            </div>

            {/* Center Sensor Gate Beam */}
            <div
              aria-hidden="true"
              className={`absolute left-1/2 -translate-x-1/2 top-7 bottom-7 w-px transition-colors ${
                isScanning ? "bg-emerald-400/70" : "bg-zinc-800"
              }`}
            />

            {/* Moving Package Item Sprite */}
            {activeItem ? (
              <div
                key={activeItem.id}
                style={{
                  left: beltLeftPercent,
                  transitionDuration: `${moveTransitionMs}ms`,
                }}
                className={`absolute bottom-7 -translate-x-1/2 transition-all ease-in-out z-20 flex flex-col items-center gap-1 ${
                  isRouting ? "translate-y-2 opacity-90" : "translate-y-0"
                }`}
              >
                {/* Compact Trait Dot Strip */}
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-zinc-900/95 border border-zinc-700">
                  <span
                    className={`size-2 rounded-full ${TRAIT_STYLES.priority.dot}`}
                    title={`Priority ${activeItem.priority}`}
                  />
                  {activeItem.fragile && (
                    <span
                      className={`size-2 rounded-full ${TRAIT_STYLES.fragile.dot}`}
                      title="Fragile"
                    />
                  )}
                  {activeItem.verified && (
                    <span
                      className={`size-2 rounded-full ${TRAIT_STYLES.verified.dot}`}
                      title="Verified"
                    />
                  )}
                  {activeItem.hazardous && (
                    <span
                      className={`size-2 rounded-full ${TRAIT_STYLES.hazardous.dot}`}
                      title="Hazardous"
                    />
                  )}
                </div>

                <div
                  className={`size-10 rounded-lg border shadow-sm flex items-center justify-center ${COLOR_STYLES[activeItem.color].iconBox}`}
                >
                  <Package className="size-5" aria-hidden="true" />
                </div>
                <span className="px-1.5 py-0.5 rounded bg-zinc-900/95 border border-zinc-700 text-[10px] font-mono text-zinc-200 whitespace-nowrap">
                  {activeItem.id.replace("PKG-", "#")} · {activeItem.weight}kg
                </span>
              </div>
            ) : (
              <div
                style={{ left: "14%" }}
                className="absolute bottom-7 -translate-x-1/2 z-20 flex flex-col items-center gap-1 opacity-60"
              >
                <div className="size-10 rounded-lg border border-dashed border-zinc-700 bg-zinc-900/80 flex items-center justify-center text-zinc-400">
                  <Package className="size-5" aria-hidden="true" />
                </div>
                <span className="text-[10px] font-mono text-zinc-400 whitespace-nowrap">
                  {completedCount === items.length ? "Done" : "Standby"}
                </span>
              </div>
            )}

            {/* Moving Conveyor Track Rail */}
            <div className="relative h-3.5 rounded-full border border-zinc-700 bg-zinc-900 overflow-hidden z-10 flex items-center justify-between px-1">
              <div
                className={`absolute inset-0 conveyor-belt-treads ${
                  isRunning && stepDurationMs > 0 ? "conveyor-belt-running" : ""
                }`}
              />
              <span className="relative size-2 rounded-full bg-zinc-500" />
              <span className="relative size-2 rounded-full bg-zinc-500" />
            </div>
          </div>
        </div>

        {/* Output Bins Grid (Lucide Cylinder + Sorted Items List Below) */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-zinc-400">
            Output Bins
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {bins.map((bin) => {
              const routedHere = itemResults.filter(
                (r) => r.actualBin === bin.id,
              );
              const isReject = bin.id === "REJECT";
              const isReceiving =
                isRouting && routingPreview?.actualBin === bin.id;
              const isReceivingPass = isReceiving && routingPreview?.passed;
              const isReceivingFail = isReceiving && !routingPreview?.passed;

              return (
                <div
                  key={bin.id}
                  className={`rounded-xl border p-4 flex flex-col gap-3 min-h-[200px] transition-colors ${
                    isReceivingPass
                      ? "border-emerald-400 bg-emerald-500/10"
                      : isReceivingFail
                        ? "border-rose-400 bg-rose-500/10"
                        : isReject
                          ? "border-rose-500/40 bg-rose-500/5"
                          : "border-zinc-800 bg-zinc-900/70"
                  }`}
                >
                  {/* Cylinder Bin Header */}
                  <div className="flex items-start gap-3">
                    <div
                      className={`size-10 rounded-lg border flex items-center justify-center shrink-0 ${
                        isReject
                          ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
                          : isReceivingPass
                            ? "bg-emerald-500/15 border-emerald-400/60 text-emerald-300"
                            : "bg-zinc-950 border-zinc-700 text-zinc-200"
                      }`}
                    >
                      <Cylinder className="size-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-mono font-semibold ${
                            isReject ? "text-rose-300" : "text-zinc-100"
                          }`}
                        >
                          {bin.label}
                        </span>
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300 shrink-0">
                          {routedHere.length}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                        {bin.ruleSummary}
                      </p>
                    </div>
                  </div>

                  {/* Sorted Items List Below the Bin */}
                  <div className="flex-1 border-t border-zinc-800/90 pt-2.5 space-y-2 min-h-[96px]">
                    {routedHere.length === 0 ? (
                      <div className="h-full min-h-[76px] flex items-center justify-center text-[11px] font-mono text-zinc-400">
                        No packages sorted yet
                      </div>
                    ) : (
                      routedHere.map((entry) => (
                        <div
                          key={entry.item.id}
                          title={
                            entry.reason ?? `${entry.item.id} sorted correctly`
                          }
                          className={`px-2.5 py-2 rounded-md border text-[11px] font-mono space-y-1.5 ${
                            entry.passed
                              ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-200"
                              : "bg-rose-500/15 border-rose-500/45 text-rose-200"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Package
                                className={`size-3.5 shrink-0 ${COLOR_STYLES[entry.item.color].iconText}`}
                                aria-hidden="true"
                              />
                              <span className="font-semibold text-zinc-100 shrink-0">
                                {entry.item.id}
                              </span>
                              <span className="text-zinc-300 truncate">
                                {COLOR_LABELS[entry.item.color]} ·{" "}
                                {entry.item.weight}kg
                              </span>
                            </div>

                            {entry.passed ? (
                              <Check
                                className="size-3.5 text-emerald-400 shrink-0"
                                aria-label="Correct bin"
                              />
                            ) : (
                              <X
                                className="size-3.5 text-rose-300 shrink-0"
                                aria-label="Wrong bin"
                              />
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1">
                            <PackageTraitBadges item={entry.item} compact />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Speed Control Bar */}
      <div className="px-4 py-2.5 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="sorter-speed"
            className="inline-flex items-center gap-1.5 text-zinc-400"
          >
            <Gauge className="size-3.5 text-zinc-400" aria-hidden="true" />
            <span>Speed</span>
          </label>
          <input
            id="sorter-speed"
            type="range"
            min={1}
            max={5}
            step={1}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="w-24 accent-emerald-500 cursor-pointer"
          />
          <span className="text-zinc-300 w-14">{SPEED_LABELS[speed]}</span>
        </div>

        <span className="text-[11px] text-zinc-400">
          {completedCount} / {items.length} processed
        </span>
      </div>

      {/* Telemetry Footer */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/80 grid grid-cols-3 gap-2 font-mono text-xs">
        <div>
          <span className="text-[10px] text-zinc-400 block">Passed</span>
          <span className="font-semibold text-emerald-400">{passedCount}</span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 block">Failed</span>
          <span
            className={`font-semibold ${
              failedCount > 0 ? "text-rose-300" : "text-zinc-300"
            }`}
          >
            {failedCount}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 block">Status</span>
          <span
            className={`font-semibold ${
              statusLabel === "Passed"
                ? "text-emerald-400"
                : statusLabel === "Check Rules"
                  ? "text-amber-300"
                  : "text-zinc-200"
            }`}
          >
            {statusLabel}
          </span>
        </div>
      </div>
    </div>
  );
};
