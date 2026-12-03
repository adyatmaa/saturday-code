import React, { useState, useMemo } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  Search,
  GitBranch,
  Binary,
  Layers,
  Database,
  SlidersHorizontal,
  Cpu,
  Terminal,
  ArrowUpRight,
  Clock,
  Code2,
  Check,
  X,
  BookOpen,
  Lock,
} from "lucide-react";
import { Link } from "react-router-dom";

type TrackCategory =
  | "All"
  | "Core Logic"
  | "Data Structures"
  | "Algorithms"
  | "Systems";
type Difficulty = "All" | "Beginner" | "Intermediate" | "Advanced";

interface Track {
  id: string;
  code: string;
  title: string;
  category: "Core Logic" | "Data Structures" | "Algorithms" | "Systems";
  description: string;
  exercisesCount: number;
  estimatedHours: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  runtime: string;
  icon: React.ComponentType<{ className?: string }>;
  topics: string[];
  completedCount?: number;
  accessiblity: boolean;
  url?: string;
}

const TRACKS: Track[] = [
  {
    id: "core-logic",
    code: "LOG-101",
    title: "Maze",
    category: "Core Logic",
    description:
      "Truth tables, conditional guards, short-circuit evaluation, and pattern-matching control flow.",
    exercisesCount: 16,
    estimatedHours: "2.5h",
    difficulty: "Beginner",
    runtime: "TypeScript 5.x",
    icon: GitBranch,
    topics: ["Conditionals", "Guard Clauses", "Pattern Matching"],
    completedCount: 16,
    accessiblity: true,
    url: "/maze",
  },
  {
    id: "primitive-data",
    code: "DAT-102",
    title: "Turtle",
    category: "Core Logic",
    description:
      "Stack vs. heap allocation, immutable primitives, floating-point precision, and bitwise manipulation.",
    exercisesCount: 14,
    estimatedHours: "2.0h",
    difficulty: "Beginner",
    runtime: "TypeScript / WASM",
    icon: Binary,
    topics: ["Memory Layout", "Bitwise Ops", "IEEE-754 Floats"],
    completedCount: 8,
    accessiblity: true,
    url: "/turtle",
  },
  {
    id: "conveyor-sorter",
    code: "CON-103",
    title: "Conveyor Sorter",
    category: "Core Logic",
    description:
      "Route package batches using if, else if, numeric comparisons, and compound AND/OR/NOT conditions.",
    exercisesCount: 15,
    estimatedHours: "2.0h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: SlidersHorizontal,
    topics: ["If / Else If", "Comparisons", "AND / OR / NOT"],
    accessiblity: true,
    url: "/sorter",
  },
  {
    id: "arrays-buffers",
    code: "ARR-201",
    title: "Maze (Text-Code)",
    category: "Data Structures",
    description:
      "In-place partition techniques, sliding-window buffers, dynamic array growth, and cache locality.",
    exercisesCount: 20,
    estimatedHours: "3.5h",
    difficulty: "Intermediate",
    runtime: "TypeScript",
    icon: Layers,
    topics: ["Sliding Window", "In-place Mutation", "Ring Buffers"],
    accessiblity: false,
  },
  {
    id: "hash-tables",
    code: "MAP-202",
    title: "Turtle (Text-Code)",
    category: "Data Structures",
    description:
      "Collision mitigation, Robin Hood hashing schemes, amortized insertion models, and LRU eviction.",
    exercisesCount: 18,
    estimatedHours: "3.0h",
    difficulty: "Intermediate",
    runtime: "TypeScript",
    icon: Database,
    topics: ["Collision Resolution", "LRU Eviction", "Hash Functions"],
    accessiblity: false,
  },
  {
    id: "divide-conquer",
    code: "SRT-204",
    title: "Divide & Conquer Algorithms",
    category: "Algorithms",
    description:
      "QuickSelect partition, stable merge procedures, binary search invariants, and algorithmic lower bounds.",
    exercisesCount: 16,
    estimatedHours: "3.0h",
    difficulty: "Intermediate",
    runtime: "TypeScript",
    icon: SlidersHorizontal,
    topics: ["QuickSelect", "Invariants", "Merge Strategy"],
    accessiblity: false,
  },
  {
    id: "concurrency",
    code: "ASY-301",
    title: "Concurrency & Event Loops",
    category: "Systems",
    description:
      "Microtask queues, race hazard identification, non-blocking asynchronous locks, and backpressure.",
    exercisesCount: 18,
    estimatedHours: "4.0h",
    difficulty: "Advanced",
    runtime: "Async WASM",
    icon: Cpu,
    topics: ["Microtask Loop", "Mutex Locking", "Backpressure"],
    accessiblity: false,
  },
  {
    id: "state-machines",
    code: "AUT-302",
    title: "State Machines & Parsers",
    category: "Systems",
    description:
      "Deterministic finite automata, streaming tokenizers, recursive descent syntax trees, and stack machines.",
    exercisesCount: 24,
    estimatedHours: "5.0h",
    difficulty: "Advanced",
    runtime: "TypeScript / WASM",
    icon: Terminal,
    topics: ["DFA Invariants", "AST Parsing", "Tokenizers"],
    accessiblity: false,
  },
];

const CATEGORIES: TrackCategory[] = [
  "All",
  "Core Logic",
  "Data Structures",
  "Algorithms",
  "Systems",
];

const DIFFICULTIES: Difficulty[] = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
];

export const Catalog: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<TrackCategory>("All");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("All");
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

  const filteredTracks = useMemo(() => {
    return TRACKS.filter((track) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.topics.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      const matchesCategory =
        selectedCategory === "All" || track.category === selectedCategory;

      const matchesDifficulty =
        selectedDifficulty === "All" || track.difficulty === selectedDifficulty;

      return matchesSearch && matchesCategory && matchesDifficulty;
    });
  }, [searchQuery, selectedCategory, selectedDifficulty]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedDifficulty("All");
  };

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-12 md:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Section Header */}
        <div className="border-b border-zinc-800 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/90 text-xs font-mono text-zinc-300">
              <span className="size-1.5 rounded-full bg-emerald-500"></span>
              <span>Curriculum Index</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-400">8 Guided Tracks</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Executable Logic Tracks
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Explore hands-on curriculum tracks built on interactive logic
              blocks and browser-native test suites. Zero setup required.
            </p>
          </div>

          {/* Quick Counter Metric */}
          <div className="flex items-center gap-6 text-xs font-mono text-zinc-400 border-l border-zinc-800/80 pl-6 shrink-0 hidden md:flex">
            <div>
              <div className="text-xl font-bold text-zinc-100 font-sans">
                148
              </div>
              <div className="text-zinc-400 mt-0.5">Total Exercises</div>
            </div>
            <div className="h-8 w-px bg-zinc-800"></div>
            <div>
              <div className="text-xl font-bold text-emerald-400 font-sans">
                100%
              </div>
              <div className="text-zinc-400 mt-0.5">In-Browser WASM</div>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracks, topics, or code (e.g. LOG-101, DAG)..."
                className="w-full pl-10 pr-9 py-2 rounded-lg bg-zinc-900/90 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-emerald-500/50 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Difficulty Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs font-medium text-zinc-400">
              <span className="text-zinc-400 mr-1 text-[11px] font-mono uppercase tracking-wider">
                Level:
              </span>
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-3 py-1.5 rounded-md border text-xs transition-colors whitespace-nowrap cursor-pointer ${
                    selectedDifficulty === diff
                      ? "bg-zinc-800 border-zinc-700 text-white font-semibold"
                      : "bg-zinc-900/50 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-850">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-zinc-100 text-zinc-950 font-semibold shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                }`}
              >
                {cat}
              </button>
            ))}

            <div className="ml-auto text-xs font-mono text-zinc-400 whitespace-nowrap hidden sm:block">
              Showing {filteredTracks.length} of {TRACKS.length} tracks
            </div>
          </div>
        </div>

        {/* Catalog Grid */}
        {filteredTracks.length === 0 ? (
          /* Empty State compliant with anti-slop rule R-27 */
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 p-12 text-center max-w-xl mx-auto space-y-4">
            <div className="size-10 rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center mx-auto text-zinc-400">
              <Search className="size-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-zinc-200">
                No matching tracks found
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                No curriculum tracks matched &ldquo;{searchQuery}&rdquo; with
                the current filters.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredTracks.map((track) => {
              const Icon = track.icon;
              const isCompleted = track.completedCount === track.exercisesCount;
              const hasProgress =
                track.completedCount !== undefined &&
                track.completedCount > 0 &&
                !isCompleted;
              const isAccessible = track.accessiblity;

              return (
                <div
                  key={track.id}
                  onClick={() => {
                    if (isAccessible) {
                      setSelectedTrack(track);
                    }
                  }}
                  className={`group relative rounded-xl border transition-all duration-200 flex flex-col justify-between p-5 ${
                    isAccessible
                      ? "border-zinc-800/90 bg-zinc-900/70 hover:bg-zinc-900 hover:border-zinc-700 cursor-pointer focus-within:ring-2 focus-within:ring-emerald-500/40"
                      : "border-zinc-850/60 bg-zinc-950/40 opacity-60 cursor-not-allowed select-none"
                  }`}
                  aria-disabled={!isAccessible}
                >
                  {/* Top Bar: Code Tag + Difficulty & Lock Indicator */}
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-medium text-[11px] px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700/60 text-zinc-300">
                          {track.code}
                        </span>
                        {!isAccessible && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
                            <Lock className="size-2.5 text-zinc-400" />
                            Locked
                          </span>
                        )}
                      </div>

                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          track.difficulty === "Beginner"
                            ? "bg-zinc-800/60 border-zinc-700 text-zinc-300"
                            : track.difficulty === "Intermediate"
                              ? "bg-zinc-800/80 border-zinc-700 text-zinc-200"
                              : "bg-zinc-850 border-zinc-700 text-zinc-100"
                        }`}
                      >
                        {track.difficulty}
                      </span>
                    </div>

                    {/* Icon + Title */}
                    <div className="flex items-start gap-3">
                      <div
                        className={`size-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          isAccessible
                            ? "bg-zinc-800/80 border-zinc-700/70 text-zinc-300 group-hover:border-emerald-500/40 group-hover:text-emerald-400"
                            : "bg-zinc-900 border-zinc-800 text-zinc-400"
                        }`}
                      >
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2
                            className={`text-sm font-semibold leading-tight transition-colors ${
                              isAccessible
                                ? "text-zinc-100 group-hover:text-white"
                                : "text-zinc-400"
                            }`}
                          >
                            {track.title}
                          </h2>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 mt-0.5 block">
                          {track.category}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                      {track.description}
                    </p>

                    {/* Topic Tags */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {track.topics.map((topic) => (
                        <span
                          key={topic}
                          className="text-[10px] font-mono text-zinc-400 px-1.5 py-0.5 rounded bg-zinc-950/60 border border-zinc-850"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Bottom / Action Meta */}
                  <div className="pt-5 mt-4 border-t border-zinc-800/80 space-y-3">
                    {/* Progress / Status row */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="size-3 text-zinc-400" />
                        <span>{track.exercisesCount} blocks</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Clock className="size-3 text-zinc-400" />
                        <span>{track.estimatedHours}</span>
                      </div>
                    </div>

                    {/* Progress Bar (if active/completed) */}
                    {track.completedCount !== undefined && isAccessible && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-zinc-400">
                            {isCompleted
                              ? "Completed"
                              : `${track.completedCount}/${track.exercisesCount} solved`}
                          </span>
                          <span
                            className={
                              isCompleted ? "text-emerald-400" : "text-zinc-400"
                            }
                          >
                            {Math.round(
                              (track.completedCount / track.exercisesCount) *
                                100,
                            )}
                            %
                          </span>
                        </div>
                        <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isCompleted
                                ? "bg-emerald-500"
                                : "bg-emerald-500/70"
                            }`}
                            style={{
                              width: `${(track.completedCount / track.exercisesCount) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Primary Card Action Button */}
                    {isAccessible ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTrack(track);
                        }}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-zinc-800/70 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-200 text-xs font-medium transition-all group-hover:border-zinc-700 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        <span>
                          {isCompleted
                            ? "Review Track"
                            : hasProgress
                              ? "Continue Exercise"
                              : "Launch Track"}
                        </span>
                        {isCompleted ? (
                          <Check className="size-3.5" />
                        ) : (
                          <ArrowUpRight className="size-3.5" />
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-zinc-900/60 border border-zinc-800/70 text-zinc-400 text-xs font-medium cursor-not-allowed"
                      >
                        <Lock className="size-3 text-zinc-400" />
                        <span>Locked Track</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Base UI Dialog Component for the Modal */}
        <Dialog.Root
          open={Boolean(selectedTrack)}
          onOpenChange={(open) => {
            if (!open) setSelectedTrack(null);
          }}
        >
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm" />
            <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <Dialog.Popup className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-6 outline-none">
                {selectedTrack && (
                  <>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                            {selectedTrack.code}
                          </span>
                          <span className="text-xs font-mono text-emerald-400">
                            {selectedTrack.difficulty}
                          </span>
                        </div>
                        <Dialog.Title className="text-xl font-bold text-white mt-1">
                          {selectedTrack.title}
                        </Dialog.Title>
                      </div>

                      <Dialog.Close
                        aria-label="Close dialog"
                        className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <X className="size-4" />
                      </Dialog.Close>
                    </div>

                    <Dialog.Description className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {selectedTrack.description}
                    </Dialog.Description>

                    <div className="grid grid-cols-3 gap-3 p-3 rounded-lg bg-zinc-950/70 border border-zinc-800 font-mono text-xs">
                      <div>
                        <div className="text-[10px] text-zinc-400">
                          Total Exercises
                        </div>
                        <div className="font-bold text-zinc-100 mt-0.5">
                          {selectedTrack.exercisesCount} blocks
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-zinc-400">
                          Est. Completion
                        </div>
                        <div className="font-bold text-zinc-100 mt-0.5">
                          {selectedTrack.estimatedHours}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-zinc-400">
                          Runtime Env
                        </div>
                        <div className="font-bold text-emerald-400 mt-0.5 truncate">
                          {selectedTrack.runtime}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                        Curriculum Modules Covered:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedTrack.topics.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-zinc-800/80 text-zinc-300 text-xs border border-zinc-700/60"
                          >
                            <Code2 className="size-3 text-emerald-400" />
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-3">
                      <Dialog.Close className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer">
                        Close
                      </Dialog.Close>
                      <Link
                        to={selectedTrack.url!}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
                      >
                        <span>Launch Workspace</span>
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                      {/* <button
                        type="button"
                        onClick={() => {
                          alert(
                            `Launching workspace sandbox for [${selectedTrack.code}] ${selectedTrack.title}...`,
                          );
                          setSelectedTrack(null);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
                      >
                        <span>Launch Workspace</span>
                        <ArrowUpRight className="size-3.5" />
                      </button> */}
                    </div>
                  </>
                )}
              </Dialog.Popup>
            </Dialog.Viewport>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </section>
  );
};

export default Catalog;
