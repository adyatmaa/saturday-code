import React from "react";
import {
  TURTLE_CANVAS_SIZE,
  type TurtleState,
  type TurtleVerifyResult,
} from "@/lib/turtle/helper";
import { Eye, EyeOff, Gauge, Play, RotateCcw, Square } from "lucide-react";

const SPEED_LABELS: Record<number, string> = {
  1: "Slow",
  2: "Steady",
  3: "Normal",
  4: "Fast",
  5: "Instant",
};

interface TurtleViewportProps {
  levelIndex: number;
  questionTitle: string;
  turtleState: TurtleState;
  isRunning: boolean;
  speed: number;
  showGuide: boolean;
  verifyResult: TurtleVerifyResult | null;
  answerCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  userCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  spriteCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onSpeedChange: (speed: number) => void;
  onToggleGuide: () => void;
  onReset: () => void;
  onRun: () => void;
  onStop: () => void;
}

export const TurtleViewport: React.FC<TurtleViewportProps> = ({
  levelIndex,
  questionTitle,
  turtleState,
  isRunning,
  speed,
  showGuide,
  verifyResult,
  answerCanvasRef,
  userCanvasRef,
  spriteCanvasRef,
  onSpeedChange,
  onToggleGuide,
  onReset,
  onRun,
  onStop,
}) => {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col">
      {/* Viewport Header */}
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 text-zinc-300 min-w-0">
          <span
            className={`size-2 rounded-full shrink-0 ${
              isRunning ? "bg-emerald-400" : "bg-emerald-500"
            }`}
          />
          <span className="truncate">
            level_{String(levelIndex + 1).padStart(2, "0")}.canvas
          </span>
          <span className="text-zinc-600">|</span>
          <span className="text-zinc-400 shrink-0">
            {TURTLE_CANVAS_SIZE}×{TURTLE_CANVAS_SIZE}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </button>

          {isRunning ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Square className="size-3 fill-current" aria-hidden="true" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRun}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Play className="size-3 fill-current" aria-hidden="true" />
              <span>Run Program</span>
            </button>
          )}
        </div>
      </div>

      {/* Layered Turtle Drawing Canvas */}
      <div className="p-4 sm:p-5 flex items-center justify-center bg-zinc-950/70">
        <div className="relative w-full max-w-[400px] aspect-square rounded-lg border border-zinc-800 bg-zinc-950 overflow-hidden">
          {/* Reference Target Guide Canvas */}
          <canvas
            ref={answerCanvasRef}
            width={TURTLE_CANVAS_SIZE}
            height={TURTLE_CANVAS_SIZE}
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-150 ${
              showGuide ? "opacity-30" : "opacity-0"
            }`}
          />

          {/* User Drawing Canvas */}
          <canvas
            ref={userCanvasRef}
            width={TURTLE_CANVAS_SIZE}
            height={TURTLE_CANVAS_SIZE}
            aria-label={`Turtle canvas for Level ${levelIndex + 1}: ${questionTitle}`}
            className="absolute inset-0 w-full h-full"
          />

          {/* Turtle Cursor Sprite Canvas */}
          <canvas
            ref={spriteCanvasRef}
            width={TURTLE_CANVAS_SIZE}
            height={TURTLE_CANVAS_SIZE}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          />
        </div>
      </div>

      {/* Speed Control & Guide Toggle Bar */}
      <div className="px-4 py-2.5 border-t border-zinc-800 bg-zinc-900/60 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="turtle-speed"
            className="inline-flex items-center gap-1.5 text-zinc-400"
          >
            <Gauge className="size-3.5 text-zinc-400" aria-hidden="true" />
            <span>Speed</span>
          </label>
          <input
            id="turtle-speed"
            type="range"
            min={1}
            max={5}
            step={1}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="w-24 accent-emerald-500 cursor-pointer"
          />
          <span className="text-zinc-300 w-14">{SPEED_LABELS[speed]}</span>
        </div>

        <button
          type="button"
          onClick={onToggleGuide}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {showGuide ? (
            <Eye className="size-3 text-emerald-400" aria-hidden="true" />
          ) : (
            <EyeOff className="size-3 text-zinc-500" aria-hidden="true" />
          )}
          <span>{showGuide ? "Guide On" : "Guide Off"}</span>
        </button>
      </div>

      {/* Telemetry Footer */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/80 grid grid-cols-4 gap-2 font-mono text-xs">
        <div>
          <span className="text-[10px] text-zinc-400 block">Position</span>
          <span className="font-semibold text-zinc-100">
            ({Math.round(turtleState.x)}, {Math.round(turtleState.y)})
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 block">Heading</span>
          <span className="font-semibold text-zinc-100">
            {Math.round(turtleState.heading)}°
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 block">Pen</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-100">
            <span
              className="size-2.5 rounded-full border border-zinc-600 shrink-0"
              style={{ backgroundColor: turtleState.penColour }}
            />
            <span>{turtleState.penDown ? "Down" : "Up"}</span>
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 block">Match</span>
          <span
            className={`font-semibold ${
              verifyResult?.passed
                ? "text-emerald-400"
                : verifyResult
                  ? "text-amber-300"
                  : "text-zinc-400"
            }`}
          >
            {verifyResult ? `${verifyResult.accuracy}%` : "Ready"}
          </span>
        </div>
      </div>
    </div>
  );
};
