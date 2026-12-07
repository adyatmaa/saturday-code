import { CHEF_LEVELS } from "./levels";

export interface ChefLevelProgress {
  level: number;
  workspace?: Record<string, unknown>;
  code?: string;
  completed: boolean;
  passedCount?: number;
  totalCount?: number;
  blockCount?: number;
  updatedAt: string;
}

const STORAGE_KEY_PREFIX = "blocks_chef_level_";

export const getChefLevelStorageKey = (level: number) =>
  `${STORAGE_KEY_PREFIX}${level}`;

export const loadChefLevelProgress = (
  level: number,
): ChefLevelProgress | null => {
  try {
    const raw = localStorage.getItem(getChefLevelStorageKey(level));
    if (!raw) return null;
    return JSON.parse(raw) as ChefLevelProgress;
  } catch {
    return null;
  }
};

export const saveChefLevelWorkspace = (
  level: number,
  workspace: Record<string, unknown>,
  code: string,
  blockCount: number,
) => {
  const existing = loadChefLevelProgress(level);
  const payload: ChefLevelProgress = {
    level,
    workspace,
    code,
    completed: existing?.completed ?? false,
    passedCount: existing?.passedCount,
    totalCount: existing?.totalCount,
    blockCount,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(
    getChefLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const markChefLevelCompleted = (
  level: number,
  passedCount: number,
  totalCount: number,
  blockCount: number,
  code: string,
  workspace?: Record<string, unknown>,
) => {
  const existing = loadChefLevelProgress(level);
  const payload: ChefLevelProgress = {
    level,
    workspace: workspace ?? existing?.workspace,
    code: code || existing?.code,
    completed: true,
    passedCount,
    totalCount,
    blockCount,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(
    getChefLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const getFinishedChefLevels = (): ChefLevelProgress[] => {
  const finished: ChefLevelProgress[] = [];
  for (let i = 1; i <= CHEF_LEVELS.length; i++) {
    const data = loadChefLevelProgress(i);
    if (data?.completed) {
      finished.push(data);
    }
  }
  return finished;
};

export const hasAnyChefProgress = (): boolean => {
  for (let i = 1; i <= CHEF_LEVELS.length; i++) {
    if (localStorage.getItem(getChefLevelStorageKey(i)) !== null) {
      return true;
    }
  }
  return false;
};

export const resetAllChefProgress = () => {
  for (let i = 1; i <= CHEF_LEVELS.length; i++) {
    localStorage.removeItem(getChefLevelStorageKey(i));
  }
};
