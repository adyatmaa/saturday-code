import { SORTER_LEVELS } from "./levels";

export interface SorterLevelProgress {
  level: number;
  workspace?: Record<string, unknown>;
  code?: string;
  completed: boolean;
  passedCount?: number;
  totalCount?: number;
  blockCount?: number;
  updatedAt: string;
}

const STORAGE_KEY_PREFIX = "blocks_sorter_level_";

export const getSorterLevelStorageKey = (level: number) =>
  `${STORAGE_KEY_PREFIX}${level}`;

export const loadSorterLevelProgress = (
  level: number,
): SorterLevelProgress | null => {
  try {
    const raw = localStorage.getItem(getSorterLevelStorageKey(level));
    if (!raw) return null;
    return JSON.parse(raw) as SorterLevelProgress;
  } catch {
    return null;
  }
};

export const saveSorterLevelWorkspace = (
  level: number,
  workspace: Record<string, unknown>,
  code: string,
  blockCount: number,
) => {
  const existing = loadSorterLevelProgress(level);
  const payload: SorterLevelProgress = {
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
    getSorterLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const markSorterLevelCompleted = (
  level: number,
  passedCount: number,
  totalCount: number,
  blockCount: number,
  code: string,
  workspace?: Record<string, unknown>,
) => {
  const existing = loadSorterLevelProgress(level);
  const payload: SorterLevelProgress = {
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
    getSorterLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const getFinishedSorterLevels = (): SorterLevelProgress[] => {
  const finished: SorterLevelProgress[] = [];
  for (let i = 1; i <= SORTER_LEVELS.length; i++) {
    const data = loadSorterLevelProgress(i);
    if (data?.completed) {
      finished.push(data);
    }
  }
  return finished;
};

export const hasAnySorterProgress = (): boolean => {
  for (let i = 1; i <= SORTER_LEVELS.length; i++) {
    if (localStorage.getItem(getSorterLevelStorageKey(i)) !== null) {
      return true;
    }
  }
  return false;
};

export const resetAllSorterProgress = () => {
  for (let i = 1; i <= SORTER_LEVELS.length; i++) {
    localStorage.removeItem(getSorterLevelStorageKey(i));
  }
};
