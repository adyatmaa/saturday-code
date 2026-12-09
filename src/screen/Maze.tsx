import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MazeEditor, type MazeEditorHandle } from "@/components/maze/MazeEditor";
import { MazeHeader } from "@/components/maze/MazeHeader";
import { MazeStatusPanel } from "@/components/maze/MazeStatusPanel";
import { MazeViewport } from "@/components/maze/MazeViewport";
import {
  executeMazeProgram,
  findCell,
  INITIAL_DIRECTION,
  INITIAL_ROTATION_DEG,
  type Direction,
  type Position,
} from "@/lib/maze/helper";
import { MAZE_LEVELS, map as mazeMaps } from "@/lib/maze/map";
import {
  getFinishedMazeLevels,
  loadMazeLevelProgress,
  markMazeLevelCompleted,
} from "@/lib/maze/storage";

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

  const currentLevel = MAZE_LEVELS[levelIndex];
  const currentGrid = currentLevel.grid;
  const startPos = useMemo(() => findCell(currentGrid, 2), [currentGrid]);
  const goalPos = useMemo(() => findCell(currentGrid, 3), [currentGrid]);

  const [prevLevelIndex, setPrevLevelIndex] = useState<number>(levelIndex);
  const [playerPos, setPlayerPos] = useState<Position>(startPos);
  const [playerDir, setPlayerDir] = useState<Direction>(INITIAL_DIRECTION);
  const [rotationDeg, setRotationDeg] = useState<number>(INITIAL_ROTATION_DEG);
  const [steps, setSteps] = useState(0);
  const [visited, setVisited] = useState<Set<string>>(
    () => new Set([`${startPos.row},${startPos.col}`]),
  );
  const [isRunning, setIsRunning] = useState(false);
  const [wallBump, setWallBump] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockCount, setBlockCount] = useState<number>(
    () => loadMazeLevelProgress(levelIndex + 1)?.blockCount ?? 0,
  );
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(
    () => new Set(getFinishedMazeLevels().map((item) => item.level)),
  );

  // Reset UI state cleanly during render when URL level changes
  if (prevLevelIndex !== levelIndex) {
    setPrevLevelIndex(levelIndex);
    setPlayerPos(startPos);
    setPlayerDir(INITIAL_DIRECTION);
    setRotationDeg(INITIAL_ROTATION_DEG);
    setSteps(0);
    setVisited(new Set([`${startPos.row},${startPos.col}`]));
    setIsRunning(false);
    setWallBump(false);
    setShowHint(false);
    setErrorMsg(null);
    setBlockCount(loadMazeLevelProgress(levelIndex + 1)?.blockCount ?? 0);
  }

  const editorRef = useRef<MazeEditorHandle | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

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

  // Cancel any active run when level changes or component unmounts
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, [levelIndex]);

  const handleSelectLevel = (idx: number) => {
    navigate(`/catalog/maze/${idx + 1}`);
  };

  const handleClearWorkspace = () => {
    if (isRunning) stopExecution();
    editorRef.current?.clear();
    setErrorMsg(null);
  };

  const handleRunProgram = async () => {
    const editor = editorRef.current;
    if (!editor) return;

    const code = editor.getCode();
    if (!code) {
      setErrorMsg(
        "Workspace is empty. Drag blocks from the toolbox to build a solution.",
      );
      return;
    }

    const currentCount = editor.getBlockCount();
    if (
      currentLevel.maxBlocks !== null &&
      currentCount > currentLevel.maxBlocks
    ) {
      setErrorMsg(
        `This level allows at most ${currentLevel.maxBlocks} blocks (currently ${currentCount}). Remove extra blocks and use "repeat until goal".`,
      );
      return;
    }

    stopExecution();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;

    setPlayerPos({ ...startPos });
    setPlayerDir(INITIAL_DIRECTION);
    setRotationDeg(INITIAL_ROTATION_DEG);
    setSteps(0);
    setVisited(new Set([`${startPos.row},${startPos.col}`]));
    setWallBump(false);
    setErrorMsg(null);
    setIsRunning(true);

    try {
      const result = await executeMazeProgram({
        code,
        grid: currentGrid,
        startPos,
        goalPos,
        signal,
        onMove: (pos, nextSteps) => {
          setPlayerPos(pos);
          setSteps(nextSteps);
          setVisited((prev) => {
            const next = new Set(prev);
            next.add(`${pos.row},${pos.col}`);
            return next;
          });
        },
        onTurn: (dir, nextRotation) => {
          setPlayerDir(dir);
          setRotationDeg(nextRotation);
        },
        onWallBump: () => {
          setWallBump(true);
          setTimeout(() => setWallBump(false), 250);
        },
      });

      if (!signal.aborted) {
        if (!result.reachedGoal) {
          setErrorMsg(
            "Program finished without reaching the goal. Try adding more blocks or a loop.",
          );
        } else {
          const serialized = editor.getSerializedState();
          const count = editor.getBlockCount();
          markMazeLevelCompleted(
            levelIndex + 1,
            result.steps,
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

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <MazeHeader
          levelIndex={levelIndex}
          totalLevels={MAZE_LEVELS.length}
          title={currentLevel.title}
          description={currentLevel.description}
          completedLevels={completedLevels}
          onSelectLevel={handleSelectLevel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <MazeViewport
              levelIndex={levelIndex}
              grid={currentGrid}
              playerPos={playerPos}
              playerDir={playerDir}
              rotationDeg={rotationDeg}
              steps={steps}
              visited={visited}
              isGoalReached={isGoalReached}
              isRunning={isRunning}
              wallBump={wallBump}
              onReset={() => resetLevel(levelIndex)}
              onRun={handleRunProgram}
              onStop={stopExecution}
            />

            <MazeStatusPanel
              levelIndex={levelIndex}
              hasNextLevel={levelIndex < MAZE_LEVELS.length - 1}
              isGoalReached={isGoalReached}
              isRunning={isRunning}
              steps={steps}
              blockCount={blockCount}
              maxBlocks={currentLevel.maxBlocks}
              unlockedBlockNote={currentLevel.unlockedBlockNote}
              hint={currentLevel.hint}
              showHint={showHint}
              errorMsg={errorMsg}
              // onToggleHint={() => setShowHint((prev) => !prev)}
              onNextLevel={() => handleSelectLevel(levelIndex + 1)}
            />
          </div>

          <MazeEditor
            level={levelIndex + 1}
            maxBlocks={currentLevel.maxBlocks}
            blockCount={blockCount}
            onBlockCountChange={setBlockCount}
            onClear={handleClearWorkspace}
            editorRef={editorRef}
          />
        </div>
      </div>
    </section>
  );
};

export default MazeScreen;
