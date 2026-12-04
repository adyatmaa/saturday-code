import React from "react";
import {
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
  FlaskConical,
  Gauge,
  Play,
  RotateCcw,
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

const BEAKER_PALETTE = [
  {
    border: "border-emerald-500/45",
    iconBox: "bg-emerald-500/15 border-emerald-400/50 text-emerald-300",
    fill: "bg-emerald-500",
    badge: "bg-emerald-500/15 border-emerald-400/50 text-emerald-200",
  },
  {
    border: "border-sky-500/45",
    iconBox: "bg-sky-500/15 border-sky-400/50 text-sky-300",
    fill: "bg-sky-400",
    badge: "bg-sky-500/15 border-sky-400/50 text-sky-200",
  },
  {
    border: "border-amber-500/45",
    iconBox: "bg-amber-500/15 border-amber-400/50 text-amber-300",
    fill: "bg-amber-400",
    badge: "bg-amber-500/15 border-amber-400/50 text-amber-200",
  },
  {
    border: "border-violet-500/45",
    iconBox: "bg-violet-500/15 border-violet-400/50 text-violet-300",
    fill: "bg-violet-400",
    badge: "bg-violet-500/15 border-violet-400/50 text-violet-200",
  },
  {
    border: "border-rose-500/45",
    iconBox: "bg-rose-500/15 border-rose-400/50 text-rose-300",
    fill: "bg-rose-400",
    badge: "bg-rose-500/15 border-rose-400/50 text-rose-200",
  },
];

const DISPENSER_LABELS: Record<PotionDispenserId, string> = {
  A: "Dispenser A",
  B: "Dispenser B",
};

const FLASK_LABELS: Record<PotionFlaskId, string> = {
  A: "Flask A",
  B: "Flask B",
};

const formatStepActionTag = (event: PotionStepEvent): string | null => {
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

  const completedCount = orderResults.length;
  const statusLabel = isRunning
    ? "Mixing"
    : completedCount === level.orders.length && failedCount === 0
      ? "Passed"
      : completedCount > 0
        ? "Check Brew"
        : "Ready";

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

        {/* Active Customer Order + Dispenser Inputs */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-zinc-200 font-semibold">
              Order {displayOrderIndex + 1} of {level.orders.length}:{" "}
              <span className="text-emerald-300">{activeOrder.label}</span>
            </span>
          </div>

          {level.activeDispensers.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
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
        </div>

        {/* Variable Beakers Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-300">
            <span>Your Variable Beakers</span>
            <span>
              {allVariableNames.length}{" "}
              {allVariableNames.length === 1 ? "beaker" : "beakers"}
            </span>
          </div>

          {allVariableNames.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 px-4 py-6 text-center text-xs text-zinc-300">
              No variable beakers yet. Click{" "}
              <span className="font-mono font-semibold text-emerald-300">
                + New Variable
              </span>{" "}
              above the blocks to name your first beaker.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allVariableNames.map((varName, idx) => {
                const palette = BEAKER_PALETTE[idx % BEAKER_PALETTE.length];
                const hasValue = Object.prototype.hasOwnProperty.call(
                  variableValues,
                  varName,
                );
                const val = hasValue ? variableValues[varName] : null;
                const fillPct =
                  val === null ? 0 : Math.max(0, Math.min(100, val));
                const isActiveTarget =
                  lastEvent?.varName === varName && lastEvent.action !== "pour";
                const actionTag = isActiveTarget
                  ? formatStepActionTag(lastEvent)
                  : null;

                return (
                  <div
                    key={varName}
                    className={`rounded-xl border p-3.5 bg-zinc-900/75 space-y-2.5 transition-colors motion-reduce:transition-none ${
                      isActiveTarget ? palette.border : "border-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`size-8 rounded-lg border flex items-center justify-center shrink-0 ${palette.iconBox}`}
                        >
                          <Beaker className="size-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-semibold text-zinc-100 truncate block">
                            {varName}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-300">
                            {val === null ? "-- ml" : `${val} ml`}
                          </span>
                        </div>
                      </div>

                      {actionTag && (
                        <span
                          className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold shrink-0 ${palette.badge}`}
                        >
                          {actionTag}
                        </span>
                      )}
                    </div>

                    <div
                      className="h-2.5 w-full rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden"
                      aria-label={`${varName} level`}
                    >
                      <div
                        style={{ width: `${fillPct}%` }}
                        className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${palette.fill}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Target Order Flasks */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-zinc-300">
            Target Order Flasks
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              const fillPct = hasPoured
                ? Math.max(0, Math.min(100, pouredMl))
                : 0;

              return (
                <div
                  key={flaskId}
                  className={`rounded-xl border p-4 space-y-3 transition-colors motion-reduce:transition-none ${
                    matchesTarget
                      ? "border-emerald-400/70 bg-emerald-500/10"
                      : hasPoured && !isRunning
                        ? "border-rose-400/60 bg-rose-500/10"
                        : isPouringHere
                          ? "border-sky-400/70 bg-sky-500/10"
                          : "border-zinc-800 bg-zinc-900/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`size-9 rounded-lg border flex items-center justify-center shrink-0 ${
                          matchesTarget
                            ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-300"
                            : "bg-zinc-950 border-zinc-700 text-zinc-200"
                        }`}
                      >
                        <FlaskConical className="size-4" aria-hidden="true" />
                      </div>
                      <div>
                        <span className="text-xs font-mono font-semibold text-zinc-100 block">
                          {FLASK_LABELS[flaskId]}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-300">
                          Target: {targetMl} ml
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-xs">
                      <span
                        className={
                          matchesTarget
                            ? "text-emerald-300 font-semibold"
                            : hasPoured && !isRunning
                              ? "text-rose-200 font-semibold"
                              : "text-zinc-200"
                        }
                      >
                        {hasPoured ? `${pouredMl} ml` : "0 ml"}
                      </span>

                      {matchesTarget ? (
                        <Check
                          className="size-4 text-emerald-400 shrink-0"
                          aria-label="Target matched"
                        />
                      ) : hasPoured && !isRunning ? (
                        <X
                          className="size-4 text-rose-300 shrink-0"
                          aria-label="Target mismatch"
                        />
                      ) : null}
                    </div>
                  </div>

                  <div className="h-3 w-full rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                    <div
                      style={{ width: `${fillPct}%` }}
                      className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${
                        hasPoured && !matchesTarget && !isRunning
                          ? "bg-rose-400"
                          : "bg-emerald-500"
                      }`}
                    />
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
