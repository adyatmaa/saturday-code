import React, { useState } from "react";
import { Link } from "react-router-dom";
import mazeAvatar from "@/assets/maze/ava.svg";
import {
  ArrowUpRight,
  Blocks,
  Compass,
  Flag,
  Map as MapIcon,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";

type ShowcaseTabId = "maze" | "turtle" | "playground";

interface ShowcaseTab {
  id: ShowcaseTabId;
  label: string;
  file: string;
  ctaLabel: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SHOWCASE_TABS: ShowcaseTab[] = [
  {
    id: "maze",
    label: "Maze Logic",
    file: "maze_l04.blocks",
    ctaLabel: "Open Maze Level 01",
    to: "/catalog/maze/1",
    icon: MapIcon,
  },
  {
    id: "turtle",
    label: "Turtle Canvas",
    file: "turtle_l07.blocks",
    ctaLabel: "Open Turtle Level 01",
    to: "/catalog/turtle/1",
    icon: Compass,
  },
  {
    id: "playground",
    label: "JS Playground",
    file: "workspace.js",
    ctaLabel: "Open Playground",
    to: "/playground",
    icon: Terminal,
  },
];

const MAZE_PREVIEW_COLS = 6;
const MAZE_GOAL_COL = 5;

export const HeroShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>("maze");
  const [mazeStep, setMazeStep] = useState<number>(0);

  const currentTab =
    SHOWCASE_TABS.find((tab) => tab.id === activeTab) ?? SHOWCASE_TABS[0];

  const handleStepMaze = () => {
    setMazeStep((prev) => (prev >= MAZE_GOAL_COL ? 0 : prev + 1));
  };

  return (
    <div
      className="rounded-xl border border-zinc-700/80 bg-zinc-900/95 shadow-2xl overflow-hidden"
      id="platform-preview"
    >
      {/* Window Header & Mode Switcher */}
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-300">
          <Blocks className="size-3.5 text-emerald-400" aria-hidden="true" />
          <span>{currentTab.file}</span>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Platform workspace preview"
        >
          {SHOWCASE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isSelected
                    ? "bg-emerald-500 border-emerald-500 text-zinc-950 font-semibold"
                    : "bg-zinc-950/70 border-zinc-500/70 text-zinc-200 hover:border-zinc-400 hover:text-white"
                }`}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Body */}
      <div className="p-4 sm:p-5 bg-zinc-950 space-y-4">
        {activeTab === "maze" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-zinc-300">
                L04 Endless Corridor
              </span>
              <span className="font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-emerald-400">
                2 / 2 blocks limit
              </span>
            </div>

            {/* Interactive Corridor Preview */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5 space-y-3">
              <div
                className="grid grid-cols-6 gap-1.5"
                role="img"
                aria-label={`Maze corridor preview with agent at tile ${mazeStep + 1} of 6`}
              >
                {Array.from({ length: MAZE_PREVIEW_COLS }, (_, idx) => {
                  const isPlayer = idx === mazeStep;
                  const isGoal = idx === MAZE_GOAL_COL;
                  const isVisited = idx < mazeStep;
                  return (
                    <div
                      key={idx}
                      className={`h-11 rounded-md border flex items-center justify-center transition-colors ${
                        isGoal
                          ? "bg-emerald-500/15 border-emerald-500/60"
                          : isVisited
                            ? "bg-zinc-800 border-zinc-600"
                            : "bg-zinc-800/60 border-zinc-700"
                      }`}
                    >
                      {isPlayer ? (
                        <img
                          src={mazeAvatar}
                          alt="Maze agent"
                          width={24}
                          height={24}
                          className="size-6 rounded rotate-90"
                        />
                      ) : isGoal ? (
                        <Flag
                          className="size-4 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className={`size-1.5 rounded-full ${
                            isVisited ? "bg-emerald-400/50" : "bg-zinc-500"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-mono text-zinc-300">
                  {mazeStep === MAZE_GOAL_COL
                    ? "Goal reached in 5 steps using 2 blocks."
                    : `Step ${mazeStep} of ${MAZE_GOAL_COL}: repeat until goal`}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStepMaze}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-500 text-zinc-100 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <Play className="size-3 fill-current" aria-hidden="true" />
                    <span>
                      {mazeStep === MAZE_GOAL_COL ? "Replay" : "Step Loop"}
                    </span>
                  </button>
                  {mazeStep > 0 && (
                    <button
                      type="button"
                      onClick={() => setMazeStep(0)}
                      aria-label="Reset maze preview"
                      className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] p-1.5 rounded-md border border-zinc-500 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Block Chain Representation */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 space-y-2 font-mono text-xs">
              <div className="text-[11px] text-zinc-400">
                Block sequence (2 blocks)
              </div>
              <div className="rounded px-3 py-2 bg-sky-500/15 border border-sky-400/40 text-sky-200">
                repeat until goal do
              </div>
              <div className="ml-4 rounded px-3 py-2 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                move forward
              </div>
            </div>
          </div>
        )}

        {activeTab === "turtle" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-zinc-300">L07 Yellow Star</span>
              <span className="font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-emerald-400">
                Shape + colour check
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
              {/* Geometric Canvas Representation */}
              <div className="sm:col-span-5 flex items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 p-3">
                <svg
                  viewBox="0 0 120 120"
                  width={112}
                  height={112}
                  role="img"
                  aria-label="Five-pointed yellow star geometry preview"
                  className="size-28"
                >
                  <polygon
                    points="60,16 34,96 102,46 18,46 86,96"
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="60"
                    cy="16"
                    r="5"
                    fill="#09090b"
                    stroke="#facc15"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              {/* Turtle Block Sequence */}
              <div className="sm:col-span-7 space-y-1.5 font-mono text-xs">
                <div className="rounded px-2.5 py-1.5 bg-amber-500/15 border border-amber-400/40 text-amber-200">
                  set colour to Yellow
                </div>
                <div className="rounded px-2.5 py-1.5 bg-sky-500/15 border border-sky-400/40 text-sky-200">
                  repeat 5 times do
                </div>
                <div className="ml-3 rounded px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                  move forward by 120
                </div>
                <div className="ml-3 rounded px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                  turn right by 144°
                </div>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Includes a 400×400 layered drawing canvas, speed slider, faint
              target guide toggle, and pixel-level accuracy verification.
            </p>
          </div>
        )}

        {activeTab === "playground" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-zinc-300">
                Live Blockly to JavaScript
              </span>
              <span className="font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">
                Logic · Loops · Math · Text
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 space-y-1.5">
                <div className="text-[11px] text-zinc-400 mb-2">
                  Block Workspace
                </div>
                <div className="rounded px-2.5 py-1.5 bg-sky-500/15 border border-sky-400/40 text-sky-200">
                  repeat 4 times
                </div>
                <div className="ml-3 rounded px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                  print "Step complete"
                </div>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/90 p-3">
                <div className="text-[11px] text-zinc-400 mb-2">
                  Generated JavaScript
                </div>
                <pre className="text-[11px] text-emerald-300 leading-relaxed overflow-x-auto">
                  <code>{`for (var count = 0;\n  count < 4; count++) {\n  window.alert(\n    'Step complete'\n  );\n}`}</code>
                </pre>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Experiment freely without puzzle constraints, inspect the exact
              JavaScript generated by your blocks, and run it in the browser.
            </p>
          </div>
        )}

        {/* Footer Action Link */}
        <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-zinc-400">
            Zero setup required. Runs directly in your browser.
          </span>
          <Link
            to={currentTab.to}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span>{currentTab.ctaLabel}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};
