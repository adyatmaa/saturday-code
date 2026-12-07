import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

interface PlatformHighlightsProps {
  mazeCount: number;
  turtleCount: number;
}

export const PlatformHighlights: React.FC<PlatformHighlightsProps> = ({
  mazeCount,
  turtleCount,
}) => {
  return (
    <div className="mt-16 pt-12 border-t border-zinc-800/90 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            What you practice on Blocks
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Every track isolates a core programming concept in Blockly so you
            build problem-solving intuition before writing text syntax.
          </p>
        </div>

        <Link
          to="/catalog"
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-lg border border-zinc-500 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-medium transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <span>View Full Catalog</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Asymmetric 3-part breakdown (5 / 4 / 3 cols on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
        {/* 01: Primary Guided Puzzles (Maze) */}
        <div className="md:col-span-5 rounded-xl border border-zinc-700/80 bg-zinc-900/70 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-400 font-semibold">
                01 / Maze Logic
              </span>
              <span className="text-zinc-400">{mazeCount} Levels</span>
            </div>

            <h3 className="text-base font-semibold text-white">
              Sequencing, repeat-until loops, and sensors
            </h3>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Early maps teach ordered move and turn commands. Later maps
              enforce strict block limits so you solve corridors, spirals, and
              branches with repeat-until loops and path checks.
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-zinc-400">
              LOG-101 · Block capacity limits
            </span>
            <Link
              to="/catalog/maze/1"
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-2.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
            >
              <span>Try Maze</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 02: Canvas Drawing Verification (Turtle) */}
        <div className="md:col-span-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-200 font-semibold">
                02 / Turtle Canvas
              </span>
              <span className="text-zinc-400">{turtleCount} Quizzes</span>
            </div>

            <h3 className="text-base font-semibold text-white">
              Geometry, pen control, and nested loops
            </h3>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Draw polygons, dashed paths, stars, and night-sky scenes on a
              400×400 canvas. Adjust playback speed, toggle the guide overlay,
              and get pixel-accuracy checks.
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-zinc-400">
              DAT-102 · Live verification
            </span>
            <Link
              to="/catalog/turtle/1"
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-2.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
            >
              <span>Try Turtle</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 03: Sandbox & Local Persistence */}
        <div className="md:col-span-3 rounded-xl border border-zinc-800 bg-zinc-950/80 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="text-xs font-mono text-zinc-300 font-semibold">
              03 / Sandbox & Saves
            </div>

            <h3 className="text-base font-semibold text-white">
              Block-to-JS output and local saves
            </h3>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Test freeform Logic, Loops, Math, and Text blocks in the
              Playground. Every workspace saves locally in your browser with no
              sign-up.
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-zinc-400">
              localStorage
            </span>
            <Link
              to="/playground"
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-2.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
            >
              <span>Playground</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
