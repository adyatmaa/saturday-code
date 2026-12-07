import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ChefEditor,
  type ChefEditorHandle,
} from "@/components/chef/ChefEditor";
import { ChefHeader } from "@/components/chef/ChefHeader";
import { ChefStatusPanel } from "@/components/chef/ChefStatusPanel";
import { ChefViewport } from "@/components/chef/ChefViewport";
import {
  executeChefKitchen,
  type ChefCallFrame,
  type ChefRunResult,
  type ChefServedEntry,
} from "@/lib/chef/helper";
import { CHEF_LEVELS, type ChefPrepStep } from "@/lib/chef/levels";
import {
  getFinishedChefLevels,
  loadChefLevelProgress,
  markChefLevelCompleted,
} from "@/lib/chef/storage";

const SPEED_DELAY_MS: Record<number, number> = {
  1: 750,
  2: 480,
  3: 300,
  4: 140,
  5: 0,
};

const ChefScreen: React.FC = () => {
  const { level } = useParams<{ level?: string }>();
  const navigate = useNavigate();

  const parsedLevel = level ? Number.parseInt(level, 10) : 1;
  const levelIndex =
    Number.isFinite(parsedLevel) &&
    parsedLevel >= 1 &&
    parsedLevel <= CHEF_LEVELS.length
      ? parsedLevel - 1
      : 0;

  const currentLevel = CHEF_LEVELS[levelIndex];

  const [prevLevelIndex, setPrevLevelIndex] = useState<number>(levelIndex);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState<number>(2);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [callStack, setCallStack] = useState<ChefCallFrame[]>([]);
  const [currentPlate, setCurrentPlate] = useState<ChefPrepStep[]>([]);
  const [servedEntries, setServedEntries] = useState<ChefServedEntry[]>([]);
  const [callCount, setCallCount] = useState<number>(0);
  const [lastReturn, setLastReturn] = useState<{
    name: string;
    value: number;
  } | null>(null);
  const [lastActionDetail, setLastActionDetail] = useState<string | null>(null);
  const [runResult, setRunResult] = useState<ChefRunResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockCount, setBlockCount] = useState<number>(
    () => loadChefLevelProgress(levelIndex + 1)?.blockCount ?? 0,
  );
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(
    () => new Set(getFinishedChefLevels().map((item) => item.level)),
  );

  if (prevLevelIndex !== levelIndex) {
    setPrevLevelIndex(levelIndex);
    setIsRunning(false);
    setShowHint(false);
    setCallStack([]);
    setCurrentPlate([]);
    setServedEntries([]);
    setCallCount(0);
    setLastReturn(null);
    setLastActionDetail(null);
    setRunResult(null);
    setErrorMsg(null);
    setBlockCount(loadChefLevelProgress(levelIndex + 1)?.blockCount ?? 0);
  }

  const editorRef = useRef<ChefEditorHandle | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const speedRef = useRef<number>(speed);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const stopExecution = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const resetKitchen = useCallback(() => {
    stopExecution();
    setCallStack([]);
    setCurrentPlate([]);
    setServedEntries([]);
    setCallCount(0);
    setLastReturn(null);
    setLastActionDetail(null);
    setRunResult(null);
    setErrorMsg(null);
  }, [stopExecution]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, [levelIndex]);

  const handleSelectLevel = (idx: number) => {
    navigate(`/chef/${idx + 1}`);
  };

  const handleClearWorkspace = () => {
    if (isRunning) stopExecution();
    editorRef.current?.clear();
    resetKitchen();
  };

  const handleRun = async () => {
    const editor = editorRef.current;
    if (!editor) return;

    const code = editor.getCode();
    if (!code) {
      setRunResult(null);
      setErrorMsg(
        "Workspace is empty. Click '+ New Recipe' to define a recipe, add Kitchen blocks inside, then call it in main.",
      );
      return;
    }

    const currentCount = editor.getBlockCount();
    if (
      currentLevel.maxBlocks !== null &&
      currentCount > currentLevel.maxBlocks
    ) {
      setRunResult(null);
      setErrorMsg(
        `This level allows at most ${currentLevel.maxBlocks} blocks (currently ${currentCount}). Reuse a recipe instead of repeating blocks.`,
      );
      return;
    }

    stopExecution();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;

    setCallStack([]);
    setCurrentPlate([]);
    setServedEntries([]);
    setCallCount(0);
    setLastReturn(null);
    setLastActionDetail(null);
    setRunResult(null);
    setErrorMsg(null);
    setIsRunning(true);

    try {
      const result = await executeChefKitchen({
        code,
        level: currentLevel,
        signal,
        getDelayMs: () => SPEED_DELAY_MS[speedRef.current] ?? 480,
        onStep: (event) => {
          setCallStack(event.callStack);
          setCurrentPlate(event.currentPlate);
          setServedEntries(event.servedEntries);
          setCallCount(event.callCount);
          if (event.lastReturn !== undefined) {
            setLastReturn(event.lastReturn);
          }
          if (event.detail) {
            setLastActionDetail(event.detail);
          }
        },
      });

      if (!signal.aborted) {
        setCallStack([]);
        setCurrentPlate([]);
        setServedEntries(result.servedEntries);
        setCallCount(result.stats.callCount);
        setRunResult(result);

        if (result.passed) {
          const serialized = editor.getSerializedState();
          const count = editor.getBlockCount();
          markChefLevelCompleted(
            levelIndex + 1,
            result.passedCount,
            result.totalCount,
            count,
            code,
            serialized,
          );
          setCompletedLevels((prev) => {
            const next = new Set(prev);
            next.add(levelIndex + 1);
            return next;
          });
        } else if (result.firstError) {
          setErrorMsg(result.firstError);
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to run Robot Chef Kitchen.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsRunning(false);
        setCallStack([]);
      }
    }
  };

  const passedCount = servedEntries.filter((entry) => entry.passed).length;
  const isSolved = Boolean(runResult?.passed && !isRunning);

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <ChefHeader
          levelIndex={levelIndex}
          levels={CHEF_LEVELS}
          completedLevels={completedLevels}
          onSelectLevel={handleSelectLevel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <ChefViewport
              level={currentLevel}
              callStack={callStack}
              currentPlate={currentPlate}
              servedEntries={servedEntries}
              callCount={callCount}
              lastReturn={lastReturn}
              lastActionDetail={lastActionDetail}
              isRunning={isRunning}
              hasFinishedRun={Boolean(runResult)}
              speed={speed}
              passedCount={runResult?.passedCount ?? passedCount}
              onSpeedChange={setSpeed}
              onReset={resetKitchen}
              onRun={handleRun}
              onStop={stopExecution}
            />

            <ChefStatusPanel
              levelIndex={levelIndex}
              hasNextLevel={levelIndex < CHEF_LEVELS.length - 1}
              isSolved={isSolved}
              passedCount={runResult?.passedCount ?? passedCount}
              totalCount={currentLevel.orders.length}
              blockCount={blockCount}
              maxBlocks={currentLevel.maxBlocks}
              concept={currentLevel.concept}
              unlockedBlockNote={currentLevel.unlockedBlockNote}
              errorMsg={errorMsg}
              hint={currentLevel.hint}
              showHint={showHint}
              onToggleHint={() => setShowHint((prev) => !prev)}
              onNextLevel={() => handleSelectLevel(levelIndex + 1)}
            />
          </div>

          <ChefEditor
            level={levelIndex + 1}
            maxBlocks={currentLevel.maxBlocks}
            blockCount={blockCount}
            suggestedNames={currentLevel.suggestedRecipeNames}
            onBlockCountChange={setBlockCount}
            onClear={handleClearWorkspace}
            editorRef={editorRef}
          />
        </div>
      </div>
    </section>
  );
};

export default ChefScreen;
