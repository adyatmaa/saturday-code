import {
  COLOR_LABELS,
  type SorterBinId,
  type SorterItem,
  type SorterLevel,
} from "./levels";

export interface SorterItemResult {
  item: SorterItem;
  expectedBin: SorterBinId;
  actualBin: SorterBinId | null;
  passed: boolean;
  reason?: string;
}

export interface SorterBatchResult {
  passed: boolean;
  passedCount: number;
  failedCount: number;
  totalCount: number;
  results: SorterItemResult[];
  firstError: string | null;
}

export type SorterItemPhase = "entering" | "scanning" | "routing";

export interface SorterRunOptions {
  code: string;
  level: SorterLevel;
  signal: AbortSignal;
  getDelayMs: () => number;
  onItemStart?: (item: SorterItem, index: number) => void;
  onPhaseChange?: (phase: SorterItemPhase, result?: SorterItemResult) => void;
  onItemDone?: (result: SorterItemResult, index: number) => void;
}

const BIN_NAMES: Record<SorterBinId, string> = {
  A: "Bin A",
  B: "Bin B",
  C: "Bin C",
  REJECT: "Reject Bin",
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

/**
 * Compiles Blockly-generated JavaScript into a sandboxed per-item routing function.
 * Rejects custom user function declarations and shadows browser globals.
 */
export const compileSorterRunner = (
  code: string,
): ((item: SorterItem, sendToBin: (bin: SorterBinId) => void) => void) => {
  if (
    /\bfunction\b|=>|\bclass\b|\beval\b|\bFunction\b|\bwhile\b|\bfor\b/.test(
      code,
    )
  ) {
    throw new Error(
      "Use only the conditional logic, item sensor, and routing blocks from the toolbox.",
    );
  }

  const runner = new Function(
    "item",
    "sendToBin",
    "window",
    "document",
    "globalThis",
    "self",
    "fetch",
    "localStorage",
    `"use strict";\n${code}`,
  ) as (
    item: SorterItem,
    sendToBin: (bin: SorterBinId) => void,
    ...shadowed: undefined[]
  ) => void;

  return (item, sendToBin) => {
    runner(
      Object.freeze({ ...item }),
      sendToBin,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    );
  };
};

/**
 * Evaluates a single package against the compiled Blockly rule.
 * Catches unrouted items (missing else) and double-routed items (stacked ifs).
 */
export const evaluateSingleItem = (
  runner: (item: SorterItem, sendToBin: (bin: SorterBinId) => void) => void,
  item: SorterItem,
  expectedBin: SorterBinId,
): SorterItemResult => {
  const routedBins: SorterBinId[] = [];
  const sendToBin = (bin: SorterBinId) => {
    routedBins.push(bin);
  };

  runner(item, sendToBin);

  if (routedBins.length === 0) {
    return {
      item,
      expectedBin,
      actualBin: null,
      passed: false,
      reason: `${item.id} was not sent to any bin. Add an "else" branch so every package has a destination.`,
    };
  }

  if (routedBins.length > 1) {
    const first = BIN_NAMES[routedBins[0]] ?? routedBins[0];
    const second = BIN_NAMES[routedBins[1]] ?? routedBins[1];
    return {
      item,
      expectedBin,
      actualBin: routedBins[0],
      passed: false,
      reason: `${item.id} was routed twice (${first}, then ${second}). Use "else if" instead of stacked "if" blocks so each package goes to one bin.`,
    };
  }

  const actualBin = routedBins[0];
  if (actualBin !== expectedBin) {
    const colorLabel = COLOR_LABELS[item.color];
    return {
      item,
      expectedBin,
      actualBin,
      passed: false,
      reason: `${item.id} (${colorLabel}, ${item.weight} kg) went to ${BIN_NAMES[actualBin]}, expected ${BIN_NAMES[expectedBin]}.`,
    };
  }

  return {
    item,
    expectedBin,
    actualBin,
    passed: true,
  };
};

/**
 * Runs a user's conditional program across every test package in the level batch.
 */
export const executeSorterBatch = async ({
  code,
  level,
  signal,
  getDelayMs,
  onItemStart,
  onPhaseChange,
  onItemDone,
}: SorterRunOptions): Promise<SorterBatchResult> => {
  const runner = compileSorterRunner(code);
  const results: SorterItemResult[] = [];
  let passedCount = 0;
  let failedCount = 0;
  let firstError: string | null = null;

  for (let idx = 0; idx < level.items.length; idx++) {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const item = level.items[idx];
    const expected = level.expectedBin(item);
    onItemStart?.(item, idx);

    const delay = getDelayMs();
    let result: SorterItemResult;

    if (delay > 0) {
      onPhaseChange?.("entering");
      await sleep(
        Math.min(70, Math.max(30, Math.round(delay * 0.1))),
        signal,
      );

      onPhaseChange?.("scanning");
      await sleep(Math.round(delay * 0.5), signal);

      result = evaluateSingleItem(runner, item, expected);
      onPhaseChange?.("routing", result);
      await sleep(Math.round(delay * 0.4), signal);
    } else {
      result = evaluateSingleItem(runner, item, expected);
    }

    results.push(result);

    if (result.passed) {
      passedCount += 1;
    } else {
      failedCount += 1;
      if (!firstError && result.reason) {
        firstError = result.reason;
      }
    }

    onItemDone?.(result, idx);
  }

  return {
    passed: failedCount === 0 && results.length === level.items.length,
    passedCount,
    failedCount,
    totalCount: level.items.length,
    results,
    firstError,
  };
};
