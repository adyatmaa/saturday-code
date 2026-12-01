import React from "react";
import { Map as MapIcon } from "lucide-react";

interface MazeHeaderProps {
  levelIndex: number;
  totalLevels: number;
  completedLevels: Set<number>;
  onSelectLevel: (idx: number) => void;
}

export const MazeHeader: React.FC<MazeHeaderProps> = ({
  levelIndex,
  totalLevels,
  completedLevels,
  onSelectLevel,
}) => {
  return (
    <div className="border-b border-zinc-800 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/90 text-xs font-mono text-zinc-300">
          <MapIcon className="size-3.5 text-emerald-400" />
          <span>LOG-101</span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-400">
            Level {String(levelIndex + 1).padStart(2, "0")} of {totalLevels}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Maze Blockly Challenge
        </h1>

        <p className="text-sm text-zinc-400 max-w-xl">
          Arrange logic blocks in the workspace to guide the agent from the
          start tile to the goal flag.
        </p>
      </div>

      {/* Level Selector Pills */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="Maze levels"
      >
        {Array.from({ length: totalLevels }, (_, idx) => {
          const isActive = idx === levelIndex;
          const isCompleted = completedLevels.has(idx + 1);
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLevel(idx)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs border transition-colors cursor-pointer ${
                isActive
                  ? "bg-emerald-500 border-emerald-500 text-zinc-950 font-semibold"
                  : isCompleted
                    ? "bg-zinc-900/90 border-emerald-500/40 text-emerald-300 hover:border-emerald-400"
                    : "bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700"
              }`}
            >
              <span>L{String(idx + 1).padStart(2, "0")}</span>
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
