import React from "react";
import mazeAvatar from "@/assets/maze/ava.svg";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Flag,
  // HelpCircle,
  Sparkles,
} from "lucide-react";

interface MazeStatusPanelProps {
  levelIndex: number;
  hasNextLevel: boolean;
  isGoalReached: boolean;
  isRunning: boolean;
  steps: number;
  blockCount: number;
  maxBlocks: number | null;
  unlockedBlockNote?: string;
  hint: string;
  showHint: boolean;
  errorMsg: string | null;
  // onToggleHint: () => void;
  onNextLevel: () => void;
}

export const MazeStatusPanel: React.FC<MazeStatusPanelProps> = ({
  levelIndex,
  hasNextLevel,
  isGoalReached,
  isRunning,
  steps,
  blockCount,
  maxBlocks,
  unlockedBlockNote,
  hint,
  showHint,
  errorMsg,
  // onToggleHint,
  onNextLevel,
}) => {
  return (
    <>
      {unlockedBlockNote && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 flex items-center gap-2 text-xs text-emerald-300 font-mono">
          <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{unlockedBlockNote}</span>
        </div>
      )}
      {/* Completion Banner */}
      {isGoalReached && !isRunning && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-emerald-300">
                Level {levelIndex + 1} Solved
              </h2>
              <p className="text-xs text-zinc-300 mt-0.5">
                Goal reached in {steps} {steps === 1 ? "step" : "steps"} using{" "}
                {blockCount} {blockCount === 1 ? "block" : "blocks"}.
              </p>
            </div>
          </div>

          {hasNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Execution Error / Hint Banner */}
      {errorMsg && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
          <AlertTriangle className="size-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Level Hint & Block Budget Card */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-zinc-400">
            {maxBlocks !== null
              ? `Block limit: max ${maxBlocks} blocks`
              : "No block limit (sequential practice)"}
          </span>

          {/* <button
            type="button"
            onClick={onToggleHint}
            className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-emerald-400 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded px-1.5 py-0.5"
          >
            <HelpCircle className="size-3.5" aria-hidden="true" />
            <span>{showHint ? "Hide Hint" : "Show Hint"}</span>
          </button> */}
        </div>

        {showHint && (
          <p className="text-zinc-300 leading-relaxed pt-1 border-t border-zinc-800/80">
            {hint}
          </p>
        )}
      </div>

      {/* Compact Tile Legend */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-400">
        <div className="flex items-center gap-1.5">
          <img
            src={mazeAvatar}
            alt="Agent"
            className="size-4 rounded rotate-90"
          />
          <span>Agent (2)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-4 rounded bg-emerald-500/15 border border-emerald-500/50 flex items-center justify-center">
            <Flag className="size-2.5 text-emerald-400" />
          </span>
          <span>Goal (3)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-4 rounded bg-zinc-800/80 border border-zinc-700/60" />
          <span>Path (1)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-4 rounded bg-zinc-950 border border-zinc-900" />
          <span>Wall (0)</span>
        </div>
      </div>
    </>
  );
};
