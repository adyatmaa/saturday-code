export interface Position {
  row: number;
  col: number;
}

// 0 = North, 1 = East, 2 = South, 3 = West
export type Direction = 0 | 1 | 2 | 3;

export const DIR_DELTAS: Record<Direction, { dRow: number; dCol: number }> = {
  0: { dRow: -1, dCol: 0 },
  1: { dRow: 0, dCol: 1 },
  2: { dRow: 1, dCol: 0 },
  3: { dRow: 0, dCol: -1 },
};

export const DIR_LABELS: Record<Direction, string> = {
  0: "North",
  1: "East",
  2: "South",
  3: "West",
};

export const INITIAL_DIRECTION: Direction = 1; // All levels start facing East
export const INITIAL_ROTATION_DEG = 90;

export const findCell = (grid: number[][], target: number): Position => {
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === target) {
        return { row, col };
      }
    }
  }
  return { row: 0, col: 0 };
};

export const sleep = (ms: number, signal: AbortSignal) =>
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

export interface MazeRunParams {
  code: string;
  grid: number[][];
  startPos: Position;
  goalPos: Position;
  signal: AbortSignal;
  onMove: (pos: Position, steps: number) => void;
  onTurn: (dir: Direction, rotationDeg: number) => void;
  onWallBump: () => void;
}

export interface MazeRunResult {
  reachedGoal: boolean;
  steps: number;
}

/**
 * Executes Blockly-generated JavaScript against the maze grid and reports
 * movement, turns, and wall collisions step-by-step.
 */
export const executeMazeProgram = async ({
  code,
  grid,
  startPos,
  goalPos,
  signal,
  onMove,
  onTurn,
  onWallBump,
}: MazeRunParams): Promise<MazeRunResult> => {
  let simPos: Position = { ...startPos };
  let simDir: Direction = INITIAL_DIRECTION;
  let simRotation = INITIAL_ROTATION_DEG;
  let simSteps = 0;
  let loopTicks = 0;

  const canMoveTo = (pos: Position, dir: Direction): boolean => {
    const { dRow, dCol } = DIR_DELTAS[dir];
    const nextRow = pos.row + dRow;
    const nextCol = pos.col + dCol;
    if (
      nextRow < 0 ||
      nextRow >= grid.length ||
      nextCol < 0 ||
      nextCol >= grid[nextRow].length
    ) {
      return false;
    }
    return grid[nextRow][nextCol] !== 0;
  };

  const notDone = () =>
    simPos.row !== goalPos.row || simPos.col !== goalPos.col;

  const isPathForward = () => canMoveTo(simPos, simDir);
  const isPathLeft = () => canMoveTo(simPos, ((simDir + 3) % 4) as Direction);
  const isPathRight = () => canMoveTo(simPos, ((simDir + 1) % 4) as Direction);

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
      onWallBump();
      throw new Error("Hit a wall! Adjust your blocks to stay on the path.");
    }

    const { dRow, dCol } = DIR_DELTAS[simDir];
    simPos = { row: simPos.row + dRow, col: simPos.col + dCol };
    simSteps += 1;
    onMove({ ...simPos }, simSteps);
    await sleep(220, signal);
  };

  const turnLeft = async () => {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    simDir = ((simDir + 3) % 4) as Direction;
    simRotation -= 90;
    onTurn(simDir, simRotation);
    await sleep(170, signal);
  };

  const turnRight = async () => {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    simDir = ((simDir + 1) % 4) as Direction;
    simRotation += 90;
    onTurn(simDir, simRotation);
    await sleep(170, signal);
  };

  await sleep(120, signal);
  const AsyncFunction = Object.getPrototypeOf(async function () {})
    .constructor as new (
    ...args: string[]
  ) => (...values: unknown[]) => Promise<void>;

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

  return {
    reachedGoal: !notDone(),
    steps: simSteps,
  };
};
