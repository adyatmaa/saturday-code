import { TURTLE_QUESTIONS } from "./question";

export interface TurtleLevelProgress {
  level: number;
  workspace?: Record<string, unknown>;
  code?: string;
  completed: boolean;
  accuracy?: number;
  blockCount?: number;
  updatedAt: string;
}

const STORAGE_KEY_PREFIX = "blocks_turtle_level_";

export const getTurtleLevelStorageKey = (level: number) =>
  `${STORAGE_KEY_PREFIX}${level}`;

export const loadTurtleLevelProgress = (
  level: number,
): TurtleLevelProgress | null => {
  try {
    const raw = localStorage.getItem(getTurtleLevelStorageKey(level));
    if (!raw) return null;
    return JSON.parse(raw) as TurtleLevelProgress;
  } catch {
    return null;
  }
};

export const saveTurtleLevelWorkspace = (
  level: number,
  workspace: Record<string, unknown>,
  code: string,
  blockCount: number,
) => {
  const existing = loadTurtleLevelProgress(level);
  const payload: TurtleLevelProgress = {
    level,
    workspace,
    code,
    completed: existing?.completed ?? false,
    accuracy: existing?.accuracy,
    blockCount,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(
    getTurtleLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const markTurtleLevelCompleted = (
  level: number,
  accuracy: number,
  blockCount: number,
  code: string,
  workspace?: Record<string, unknown>,
) => {
  const existing = loadTurtleLevelProgress(level);
  const payload: TurtleLevelProgress = {
    level,
    workspace: workspace ?? existing?.workspace,
    code: code || existing?.code,
    completed: true,
    accuracy,
    blockCount,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(
    getTurtleLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const getFinishedTurtleLevels = (): TurtleLevelProgress[] => {
  const finished: TurtleLevelProgress[] = [];
  for (let i = 1; i <= TURTLE_QUESTIONS.length; i++) {
    const data = loadTurtleLevelProgress(i);
    if (data?.completed) {
      finished.push(data);
    }
  }
  return finished;
};

export const hasAnyTurtleProgress = (): boolean => {
  for (let i = 1; i <= TURTLE_QUESTIONS.length; i++) {
    if (localStorage.getItem(getTurtleLevelStorageKey(i)) !== null) {
      return true;
    }
  }
  return false;
};

export const resetAllTurtleProgress = () => {
  for (let i = 1; i <= TURTLE_QUESTIONS.length; i++) {
    localStorage.removeItem(getTurtleLevelStorageKey(i));
  }
};
