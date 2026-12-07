import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  SorterEditor,
  type SorterEditorHandle,
} from "@/components/sorter/SorterEditor";
import { SorterHeader } from "@/components/sorter/SorterHeader";
import { SorterStatusPanel } from "@/components/sorter/SorterStatusPanel";
import { SorterViewport } from "@/components/sorter/SorterViewport";
import {
  executeSorterBatch,
  type SorterBatchResult,
  type SorterItemPhase,
  type SorterItemResult,
} from "@/lib/sorter/helper";
import { SORTER_LEVELS } from "@/lib/sorter/levels";
import {
  getFinishedSorterLevels,
  loadSorterLevelProgress,
  markSorterLevelCompleted,
} from "@/lib/sorter/storage";

const SPEED_DELAY_MS: Record<number, number> = {
  1: 1400,
  2: 1000,
  3: 750,
  4: 380,
  5: 0,
};

const SorterScreen: React.FC = () => {
  const { level } = useParams<{ level?: string }>();
  const navigate = useNavigate();

  const parsedLevel = level ? Number.parseInt(level, 10) : 1;
  const levelIndex =
    Number.isFinite(parsedLevel) &&
    parsedLevel >= 1 &&
    parsedLevel <= SORTER_LEVELS.length
      ? parsedLevel - 1
      : 0;

  const currentLevel = SORTER_LEVELS[levelIndex];

  const [prevLevelIndex, setPrevLevelIndex] = useState<number>(levelIndex);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [activeItemIndex, setActiveItemIndex] = useState<number | null>(null);
  const [activePhase, setActivePhase] = useState<SorterItemPhase | null>(null);
  const [routingPreview, setRoutingPreview] = useState<SorterItemResult | null>(
    null,
  );
  const [itemResults, setItemResults] = useState<SorterItemResult[]>([]);
  const [batchResult, setBatchResult] = useState<SorterBatchResult | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockCount, setBlockCount] = useState<number>(
    () => loadSorterLevelProgress(levelIndex + 1)?.blockCount ?? 0,
  );
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(
    () => new Set(getFinishedSorterLevels().map((item) => item.level)),
  );

  if (prevLevelIndex !== levelIndex) {
    setPrevLevelIndex(levelIndex);
    setIsRunning(false);
    setShowHint(false);
    setActiveItemIndex(null);
    setActivePhase(null);
    setRoutingPreview(null);
    setItemResults([]);
    setBatchResult(null);
    setErrorMsg(null);
    setBlockCount(loadSorterLevelProgress(levelIndex + 1)?.blockCount ?? 0);
  }

  const editorRef = useRef<SorterEditorHandle | null>(null);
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
    setActiveItemIndex(null);
    setActivePhase(null);
    setRoutingPreview(null);
  }, []);

  const resetBatch = useCallback(() => {
    stopExecution();
    setItemResults([]);
    setBatchResult(null);
    setErrorMsg(null);
  }, [stopExecution]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, [levelIndex]);

  const handleSelectLevel = (idx: number) => {
    navigate(`/catalog/sorter/${idx + 1}`);
  };

  const handleClearWorkspace = () => {
    if (isRunning) stopExecution();
    editorRef.current?.clear();
    resetBatch();
  };

  const handleRunBatch = async () => {
    const editor = editorRef.current;
    if (!editor) return;

    const code = editor.getCode();
    if (!code) {
      setBatchResult(null);
      setErrorMsg(
        "Workspace is empty. Drag an 'if / else' block from Logic and add 'send to Bin' blocks.",
      );
      return;
    }

    stopExecution();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;

    setItemResults([]);
    setBatchResult(null);
    setErrorMsg(null);
    setActiveItemIndex(null);
    setActivePhase(null);
    setRoutingPreview(null);
    setIsRunning(true);

    try {
      const result = await executeSorterBatch({
        code,
        level: currentLevel,
        signal,
        getDelayMs: () => SPEED_DELAY_MS[speedRef.current] ?? 750,
        onItemStart: (_item, idx) => {
          setActiveItemIndex(idx);
          setActivePhase(null);
          setRoutingPreview(null);
        },
        onPhaseChange: (phase, phaseResult) => {
          setActivePhase(phase);
          setRoutingPreview(phaseResult ?? null);
        },
        onItemDone: (itemResult) => {
          setItemResults((prev) => [...prev, itemResult]);
        },
      });

      if (!signal.aborted) {
        setActiveItemIndex(null);
        setActivePhase(null);
        setRoutingPreview(null);
        setBatchResult(result);

        if (result.passed) {
          const serialized = editor.getSerializedState();
          const count = editor.getBlockCount();
          markSorterLevelCompleted(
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
        err instanceof Error
          ? err.message
          : "Failed to run Conveyor Sorter batch.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsRunning(false);
        setActiveItemIndex(null);
        setActivePhase(null);
        setRoutingPreview(null);
      }
    }
  };

  const passedCount = itemResults.filter((r) => r.passed).length;
  const failedCount = itemResults.filter((r) => !r.passed).length;
  const isSolved = Boolean(batchResult?.passed && !isRunning);

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <SorterHeader
          levelIndex={levelIndex}
          levels={SORTER_LEVELS}
          completedLevels={completedLevels}
          onSelectLevel={handleSelectLevel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <SorterViewport
              levelIndex={levelIndex}
              bins={currentLevel.bins}
              items={currentLevel.items}
              activeItemIndex={activeItemIndex}
              activePhase={activePhase}
              routingPreview={routingPreview}
              stepDurationMs={SPEED_DELAY_MS[speed] ?? 750}
              itemResults={itemResults}
              isRunning={isRunning}
              speed={speed}
              passedCount={passedCount}
              failedCount={failedCount}
              onSpeedChange={setSpeed}
              onReset={resetBatch}
              onRun={handleRunBatch}
              onStop={stopExecution}
            />

            <SorterStatusPanel
              levelIndex={levelIndex}
              hasNextLevel={levelIndex < SORTER_LEVELS.length - 1}
              isSolved={isSolved}
              passedCount={batchResult?.passedCount ?? passedCount}
              totalCount={currentLevel.items.length}
              blockCount={blockCount}
              concept={currentLevel.concept}
              unlockedBlockNote={currentLevel.unlockedBlockNote}
              errorMsg={errorMsg}
              hint={currentLevel.hint}
              showHint={showHint}
              onToggleHint={() => setShowHint((prev) => !prev)}
              onNextLevel={() => handleSelectLevel(levelIndex + 1)}
            />
          </div>

          <SorterEditor
            level={levelIndex + 1}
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

export default SorterScreen;
