import React from "react";
import mazeAvatar from "@/assets/maze/ava.svg";
import {
  DIR_LABELS,
  type Direction,
  type Position,
} from "@/lib/maze/helper";
import { Flag, Play, RotateCcw, Square } from "lucide-react";

interface MazeViewportProps {
  levelIndex: number;
  grid: number[][];
  playerPos: Position;
  playerDir: Direction;
  rotationDeg: number;
  steps: number;
  visited: Set<string>;
  isGoalReached: boolean;
  isRunning: boolean;
  wallBump: boolean;
  onReset: () => void;
  onRun: () => void;
  onStop: () => void;
}

export const MazeViewport: React.FC<MazeViewportProps> = ({
  levelIndex,
  grid,
  playerPos,
  playerDir,
  rotationDeg,
  steps,
  visited,
  isGoalReached,
  isRunning,
  wallBump,
  onReset,
  onRun,
  onStop,
}) => {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col">
      {/* Viewport Header */}
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300">
          <span
            className={`size-2 rounded-full ${
              isRunning ? "bg-emerald-400 animate-pulse" : "bg-emerald-500"
            }`}
          />
          <span>level_{String(levelIndex + 1).padStart(2, "0")}.map</span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-400">
            {rows}×{cols}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3" />
            <span>Reset</span>
          </button>

          {isRunning ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold transition-colors cursor-pointer"
            >
              <Square className="size-3 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRun}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold transition-colors cursor-pointer"
            >
              <Play className="size-3 fill-current" />
              <span>Run Program</span>
            </button>
          )}
        </div>
      </div>

      {/* Maze Grid Canvas */}
      <div className="p-5 sm:p-6 flex items-center justify-center bg-zinc-950/70">
        <div
          className={`grid gap-1.5 w-full max-w-[380px] aspect-square transition-transform duration-150 ${
            wallBump ? "translate-x-1" : ""
          }`}
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          }}
          role="grid"
          aria-label={`Maze Level ${levelIndex + 1}`}
        >
          {grid.map((rowArr, rIdx) =>
            rowArr.map((cell, cIdx) => {
              const isPlayer =
                playerPos.row === rIdx && playerPos.col === cIdx;
              const isStart = cell === 2;
              const isGoal = cell === 3;
              const isPath = cell !== 0;
              const isVisited = visited.has(`${rIdx},${cIdx}`);

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  role="gridcell"
                  aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}: ${
                    isPlayer
                      ? "Player"
                      : isGoal
                        ? "Goal"
                        : isStart
                          ? "Start"
                          : isPath
                            ? "Path"
                            : "Wall"
                  }`}
                  className={`relative rounded-md border flex items-center justify-center aspect-square transition-colors ${
                    !isPath
                      ? "bg-zinc-950 border-zinc-900/90"
                      : isGoal
                        ? "bg-emerald-500/15 border-emerald-500/50"
                        : isVisited
                          ? "bg-zinc-800 border-zinc-700/80"
                          : "bg-zinc-800/60 border-zinc-700/50"
                  }`}
                >
                  {isPath && !isPlayer && !isGoal && !isStart && (
                    <span
                      className={`size-1.5 rounded-full ${
                        isVisited ? "bg-emerald-500/40" : "bg-zinc-600/60"
                      }`}
                    />
                  )}

                  {isStart && !isPlayer && (
                    <span className="text-[10px] font-mono font-semibold text-zinc-400">
                      S
                    </span>
                  )}

                  {isGoal && !isPlayer && (
                    <Flag className="size-4 text-emerald-400" />
                  )}

                  {isPlayer && (
                    <img
                      src={mazeAvatar}
                      alt="Maze agent"
                      style={{ transform: `rotate(${rotationDeg}deg)` }}
                      className={`size-6 sm:size-7 rounded-md shadow-sm transition-transform duration-150 ${
                        isGoalReached
                          ? "ring-2 ring-emerald-300 ring-offset-1 ring-offset-zinc-950"
                          : ""
                      }`}
                    />
                  )}
                </div>
              );
            }),
          )}
        </div>
      </div>

      {/* Telemetry Footer */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/80 grid grid-cols-3 gap-2 font-mono text-xs">
        <div>
          <span className="text-[10px] text-zinc-400 block">Position</span>
          <span className="font-semibold text-zinc-100">
            ({playerPos.row}, {playerPos.col})
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 block">Facing</span>
          <span className="font-semibold text-zinc-100">
            {DIR_LABELS[playerDir]}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 block">Steps</span>
          <span className="font-semibold text-zinc-100">{steps}</span>
        </div>
      </div>
    </div>
  );
};
