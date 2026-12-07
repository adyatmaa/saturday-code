import {
  type PotionDispenserId,
  type PotionFlaskId,
  type PotionLevel,
  type PotionOrderCase,
} from "./levels";

export const VARIABLE_SUGGESTIONS = [
  "potion",
  "total",
  "temp",
  "mix",
  "spare",
  "cupA",
  "cupB",
] as const;

export interface BeakerPalette {
  hex: string;
  surfaceHex: string;
  border: string;
  badge: string;
  text: string;
}

export const BEAKER_PALETTES: BeakerPalette[] = [
  {
    hex: "#10b981",
    surfaceHex: "#34d399",
    border: "border-emerald-500/55",
    badge: "bg-emerald-500/15 border-emerald-400/50 text-emerald-200",
    text: "text-emerald-300",
  },
  {
    hex: "#38bdf8",
    surfaceHex: "#7dd3fc",
    border: "border-sky-500/55",
    badge: "bg-sky-500/15 border-sky-400/50 text-sky-200",
    text: "text-sky-300",
  },
  {
    hex: "#f59e0b",
    surfaceHex: "#fcd34d",
    border: "border-amber-500/55",
    badge: "bg-amber-500/15 border-amber-400/50 text-amber-200",
    text: "text-amber-300",
  },
  {
    hex: "#a855f7",
    surfaceHex: "#c084fc",
    border: "border-violet-500/55",
    badge: "bg-violet-500/15 border-violet-400/50 text-violet-200",
    text: "text-violet-300",
  },
  {
    hex: "#f43f5e",
    surfaceHex: "#fb7185",
    border: "border-rose-500/55",
    badge: "bg-rose-500/15 border-rose-400/50 text-rose-200",
    text: "text-rose-300",
  },
];

const RESERVED_VAR_NAMES = new Set([
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "debugger",
  "default",
  "delete",
  "do",
  "else",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "let",
  "new",
  "null",
  "return",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "typeof",
  "var",
  "void",
  "while",
  "with",
  "yield",
  "window",
  "document",
]);

/**
 * Kid-friendly variable naming rules: non-empty, no spaces, valid identifier,
 * max 20 chars, not a JS keyword, and no case-insensitive duplicates.
 */
export const validateVariableName = (
  rawValue: string,
  existingNames: string[],
  currentName?: string,
): string | null => {
  const trimmed = rawValue.trim();

  if (trimmed.length === 0) {
    return "Please enter a name for your variable beaker.";
  }

  if (/\s/.test(trimmed)) {
    return "Spaces are not allowed. Try 'myPotion' or 'my_potion' instead.";
  }

  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(trimmed)) {
    return "Start with a letter and use only letters, numbers, or underscores.";
  }

  if (trimmed.length > 20) {
    return "Keep the name under 20 characters so it fits on the beaker label.";
  }

  if (RESERVED_VAR_NAMES.has(trimmed)) {
    return `'${trimmed}' is a reserved word. Pick a potion name like 'potion' or 'mix'.`;
  }

  const normalized = trimmed.toLowerCase();
  const currentNormalized = currentName?.trim().toLowerCase();
  const isDuplicate = existingNames.some((existing) => {
    const existingNorm = existing.trim().toLowerCase();
    if (currentNormalized && existingNorm === currentNormalized) {
      return false;
    }
    return existingNorm === normalized;
  });

  if (isDuplicate) {
    return `A variable named '${trimmed}' already exists. Try another name.`;
  }

  return null;
};

export type PotionStepAction = "set" | "overwrite" | "change" | "read" | "pour";

export interface PotionStepEvent {
  action: PotionStepAction;
  varName?: string;
  sourceVar?: string;
  prevValue?: number;
  nextValue?: number;
  delta?: number;
  flask?: PotionFlaskId;
  amount?: number;
  variables: Record<string, number>;
  pouredFlasks: Partial<Record<PotionFlaskId, number>>;
}

export interface PotionUsageStats {
  distinctVars: string[];
  writes: number;
  reads: number;
  overwrites: number;
  changes: number;
  updates: number;
}

export interface PotionOrderResult {
  order: PotionOrderCase;
  passed: boolean;
  pouredFlasks: Partial<Record<PotionFlaskId, number>>;
  finalVariables: Record<string, number>;
  stats: PotionUsageStats;
  reason?: string;
}

export interface PotionRunResult {
  passed: boolean;
  passedCount: number;
  failedCount: number;
  totalCount: number;
  results: PotionOrderResult[];
  firstError: string | null;
}

export interface PotionRunOptions {
  code: string;
  level: PotionLevel;
  signal: AbortSignal;
  getDelayMs: () => number;
  onOrderStart?: (order: PotionOrderCase, index: number) => void;
  onStep?: (event: PotionStepEvent) => void;
  onOrderDone?: (result: PotionOrderResult, index: number) => void;
}

const FLASK_NAMES: Record<PotionFlaskId, string> = {
  A: "Flask A",
  B: "Flask B",
};

const MAX_STEPS = 200;

const roundMl = (value: number): number => Math.round(value * 100) / 100;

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

interface CompiledRuntime {
  setVar: (name: string, value: number) => Promise<void>;
  changeVar: (name: string, delta: number) => Promise<void>;
  getVar: (name: string) => number;
  readInput: (slot: PotionDispenserId) => number;
  pourInto: (flask: PotionFlaskId, amount: number) => Promise<void>;
  tick: () => Promise<void>;
}

const AsyncFunctionConstructor = Object.getPrototypeOf(
  async function () {},
).constructor as new (...args: string[]) => (
  ...fnArgs: unknown[]
) => Promise<void>;

/**
 * Compiles generated Potion Lab code into a sandboxed async executor.
 */
export const compilePotionRunner = (
  code: string,
): ((runtime: CompiledRuntime) => Promise<void>) => {
  const stripped = code.replace(/"(?:[^"\\]|\\.)*"/g, '""');

  if (
    /\bfunction\b|=>|\bclass\b|\beval\b|\bFunction\b|\bwhile\b|\bdo\b|\bimport\b|\bnew\b|\bthis\b|\bconstructor\b|\b__proto__\b|\bprototype\b/.test(
      stripped,
    )
  ) {
    throw new Error(
      "Use only the Variables, Lab Bench, Math, Loops, and Logic blocks from the toolbox.",
    );
  }

  const fn = new AsyncFunctionConstructor(
    "setVar",
    "changeVar",
    "getVar",
    "readInput",
    "pourInto",
    "tick",
    "window",
    "document",
    "globalThis",
    "self",
    "fetch",
    "localStorage",
    `"use strict";\n${code}`,
  );

  return (runtime) =>
    fn(
      runtime.setVar,
      runtime.changeVar,
      runtime.getVar,
      runtime.readInput,
      runtime.pourInto,
      runtime.tick,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    );
};

const evaluateOrderOutcome = (
  order: PotionOrderCase,
  level: PotionLevel,
  pouredFlasks: Partial<Record<PotionFlaskId, number>>,
  stats: PotionUsageStats,
): string | null => {
  for (const flaskId of level.requiredFlasks) {
    const expected = order.expectedFlasks[flaskId];
    if (expected === undefined) continue;
    const actual = pouredFlasks[flaskId];

    if (actual === undefined) {
      return `${order.label}: Nothing was poured into ${FLASK_NAMES[flaskId]}. Pour ${expected} ml into ${FLASK_NAMES[flaskId]}.`;
    }

    if (Math.abs(actual - expected) > 0.001) {
      return `${order.label}: ${FLASK_NAMES[flaskId]} received ${roundMl(actual)} ml, expected ${expected} ml.`;
    }
  }

  const { usageRules } = level;

  if (
    usageRules.minVariablesUsed !== undefined &&
    stats.distinctVars.length < usageRules.minVariablesUsed
  ) {
    return `${order.label}: Pour the right amount using at least ${usageRules.minVariablesUsed} custom ${usageRules.minVariablesUsed === 1 ? "variable" : "variables"} instead of typing plain numbers.`;
  }

  if (usageRules.minWrites !== undefined && stats.writes < usageRules.minWrites) {
    return `${order.label}: Store a value into your variable first using 'set' (${stats.writes}/${usageRules.minWrites} writes).`;
  }

  if (usageRules.minReads !== undefined && stats.reads < usageRules.minReads) {
    return `${order.label}: Read your variable block when pouring (${stats.reads}/${usageRules.minReads} variable reads).`;
  }

  if (
    usageRules.minOverwrites !== undefined &&
    stats.overwrites < usageRules.minOverwrites
  ) {
    return `${order.label}: Practice overwriting an existing variable at least ${usageRules.minOverwrites} ${usageRules.minOverwrites === 1 ? "time" : "times"} with 'set'.`;
  }

  if (
    usageRules.minChanges !== undefined &&
    stats.changes < usageRules.minChanges
  ) {
    return `${order.label}: Use 'change [var] by' at least ${usageRules.minChanges} ${usageRules.minChanges === 1 ? "time" : "times"} to update your variable.`;
  }

  if (
    usageRules.minUpdates !== undefined &&
    stats.updates < usageRules.minUpdates
  ) {
    return `${order.label}: Update your variable inside the loop at least ${usageRules.minUpdates} times.`;
  }

  return null;
};

/**
 * Runs the compiled Potion Lab program across every order in the level,
 * streaming step-by-step beaker events for live visualization.
 */
export const executePotionOrders = async ({
  code,
  level,
  signal,
  getDelayMs,
  onOrderStart,
  onStep,
  onOrderDone,
}: PotionRunOptions): Promise<PotionRunResult> => {
  const runner = compilePotionRunner(code);
  const results: PotionOrderResult[] = [];
  let passedCount = 0;
  let failedCount = 0;
  let firstError: string | null = null;

  for (let idx = 0; idx < level.orders.length; idx++) {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const order = level.orders[idx];
    onOrderStart?.(order, idx);

    const variables: Record<string, number> = {};
    const pouredFlasks: Partial<Record<PotionFlaskId, number>> = {};
    const distinctVarSet = new Set<string>();
    let writes = 0;
    let reads = 0;
    let overwrites = 0;
    let changes = 0;
    let steps = 0;
    let lastReadVar: string | undefined;

    const assertStepBudget = () => {
      if (signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      steps += 1;
      if (steps > MAX_STEPS) {
        throw new Error(
          "Potion mix exceeded the maximum step limit (200). Make sure loops finish cleanly.",
        );
      }
    };

    const runtime: CompiledRuntime = {
      setVar: async (name: string, rawVal: number) => {
        assertStepBudget();
        const nextVal = roundMl(Number(rawVal));
        if (!Number.isFinite(nextVal)) {
          throw new Error(`Variable '${name}' received an invalid number.`);
        }

        const hadPrevious = Object.prototype.hasOwnProperty.call(
          variables,
          name,
        );
        const prevValue = hadPrevious ? variables[name] : undefined;
        variables[name] = nextVal;
        lastReadVar = undefined;
        distinctVarSet.add(name);
        writes += 1;
        if (hadPrevious) {
          overwrites += 1;
        }

        onStep?.({
          action: hadPrevious ? "overwrite" : "set",
          varName: name,
          prevValue,
          nextValue: nextVal,
          variables: { ...variables },
          pouredFlasks: { ...pouredFlasks },
        });

        await sleep(getDelayMs(), signal);
      },

      changeVar: async (name: string, rawDelta: number) => {
        assertStepBudget();
        const delta = roundMl(Number(rawDelta));
        if (!Number.isFinite(delta)) {
          throw new Error(`'change ${name} by' needs a valid number.`);
        }

        const prevValue = Object.prototype.hasOwnProperty.call(variables, name)
          ? variables[name]
          : 0;
        const nextVal = roundMl(prevValue + delta);
        variables[name] = nextVal;
        lastReadVar = undefined;
        distinctVarSet.add(name);
        writes += 1;
        changes += 1;

        onStep?.({
          action: "change",
          varName: name,
          prevValue,
          nextValue: nextVal,
          delta,
          variables: { ...variables },
          pouredFlasks: { ...pouredFlasks },
        });

        await sleep(getDelayMs(), signal);
      },

      getVar: (name: string) => {
        const val = Object.prototype.hasOwnProperty.call(variables, name)
          ? variables[name]
          : 0;
        lastReadVar = name;
        distinctVarSet.add(name);
        reads += 1;

        onStep?.({
          action: "read",
          varName: name,
          nextValue: val,
          variables: { ...variables },
          pouredFlasks: { ...pouredFlasks },
        });

        return val;
      },

      readInput: (slot: PotionDispenserId) => {
        return order.inputs[slot] ?? 0;
      },

      pourInto: async (flask: PotionFlaskId, rawAmount: number) => {
        assertStepBudget();
        const amount = roundMl(Number(rawAmount));
        if (!Number.isFinite(amount)) {
          throw new Error(`'pour into Flask ${flask}' needs a valid number.`);
        }

        const sourceVar = lastReadVar;
        lastReadVar = undefined;
        pouredFlasks[flask] = roundMl((pouredFlasks[flask] ?? 0) + amount);

        onStep?.({
          action: "pour",
          flask,
          amount,
          sourceVar,
          variables: { ...variables },
          pouredFlasks: { ...pouredFlasks },
        });

        await sleep(getDelayMs(), signal);
      },

      tick: async () => {
        assertStepBudget();
      },
    };

    let failureReason: string | null = null;
    try {
      await runner(runtime);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
      failureReason =
        err instanceof Error ? err.message : "Failed to run Potion Lab code.";
    }

    const stats: PotionUsageStats = {
      distinctVars: Array.from(distinctVarSet),
      writes,
      reads,
      overwrites,
      changes,
      updates: overwrites + changes,
    };

    if (!failureReason) {
      failureReason = evaluateOrderOutcome(order, level, pouredFlasks, stats);
    }

    const passed = failureReason === null;
    const orderResult: PotionOrderResult = {
      order,
      passed,
      pouredFlasks: { ...pouredFlasks },
      finalVariables: { ...variables },
      stats,
      reason: failureReason ?? undefined,
    };

    results.push(orderResult);

    if (passed) {
      passedCount += 1;
    } else {
      failedCount += 1;
      if (!firstError && failureReason) {
        firstError = failureReason;
      }
    }

    onOrderDone?.(orderResult, idx);

    if (idx < level.orders.length - 1 && getDelayMs() > 0) {
      await sleep(Math.min(500, Math.round(getDelayMs() * 0.7)), signal);
    }
  }

  return {
    passed: failedCount === 0 && results.length === level.orders.length,
    passedCount,
    failedCount,
    totalCount: level.orders.length,
    results,
    firstError,
  };
};
