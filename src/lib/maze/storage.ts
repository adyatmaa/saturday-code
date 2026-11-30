import { map as mazeMaps } from "./map";

export interface MazeLevelProgress {
  level: number;
  workspace?: Record<string, unknown>;
  code?: string;
  completed: boolean;
  steps?: number;
  blockCount?: number;
  updatedAt: string;
}

const STORAGE_KEY_PREFIX = "blocks_maze_level_";

export const getLevelStorageKey = (level: number) =>
  `${STORAGE_KEY_PREFIX}${level}`;

export const loadMazeLevelProgress = (
  level: number,
): MazeLevelProgress | null => {
  try {
    const raw = localStorage.getItem(getLevelStorageKey(level));
    if (!raw) return null;
    return JSON.parse(raw) as MazeLevelProgress;
  } catch {
    return null;
  }
};

export const saveMazeLevelWorkspace = (
  level: number,
  workspace: Record<string, unknown>,
  code: string,
  blockCount: number,
) => {
  const existing = loadMazeLevelProgress(level);
  const payload: MazeLevelProgress = {
    level,
    workspace,
    code,
    completed: existing?.completed ?? false,
    steps: existing?.steps,
    blockCount,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(getLevelStorageKey(level), JSON.stringify(payload));
};

export const markMazeLevelCompleted = (
  level: number,
  steps: number,
  blockCount: number,
  code: string,
  workspace?: Record<string, unknown>,
) => {
  const existing = loadMazeLevelProgress(level);
  const payload: MazeLevelProgress = {
    level,
    workspace: workspace ?? existing?.workspace,
    code: code || existing?.code,
    completed: true,
    steps,
    blockCount,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(getLevelStorageKey(level), JSON.stringify(payload));
};

export const getFinishedMazeLevels = (): MazeLevelProgress[] => {
  const finished: MazeLevelProgress[] = [];
  for (let i = 1; i <= mazeMaps.length; i++) {
    const data = loadMazeLevelProgress(i);
    if (data?.completed) {
      finished.push(data);
    }
  }
  return finished;
};

export const hasAnyMazeProgress = (): boolean => {
  for (let i = 1; i <= mazeMaps.length; i++) {
    if (localStorage.getItem(getLevelStorageKey(i)) !== null) {
      return true;
    }
  }
  return false;
};

export const resetAllMazeProgress = () => {
  for (let i = 1; i <= mazeMaps.length; i++) {
    localStorage.removeItem(getLevelStorageKey(i));
  }
};
