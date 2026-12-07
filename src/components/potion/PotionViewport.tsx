import React from "react";
import {
  BEAKER_PALETTES,
  type PotionOrderResult,
  type PotionStepEvent,
} from "@/lib/potion/helper";
import {
  type PotionDispenserId,
  type PotionFlaskId,
  type PotionLevel,
} from "@/lib/potion/levels";
import {
  ArrowRight,
  Beaker,
  Check,
  Droplets,
  Gauge,
  Play,
  RotateCcw,
  Square,
  X,
} from "lucide-react";
import {
  BeakerGlassSvg,
  TargetFlaskSvg,
} from "./PotionGlassware";

const SPEED_LABELS: Record<number, string> = {
  1: "Slow",
  2: "Steady",
  3: "Normal",
  4: "Fast",
  5: "Instant",
};

const DISPENSER_LABELS: Record<PotionDispenserId, string> = {
  A: "Dispenser A",
  B: "Dispenser B",
};

const FLASK_LABELS: Record<PotionFlaskId, string> = {
  A: "Flask A",
  B: "Flask B",
};

const formatStepActionTag = (
  event: PotionStepEvent,
  varName: string,
): string | null => {
  if (event.action === "pour" && event.sourceVar === varName) {
    return `POURING -> ${event.flask ?? "A"}`;
  }
  if (event.varName !== varName) return null;
  if (event.action === "set") return "SET";
  if (event.action === "overwrite") {
    return `${event.prevValue ?? 0} -> ${event.nextValue ?? 0}`;
  }
  if (event.action === "change") {
    const delta = event.delta ?? 0;
    return delta >= 0 ? `+${delta}` : `${delta}`;
  }
  if (event.action === "read") return "READ";
  return null;
};

const buildLabNarration = (
  lastEvent: PotionStepEvent | null,
  isRunning: boolean,
  statusLabel: string,
  requiredFlasks: PotionFlaskId[],
): string => {
  if (lastEvent) {
    if (lastEvent.action === "set" && lastEvent.varName) {
      return `Stored ${lastEvent.nextValue ?? 0} ml inside '${lastEvent.varName}' beaker.`;
    }
    if (lastEvent.action === "overwrite" && lastEvent.varName) {
      return `Refilled '${lastEvent.varName}' beaker: ${lastEvent.prevValue ?? 0} ml -> ${lastEvent.nextValue ?? 0} ml.`;
    }
    if (lastEvent.action === "change" && lastEvent.varName) {
      const delta = lastEvent.delta ?? 0;
      const sign = delta >= 0 ? "+" : "";
      return `Updated '${lastEvent.varName}' beaker by ${sign}${delta} ml (now ${lastEvent.nextValue ?? 0} ml).`;
    }
    if (lastEvent.action === "read" && lastEvent.varName) {
      return `Measuring '${lastEvent.varName}' beaker (${lastEvent.nextValue ?? 0} ml)...`;
    }
    if (lastEvent.action === "pour" && lastEvent.flask) {
      if (lastEvent.sourceVar) {
        return `Pouring ${lastEvent.amount ?? 0} ml from '${lastEvent.sourceVar}' beaker into ${FLASK_LABELS[lastEvent.flask]}...`;
      }
      return `Pouring ${lastEvent.amount ?? 0} ml into ${FLASK_LABELS[lastEvent.flask]}...`;
    }
  }

  if (statusLabel === "Passed") {
    return "Every target flask reached its dashed goal line cleanly!";
  }
  if (statusLabel === "Check Brew") {
    return "Compare each flask's liquid height with its yellow dashed goal line.";
  }
  if (isRunning) {
    return "Mixing order...";
  }

  const flaskList =
    requiredFlasks.length === 2 ? "Flask A and Flask B" : "Flask A";
  return `Goal: Store numbers inside your variable beaker, then pour them into ${flaskList} to hit the dashed target line.`;
};

interface PotionViewportProps {
  level: PotionLevel;
  workspaceVariables: string[];
  currentOrderIndex: number | null;
  variableValues: Record<string, number>;
  pouredFlasks: Partial<Record<PotionFlaskId, number>>;
  lastEvent: PotionStepEvent | null;
  orderResults: PotionOrderResult[];
  isRunning: boolean;
  speed: number;
  passedCount: number;
  failedCount: number;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
  onRun: () => void;
  onStop: () => void;
}

export const PotionViewport: React.FC<PotionViewportProps> = ({
  level,
  workspaceVariables,
  currentOrderIndex,
  variableValues,
  pouredFlasks,
  lastEvent,
  orderResults,
  isRunning,
  speed,
  passedCount,
  failedCount,
  onSpeedChange,
  onReset,
  onRun,
  onStop,
}) => {
  const displayOrderIndex =
    currentOrderIndex !== null
      ? currentOrderIndex
      : orderResults.length > 0
        ? orderResults.length - 1
        : 0;
  const activeOrder = level.orders[displayOrderIndex] ?? level.orders[0];

  const allVariableNames: string[] = [];
  for (const name of workspaceVariables) {
    if (!allVariableNames.includes(name)) allVariableNames.push(name);
  }
  for (const name of Object.keys(variableValues)) {
    if (!allVariableNames.includes(name)) allVariableNames.push(name);
  }

  const maxBeakerScale = Math.max(
    100,
    ...Object.values(variableValues).map((v) => (Number.isFinite(v) ? v : 0)),
  );

  const completedCount = orderResults.length;
  const statusLabel = isRunning
    ? "Mixing"
    : completedCount === level.orders.length && failedCount === 0
      ? "Passed"
      : completedCount > 0
        ? "Check Brew"
        : "Ready";

  const narration = buildLabNarration(
    lastEvent,
    isRunning,
    statusLabel,
    level.requiredFlasks,
  );

  const sourceVarIdx =
    lastEvent?.action === "pour" && lastEvent.sourceVar
      ? allVariableNames.indexOf(lastEvent.sourceVar)
      : -1;
  const pourStreamHex =
    sourceVarIdx >= 0
      ? BEAKER_PALETTES[sourceVarIdx % BEAKER_PALETTES.length].hex
      : "#10b981";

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
            level_{String(level.id).padStart(2, "0")}.lab
          </span>
          <span className="text-zinc-500">|</span>
          <span className="text-zinc-300 shrink-0">
            {level.orders.length}{" "}
            {level.orders.length === 1 ? "order" : "orders"}
          </span>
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
              <span>Mix Potions</span>
            </button>
          )}
        </div>
      </div>

      {/* Lab Bench Stage */}
      <div className="p-4 sm:p-5 bg-zinc-950/70 space-y-5">
        {/* Multi-Order Queue (for levels with multiple customer orders) */}
        {level.orders.length > 1 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-300">
              <span>Order Queue</span>
              <span>
                {completedCount >= level.orders.length
                  ? "All checked"
                  : `${level.orders.length - completedCount} waiting`}
              </span>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5 flex flex-col gap-1.5">
              {level.orders.map((ord, idx) => {
                const res = orderResults[idx];
                const isCurrent = isRunning && currentOrderIndex === idx;

                return (
                  <div
                    key={ord.id}
                    title={res?.reason ?? ord.label}
                    className={`flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-[11px] font-mono transition-colors motion-reduce:transition-none ${
                      res
                        ? res.passed
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                          : "border-rose-500/45 bg-rose-500/10 text-rose-100"
                        : isCurrent
                          ? "border-sky-400/60 bg-sky-500/10 text-sky-100"
                          : "border-zinc-700/80 bg-zinc-900 text-zinc-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="font-semibold text-zinc-100 shrink-0">
                        #{idx + 1}
                      </span>

                      {level.activeDispensers.map((slot) => (
                        <span
                          key={slot}
                          className="px-1.5 py-0.5 rounded border border-sky-400/40 bg-sky-500/15 text-sky-200"
                        >
                          Disp {slot}: {ord.inputs[slot] ?? 0} ml
                        </span>
                      ))}

                      <ArrowRight
                        className="size-3 text-zinc-400 shrink-0"
                        aria-hidden="true"
                      />

                      {level.requiredFlasks.map((flaskId) => (
                        <span
                          key={flaskId}
                          className="px-1.5 py-0.5 rounded border border-zinc-700 bg-zinc-950 text-zinc-200"
                        >
                          Flask {flaskId}: {ord.expectedFlasks[flaskId] ?? 0} ml
                        </span>
                      ))}
                    </div>

                    {res ? (
                      res.passed ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-emerald-400/50 bg-emerald-500/15 text-emerald-200 shrink-0">
                          <Check className="size-3" aria-hidden="true" />
                          <span>Pass</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-rose-400/50 bg-rose-500/15 text-rose-200 shrink-0">
                          <X className="size-3" aria-hidden="true" />
                          <span>Fail</span>
                        </span>
                      )
                    ) : isCurrent ? (
                      <span className="px-1.5 py-0.5 rounded border border-sky-400/60 bg-sky-500/20 text-sky-200 shrink-0">
                        Mixing
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded border border-zinc-700 bg-zinc-950 text-zinc-300 shrink-0">
                        Waiting
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Customer Order + Live Step Narration */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-zinc-200 font-semibold">
              Order {displayOrderIndex + 1} of {level.orders.length}:{" "}
              <span className="text-emerald-300">{activeOrder.label}</span>
            </span>
          </div>

          {level.activeDispensers.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {level.activeDispensers.map((slot) => (
                <div
                  key={slot}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-sky-500/40 bg-sky-500/15 text-xs font-mono text-sky-200"
                >
                  <Droplets
                    className="size-3.5 text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{DISPENSER_LABELS[slot]}:</span>
                  <span className="font-semibold text-white">
                    {activeOrder.inputs[slot] ?? 0} ml
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-zinc-200 bg-zinc-950/75 border border-zinc-800 rounded-md px-3 py-2 leading-relaxed">
            {narration}
          </p>
        </div>

        {/* Variable Beakers Grid (Animated Glassware) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-300">
            <span>1. Your Variable Beakers (Hold Ingredients)</span>
            <span>
              {allVariableNames.length}{" "}
              {allVariableNames.length === 1 ? "beaker" : "beakers"}
            </span>
          </div>

          {allVariableNames.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 px-4 py-5 flex flex-col items-center gap-2 text-center text-xs text-zinc-300">
              <div className="size-10 rounded-lg border border-zinc-700 bg-zinc-900 flex items-center justify-center text-zinc-300">
                <Beaker className="size-5" aria-hidden="true" />
              </div>
              <p className="max-w-xs leading-relaxed">
                No variable beakers yet. Click{" "}
                <span className="font-mono font-semibold text-emerald-300">
                  + New Variable
                </span>{" "}
                above the blocks to put your first glass beaker on the bench.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allVariableNames.map((varName, idx) => {
                const palette = BEAKER_PALETTES[idx % BEAKER_PALETTES.length];
                const hasValue = Object.prototype.hasOwnProperty.call(
                  variableValues,
                  varName,
                );
                const val = hasValue ? variableValues[varName] : null;
                const isPouringSource =
                  isRunning &&
                  lastEvent?.action === "pour" &&
                  lastEvent.sourceVar === varName;
                const isUpdating =
                  isRunning &&
                  lastEvent?.varName === varName &&
                  lastEvent.action !== "pour";
                const actionTag = lastEvent
                  ? formatStepActionTag(lastEvent, varName)
                  : null;

                return (
                  <div
                    key={varName}
                    className={`rounded-xl border p-3.5 bg-zinc-900/75 flex items-center gap-3 transition-colors motion-reduce:transition-none ${
                      isUpdating || isPouringSource
                        ? palette.border
                        : "border-zinc-800"
                    }`}
                  >
                    <BeakerGlassSvg
                      value={val}
                      maxScale={maxBeakerScale}
                      fillHex={palette.hex}
                      surfaceHex={palette.surfaceHex}
                      isUpdating={isUpdating}
                      isPouring={isPouringSource}
                      label={varName}
                    />

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div>
                        <span className="font-mono text-xs font-semibold text-zinc-100 truncate block">
                          {varName}
                        </span>
                        <span
                          className={`font-mono text-sm font-bold block ${
                            val === null ? "text-zinc-300" : palette.text
                          }`}
                        >
                          {val === null ? "Empty (-- ml)" : `${val} ml`}
                        </span>
                      </div>

                      {actionTag && (
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold ${palette.badge}`}
                        >
                          {actionTag}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Target Order Flasks (Animated Pouring Stream + Dashed Target Line) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-300">
            <span>2. Target Order Flasks (Pour to Goal Line)</span>
            <span className="text-amber-300">Dashed line = Target</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {level.requiredFlasks.map((flaskId) => {
              const targetMl = activeOrder.expectedFlasks[flaskId] ?? 0;
              const pouredMl = pouredFlasks[flaskId];
              const isPouringHere =
                isRunning &&
                lastEvent?.action === "pour" &&
                lastEvent.flask === flaskId;
              const hasPoured = pouredMl !== undefined;
              const matchesTarget =
                hasPoured && Math.abs(pouredMl - targetMl) <= 0.001;
              const hasMismatch = hasPoured && !matchesTarget && !isRunning;

              const statusBadge = isPouringHere ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-sky-400/55 bg-sky-500/15 text-sky-200 font-mono text-[11px]">
                  <Droplets className="size-3" aria-hidden="true" />
                  <span>Pouring...</span>
                </span>
              ) : matchesTarget ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-400/55 bg-emerald-500/15 text-emerald-200 font-mono text-[11px]">
                  <Check className="size-3" aria-hidden="true" />
                  <span>Matched</span>
                </span>
              ) : hasMismatch ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-rose-400/55 bg-rose-500/15 text-rose-200 font-mono text-[11px]">
                  <X className="size-3" aria-hidden="true" />
                  <span>
                    {(pouredMl ?? 0) < targetMl ? "Too Low" : "Too High"}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded border border-zinc-700 bg-zinc-950 text-zinc-300 font-mono text-[11px]">
                  Waiting
                </span>
              );

              return (
                <div
                  key={flaskId}
                  className={`rounded-xl border p-4 flex flex-col gap-3 min-h-[225px] transition-colors motion-reduce:transition-none ${
                    matchesTarget
                      ? "border-emerald-400/70 bg-emerald-500/10"
                      : hasMismatch
                        ? "border-rose-400/60 bg-rose-500/10"
                        : isPouringHere
                          ? "border-sky-400/70 bg-sky-500/10"
                          : "border-zinc-800 bg-zinc-900/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-zinc-100">
                      {FLASK_LABELS[flaskId]}
                    </span>
                    {statusBadge}
                  </div>

                  <TargetFlaskSvg
                    targetMl={targetMl}
                    pouredMl={pouredMl}
                    isPouring={isPouringHere}
                    matchesTarget={matchesTarget}
                    hasMismatch={hasMismatch}
                    streamHex={pourStreamHex}
                    sourceLabel={
                      isPouringHere ? lastEvent?.sourceVar : undefined
                    }
                    flaskLabel={FLASK_LABELS[flaskId]}
                  />

                  <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-300">
                      Poured:{" "}
                      <strong
                        className={
                          matchesTarget
                            ? "text-emerald-300"
                            : hasMismatch
                              ? "text-rose-200"
                              : "text-zinc-100"
                        }
                      >
                        {hasPoured ? `${pouredMl} ml` : "0 ml"}
                      </strong>
                    </span>
                    <span className="text-amber-300">
                      Goal: {targetMl} ml
                    </span>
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
            htmlFor="potion-speed"
            className="inline-flex items-center gap-1.5 text-zinc-300"
          >
            <Gauge className="size-3.5 text-zinc-300" aria-hidden="true" />
            <span>Speed</span>
          </label>
          <input
            id="potion-speed"
            type="range"
            min={1}
            max={5}
            step={1}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="w-24 accent-emerald-500 cursor-pointer"
          />
          <span className="text-zinc-200 w-14">{SPEED_LABELS[speed]}</span>
        </div>

        <span className="text-[11px] text-zinc-300">
          {completedCount} / {level.orders.length}{" "}
          {level.orders.length === 1 ? "order" : "orders"} checked
        </span>
      </div>

      {/* Telemetry Footer */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/80 grid grid-cols-3 gap-2 font-mono text-xs">
        <div>
          <span className="text-[10px] text-zinc-300 block">Passed</span>
          <span className="font-semibold text-emerald-400">
            {passedCount} / {level.orders.length}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-300 block">Variables</span>
          <span className="font-semibold text-zinc-200">
            {allVariableNames.length}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-300 block">Status</span>
          <span
            className={`font-semibold ${
              statusLabel === "Passed"
                ? "text-emerald-400"
                : statusLabel === "Check Brew"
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
