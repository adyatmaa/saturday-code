import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  PotionEditor,
  type PotionEditorHandle,
} from "@/components/potion/PotionEditor";
import { PotionHeader } from "@/components/potion/PotionHeader";
import { PotionStatusPanel } from "@/components/potion/PotionStatusPanel";
import { PotionViewport } from "@/components/potion/PotionViewport";
import {
  executePotionOrders,
  type PotionOrderResult,
  type PotionRunResult,
  type PotionStepEvent,
} from "@/lib/potion/helper";
import { POTION_LEVELS, type PotionFlaskId } from "@/lib/potion/levels";
import {
  getFinishedPotionLevels,
  loadPotionLevelProgress,
  markPotionLevelCompleted,
} from "@/lib/potion/storage";

const SPEED_DELAY_MS: Record<number, number> = {
  1: 950,
  2: 650,
  3: 420,
  4: 200,
  5: 0,
};

const PotionScreen: React.FC = () => {
  const { level } = useParams<{ level?: string }>();
  const navigate = useNavigate();

  const parsedLevel = level ? Number.parseInt(level, 10) : 1;
  const levelIndex =
    Number.isFinite(parsedLevel) &&
    parsedLevel >= 1 &&
    parsedLevel <= POTION_LEVELS.length
      ? parsedLevel - 1
      : 0;

  const currentLevel = POTION_LEVELS[levelIndex];

  const [prevLevelIndex, setPrevLevelIndex] = useState<number>(levelIndex);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [workspaceVariables, setWorkspaceVariables] = useState<string[]>([]);
  const [currentOrderIndex, setCurrentOrderIndex] = useState<number | null>(
    null,
  );
  const [variableValues, setVariableValues] = useState<Record<string, number>>(
    {},
  );
  const [pouredFlasks, setPouredFlasks] = useState<
    Partial<Record<PotionFlaskId, number>>
  >({});
  const [lastEvent, setLastEvent] = useState<PotionStepEvent | null>(null);
  const [orderResults, setOrderResults] = useState<PotionOrderResult[]>([]);
  const [runResult, setRunResult] = useState<PotionRunResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockCount, setBlockCount] = useState<number>(
    () => loadPotionLevelProgress(levelIndex + 1)?.blockCount ?? 0,
  );
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(
    () => new Set(getFinishedPotionLevels().map((item) => item.level)),
  );

  if (prevLevelIndex !== levelIndex) {
    setPrevLevelIndex(levelIndex);
    setIsRunning(false);
    setShowHint(false);
    setCurrentOrderIndex(null);
    setVariableValues({});
    setPouredFlasks({});
    setLastEvent(null);
    setOrderResults([]);
    setRunResult(null);
    setErrorMsg(null);
    setBlockCount(loadPotionLevelProgress(levelIndex + 1)?.blockCount ?? 0);
  }

  const editorRef = useRef<PotionEditorHandle | null>(null);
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

  const resetLab = useCallback(() => {
    stopExecution();
    setCurrentOrderIndex(null);
    setVariableValues({});
    setPouredFlasks({});
    setLastEvent(null);
    setOrderResults([]);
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
    navigate(`/catalog/potion/${idx + 1}`);
  };

  const handleClearWorkspace = () => {
    if (isRunning) stopExecution();
    editorRef.current?.clear();
    resetLab();
  };

  const handleRun = async () => {
    const editor = editorRef.current;
    if (!editor) return;

    const code = editor.getCode();
    if (!code) {
      setRunResult(null);
      setErrorMsg(
        "Workspace is empty. Click '+ New Variable' to name a beaker, then drag 'set' and 'pour' blocks onto the canvas.",
      );
      return;
    }

    stopExecution();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;

    setCurrentOrderIndex(0);
    setVariableValues({});
    setPouredFlasks({});
    setLastEvent(null);
    setOrderResults([]);
    setRunResult(null);
    setErrorMsg(null);
    setIsRunning(true);

    try {
      const result = await executePotionOrders({
        code,
        level: currentLevel,
        signal,
        getDelayMs: () => SPEED_DELAY_MS[speedRef.current] ?? 650,
        onOrderStart: (_order, idx) => {
          setCurrentOrderIndex(idx);
          setVariableValues({});
          setPouredFlasks({});
          setLastEvent(null);
        },
        onStep: (event) => {
          setVariableValues(event.variables);
          setPouredFlasks(event.pouredFlasks);
          setLastEvent(event);
        },
        onOrderDone: (orderResult) => {
          setVariableValues(orderResult.finalVariables);
          setPouredFlasks(orderResult.pouredFlasks);
          setOrderResults((prev) => [...prev, orderResult]);
        },
      });

      if (!signal.aborted) {
        setCurrentOrderIndex(null);
        setRunResult(result);

        if (result.passed) {
          const serialized = editor.getSerializedState();
          const count = editor.getBlockCount();
          markPotionLevelCompleted(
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
        err instanceof Error ? err.message : "Failed to mix potions.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsRunning(false);
        setCurrentOrderIndex(null);
      }
    }
  };

  const passedCount = orderResults.filter((r) => r.passed).length;
  const failedCount = orderResults.filter((r) => !r.passed).length;
  const isSolved = Boolean(runResult?.passed && !isRunning);

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <PotionHeader
          levelIndex={levelIndex}
          levels={POTION_LEVELS}
          completedLevels={completedLevels}
          onSelectLevel={handleSelectLevel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <PotionViewport
              level={currentLevel}
              workspaceVariables={workspaceVariables}
              currentOrderIndex={currentOrderIndex}
              variableValues={variableValues}
              pouredFlasks={pouredFlasks}
              lastEvent={lastEvent}
              orderResults={orderResults}
              isRunning={isRunning}
              speed={speed}
              passedCount={passedCount}
              failedCount={failedCount}
              onSpeedChange={setSpeed}
              onReset={resetLab}
              onRun={handleRun}
              onStop={stopExecution}
            />

            <PotionStatusPanel
              levelIndex={levelIndex}
              hasNextLevel={levelIndex < POTION_LEVELS.length - 1}
              isSolved={isSolved}
              passedCount={runResult?.passedCount ?? passedCount}
              totalCount={currentLevel.orders.length}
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

          <PotionEditor
            level={levelIndex + 1}
            blockCount={blockCount}
            onBlockCountChange={setBlockCount}
            onVariablesChange={setWorkspaceVariables}
            onClear={handleClearWorkspace}
            editorRef={editorRef}
          />
        </div>
      </div>
    </section>
  );
};

export default PotionScreen;
