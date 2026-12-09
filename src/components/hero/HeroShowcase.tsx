import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@base-ui/react/button";
import { Progress } from "@base-ui/react/progress";
import { Tabs } from "@base-ui/react/tabs";
import mazeAvatar from "@/assets/maze/ava.svg";
import { DishStackSvg } from "@/components/chef/ChefKitchenStage";
import {
  BeakerGlassSvg,
  TargetFlaskSvg,
} from "@/components/potion/PotionGlassware";
import type { ChefPrepStep } from "@/lib/chef/levels";
import { TRACKS, type Track } from "@/lib/utils";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Package,
  Play,
  RotateCcw,
  Trash2,
} from "lucide-react";

interface HeroShowcaseProps {
  hasSavedProgress: boolean;
  onResetAllProgress: () => void;
}

type ShowcaseTrackId =
  | "core-logic"
  | "primitive-data"
  | "conveyor-sorter"
  | "potion-lab"
  | "robot-chef";

interface SlideMeta {
  id: ShowcaseTrackId;
  shortTab: string;
  headline: string;
  ctaLabel: string;
  to: string;
}

interface ShowcaseSlide extends SlideMeta {
  track: Track;
}

const SLIDE_METAS: SlideMeta[] = [
  {
    id: "core-logic",
    shortTab: "Maze",
    headline: "Guide the scout with loops",
    ctaLabel: "Start Maze",
    to: "/catalog/maze/1",
  },
  {
    id: "primitive-data",
    shortTab: "Turtle",
    headline: "Sketch geometry with angles",
    ctaLabel: "Start Turtle",
    to: "/catalog/turtle/1",
  },
  {
    id: "conveyor-sorter",
    shortTab: "Sorter",
    headline: "Route parcels using if / else",
    ctaLabel: "Start Sorter",
    to: "/catalog/sorter/1",
  },
  {
    id: "potion-lab",
    shortTab: "Potion",
    headline: "Store & pour with variables",
    ctaLabel: "Start Potion Lab",
    to: "/catalog/potion/1",
  },
  {
    id: "robot-chef",
    shortTab: "Chef",
    headline: "Reuse custom recipe functions",
    ctaLabel: "Start Robot Chef",
    to: "/catalog/chef/1",
  },
];

const SLIDES: ShowcaseSlide[] = SLIDE_METAS.map((meta) => ({
  ...meta,
  track: TRACKS.find((t) => t.id === meta.id) ?? TRACKS[0],
}));

const AUTOPLAY_MS = 6000;
const TICK_MS = 100;
const MAZE_PREVIEW_COLS = 6;
const MAZE_GOAL_COL = 5;

const CHEF_PREVIEW_STAGES: ChefPrepStep[][] = [
  ["bun"],
  ["bun", "patty", "grilled"],
  ["bun", "patty", "grilled", "cheese", "lettuce"],
  ["bun", "patty", "grilled", "cheese", "lettuce", "bun"],
];

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  onResetAllProgress,
  hasSavedProgress,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [slideChangeKey, setSlideChangeKey] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const [mazeStep, setMazeStep] = useState<number>(0);
  const [chefStage, setChefStage] = useState<number>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const effectivePaused = prefersReducedMotion;

  const activeSlide = SLIDES[activeIndex] ?? SLIDES[0];

  const elapsedRef = useRef<number>(0);

  useEffect(() => {
    if (effectivePaused) return;
    const timer = window.setInterval(() => {
      const next = elapsedRef.current + TICK_MS;
      if (next >= AUTOPLAY_MS) {
        elapsedRef.current = 0;
        setElapsedMs(0);
        setActiveIndex((idx) => (idx + 1) % SLIDES.length);
        setDirection("next");
        setSlideChangeKey((k) => k + 1);
        setMazeStep(0);
        setChefStage(0);
      } else {
        elapsedRef.current = next;
        setElapsedMs(next);
      }
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [effectivePaused]);

  useEffect(() => {
    if (activeSlide.id !== "core-logic" || effectivePaused) return;
    const timer = window.setInterval(() => {
      setMazeStep((prev) => (prev >= MAZE_GOAL_COL ? 0 : prev + 1));
    }, 900);
    return () => {
      window.clearInterval(timer);
    };
  }, [activeSlide.id, effectivePaused]);

  useEffect(() => {
    if (activeSlide.id !== "robot-chef" || effectivePaused) return;
    const timer = window.setInterval(() => {
      setChefStage((prev) => (prev + 1) % CHEF_PREVIEW_STAGES.length);
    }, 1100);
    return () => {
      window.clearInterval(timer);
    };
  }, [activeSlide.id, effectivePaused]);

  const goToIndex = (nextIndex: number, nextDirection: "next" | "prev") => {
    setActiveIndex(nextIndex);
    setDirection(nextDirection);
    setSlideChangeKey((prev) => prev + 1);
    setElapsedMs(0);
    setMazeStep(0);
    setChefStage(0);
  };

  const handlePrev = () => {
    goToIndex((activeIndex - 1 + SLIDES.length) % SLIDES.length, "prev");
  };

  const handleNext = () => {
    goToIndex((activeIndex + 1) % SLIDES.length, "next");
  };

  const handleTabChange = (nextValue: Tabs.Tab.Value) => {
    if (typeof nextValue !== "string") return;
    const nextIndex = SLIDES.findIndex((slide) => slide.id === nextValue);
    if (nextIndex === -1 || nextIndex === activeIndex) return;
    goToIndex(nextIndex, nextIndex > activeIndex ? "next" : "prev");
  };

  const handleStepMaze = () => {
    setMazeStep((prev) => (prev >= MAZE_GOAL_COL ? 0 : prev + 1));
  };

  const progressPercent = effectivePaused
    ? Math.round(((activeIndex + 1) / SLIDES.length) * 100)
    : Math.min(100, Math.round((elapsedMs / AUTOPLAY_MS) * 100));

  const displayChefStage = effectivePaused ? 3 : chefStage;
  const slideMotionClass =
    direction === "next" ? "hero-slide-from-right" : "hero-slide-from-left";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Curriculum track previews"
      id="platform-preview"
      className="rounded-xl border border-zinc-700/80 bg-zinc-900/95 shadow-2xl overflow-hidden"
    >
      <Tabs.Root value={activeSlide.id} onValueChange={handleTabChange}>
        {/* Header Bar: Track Counter & Carousel Controls */}
        <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            aria-label="Previous track"
            onClick={handlePrev}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] rounded-md border border-zinc-700 hover:bg-zinc-800 hover:border-zinc-500 text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-200 min-w-0">
            <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 text-emerald-300 font-semibold shrink-0">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(SLIDES.length).padStart(2, "0")}
            </span>
            <span className="text-zinc-400 shrink-0">
              {activeSlide.track.code}
            </span>
            <span className="font-semibold text-white truncate">
              {activeSlide.track.title}
            </span>
          </div>
          <Button
            type="button"
            aria-label="Next track"
            onClick={handleNext}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] rounded-md border border-zinc-700 hover:bg-zinc-800 hover:border-zinc-500 text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Autoplay Progress Strip (Base UI Progress) */}
        <Progress.Root
          value={progressPercent}
          max={100}
          aria-label="Track preview timer"
          className="w-full"
        >
          <Progress.Track className="h-1 w-full bg-zinc-800 overflow-hidden">
            <Progress.Indicator className="h-full bg-emerald-500 transition-[width] duration-150 ease-linear motion-reduce:transition-none rounded-r-full" />
          </Progress.Track>
        </Progress.Root>

        {/* Preview Body */}
        <div className="p-4 sm:p-5 bg-zinc-950 space-y-4">
          {SLIDES.map((slide) => (
            <Tabs.Panel
              key={slide.id}
              value={slide.id}
              className="outline-none"
            >
              <div
                key={`${slide.id}-${slideChangeKey}`}
                className={`${slideMotionClass} space-y-3.5 min-h-[310px] sm:min-h-[278px] flex flex-col justify-between`}
              >
                {/* Track Summary Heading */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-white text-sm">
                      {slide.headline}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-emerald-300">
                      {slide.track.exercisesCount} levels
                    </span>
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed line-clamp-2">
                    {slide.track.context}
                  </p>
                </div>

                {/* Slide 1: Maze Preview */}
                {slide.id === "core-logic" && (
                  <div className="space-y-3">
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
                                  alt="Maze scout"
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
                                    isVisited
                                      ? "bg-emerald-400/60"
                                      : "bg-zinc-500"
                                  }`}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <span className="text-[11px] font-mono text-zinc-300">
                          {mazeStep === MAZE_GOAL_COL
                            ? "Goal reached in 5 steps using 2 blocks."
                            : `Tile ${mazeStep + 1} of ${MAZE_PREVIEW_COLS}: repeat until goal`}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            onClick={handleStepMaze}
                            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] px-3 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-100 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                          >
                            <Play
                              className="size-3 fill-current"
                              aria-hidden="true"
                            />
                            <span>
                              {mazeStep === MAZE_GOAL_COL
                                ? "Replay"
                                : "Step Loop"}
                            </span>
                          </Button>
                          {mazeStep > 0 && (
                            <Button
                              type="button"
                              onClick={() => setMazeStep(0)}
                              aria-label="Reset maze preview"
                              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] rounded-md border border-zinc-600 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            >
                              <RotateCcw
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 space-y-1.5 font-mono text-xs">
                      <div className="rounded px-2.5 py-1.5 bg-sky-500/15 border border-sky-400/40 text-sky-200">
                        repeat until goal do
                      </div>
                      <div className="ml-4 rounded px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                        move forward
                      </div>
                    </div>
                  </div>
                )}

                {/* Slide 2: Turtle Preview */}
                {slide.id === "primitive-data" && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
                    <div className="sm:col-span-5 flex items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 p-3">
                      <svg
                        key={`star-${slideChangeKey}`}
                        viewBox="0 0 120 120"
                        width={112}
                        height={112}
                        role="img"
                        aria-label="Five-pointed yellow star geometry preview"
                        className="size-28"
                      >
                        <path
                          d="M 60 16 L 34 96 L 102 46 L 18 46 L 86 96 Z"
                          fill="none"
                          stroke="#facc15"
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          className="hero-turtle-draw"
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
                )}

                {/* Slide 3: Conveyor Sorter Preview */}
                {slide.id === "conveyor-sorter" && (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5 space-y-3">
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                        {/* Parcel rolling along animated conveyor */}
                        <div className="flex-1 space-y-1.5">
                          <div className="rounded-lg border border-amber-400/60 bg-amber-500/15 px-3 py-2 flex items-center justify-between gap-2 text-xs font-mono">
                            <span className="inline-flex items-center gap-1.5 text-amber-200 font-semibold">
                              <Package
                                className="size-3.5 text-amber-300"
                                aria-hidden="true"
                              />
                              <span>8 kg · Amber</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] text-amber-200">
                              Fragile
                            </span>
                          </div>
                          <div
                            className={`h-2.5 rounded-full border border-zinc-700 bg-zinc-950 conveyor-belt-treads ${
                              !effectivePaused ? "conveyor-belt-running" : ""
                            }`}
                          />
                        </div>

                        <ArrowRight
                          className="size-4 text-emerald-400 self-center rotate-90 sm:rotate-0 shrink-0"
                          aria-hidden="true"
                        />

                        {/* Target Sorting Bins */}
                        <div className="grid grid-cols-2 gap-2 sm:w-52 shrink-0 text-[11px] font-mono">
                          <div className="rounded-lg border border-emerald-400/70 bg-emerald-500/15 p-2 space-y-1">
                            <div className="flex items-center justify-between text-emerald-200 font-semibold">
                              <span>Bin A</span>
                              <Check className="size-3.5" aria-hidden="true" />
                            </div>
                            <div className="text-[10px] text-emerald-300">
                              Fragile Box
                            </div>
                          </div>
                          <div className="rounded-lg border border-zinc-700 bg-zinc-950/70 p-2 space-y-1 opacity-75">
                            <div className="text-zinc-300 font-semibold">
                              Bin B
                            </div>
                            <div className="text-[10px] text-zinc-400">
                              Standard
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 space-y-1.5 font-mono text-xs">
                      <div className="rounded px-2.5 py-1.5 bg-sky-500/15 border border-sky-400/40 text-sky-200">
                        if package is fragile do
                      </div>
                      <div className="ml-4 rounded px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                        send parcel to Bin A
                      </div>
                    </div>
                  </div>
                )}

                {/* Slide 4: Potion Lab Preview */}
                {slide.id === "potion-lab" && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
                    <div className="sm:col-span-6 flex items-end justify-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 pt-4 pb-2 px-3">
                      <div className="flex flex-col items-center gap-1">
                        <BeakerGlassSvg
                          value={40}
                          maxScale={100}
                          fillHex="#10b981"
                          surfaceHex="#6ee7b7"
                          isUpdating={false}
                          isPouring={!effectivePaused}
                          label="potion"
                        />
                        <span className="font-mono text-[10px] text-emerald-300">
                          potion: 40 ml
                        </span>
                      </div>

                      <div className="w-36 shrink-0">
                        <TargetFlaskSvg
                          targetMl={40}
                          pouredMl={40}
                          isPouring={!effectivePaused}
                          matchesTarget={true}
                          hasMismatch={false}
                          streamHex="#10b981"
                          sourceLabel={!effectivePaused ? "potion" : undefined}
                          flaskLabel="Flask A"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-6 space-y-1.5 font-mono text-xs">
                      <div className="rounded px-2.5 py-1.5 bg-amber-500/15 border border-amber-400/40 text-amber-200">
                        set potion to 25
                      </div>
                      <div className="rounded px-2.5 py-1.5 bg-sky-500/15 border border-sky-400/40 text-sky-200">
                        change potion by 15
                      </div>
                      <div className="rounded px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                        pour potion into Flask A
                      </div>
                    </div>
                  </div>
                )}

                {/* Slide 5: Robot Chef Preview */}
                {slide.id === "robot-chef" && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
                    <div className="sm:col-span-5 flex items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2">
                      <div className="w-40 mx-auto">
                        <DishStackSvg
                          layers={CHEF_PREVIEW_STAGES[displayChefStage]}
                          vessel="plate"
                          size="stage"
                          animateLatest={!effectivePaused && chefStage > 0}
                          activeCookEffect={
                            !effectivePaused && chefStage === 1
                              ? "grilled"
                              : null
                          }
                          isAddingLayer={!effectivePaused && chefStage > 0}
                          stepSeq={displayChefStage}
                          label="Classic burger recipe preview"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-7 space-y-1.5 font-mono text-xs">
                      <div className="rounded px-2.5 py-1.5 bg-purple-500/15 border border-purple-400/50 text-purple-200">
                        recipe makeBurger()
                      </div>
                      <div className="ml-3 rounded px-2.5 py-1.5 bg-zinc-900 border border-zinc-700 text-zinc-200">
                        Bun, Patty, Grill, Cheese, Lettuce, Bun
                      </div>
                      <div className="rounded px-2.5 py-1.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                        cook makeBurger()
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Tabs.Panel>
          ))}

          {/* Base UI Tabs Track Selector */}
          <Tabs.List
            aria-label="Choose a curriculum track"
            className="relative z-0 grid grid-cols-5 gap-1 p-1 rounded-lg bg-zinc-900 border border-zinc-800"
          >
            <Tabs.Indicator className="pointer-events-none absolute top-[var(--active-tab-top)] left-0 z-0 h-[var(--active-tab-height)] w-[var(--active-tab-width)] translate-x-[var(--active-tab-left)] rounded-md bg-emerald-500/15 border border-emerald-400/70 transition-all duration-300 ease-out motion-reduce:transition-none" />
            {SLIDES.map((slide) => {
              const Icon = slide.track.icon;
              return (
                <Tabs.Tab
                  key={slide.id}
                  value={slide.id}
                  className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-1 min-h-[48px] sm:min-h-[36px] px-1.5 sm:px-2 py-1 rounded-md text-[11px] sm:text-xs font-medium text-zinc-300 hover:text-white data-[active]:text-emerald-300 data-[active]:font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-full">{slide.shortTab}</span>
                </Tabs.Tab>
              );
            })}
          </Tabs.List>

          {/* Footer Track Meta & Launch CTA */}
          <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono text-zinc-300">
              {activeSlide.track.difficulty} ·{" "}
              {activeSlide.track.topics.slice(0, 2).join(" · ")}
            </span>
            <div className="flex gap-2">
              <Link
                to={activeSlide.to}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              {hasSavedProgress && (
                <Button
                  onClick={onResetAllProgress}
                  disabled={!hasSavedProgress}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    hasSavedProgress
                      ? "border-red-400/50 bg-red-500/10 text-red-300 hover:bg-red-500/20 hover:border-red-400 cursor-pointer"
                      : "border-zinc-700 bg-zinc-900/50 text-zinc-400 cursor-not-allowed"
                  }`}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span>Reset Progress</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </Tabs.Root>
    </section>
  );
};
