import { POTION_LEVELS } from "./levels";

export interface PotionLevelProgress {
  level: number;
  workspace?: Record<string, unknown>;
  code?: string;
  completed: boolean;
  passedCount?: number;
  totalCount?: number;
  blockCount?: number;
  updatedAt: string;
}

const STORAGE_KEY_PREFIX = "blocks_potion_level_";

export const getPotionLevelStorageKey = (level: number) =>
  `${STORAGE_KEY_PREFIX}${level}`;

export const loadPotionLevelProgress = (
  level: number,
): PotionLevelProgress | null => {
  try {
    const raw = localStorage.getItem(getPotionLevelStorageKey(level));
    if (!raw) return null;
    return JSON.parse(raw) as PotionLevelProgress;
  } catch {
    return null;
  }
};

export const savePotionLevelWorkspace = (
  level: number,
  workspace: Record<string, unknown>,
  code: string,
  blockCount: number,
) => {
  const existing = loadPotionLevelProgress(level);
  const payload: PotionLevelProgress = {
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
    getPotionLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const markPotionLevelCompleted = (
  level: number,
  passedCount: number,
  totalCount: number,
  blockCount: number,
  code: string,
  workspace?: Record<string, unknown>,
) => {
  const existing = loadPotionLevelProgress(level);
  const payload: PotionLevelProgress = {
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
    getPotionLevelStorageKey(level),
    JSON.stringify(payload),
  );
};

export const getFinishedPotionLevels = (): PotionLevelProgress[] => {
  const finished: PotionLevelProgress[] = [];
  for (let i = 1; i <= POTION_LEVELS.length; i++) {
    const data = loadPotionLevelProgress(i);
    if (data?.completed) {
      finished.push(data);
    }
  }
  return finished;
};

export const hasAnyPotionProgress = (): boolean => {
  for (let i = 1; i <= POTION_LEVELS.length; i++) {
    if (localStorage.getItem(getPotionLevelStorageKey(i)) !== null) {
      return true;
    }
  }
  return false;
};

export const resetAllPotionProgress = () => {
  for (let i = 1; i <= POTION_LEVELS.length; i++) {
    localStorage.removeItem(getPotionLevelStorageKey(i));
  }
};
