import React from "react";
import { type SorterLevel } from "@/lib/sorter/levels";
import { SlidersHorizontal } from "lucide-react";

interface SorterHeaderProps {
  levelIndex: number;
  levels: SorterLevel[];
  completedLevels: Set<number>;
  onSelectLevel: (idx: number) => void;
}

export const SorterHeader: React.FC<SorterHeaderProps> = ({
  levelIndex,
  levels,
  completedLevels,
  onSelectLevel,
}) => {
  const currentLevel = levels[levelIndex];

  return (
    <div className="border-b border-zinc-800 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
      <div className="space-y-2">
        <div className="inline-flex flex-wrap items-center gap-2 px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/90 text-xs font-mono text-zinc-300">
          <SlidersHorizontal
            className="size-3.5 text-emerald-400"
            aria-hidden="true"
          />
          <span>CON-103</span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-300">
            Level {String(levelIndex + 1).padStart(2, "0")} of {levels.length}
          </span>
          <span className="text-zinc-600">/</span>
          <span className="text-emerald-400">{currentLevel.concept}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Conveyor Sorter: {currentLevel.title}
        </h1>

        <p className="text-sm text-zinc-300 max-w-2xl">
          {currentLevel.description}
        </p>
      </div>

      {/* Level Selector Pills */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="Conveyor Sorter levels"
      >
        {levels.map((lvl, idx) => {
          const isActive = idx === levelIndex;
          const isCompleted = completedLevels.has(lvl.id);
          return (
            <button
              key={lvl.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLevel(idx)}
              className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] px-2.5 py-1.5 rounded-md font-mono text-xs border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isActive
                  ? "bg-emerald-500 border-emerald-500 text-zinc-950 font-semibold"
                  : isCompleted
                    ? "bg-zinc-900/90 border-emerald-500/50 text-emerald-300 hover:border-emerald-400"
                    : "bg-zinc-900/70 border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500"
              }`}
            >
              <span>L{String(lvl.id).padStart(2, "0")}</span>
              {isCompleted && (
                <span
                  className={`size-1.5 rounded-full ${
                    isActive ? "bg-zinc-950" : "bg-emerald-400"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
