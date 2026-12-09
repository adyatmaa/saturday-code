import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  TurtleEditor,
  type TurtleEditorHandle,
} from "@/components/turtle/TurtleEditor";
import { TurtleHeader } from "@/components/turtle/TurtleHeader";
import { TurtleStatusPanel } from "@/components/turtle/TurtleStatusPanel";
import { TurtleViewport } from "@/components/turtle/TurtleViewport";
import {
  clearCanvas,
  createAsyncTurtle,
  createInitialTurtleState,
  drawTurtleSprite,
  executeTurtleProgram,
  verifyTurtleDrawing,
  type TurtleState,
  type TurtleVerifyResult,
} from "@/lib/turtle/helper";
import { renderQuestionAnswer, TURTLE_QUESTIONS } from "@/lib/turtle/question";
import {
  getFinishedTurtleLevels,
  loadTurtleLevelProgress,
  markTurtleLevelCompleted,
} from "@/lib/turtle/storage";

const SPEED_DELAY_MS: Record<number, number> = {
  1: 220,
  2: 120,
  3: 55,
  4: 18,
  5: 0,
};

const buildInitialState = (levelIndex: number): TurtleState => {
  const question = TURTLE_QUESTIONS[levelIndex] ?? TURTLE_QUESTIONS[0];
  return createInitialTurtleState({
    startX: question.startX,
    startY: question.startY,
    startHeading: question.startHeading,
    penColour: question.defaultColour,
    penWidth: question.defaultWidth,
  });
};

const TurtleScreen: React.FC = () => {
  const { level } = useParams<{ level?: string }>();
  const navigate = useNavigate();

  const parsedLevel = level ? Number.parseInt(level, 10) : 1;
  const levelIndex =
    Number.isFinite(parsedLevel) &&
    parsedLevel >= 1 &&
    parsedLevel <= TURTLE_QUESTIONS.length
      ? parsedLevel - 1
      : 0;

  const currentQuestion = TURTLE_QUESTIONS[levelIndex];

  const [prevLevelIndex, setPrevLevelIndex] = useState<number>(levelIndex);
  const [turtleState, setTurtleState] = useState<TurtleState>(() =>
    buildInitialState(levelIndex),
  );
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState<number>(3);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [blockCount, setBlockCount] = useState<number>(
    () => loadTurtleLevelProgress(levelIndex + 1)?.blockCount ?? 0,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<TurtleVerifyResult | null>(
    null,
  );
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(
    () => new Set(getFinishedTurtleLevels().map((item) => item.level)),
  );

  if (prevLevelIndex !== levelIndex) {
    setPrevLevelIndex(levelIndex);
    setTurtleState(buildInitialState(levelIndex));
    setVerifyResult(null);
    setErrorMsg(null);
    setShowHint(false);
    setIsRunning(false);
    setBlockCount(loadTurtleLevelProgress(levelIndex + 1)?.blockCount ?? 0);
  }

  const answerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const userCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const spriteCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const editorRef = useRef<TurtleEditorHandle | null>(null);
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

  const syncCanvasForLevel = useCallback((targetIndex: number) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    const question = TURTLE_QUESTIONS[targetIndex] ?? TURTLE_QUESTIONS[0];
    const initialState = buildInitialState(targetIndex);

    const answerCtx = answerCanvasRef.current?.getContext("2d");
    if (answerCtx) {
      renderQuestionAnswer(answerCtx, question);
    }

    const userCtx = userCanvasRef.current?.getContext("2d");
    if (userCtx) {
      clearCanvas(userCtx);
    }

    const spriteCtx = spriteCanvasRef.current?.getContext("2d");
    if (spriteCtx) {
      drawTurtleSprite(spriteCtx, initialState);
    }

    return initialState;
  }, []);

  const resetCanvasForLevel = useCallback(
    (targetIndex: number = levelIndex) => {
      const initialState = syncCanvasForLevel(targetIndex);
      setIsRunning(false);
      setTurtleState(initialState);
      setVerifyResult(null);
      setErrorMsg(null);
    },
    [levelIndex, syncCanvasForLevel],
  );

  useEffect(() => {
    syncCanvasForLevel(levelIndex);
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, [levelIndex, syncCanvasForLevel]);

  const handleSelectLevel = (idx: number) => {
    navigate(`/catalog/turtle/${idx + 1}`);
  };

  const handleClearWorkspace = () => {
    if (isRunning) stopExecution();
    editorRef.current?.clear();
    resetCanvasForLevel(levelIndex);
  };

  const handleRunProgram = async () => {
    const editor = editorRef.current;
    const answerCanvas = answerCanvasRef.current;
    const userCanvas = userCanvasRef.current;
    const spriteCanvas = spriteCanvasRef.current;
    if (!editor || !answerCanvas || !userCanvas || !spriteCanvas) return;

    const code = editor.getCode();
    if (!code) {
      setVerifyResult(null);
      setErrorMsg(
        "Workspace is empty. Drag blocks from the Turtle or Loops category to draw the target shape.",
      );
      return;
    }

    stopExecution();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;

    const userCtx = userCanvas.getContext("2d");
    const spriteCtx = spriteCanvas.getContext("2d");
    if (!userCtx || !spriteCtx) return;

    const initialState = buildInitialState(levelIndex);
    clearCanvas(userCtx);
    drawTurtleSprite(spriteCtx, initialState);
    setTurtleState(initialState);
    setVerifyResult(null);
    setErrorMsg(null);
    setIsRunning(true);

    const api = createAsyncTurtle(userCtx, {
      startX: currentQuestion.startX,
      startY: currentQuestion.startY,
      startHeading: currentQuestion.startHeading,
      penColour: currentQuestion.defaultColour,
      penWidth: currentQuestion.defaultWidth,
      signal,
      getDelayMs: () => SPEED_DELAY_MS[speedRef.current] ?? 55,
      onStateChange: (nextState) => {
        drawTurtleSprite(spriteCtx, nextState);
        setTurtleState(nextState);
      },
    });

    try {
      await executeTurtleProgram(code, api, signal);

      if (!signal.aborted) {
        const finalState = api.getState();
        drawTurtleSprite(spriteCtx, finalState);
        setTurtleState(finalState);

        const result = verifyTurtleDrawing(
          answerCanvas,
          userCanvas,
          currentQuestion.checkColour,
        );
        setVerifyResult(result);

        if (result.passed) {
          const serialized = editor.getSerializedState();
          const count = editor.getBlockCount();
          markTurtleLevelCompleted(
            levelIndex + 1,
            result.accuracy,
            count,
            code,
            serialized,
          );
          setCompletedLevels((prev) => {
            const next = new Set(prev);
            next.add(levelIndex + 1);
            return next;
          });
        } else {
          setErrorMsg(result.feedback);
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to execute Turtle program.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsRunning(false);
      }
    }
  };

  const isSolved = Boolean(verifyResult?.passed && !isRunning);

  return (
    <section className="bg-zinc-950 text-zinc-100 min-h-[calc(100vh-61px)] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <TurtleHeader
          levelIndex={levelIndex}
          questions={TURTLE_QUESTIONS}
          completedLevels={completedLevels}
          onSelectLevel={handleSelectLevel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <TurtleViewport
              levelIndex={levelIndex}
              questionTitle={currentQuestion.title}
              turtleState={turtleState}
              isRunning={isRunning}
              speed={speed}
              showGuide={showGuide}
              verifyResult={verifyResult}
              answerCanvasRef={answerCanvasRef}
              userCanvasRef={userCanvasRef}
              spriteCanvasRef={spriteCanvasRef}
              onSpeedChange={setSpeed}
              onToggleGuide={() => setShowGuide((prev) => !prev)}
              onReset={() => resetCanvasForLevel(levelIndex)}
              onRun={handleRunProgram}
              onStop={stopExecution}
            />

            <TurtleStatusPanel
              levelIndex={levelIndex}
              hasNextLevel={levelIndex < TURTLE_QUESTIONS.length - 1}
              isSolved={isSolved}
              accuracy={verifyResult?.accuracy ?? 100}
              blockCount={blockCount}
              errorMsg={errorMsg}
              checkColour={currentQuestion.checkColour}
              unlockedBlockNote={currentQuestion.unlockedBlockNote}
              hint={currentQuestion.hint}
              showHint={showHint}
              // onToggleHint={() => setShowHint((prev) => !prev)}
              onNextLevel={() => handleSelectLevel(levelIndex + 1)}
            />
          </div>

          <TurtleEditor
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

export default TurtleScreen;
