import React from "react";
import { Link } from "react-router-dom";
import { type MazeLevelProgress } from "@/lib/maze/storage";
import { type TurtleLevelProgress } from "@/lib/turtle/storage";
import { ArrowUpRight, CheckCircle2, Trash2 } from "lucide-react";

interface SavedProgressSectionProps {
  finishedMazeLevels: MazeLevelProgress[];
  finishedTurtleLevels: TurtleLevelProgress[];
  totalQuestionsCount: number;
  hasSavedProgress: boolean;
  onResetAllProgress: () => void;
}

export const SavedProgressSection: React.FC<SavedProgressSectionProps> = ({
  finishedMazeLevels,
  finishedTurtleLevels,
  totalQuestionsCount,
  hasSavedProgress,
  onResetAllProgress,
}) => {
  const totalFinishedCount =
    finishedMazeLevels.length + finishedTurtleLevels.length;

  return (
    <div className="mt-16 pt-10 border-t border-zinc-800/80 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-white">
              Finished Questions
            </h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200">
              {totalFinishedCount} / {totalQuestionsCount} solved
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Your block solutions are saved locally per level in localStorage.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAllProgress}
          disabled={!hasSavedProgress}
          className={`inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
            hasSavedProgress
              ? "border-red-400/50 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:border-red-400 cursor-pointer"
              : "border-zinc-700 bg-zinc-900/50 text-zinc-400 cursor-not-allowed"
          }`}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>Reset All Progress</span>
        </button>
      </div>

      {totalFinishedCount === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-medium text-zinc-200">
              No finished questions yet
            </div>
            <p className="text-xs text-zinc-400">
              Solve a level in the Maze or Turtle workspace to save your code
              and track your progress here.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/catalog/maze/1"
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span>Start Maze Level 01</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/catalog/turtle/1"
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg border border-zinc-500 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span>Start Turtle Level 01</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {finishedMazeLevels.map((item) => (
            <div
              key={`maze-${item.level}`}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200">
                    Maze L{String(item.level).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Solved
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
                  <span>{item.steps ?? 0} steps</span>
                  <span className="text-zinc-600">·</span>
                  <span>{item.blockCount ?? 0} blocks</span>
                </div>

                {item.code && (
                  <pre className="rounded-md bg-zinc-950 border border-zinc-800/80 p-2.5 text-[10px] font-mono text-zinc-300 overflow-x-auto max-h-24 leading-relaxed">
                    <code>{item.code}</code>
                  </pre>
                )}
              </div>

              <Link
                to={`/catalog/maze/${item.level}`}
                className="inline-flex items-center justify-center gap-1.5 w-full min-h-[44px] sm:min-h-[36px] py-2 px-3 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-200 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>Review Solution</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}

          {finishedTurtleLevels.map((item) => (
            <div
              key={`turtle-${item.level}`}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200">
                    Turtle L{String(item.level).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Solved
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
                  <span>{item.accuracy ?? 100}% match</span>
                  <span className="text-zinc-600">·</span>
                  <span>{item.blockCount ?? 0} blocks</span>
                </div>

                {item.code && (
                  <pre className="rounded-md bg-zinc-950 border border-zinc-800/80 p-2.5 text-[10px] font-mono text-zinc-300 overflow-x-auto max-h-24 leading-relaxed">
                    <code>{item.code}</code>
                  </pre>
                )}
              </div>

              <Link
                to={`/catalog/turtle/${item.level}`}
                className="inline-flex items-center justify-center gap-1.5 w-full min-h-[44px] sm:min-h-[36px] py-2 px-3 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-200 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>Review Solution</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
