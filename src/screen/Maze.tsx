import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";
import { useNavigate, useParams } from "react-router-dom";
import { map as mazeMaps } from "@/lib/maze/map";
import {
  registerMazeBlocks,
  MAZE_TOOLBOX,
  MAZE_DARK_THEME,
} from "@/lib/maze/blocks";
import {
  getFinishedMazeLevels,
  loadMazeLevelProgress,
  markMazeLevelCompleted,
  saveMazeLevelWorkspace,
} from "@/lib/maze/storage";
import mazeAvatar from "@/assets/maze/ava.svg";
import {
  Play,
  Square,
  Flag,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  Map as MapIcon,
  Trash2,
  AlertTriangle,
  Blocks,
} from "lucide-react";

interface Position {
  row: number;
  col: number;
}

// 0 = North, 1 = East, 2 = South, 3 = West
type Direction = 0 | 1 | 2 | 3;

const DIR_DELTAS: Record<Direction, { dRow: number; dCol: number }> = {
  0: { dRow: -1, dCol: 0 },
  1: { dRow: 0, dCol: 1 },
  2: { dRow: 1, dCol: 0 },
  3: { dRow: 0, dCol: -1 },
};

const DIR_LABELS: Record<Direction, string> = {
  0: "North",
  1: "East",
  2: "South",
  3: "West",
};

const INITIAL_DIRECTION: Direction = 1; // All levels start facing East
const INITIAL_ROTATION_DEG = 90;

const findCell = (grid: number[][], target: number): Position => {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === target) {
        return { row, col };
      }
    }
  }
  return { row: 0, col: 0 };
};

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

const MazeScreen: React.FC = () => {
  const { level } = useParams<{ level?: string }>();
  const navigate = useNavigate();

  const parsedLevel = level ? Number.parseInt(level, 10) : 1;
  const levelIndex =
    Number.isFinite(parsedLevel) &&
    parsedLevel >= 1 &&
    parsedLevel <= mazeMaps.length
      ? parsedLevel - 1
      : 0;

  const currentGrid = mazeMaps[levelIndex];

  const startPos = useMemo(() => findCell(currentGrid, 2), [currentGrid]);
  const goalPos = useMemo(() => findCell(currentGrid, 3), [currentGrid]);

  const [playerPos, setPlayerPos] = useState<Position>(startPos);
  const [playerDir, setPlayerDir] = useState<Direction>(INITIAL_DIRECTION);
  const [rotationDeg, setRotationDeg] = useState<number>(INITIAL_ROTATION_DEG);
  const [steps, setSteps] = useState(0);
  const [visited, setVisited] = useState<Set<string>>(
    () => new Set([`${startPos.row},${startPos.col}`]),
  );
  const [isRunning, setIsRunning] = useState(false);
  const [wallBump, setWallBump] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockCount, setBlockCount] = useState(0);
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(
    () => new Set(getFinishedMazeLevels().map((item) => item.level)),
  );

  const blocklyDivRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const levelIndexRef = useRef<number>(levelIndex);
  const isLoadingWorkspaceRef = useRef<boolean>(false);

  useEffect(() => {
    levelIndexRef.current = levelIndex;
  }, [levelIndex]);

  const isGoalReached =
    playerPos.row === goalPos.row && playerPos.col === goalPos.col;

  const stopExecution = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const resetLevel = useCallback(
    (targetIndex: number = levelIndex) => {
      stopExecution();
      const nextGrid = mazeMaps[targetIndex];
      const nextStart = findCell(nextGrid, 2);
      setPlayerPos(nextStart);
      setPlayerDir(INITIAL_DIRECTION);
      setRotationDeg(INITIAL_ROTATION_DEG);
      setSteps(0);
      setVisited(new Set([`${nextStart.row},${nextStart.col}`]));
      setWallBump(false);
      setErrorMsg(null);
    },
    [levelIndex, stopExecution],
  );

  const loadSavedWorkspace = useCallback(
    (workspace: Blockly.WorkspaceSvg, targetIndex: number) => {
      isLoadingWorkspaceRef.current = true;
      try {
        workspace.clear();
        const saved = loadMazeLevelProgress(targetIndex + 1);
        if (saved?.workspace) {
          Blockly.serialization.workspaces.load(saved.workspace, workspace);
        }
        setBlockCount(workspace.getAllBlocks(false).length);
      } catch {
        workspace.clear();
        setBlockCount(0);
      } finally {
        isLoadingWorkspaceRef.current = false;
      }
    },
    [],
  );

  useEffect(() => {
    resetLevel(levelIndex);
    if (workspaceRef.current) {
      loadSavedWorkspace(workspaceRef.current, levelIndex);
    }
  }, [levelIndex, resetLevel, loadSavedWorkspace]);

  const handleSelectLevel = (idx: number) => {
    navigate(`/maze/${idx + 1}`);
  };

  // Initialize Blockly Workspace
  useEffect(() => {
    if (!blocklyDivRef.current) return;

    registerMazeBlocks();

    const workspace = Blockly.inject(blocklyDivRef.current, {
      toolbox: MAZE_TOOLBOX,
      theme: MAZE_DARK_THEME,
      renderer: "zelos",
      trashcan: true,
      grid: {
        spacing: 20,
        length: 2,
        colour: "#27272a",
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: false,
        startScale: 0.95,
        maxScale: 1.5,
        minScale: 0.6,
        scaleSpeed: 1.1,
      },
      move: {
        scrollbars: true,
        drag: true,
        wheel: true,
      },
    });

    workspaceRef.current = workspace;
    loadSavedWorkspace(workspace, levelIndexRef.current);

    const handleWorkspaceChange = (event: Blockly.Events.Abstract) => {
      const count = workspace.getAllBlocks(false).length;
      setBlockCount(count);

      if (event.isUiEvent || isLoadingWorkspaceRef.current) return;

      const serialized = Blockly.serialization.workspaces.save(workspace);
      const code = javascriptGenerator.workspaceToCode(workspace).trim();
      saveMazeLevelWorkspace(
        levelIndexRef.current + 1,
        serialized,
        code,
        count,
      );
    };
    workspace.addChangeListener(handleWorkspaceChange);

    const resizeObserver = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });
    resizeObserver.observe(blocklyDivRef.current);

    return () => {
      resizeObserver.disconnect();
      workspace.removeChangeListener(handleWorkspaceChange);
      workspace.dispose();
      workspaceRef.current = null;
    };
  }, []);

  // Cleanup running execution on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleClearWorkspace = () => {
    if (isRunning) stopExecution();
    workspaceRef.current?.clear();
    setErrorMsg(null);
  };

  const handleRunProgram = async () => {
    const workspace = workspaceRef.current;
    if (!workspace) return;

    const code = javascriptGenerator.workspaceToCode(workspace).trim();
    if (!code) {
      setErrorMsg(
        "Workspace is empty. Drag blocks from the toolbox to build a solution.",
      );
      return;
    }

    // Reset state before running
    stopExecution();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;

    let simPos: Position = { ...startPos };
    let simDir: Direction = INITIAL_DIRECTION;
    let simRotation = INITIAL_ROTATION_DEG;
    let simSteps = 0;
    let loopTicks = 0;

    setPlayerPos(simPos);
    setPlayerDir(simDir);
    setRotationDeg(simRotation);
    setSteps(0);
    setVisited(new Set([`${simPos.row},${simPos.col}`]));
    setWallBump(false);
    setErrorMsg(null);
    setIsRunning(true);

    const canMoveTo = (pos: Position, dir: Direction): boolean => {
      const { dRow, dCol } = DIR_DELTAS[dir];
      const nextRow = pos.row + dRow;
      const nextCol = pos.col + dCol;
      if (
        nextRow < 0 ||
        nextRow >= currentGrid.length ||
        nextCol < 0 ||
        nextCol >= currentGrid[nextRow].length
      ) {
        return false;
      }
      return currentGrid[nextRow][nextCol] !== 0;
    };

    const notDone = () =>
      simPos.row !== goalPos.row || simPos.col !== goalPos.col;

    const isPathForward = () => canMoveTo(simPos, simDir);
    const isPathLeft = () => canMoveTo(simPos, ((simDir + 3) % 4) as Direction);
    const isPathRight = () =>
      canMoveTo(simPos, ((simDir + 1) % 4) as Direction);

    const tick = async () => {
      if (signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      loopTicks += 1;
      if (loopTicks > 250) {
        throw new Error("Execution limit reached (max 250 loop iterations).");
      }
      await sleep(30, signal);
    };

    const moveForward = async () => {
      if (signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      if (!canMoveTo(simPos, simDir)) {
        setWallBump(true);
        setTimeout(() => setWallBump(false), 250);
        throw new Error("Hit a wall! Adjust your blocks to stay on the path.");
      }

      const { dRow, dCol } = DIR_DELTAS[simDir];
      simPos = { row: simPos.row + dRow, col: simPos.col + dCol };
      simSteps += 1;
      setPlayerPos({ ...simPos });
      setSteps(simSteps);
      setVisited((prev) => {
        const next = new Set(prev);
        next.add(`${simPos.row},${simPos.col}`);
        return next;
      });
      await sleep(220, signal);
    };

    const turnLeft = async () => {
      if (signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      simDir = ((simDir + 3) % 4) as Direction;
      simRotation -= 90;
      setPlayerDir(simDir);
      setRotationDeg(simRotation);
      await sleep(170, signal);
    };

    const turnRight = async () => {
      if (signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      simDir = ((simDir + 1) % 4) as Direction;
      simRotation += 90;
      setPlayerDir(simDir);
      setRotationDeg(simRotation);
      await sleep(170, signal);
    };

    try {
      await sleep(120, signal);
      const AsyncFunction = Object.getPrototypeOf(
        async function () {},
      ).constructor;
      const runner = new AsyncFunction(
        "moveForward",
        "turnLeft",
        "turnRight",
        "isPathForward",
        "isPathLeft",
        "isPathRight",
        "notDone",
        "tick",
        code,
      );

      await runner(
        moveForward,
        turnLeft,
        turnRight,
        isPathForward,
        isPathLeft,
        isPathRight,
        notDone,
        tick,
      );

      if (!signal.aborted) {
        if (notDone()) {
          setErrorMsg(
            "Program finished without reaching the goal. Try adding more blocks or a loop.",
          );
        } else {
          const serialized = Blockly.serialization.workspaces.save(workspace);
          const count = workspace.getAllBlocks(false).length;
          markMazeLevelCompleted(
            levelIndex + 1,
            simSteps,
            count,
            code,
            serialized,
          );
          setCompletedLevels((prev) => {
            const next = new Set(prev);
            next.add(levelIndex + 1);
            return next;
          });
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to execute block program.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsRunning(false);
      }
    }
  };

  const rows = currentGrid.length;
  const cols = currentGrid[0]?.length ?? 0;

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Level Bar */}
        <div className="border-b border-zinc-800 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/90 text-xs font-mono text-zinc-300">
              <MapIcon className="size-3.5 text-emerald-400" />
              <span>LOG-101</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-400">
                Level {String(levelIndex + 1).padStart(2, "0")} of{" "}
                {mazeMaps.length}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Maze Blockly Challenge
            </h1>

            <p className="text-sm text-zinc-400 max-w-xl">
              Arrange logic blocks in the workspace to guide the agent from the
              start tile to the goal flag.
            </p>
          </div>

          {/* Level Selector Pills */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Maze levels"
          >
            {mazeMaps.map((_, idx) => {
              const isActive = idx === levelIndex;
              const isCompleted = completedLevels.has(idx + 1);
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectLevel(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs border transition-colors cursor-pointer ${
                    isActive
                      ? "bg-emerald-500 border-emerald-500 text-zinc-950 font-semibold"
                      : isCompleted
                        ? "bg-zinc-900/90 border-emerald-500/40 text-emerald-300 hover:border-emerald-400"
                        : "bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700"
                  }`}
                >
                  <span>L{String(idx + 1).padStart(2, "0")}</span>
                  {isCompleted && (
                    <span
                      className={`size-1.5 rounded-full ${
                        isActive ? "bg-zinc-950" : "bg-emerald-400"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Split Workspace: Maze Map (Left) + Blockly Editor (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Maze Map + Controls + Telemetry */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col">
              {/* Viewport Header */}
              <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2 text-zinc-300">
                  <span
                    className={`size-2 rounded-full ${
                      isRunning
                        ? "bg-emerald-400 animate-pulse"
                        : "bg-emerald-500"
                    }`}
                  />
                  <span>
                    level_{String(levelIndex + 1).padStart(2, "0")}.map
                  </span>
                  <span className="text-zinc-600">|</span>
                  <span className="text-zinc-400">
                    {rows}×{cols}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => resetLevel(levelIndex)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="size-3" />
                    <span>Reset</span>
                  </button>

                  {isRunning ? (
                    <button
                      type="button"
                      onClick={stopExecution}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold transition-colors cursor-pointer"
                    >
                      <Square className="size-3 fill-current" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRunProgram}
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
                  {currentGrid.map((rowArr, rIdx) =>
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
                                isVisited
                                  ? "bg-emerald-500/40"
                                  : "bg-zinc-600/60"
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
                  <span className="text-[10px] text-zinc-400 block">
                    Position
                  </span>
                  <span className="font-semibold text-zinc-100">
                    ({playerPos.row}, {playerPos.col})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 block">
                    Facing
                  </span>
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
                      Goal reached in {steps} {steps === 1 ? "step" : "steps"}{" "}
                      using {blockCount} {blockCount === 1 ? "block" : "blocks"}
                      .
                    </p>
                  </div>
                </div>

                {levelIndex < mazeMaps.length - 1 && (
                  <button
                    type="button"
                    onClick={() => handleSelectLevel(levelIndex + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <span>Next</span>
                    <ChevronRight className="size-3.5" />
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
          </div>

          {/* Right Column: Blockly Toolbox & Workspace */}
          <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden flex flex-col min-h-[520px]">
            <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-zinc-300">
                <Blocks className="size-3.5 text-emerald-400" />
                <span>maze_solution.blocks</span>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-400">
                  {blockCount} {blockCount === 1 ? "block" : "blocks"}
                </span>
              </div>

              <button
                type="button"
                onClick={handleClearWorkspace}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors cursor-pointer"
              >
                <Trash2 className="size-3" />
                <span>Clear</span>
              </button>
            </div>

            <div
              ref={blocklyDivRef}
              className="flex-1 w-full min-h-[470px]"
              aria-label="Blockly Workspace"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default MazeScreen;
