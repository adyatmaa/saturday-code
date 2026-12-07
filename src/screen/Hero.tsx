import React, { useState } from "react";
import { Link } from "react-router-dom";
import { HeroShowcase } from "@/components/hero/HeroShowcase";
import { PlatformHighlights } from "@/components/hero/PlatformHighlights";
import { SavedProgressSection } from "@/components/hero/SavedProgressSection";
import { MAZE_LEVELS } from "@/lib/maze/map";
import {
  getFinishedMazeLevels,
  hasAnyMazeProgress,
  resetAllMazeProgress,
  type MazeLevelProgress,
} from "@/lib/maze/storage";
import { TURTLE_QUESTIONS } from "@/lib/turtle/question";
import {
  getFinishedTurtleLevels,
  hasAnyTurtleProgress,
  resetAllTurtleProgress,
  type TurtleLevelProgress,
} from "@/lib/turtle/storage";
import {
  hasAnySorterProgress,
  resetAllSorterProgress,
} from "@/lib/sorter/storage";
import {
  hasAnyPotionProgress,
  resetAllPotionProgress,
} from "@/lib/potion/storage";
import {
  hasAnyChefProgress,
  resetAllChefProgress,
} from "@/lib/chef/storage";
import { ArrowUpRight, Compass, Play } from "lucide-react";

export const Hero: React.FC = () => {
  const [finishedMazeLevels, setFinishedMazeLevels] = useState<
    MazeLevelProgress[]
  >(() => getFinishedMazeLevels());
  const [finishedTurtleLevels, setFinishedTurtleLevels] = useState<
    TurtleLevelProgress[]
  >(() => getFinishedTurtleLevels());
  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(
    () =>
      hasAnyMazeProgress() ||
      hasAnyTurtleProgress() ||
      hasAnySorterProgress() ||
      hasAnyPotionProgress() ||
      hasAnyChefProgress(),
  );

  const handleResetAllProgress = () => {
    resetAllMazeProgress();
    resetAllTurtleProgress();
    resetAllSorterProgress();
    resetAllPotionProgress();
    resetAllChefProgress();
    setFinishedMazeLevels([]);
    setFinishedTurtleLevels([]);
    setHasSavedProgress(false);
  };

  const totalFinishedCount =
    finishedMazeLevels.length + finishedTurtleLevels.length;
  const totalQuestionsCount = MAZE_LEVELS.length + TURTLE_QUESTIONS.length;

  return (
    <section className="bg-zinc-950 text-zinc-100 py-10 md:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Product Value Proposition & Real Entry Points */}
          <div className="lg:col-span-6 flex flex-col items-start space-y-6">
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-white leading-[1.08]">
              Learn programming logic{" "}
              <span className="text-zinc-400">
                by snapping blocks, not syntax.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
              Practice sequential steps, repeat-until loops, and conditional
              branching on interactive Maze grids and Turtle drawing canvases,
              or test your own ideas in the JavaScript Playground.
            </p>

            {/* Primary Navigation CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full sm:w-auto pt-1">
              <Link
                to="/catalog/maze/1"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-zinc-950 font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
              >
                <Play className="size-4 fill-zinc-950" aria-hidden="true" />
                <span>Start Maze Puzzles</span>
              </Link>

              <Link
                to="/catalog/turtle/1"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-zinc-500 bg-zinc-900 hover:bg-zinc-800 hover:border-zinc-400 text-zinc-100 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Compass
                  className="size-4 text-emerald-400"
                  aria-hidden="true"
                />
                <span>Open Turtle Quiz</span>
              </Link>

              <Link
                to="/catalog"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg border border-zinc-500 bg-transparent hover:bg-zinc-900 hover:border-zinc-400 text-zinc-200 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>Browse Catalog</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Real Platform Inventory & Live Local Progress */}
            <div className="pt-6 w-full border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-zinc-100">
                  {MAZE_LEVELS.length} Levels
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Maze sequencing & loops
                </div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-zinc-100">
                  {TURTLE_QUESTIONS.length} Quizzes
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Turtle geometry & angles
                </div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-emerald-400">
                  {totalFinishedCount} / {totalQuestionsCount}
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Saved solved in browser
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Workspace Mode Preview */}
          <div className="lg:col-span-6 w-full">
            <HeroShowcase />
          </div>
        </div>

        {/* Platform Capabilities Breakdown */}
        <PlatformHighlights
          mazeCount={MAZE_LEVELS.length}
          turtleCount={TURTLE_QUESTIONS.length}
        />

        {/* Local Progress & Solved Solutions */}
        <SavedProgressSection
          finishedMazeLevels={finishedMazeLevels}
          finishedTurtleLevels={finishedTurtleLevels}
          totalQuestionsCount={totalQuestionsCount}
          hasSavedProgress={hasSavedProgress}
          onResetAllProgress={handleResetAllProgress}
        />
      </div>
    </section>
  );
};

export default Hero;
