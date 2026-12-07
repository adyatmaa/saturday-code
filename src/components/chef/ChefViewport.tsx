import React from "react";
import {
  type ChefCallFrame,
  type ChefServedEntry,
} from "@/lib/chef/helper";
import {
  CHEF_STEP_LABELS,
  type ChefLevel,
  type ChefPrepStep,
} from "@/lib/chef/levels";
import {
  Bell,
  Check,
  CookingPot,
  CornerDownRight,
  Flame,
  Gauge,
  Play,
  RotateCcw,
  ScrollText,
  Square,
  Utensils,
  X,
} from "lucide-react";

const SPEED_LABELS: Record<number, string> = {
  1: "Slow",
  2: "Steady",
  3: "Normal",
  4: "Fast",
  5: "Instant",
};

const STEP_STYLES: Record<ChefPrepStep, string> = {
  bread: "bg-amber-500/15 border-amber-400/45 text-amber-200",
  bun: "bg-amber-500/20 border-amber-400/50 text-amber-100",
  butter: "bg-yellow-500/15 border-yellow-400/45 text-yellow-200",
  cheese: "bg-yellow-500/20 border-yellow-400/55 text-yellow-100",
  egg: "bg-zinc-800 border-zinc-600 text-zinc-100",
  patty: "bg-rose-500/20 border-rose-400/50 text-rose-200",
  lettuce: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200",
  tomato: "bg-red-500/20 border-red-400/55 text-red-200",
  sauce: "bg-sky-500/20 border-sky-400/50 text-sky-200",
  noodle: "bg-amber-500/15 border-amber-400/45 text-amber-200",
  toasted: "bg-orange-500/20 border-orange-400/55 text-orange-200",
  grilled: "bg-orange-500/25 border-orange-400/60 text-orange-100",
};

interface ChefViewportProps {
  level: ChefLevel;
  callStack: ChefCallFrame[];
  currentPlate: ChefPrepStep[];
  servedEntries: ChefServedEntry[];
  callCount: number;
  lastReturn: { name: string; value: number } | null;
  lastActionDetail: string | null;
  isRunning: boolean;
  hasFinishedRun: boolean;
  speed: number;
  passedCount: number;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
  onRun: () => void;
  onStop: () => void;
}

export const ChefViewport: React.FC<ChefViewportProps> = ({
  level,
  callStack,
  currentPlate,
  servedEntries,
  callCount,
  lastReturn,
  lastActionDetail,
  isRunning,
  hasFinishedRun,
  speed,
  passedCount,
  onSpeedChange,
  onReset,
  onRun,
  onStop,
}) => {
  const isBillLevel = level.orders.every((o) => o.kind === "bill");
  const waitingCount = Math.max(0, level.orders.length - servedEntries.length);

  const statusLabel = isRunning
    ? "Cooking"
    : hasFinishedRun &&
        servedEntries.length === level.orders.length &&
        passedCount === level.orders.length
      ? "Passed"
      : hasFinishedRun || servedEntries.length > 0
        ? "Check Recipe"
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
            level_{String(level.id).padStart(2, "0")}.kitchen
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
              <span>Cook Orders</span>
            </button>
          )}
        </div>
      </div>

      {/* Robot Kitchen Stage */}
      <div className="p-4 sm:p-5 bg-zinc-950/70 space-y-5">
        {/* Vertical Order Queue */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <ScrollText className="size-3.5 text-zinc-300" aria-hidden="true" />
              <span>Order Queue</span>
            </span>
            <span>
              {waitingCount === 0
                ? "All served"
                : `${waitingCount} waiting`}
            </span>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5 flex flex-col gap-1.5">
            {level.orders.map((ord, idx) => {
              const served = servedEntries[idx];
              const isCurrent = isRunning && idx === servedEntries.length;

              return (
                <div
                  key={ord.id}
                  title={served?.reason ?? ord.label}
                  className={`flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-md border text-[11px] font-mono transition-colors motion-reduce:transition-none ${
                    served
                      ? served.passed
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                        : "border-rose-500/45 bg-rose-500/10 text-rose-100"
                      : isCurrent
                        ? "border-sky-400/60 bg-sky-500/10 text-sky-100"
                        : "border-zinc-700/80 bg-zinc-900 text-zinc-200"
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-zinc-100 shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="text-zinc-200 font-semibold truncate">
                        {ord.label}
                      </span>
                    </div>

                    {ord.expectedLayers && (
                      <div className="flex flex-wrap items-center gap-1">
                        {ord.expectedLayers.map((step, stepIdx) => (
                          <span
                            key={`${ord.id}-${stepIdx}`}
                            className={`px-1.5 py-0.5 rounded border text-[10px] ${STEP_STYLES[step]}`}
                          >
                            {CHEF_STEP_LABELS[step]}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {served ? (
                    served.passed ? (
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
                      Cooking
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

        {/* Live Call Stack */}
        <div className="rounded-lg border border-purple-500/35 bg-zinc-900/70 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-300">
            <span>Live Call Stack</span>
            {lastReturn && (
              <span className="px-2 py-0.5 rounded border border-purple-400/50 bg-purple-500/15 text-purple-200">
                returned {lastReturn.value}
              </span>
            )}
          </div>

          {callStack.length === 0 ? (
            <div className="text-xs font-mono text-zinc-300 py-1">
              {isRunning ? "Running: Main routine" : "Idle: Ready to run recipes"}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
              <span className="px-2 py-1 rounded border border-zinc-700 bg-zinc-950 text-zinc-300">
                Main
              </span>
              {callStack.map((frame, frameIdx) => {
                const argEntries = Object.entries(frame.params);
                const argLabel =
                  argEntries.length > 0
                    ? `(${argEntries
                        .map(([k, v]) => `${k}=${String(v)}`)
                        .join(", ")})`
                    : "()";
                const isTop = frameIdx === callStack.length - 1;
                return (
                  <React.Fragment key={`${frame.name}-${frameIdx}`}>
                    <CornerDownRight
                      className="size-3.5 text-purple-300 shrink-0"
                      aria-hidden="true"
                    />
                    <span
                      className={`px-2 py-1 rounded border ${
                        isTop
                          ? "border-purple-400/70 bg-purple-500/20 text-purple-100 font-semibold"
                          : "border-purple-500/40 bg-purple-500/10 text-purple-200"
                      }`}
                    >
                      {frame.name}
                      {argLabel}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Prep Station (Plate or Register) */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="inline-flex items-center gap-2 text-zinc-200 font-semibold">
              {isBillLevel ? (
                <Bell className="size-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <CookingPot
                  className="size-4 text-emerald-400"
                  aria-hidden="true"
                />
              )}
              <span>
                {isBillLevel ? "Cash Register Activity" : "Active Prep Plate"}
              </span>
            </span>

            {lastActionDetail && (
              <span className="text-[11px] text-emerald-300">
                {lastActionDetail}
              </span>
            )}
          </div>

          {isBillLevel ? (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/80 px-4 py-4 text-center font-mono text-xs text-zinc-300">
              {lastReturn
                ? `Last function result: ${lastReturn.name} returned ${lastReturn.value} coins`
                : "Define a returning function and pass its result into 'serve bill [ ] coins'."}
            </div>
          ) : currentPlate.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-700 bg-zinc-950/60 px-4 py-5 text-center font-mono text-xs text-zinc-300">
              Plate is clean. Ingredients appear here as your recipe builds a
              dish.
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-1.5">
              {currentPlate.map((step, idx) => (
                <div
                  key={`${step}-${idx}`}
                  className={`flex items-center justify-between px-3 py-1.5 rounded-md border text-xs font-mono ${STEP_STYLES[step]}`}
                >
                  <span className="inline-flex items-center gap-2 font-semibold">
                    {(step === "toasted" || step === "grilled") && (
                      <Flame className="size-3.5" aria-hidden="true" />
                    )}
                    <span>{CHEF_STEP_LABELS[step]}</span>
                  </span>
                  <span className="text-[10px] opacity-80">#{idx + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Serving Counter */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <Utensils className="size-3.5 text-zinc-300" aria-hidden="true" />
              <span>Serving Counter</span>
            </span>
            <span>
              {servedEntries.length} / {level.orders.length} served
            </span>
          </div>

          {servedEntries.length === 0 ? (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-4 text-center font-mono text-xs text-zinc-300">
              No completed orders served yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {servedEntries.map((entry, idx) => (
                <div
                  key={`${entry.orderIndex}-${idx}`}
                  title={entry.reason ?? "Order matched"}
                  className={`rounded-lg border p-3 font-mono text-xs space-y-1.5 ${
                    entry.passed
                      ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-100"
                      : "border-rose-500/45 bg-rose-500/10 text-rose-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      Plate #{idx + 1}
                      {entry.kind === "bill" ? ` (${entry.bill} coins)` : ""}
                    </span>
                    {entry.passed ? (
                      <Check
                        className="size-4 text-emerald-400 shrink-0"
                        aria-label="Order passed"
                      />
                    ) : (
                      <X
                        className="size-4 text-rose-300 shrink-0"
                        aria-label="Order failed"
                      />
                    )}
                  </div>

                  {entry.layers && entry.layers.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {entry.layers.map((step, sIdx) => (
                        <span
                          key={`${idx}-${sIdx}`}
                          className={`px-1.5 py-0.5 rounded border text-[10px] ${STEP_STYLES[step]}`}
                        >
                          {CHEF_STEP_LABELS[step]}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Speed Control Bar */}
      <div className="px-4 py-2.5 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="chef-speed"
            className="inline-flex items-center gap-1.5 text-zinc-300"
          >
            <Gauge className="size-3.5 text-zinc-300" aria-hidden="true" />
            <span>Speed</span>
          </label>
          <input
            id="chef-speed"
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
          {servedEntries.length} / {level.orders.length}{" "}
          {level.orders.length === 1 ? "order" : "orders"} served
        </span>
      </div>

      {/* Telemetry Footer */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/80 grid grid-cols-3 gap-2 font-mono text-xs">
        <div>
          <span className="text-[10px] text-zinc-300 block">Served</span>
          <span className="font-semibold text-emerald-400">
            {passedCount} / {level.orders.length}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-300 block">Recipe Calls</span>
          <span className="font-semibold text-zinc-200">{callCount}</span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-300 block">Status</span>
          <span
            className={`font-semibold ${
              statusLabel === "Passed"
                ? "text-emerald-400"
                : statusLabel === "Check Recipe"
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
