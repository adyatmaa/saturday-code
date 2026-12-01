import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Lock,
  Play,
  RotateCcw,
  Terminal,
  Code2,
  Boxes,
  ChevronRight,
  Trash2,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { map as mazeMaps } from "@/lib/maze/map";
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

interface Lesson {
  id: string;
  number: string;
  title: string;
  description: string;
  status: "completed" | "in-progress" | "locked";
  xp: string;
  codeSnippet: string;
  blocks: {
    type: "condition" | "action" | "event";
    label: string;
    sublabel?: string;
  }[];
  expectedOutput: string;
}

const LESSONS: Lesson[] = [
  {
    id: "lesson-1",
    number: "01",
    title: "Variables & Data Types",
    description: "Type inference, immutable constants, and memory models.",
    status: "completed",
    xp: "+50 XP",
    codeSnippet: `const maxAttempts: number = 3;\nlet currentSession: string = "active";\nconst isVerified: boolean = true;`,
    blocks: [
      {
        type: "condition",
        label: "CONST maxAttempts",
        sublabel: "type: number (3)",
      },
      {
        type: "action",
        label: "LET currentSession",
        sublabel: 'type: string ("active")',
      },
    ],
    expectedOutput: "[OK] Types validated. Static inference check passed.",
  },
  {
    id: "lesson-2",
    number: "02",
    title: "Conditional Logic Blocks",
    description: "Branching execution paths with logical operators.",
    status: "in-progress",
    xp: "+120 XP",
    codeSnippet: `if (player.hasKey && door.isLocked) {\n  door.unlock();\n  emit("quest_cleared", { score: 100 });\n}`,
    blocks: [
      {
        type: "condition",
        label: "IF player.hasKey && door.isLocked",
        sublabel: "Evaluates: true",
      },
      {
        type: "action",
        label: "THEN door.unlock()",
        sublabel: "State: unlocked",
      },
      {
        type: "event",
        label: 'EMIT "quest_cleared"',
        sublabel: "Payload: { score: 100 }",
      },
    ],
    expectedOutput:
      "[OK] Assertion passed: door.unlock() called with 0 errors (6ms).",
  },
  {
    id: "lesson-3",
    number: "03",
    title: "Loop Structures: For & While",
    description: "Iterators, conditional termination, and invariant checks.",
    status: "locked",
    xp: "+180 XP",
    codeSnippet: `for (let step = 0; step < matrix.length; step++) {\n  if (matrix[step] === target) break;\n}`,
    blocks: [
      {
        type: "condition",
        label: "FOR step = 0 -> matrix.length",
        sublabel: "Stride: +1",
      },
      {
        type: "action",
        label: "CHECK matrix[step] === target",
        sublabel: "Early exit on match",
      },
    ],
    expectedOutput: "Prerequisite required: Complete Lesson 02 to unlock.",
  },
];

export const Hero: React.FC = () => {
  const [activeLessonId, setActiveLessonId] = useState<string>("lesson-2");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [runLog, setRunLog] = useState<string | null>(null);
  const [finishedMazeLevels, setFinishedMazeLevels] = useState<
    MazeLevelProgress[]
  >(() => getFinishedMazeLevels());
  const [finishedTurtleLevels, setFinishedTurtleLevels] = useState<
    TurtleLevelProgress[]
  >(() => getFinishedTurtleLevels());
  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(
    () => hasAnyMazeProgress() || hasAnyTurtleProgress(),
  );

  const handleResetAllProgress = () => {
    resetAllMazeProgress();
    resetAllTurtleProgress();
    setFinishedMazeLevels([]);
    setFinishedTurtleLevels([]);
    setHasSavedProgress(false);
  };

  const totalFinishedCount =
    finishedMazeLevels.length + finishedTurtleLevels.length;
  const totalQuestionsCount = mazeMaps.length + TURTLE_QUESTIONS.length;

  const activeLesson =
    LESSONS.find((lesson) => lesson.id === activeLessonId) || LESSONS[1];

  const handleRunBlock = () => {
    if (activeLesson.status === "locked") return;
    setIsRunning(true);
    setRunLog("Executing WASM logic blocks...");

    setTimeout(() => {
      setIsRunning(false);
      setRunLog(activeLesson.expectedOutput);
    }, 450);
  };

  const handleReset = () => {
    setRunLog(null);
  };

  return (
    <section className="relative overflow-hidden bg-zinc-950 text-zinc-100 py-16 md:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Value Proposition & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start space-y-6">
            {/* Live Release Tagline */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 text-xs font-mono text-zinc-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-semibold text-zinc-200">v2.0 Release</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-400">Interactive Logic Blocks</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]">
              Master Logic, <br />
              <span className="text-zinc-400">One Block at a Time.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
              Ditch static tutorials. Compose control flows, debug branching
              logic, and run interactive unit tests directly inside a
              browser-native execution sandbox.
            </p>

            {/* CTA Group */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-2">
              <button
                type="button"
                onClick={handleRunBlock}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 cursor-pointer shadow-sm active:translate-y-px"
              >
                <Play className="size-4 fill-zinc-950" />
                <span>Get Started</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const picker = document.getElementById(
                    "lesson-picker-window",
                  );
                  picker?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-200 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-600 cursor-pointer"
              >
                <span>Explore Lessons</span>
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Micro-stats / Social Proof */}
            <div className="pt-6 w-full border-t border-zinc-900 grid grid-cols-3 gap-4 text-left">
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-zinc-100">
                  14.2k+
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Exercises Completed
                </div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-emerald-400">
                  0ms
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  WASM Execution Lag
                </div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-zinc-100">
                  100%
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  Free Core Curriculum
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Lesson Selector & Workbench Preview */}
          <div className="lg:col-span-6 w-full" id="lesson-picker-window">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/95 shadow-2xl overflow-hidden">
              {/* Window Header */}
              <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-zinc-700/80 inline-block"></span>
                  <span className="size-3 rounded-full bg-zinc-700/80 inline-block"></span>
                  <span className="size-3 rounded-full bg-zinc-700/80 inline-block"></span>
                  <div className="h-4 w-px bg-zinc-800 mx-1.5"></div>
                  <span className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
                    <Boxes className="size-3.5 text-emerald-400" />
                    lesson_workspace.ts
                  </span>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700/50">
                  interactive preview
                </span>
              </div>

              {/* Lesson Picker Tabs / Selection Rows */}
              <div className="p-3 border-b border-zinc-800/80 bg-zinc-950/60 space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 px-2 pb-1 font-semibold flex items-center justify-between">
                  <span>Curriculum Index</span>
                  <span className="text-zinc-400">Click to preview</span>
                </div>

                <div className="space-y-1.5">
                  {LESSONS.map((lesson) => {
                    const isSelected = lesson.id === activeLessonId;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => {
                          setActiveLessonId(lesson.id);
                          setRunLog(null);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-zinc-800/90 border-emerald-500/50 text-white"
                            : "bg-zinc-900/50 border-zinc-800/70 text-zinc-300 hover:bg-zinc-800/40 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex items-center justify-center size-5 rounded text-[10px] font-mono font-bold shrink-0 ${
                              lesson.status === "completed"
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                : lesson.status === "in-progress"
                                  ? "bg-zinc-800 text-zinc-100 border border-zinc-600"
                                  : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                            }`}
                          >
                            {lesson.status === "completed" ? (
                              <Check className="size-3 stroke-[2.5]" />
                            ) : lesson.status === "locked" ? (
                              <Lock className="size-2.5 text-zinc-400" />
                            ) : (
                              lesson.number
                            )}
                          </span>

                          <div className="truncate">
                            <div className="text-xs font-medium tracking-tight truncate flex items-center gap-2">
                              <span>{lesson.title}</span>
                              {lesson.status === "in-progress" && (
                                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                  active
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-right shrink-0">
                          <span className="text-[11px] font-mono text-zinc-400">
                            {lesson.xp}
                          </span>
                          <ChevronRight
                            className={`size-3.5 transition-transform ${
                              isSelected
                                ? "text-emerald-400 translate-x-0.5"
                                : "text-zinc-600"
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Exercise Detail & Interactive Sandbox */}
              <div className="p-4 bg-zinc-950 space-y-4">
                {/* Active Header & Quick Summary */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Code2 className="size-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-zinc-200">
                      {activeLesson.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400">
                    {activeLesson.status === "locked"
                      ? "Status: Locked"
                      : "Runtime: Ready"}
                  </span>
                </div>

                {/* Visual Block-Snapping Representation */}
                <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3 space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                    <span>Visual Block Chain</span>
                    <span>JSON-AST</span>
                  </div>

                  <div className="space-y-1.5">
                    {activeLesson.blocks.map((block, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-mono border ${
                          block.type === "condition"
                            ? "bg-zinc-800/80 border-emerald-500/30 text-emerald-300"
                            : block.type === "action"
                              ? "bg-zinc-800/60 border-zinc-700 text-zinc-200"
                              : "bg-zinc-800/40 border-zinc-750 text-zinc-300"
                        }`}
                      >
                        <span className="truncate">{block.label}</span>
                        {block.sublabel && (
                          <span className="text-[10px] text-zinc-400 ml-2 shrink-0">
                            {block.sublabel}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mini Code Preview */}
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/90 p-3 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800 text-[11px] text-zinc-400">
                    <span>source_code.ts</span>
                    <span>TypeScript 5.x</span>
                  </div>
                  <pre className="text-zinc-300 overflow-x-auto leading-relaxed text-[11px]">
                    <code>{activeLesson.codeSnippet}</code>
                  </pre>
                </div>

                {/* Execution Controls & Live Output */}
                <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isRunning || activeLesson.status === "locked"}
                      onClick={handleRunBlock}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                        activeLesson.status === "locked"
                          ? "bg-zinc-800 text-zinc-400 cursor-not-allowed border border-zinc-700/50"
                          : "bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold cursor-pointer active:scale-95"
                      }`}
                    >
                      <Play className="size-3 fill-current" />
                      {isRunning ? "Running..." : "Run Block"}
                    </button>

                    {runLog && (
                      <button
                        type="button"
                        onClick={handleReset}
                        title="Clear execution log"
                        className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                      >
                        <RotateCcw className="size-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 truncate">
                    <Terminal className="size-3 text-zinc-400 shrink-0" />
                    <span className="truncate">
                      {runLog || "Click 'Run Block' to execute."}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Finished Questions & Local Progress */}
        <div className="mt-16 pt-10 border-t border-zinc-800/80 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold text-white">
                  Finished Questions
                </h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                  {totalFinishedCount} / {totalQuestionsCount} solved
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Your block solutions are saved locally per level in
                localStorage.
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetAllProgress}
              disabled={!hasSavedProgress}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                hasSavedProgress
                  ? "border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:border-red-500/50 cursor-pointer"
                  : "border-zinc-800 bg-zinc-900/50 text-zinc-500 cursor-not-allowed"
              }`}
            >
              <Trash2 className="size-3.5" />
              <span>Reset All Progress</span>
            </button>
          </div>

          {totalFinishedCount === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-medium text-zinc-200">
                  No finished questions yet
                </div>
                <p className="text-xs text-zinc-400">
                  Solve a level in the Maze or Turtle workspace to save your
                  code and track your progress here.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  to="/maze/1"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors"
                >
                  <span>Start Maze Level 01</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
                <Link
                  to="/turtle/1"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold transition-colors"
                >
                  <span>Start Turtle Level 01</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                        <CheckCircle2 className="size-3.5" />
                        Solved
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
                      <span>{item.steps ?? 0} steps</span>
                      <span className="text-zinc-700">·</span>
                      <span>{item.blockCount ?? 0} blocks</span>
                    </div>

                    {item.code && (
                      <pre className="rounded-md bg-zinc-950 border border-zinc-800/80 p-2.5 text-[10px] font-mono text-zinc-300 overflow-x-auto max-h-24 leading-relaxed">
                        <code>{item.code}</code>
                      </pre>
                    )}
                  </div>

                  <Link
                    to={`/maze/${item.level}`}
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-200 text-xs font-medium transition-colors"
                  >
                    <span>Review Solution</span>
                    <ArrowUpRight className="size-3.5" />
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
                        <CheckCircle2 className="size-3.5" />
                        Solved
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
                      <span>{item.accuracy ?? 100}% match</span>
                      <span className="text-zinc-700">·</span>
                      <span>{item.blockCount ?? 0} blocks</span>
                    </div>

                    {item.code && (
                      <pre className="rounded-md bg-zinc-950 border border-zinc-800/80 p-2.5 text-[10px] font-mono text-zinc-300 overflow-x-auto max-h-24 leading-relaxed">
                        <code>{item.code}</code>
                      </pre>
                    )}
                  </div>

                  <Link
                    to={`/turtle/${item.level}`}
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-200 text-xs font-medium transition-colors"
                  >
                    <span>Review Solution</span>
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
