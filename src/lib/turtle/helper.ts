export const TURTLE_CANVAS_SIZE = 400;
export const TURTLE_CANVAS_BG = "#09090b";

export const DEFAULT_TURTLE_X = 200;
export const DEFAULT_TURTLE_Y = 200;
export const DEFAULT_TURTLE_HEADING = 0; // 0 = North (Up), clockwise in degrees
export const DEFAULT_PEN_COLOUR = "#ffffff";
export const DEFAULT_PEN_WIDTH = 5;

const MAX_TURTLE_OPS = 4000;
const BG_R = 9;
const BG_G = 9;
const BG_B = 11;

export interface TurtleState {
  x: number;
  y: number;
  heading: number;
  penDown: boolean;
  penColour: string;
  penWidth: number;
  visible: boolean;
}

export interface TurtleInitOptions {
  startX?: number;
  startY?: number;
  startHeading?: number;
  penColour?: string;
  penWidth?: number;
}

export interface SyncTurtleAPI {
  moveForward: (distance: number) => void;
  moveBackward: (distance: number) => void;
  turnRight: (angle: number) => void;
  turnLeft: (angle: number) => void;
  penUp: () => void;
  penDown: () => void;
  penWidth: (width: number) => void;
  penColour: (colour: string) => void;
  hideTurtle: () => void;
  showTurtle: () => void;
  getState: () => TurtleState;
}

export interface AsyncTurtleAPI {
  moveForward: (distance: number) => Promise<void>;
  moveBackward: (distance: number) => Promise<void>;
  turnRight: (angle: number) => Promise<void>;
  turnLeft: (angle: number) => Promise<void>;
  penUp: () => Promise<void>;
  penDown: () => Promise<void>;
  penWidth: (width: number) => Promise<void>;
  penColour: (colour: string) => Promise<void>;
  hideTurtle: () => Promise<void>;
  showTurtle: () => Promise<void>;
  tick: () => Promise<void>;
  getState: () => TurtleState;
}

export interface AsyncTurtleConfig extends TurtleInitOptions {
  signal: AbortSignal;
  getDelayMs: () => number;
  onStateChange?: (state: TurtleState, opCount: number) => void;
}

export interface TurtleVerifyResult {
  passed: boolean;
  accuracy: number;
  recall: number;
  precision: number;
  shapeMatched: boolean;
  colourMatched: boolean;
  feedback: string;
}

export const createInitialTurtleState = (
  options?: TurtleInitOptions,
): TurtleState => ({
  x: options?.startX ?? DEFAULT_TURTLE_X,
  y: options?.startY ?? DEFAULT_TURTLE_Y,
  heading: options?.startHeading ?? DEFAULT_TURTLE_HEADING,
  penDown: true,
  penColour: options?.penColour ?? DEFAULT_PEN_COLOUR,
  penWidth: options?.penWidth ?? DEFAULT_PEN_WIDTH,
  visible: true,
});

export const normalizeHeading = (heading: number): number => {
  const mod = heading % 360;
  return mod < 0 ? mod + 360 : mod;
};

export const clearCanvas = (ctx: CanvasRenderingContext2D) => {
  ctx.clearRect(0, 0, TURTLE_CANVAS_SIZE, TURTLE_CANVAS_SIZE);
};

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    if (ms <= 0) {
      resolve();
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

const applyMove = (
  ctx: CanvasRenderingContext2D,
  state: TurtleState,
  distance: number,
) => {
  const safeDistance = Number.isFinite(distance) ? distance : 0;
  const radians = (state.heading * Math.PI) / 180;
  const nextX = state.x + safeDistance * Math.sin(radians);
  const nextY = state.y - safeDistance * Math.cos(radians);

  if (state.penDown) {
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = state.penColour;
    ctx.lineWidth = Math.max(1, Math.min(40, state.penWidth));
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.moveTo(state.x, state.y);
    ctx.lineTo(nextX, nextY);
    ctx.stroke();
    ctx.restore();
  }

  state.x = nextX;
  state.y = nextY;
};

const applyTurn = (state: TurtleState, deltaDegrees: number) => {
  const safeDelta = Number.isFinite(deltaDegrees) ? deltaDegrees : 0;
  state.heading = normalizeHeading(state.heading + safeDelta);
};

/**
 * Synchronous Blockly Turtle API engine.
 * Used by question.ts to render reference target answers onto the guide canvas.
 */
export const createSyncTurtle = (
  ctx: CanvasRenderingContext2D,
  options?: TurtleInitOptions,
): SyncTurtleAPI => {
  const state = createInitialTurtleState(options);

  return {
    moveForward: (distance: number) => applyMove(ctx, state, distance),
    moveBackward: (distance: number) => applyMove(ctx, state, -distance),
    turnRight: (angle: number) => applyTurn(state, angle),
    turnLeft: (angle: number) => applyTurn(state, -angle),
    penUp: () => {
      state.penDown = false;
    },
    penDown: () => {
      state.penDown = true;
    },
    penWidth: (width: number) => {
      if (Number.isFinite(width)) {
        state.penWidth = Math.max(1, Math.min(40, width));
      }
    },
    penColour: (colour: string) => {
      if (typeof colour === "string" && colour.trim().length > 0) {
        state.penColour = colour;
      }
    },
    hideTurtle: () => {
      state.visible = false;
    },
    showTurtle: () => {
      state.visible = true;
    },
    getState: () => ({ ...state }),
  };
};

/**
 * Asynchronous Blockly Turtle API engine.
 * Animates user block execution step-by-step with speed control and cancellation.
 */
export const createAsyncTurtle = (
  ctx: CanvasRenderingContext2D,
  config: AsyncTurtleConfig,
): AsyncTurtleAPI => {
  const state = createInitialTurtleState(config);
  const { signal, getDelayMs, onStateChange } = config;
  let opCount = 0;

  const ensureNotAborted = () => {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
  };

  const stepGuard = async (isMotionOp: boolean) => {
    ensureNotAborted();
    opCount += 1;
    if (opCount > MAX_TURTLE_OPS) {
      throw new Error(
        `Execution limit reached (max ${MAX_TURTLE_OPS} operations). Check your loop counts.`,
      );
    }

    onStateChange?.({ ...state }, opCount);

    const baseDelay = getDelayMs();
    if (baseDelay <= 0) {
      // Yield periodically in instant mode so the UI remains responsive and stoppable
      if (opCount % 40 === 0) {
        await sleep(0, signal);
      }
      return;
    }

    // Adapt delay for high-iteration drawings (e.g. 360-step circles)
    const effectiveDelay =
      opCount > 90
        ? Math.min(baseDelay, 6)
        : isMotionOp
          ? baseDelay
          : Math.max(10, Math.round(baseDelay * 0.45));

    await sleep(effectiveDelay, signal);
  };

  return {
    moveForward: async (distance: number) => {
      ensureNotAborted();
      applyMove(ctx, state, distance);
      await stepGuard(true);
    },
    moveBackward: async (distance: number) => {
      ensureNotAborted();
      applyMove(ctx, state, -distance);
      await stepGuard(true);
    },
    turnRight: async (angle: number) => {
      ensureNotAborted();
      applyTurn(state, angle);
      await stepGuard(true);
    },
    turnLeft: async (angle: number) => {
      ensureNotAborted();
      applyTurn(state, -angle);
      await stepGuard(true);
    },
    penUp: async () => {
      ensureNotAborted();
      state.penDown = false;
      await stepGuard(false);
    },
    penDown: async () => {
      ensureNotAborted();
      state.penDown = true;
      await stepGuard(false);
    },
    penWidth: async (width: number) => {
      ensureNotAborted();
      if (Number.isFinite(width)) {
        state.penWidth = Math.max(1, Math.min(40, width));
      }
      await stepGuard(false);
    },
    penColour: async (colour: string) => {
      ensureNotAborted();
      if (typeof colour === "string" && colour.trim().length > 0) {
        state.penColour = colour;
      }
      await stepGuard(false);
    },
    hideTurtle: async () => {
      ensureNotAborted();
      state.visible = false;
      await stepGuard(false);
    },
    showTurtle: async () => {
      ensureNotAborted();
      state.visible = true;
      await stepGuard(false);
    },
    tick: async () => {
      ensureNotAborted();
      opCount += 1;
      if (opCount > MAX_TURTLE_OPS) {
        throw new Error(
          `Execution limit reached (max ${MAX_TURTLE_OPS} operations). Check your loop counts.`,
        );
      }
      if (opCount % 30 === 0) {
        await sleep(0, signal);
      }
    },
    getState: () => ({ ...state }),
  };
};

/**
 * Draws the Blockly-style turtle indicator on the overlay canvas.
 */
export const drawTurtleSprite = (
  ctx: CanvasRenderingContext2D,
  state: TurtleState,
) => {
  clearCanvas(ctx);
  if (!state.visible) return;

  const accent =
    state.penColour.toLowerCase() === TURTLE_CANVAS_BG
      ? "#10b981"
      : state.penColour;

  ctx.save();
  ctx.translate(state.x, state.y);
  ctx.rotate((state.heading * Math.PI) / 180);

  // Outer ring
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(9, 9, 11, 0.78)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Heading pointer (points North = -Y in local coords)
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(5, -7);
  ctx.lineTo(-5, -7);
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();

  // Center pen-state indicator (filled when penDown, hollow when penUp)
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  if (state.penDown) {
    ctx.fillStyle = accent;
    ctx.fill();
  } else {
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#a1a1aa";
    ctx.stroke();
  }

  ctx.restore();
};

/**
 * Executes Blockly-generated JavaScript strictly through the Blockly Turtle API.
 * Blocks custom user function declarations and shadows browser globals.
 */
export const executeTurtleProgram = async (
  code: string,
  api: AsyncTurtleAPI,
  signal: AbortSignal,
): Promise<void> => {
  if (/\bfunction\b|=>|\bclass\b|\beval\b|\bFunction\b/.test(code)) {
    throw new Error(
      "Custom functions are disabled. Use only the Blockly Turtle API blocks.",
    );
  }

  if (signal.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const AsyncFunction = Object.getPrototypeOf(async function () {})
    .constructor as new (
    ...args: string[]
  ) => (...values: unknown[]) => Promise<void>;

  const runner = new AsyncFunction(
    "moveForward",
    "moveBackward",
    "turnRight",
    "turnLeft",
    "penUp",
    "penDown",
    "penWidth",
    "penColour",
    "hideTurtle",
    "showTurtle",
    "tick",
    // Shadow globals so generated code only interacts with the Turtle API
    "window",
    "document",
    "globalThis",
    "self",
    "fetch",
    "localStorage",
    `"use strict";\n${code}`,
  );

  await runner(
    api.moveForward,
    api.moveBackward,
    api.turnRight,
    api.turnLeft,
    api.penUp,
    api.penDown,
    api.penWidth,
    api.penColour,
    api.hideTurtle,
    api.showTurtle,
    api.tick,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
  );
};

const getCompositedImageData = (canvas: HTMLCanvasElement): Uint8ClampedArray => {
  const offscreen = document.createElement("canvas");
  offscreen.width = TURTLE_CANVAS_SIZE;
  offscreen.height = TURTLE_CANVAS_SIZE;
  const ctx = offscreen.getContext("2d");
  if (!ctx) {
    return new Uint8ClampedArray(TURTLE_CANVAS_SIZE * TURTLE_CANVAS_SIZE * 4);
  }
  ctx.fillStyle = TURTLE_CANVAS_BG;
  ctx.fillRect(0, 0, TURTLE_CANVAS_SIZE, TURTLE_CANVAS_SIZE);
  ctx.drawImage(canvas, 0, 0);
  return ctx.getImageData(0, 0, TURTLE_CANVAS_SIZE, TURTLE_CANVAS_SIZE).data;
};

const isInkPixel = (r: number, g: number, b: number): boolean =>
  Math.abs(r - BG_R) + Math.abs(g - BG_G) + Math.abs(b - BG_B) > 40;

const coloursClose = (
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): boolean => Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2) <= 135;

/**
 * Compares the user's canvas against the answer canvas using a 2px
 * anti-aliasing tolerance neighborhood on both recall and precision.
 */
export const verifyTurtleDrawing = (
  answerCanvas: HTMLCanvasElement,
  userCanvas: HTMLCanvasElement,
  checkColour: boolean,
): TurtleVerifyResult => {
  const size = TURTLE_CANVAS_SIZE;
  const answerData = getCompositedImageData(answerCanvas);
  const userData = getCompositedImageData(userCanvas);

  const answerMask = new Uint8Array(size * size);
  const userMask = new Uint8Array(size * size);

  let answerCount = 0;
  let userCount = 0;

  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    if (isInkPixel(answerData[idx], answerData[idx + 1], answerData[idx + 2])) {
      answerMask[i] = 1;
      answerCount += 1;
    }
    if (isInkPixel(userData[idx], userData[idx + 1], userData[idx + 2])) {
      userMask[i] = 1;
      userCount += 1;
    }
  }

  if (answerCount === 0) {
    return {
      passed: false,
      accuracy: 0,
      recall: 0,
      precision: 0,
      shapeMatched: false,
      colourMatched: false,
      feedback: "No target drawing found for this level.",
    };
  }

  if (userCount === 0) {
    return {
      passed: false,
      accuracy: 0,
      recall: 0,
      precision: 0,
      shapeMatched: false,
      colourMatched: false,
      feedback:
        "Nothing was drawn on the canvas. Make sure the pen is down and add move blocks.",
    };
  }

  const radius = 2;

  const hasNeighborMatch = (
    x: number,
    y: number,
    refR: number,
    refG: number,
    refB: number,
    targetMask: Uint8Array,
    targetData: Uint8ClampedArray,
    requireColour: boolean,
  ): boolean => {
    const yMin = Math.max(0, y - radius);
    const yMax = Math.min(size - 1, y + radius);
    const xMin = Math.max(0, x - radius);
    const xMax = Math.min(size - 1, x + radius);

    for (let ny = yMin; ny <= yMax; ny++) {
      const rowOffset = ny * size;
      for (let nx = xMin; nx <= xMax; nx++) {
        const nPos = rowOffset + nx;
        if (!targetMask[nPos]) continue;
        if (!requireColour) return true;
        const nIdx = nPos * 4;
        if (
          coloursClose(
            refR,
            refG,
            refB,
            targetData[nIdx],
            targetData[nIdx + 1],
            targetData[nIdx + 2],
          )
        ) {
          return true;
        }
      }
    }
    return false;
  };

  let shapeRecallHits = 0;
  let colourRecallHits = 0;
  let shapePrecisionHits = 0;
  let colourPrecisionHits = 0;

  for (let y = 0; y < size; y++) {
    const rowOffset = y * size;
    for (let x = 0; x < size; x++) {
      const pos = rowOffset + x;
      const idx = pos * 4;

      if (answerMask[pos]) {
        const r = answerData[idx];
        const g = answerData[idx + 1];
        const b = answerData[idx + 2];
        if (hasNeighborMatch(x, y, r, g, b, userMask, userData, false)) {
          shapeRecallHits += 1;
          if (
            !checkColour ||
            hasNeighborMatch(x, y, r, g, b, userMask, userData, true)
          ) {
            colourRecallHits += 1;
          }
        }
      }

      if (userMask[pos]) {
        const r = userData[idx];
        const g = userData[idx + 1];
        const b = userData[idx + 2];
        if (hasNeighborMatch(x, y, r, g, b, answerMask, answerData, false)) {
          shapePrecisionHits += 1;
          if (
            !checkColour ||
            hasNeighborMatch(x, y, r, g, b, answerMask, answerData, true)
          ) {
            colourPrecisionHits += 1;
          }
        }
      }
    }
  }

  const shapeRecall = shapeRecallHits / answerCount;
  const shapePrecision = shapePrecisionHits / userCount;
  const recall = colourRecallHits / answerCount;
  const precision = colourPrecisionHits / userCount;

  const threshold = 0.9;
  const shapeMatched = shapeRecall >= threshold && shapePrecision >= threshold;
  const colourMatched = recall >= threshold && precision >= threshold;
  const passed = checkColour ? colourMatched : shapeMatched;

  const activeRecall = checkColour ? recall : shapeRecall;
  const activePrecision = checkColour ? precision : shapePrecision;
  const accuracy = Math.round(Math.min(activeRecall, activePrecision) * 100);

  let feedback: string;
  if (passed) {
    feedback = "Drawing matches the target.";
  } else if (checkColour && shapeMatched && !colourMatched) {
    feedback =
      "Your shape matches the guide, but the pen colour is different from the target.";
  } else if (activeRecall < threshold && activePrecision >= threshold) {
    feedback = `Good progress (${accuracy}% matched). Complete the remaining lines of the guide.`;
  } else if (activeRecall >= threshold && activePrecision < threshold) {
    feedback = `You covered the guide, but drew extra lines outside it (${accuracy}% matched).`;
  } else {
    feedback = `Not quite a match yet (${accuracy}% matched). Adjust your angles, distances, or loops and run again.`;
  }

  return {
    passed,
    accuracy,
    recall: activeRecall,
    precision: activePrecision,
    shapeMatched,
    colourMatched,
    feedback,
  };
};
