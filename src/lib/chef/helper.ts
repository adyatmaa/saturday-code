import {
  CHEF_STEP_LABELS,
  type ChefLevel,
  type ChefPrepStep,
} from "./levels";

export const PARAM_1_SUGGESTIONS = [
  "filling",
  "layers",
  "base",
  "count",
  "burgers",
  "plates",
] as const;

export const PARAM_2_SUGGESTIONS = [
  "topping",
  "salads",
  "price",
] as const;

const RESERVED_IDENTIFIERS = new Set([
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
  "main",
]);

/**
 * Kid-friendly validation for custom recipe names and parameter names:
 * non-empty, no spaces, valid identifier, max 20 chars, no reserved words,
 * and no case-insensitive duplicates.
 */
export const validateChefIdentifier = (
  rawValue: string,
  existingNames: string[],
  label: string = "recipe",
): string | null => {
  const trimmed = rawValue.trim();

  if (trimmed.length === 0) {
    return `Please enter a name for your ${label}.`;
  }

  if (/\s/.test(trimmed)) {
    return "Spaces are not allowed. Try 'makeToast' or 'make_toast' instead.";
  }

  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(trimmed)) {
    return "Start with a letter and use only letters, numbers, or underscores.";
  }

  if (trimmed.length > 20) {
    return `Keep the ${label} name under 20 characters so it fits on the block.`;
  }

  if (RESERVED_IDENTIFIERS.has(trimmed.toLowerCase())) {
    return `'${trimmed}' is a reserved word. Try another ${label} name.`;
  }

  const normalized = trimmed.toLowerCase();
  const isDuplicate = existingNames.some(
    (existing) => existing.trim().toLowerCase() === normalized,
  );

  if (isDuplicate) {
    return `A ${label} named '${trimmed}' already exists. Pick a different name.`;
  }

  return null;
};

export interface ChefCallFrame {
  name: string;
  params: Record<string, string | number>;
}

export interface ChefServedEntry {
  orderIndex: number;
  kind: "dish" | "bill";
  layers?: ChefPrepStep[];
  bill?: number;
  passed: boolean;
  reason?: string;
}

export type ChefStepAction =
  | "call_enter"
  | "call_exit"
  | "add_layer"
  | "cook"
  | "serve_dish"
  | "serve_bill"
  | "return_value";

export interface ChefStepEvent {
  action: ChefStepAction;
  callStack: ChefCallFrame[];
  currentPlate: ChefPrepStep[];
  servedEntries: ChefServedEntry[];
  callCount: number;
  lastReturn?: { name: string; value: number } | null;
  detail?: string;
  step?: ChefPrepStep;
  recipeName?: string;
  billAmount?: number;
  stepSeq: number;
}

export interface ChefUsageStats {
  definedNames: string[];
  callCount: number;
  nestedCallCount: number;
  maxParamsUsed: number;
  returnCallCount: number;
}

export interface ChefRunResult {
  passed: boolean;
  passedCount: number;
  totalCount: number;
  servedEntries: ChefServedEntry[];
  stats: ChefUsageStats;
  firstError: string | null;
}

export interface ChefRunOptions {
  code: string;
  level: ChefLevel;
  signal: AbortSignal;
  getDelayMs: () => number;
  onStep?: (event: ChefStepEvent) => void;
}

const MAX_CALL_DEPTH = 12;
const MAX_STEPS = 250;

const roundCoins = (value: number): number => Math.round(value * 100) / 100;

const formatLayers = (layers: ChefPrepStep[]): string =>
  layers.map((step) => CHEF_STEP_LABELS[step] ?? step).join(" -> ");

const layersEqual = (a: ChefPrepStep[], b: ChefPrepStep[]): boolean => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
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

interface CompiledChefRuntime {
  defineRecipe: (
    name: string,
    paramNames: string[],
    returnsValue: boolean,
    fn: () => Promise<number | void>,
  ) => void;
  callRecipe: (name: string, args: (string | number)[]) => Promise<void>;
  callValueFn: (name: string, args: (string | number)[]) => Promise<number>;
  getParam: (paramName: string) => string | number;
  recordReturn: (rawVal: number) => Promise<number>;
  addLayer: (layer: string) => Promise<void>;
  cookPlate: (action: "toasted" | "grilled") => Promise<void>;
  servePlate: () => Promise<void>;
  serveBill: (rawAmount: number) => Promise<void>;
  tick: () => Promise<void>;
}

const AsyncFunctionConstructor = Object.getPrototypeOf(
  async function () {},
).constructor as new (...args: string[]) => (
  ...fnArgs: unknown[]
) => Promise<void>;

/**
 * Compiles generated Robot Chef code into a sandboxed async kitchen runner.
 * Strips our own generated defineRecipe arrow wrapper before scanning for
 * disallowed JS constructs.
 */
export const compileChefRunner = (
  code: string,
): ((runtime: CompiledChefRuntime) => Promise<void>) => {
  const withoutStrings = code.replace(/"(?:[^"\\]|\\.)*"/g, '""');
  const withoutGeneratedDefs = withoutStrings.replace(
    /defineRecipe\([^)]*,\s*async\s*\(\)\s*=>\s*\{/g,
    "defineRecipe(",
  );

  if (
    /\bfunction\b|=>|\bclass\b|\beval\b|\bFunction\b|\bwhile\b|\bdo\b|\bimport\b|\bnew\b|\bthis\b|\bconstructor\b|\b__proto__\b|\bprototype\b/.test(
      withoutGeneratedDefs,
    )
  ) {
    throw new Error(
      "Use only the Recipes, Kitchen, Loops, Math, and Logic blocks from the toolbox.",
    );
  }

  const fn = new AsyncFunctionConstructor(
    "defineRecipe",
    "callRecipe",
    "callValueFn",
    "getParam",
    "recordReturn",
    "addLayer",
    "cookPlate",
    "servePlate",
    "serveBill",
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
      runtime.defineRecipe,
      runtime.callRecipe,
      runtime.callValueFn,
      runtime.getParam,
      runtime.recordReturn,
      runtime.addLayer,
      runtime.cookPlate,
      runtime.servePlate,
      runtime.serveBill,
      runtime.tick,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    );
};

interface RegisteredRecipe {
  paramNames: string[];
  returnsValue: boolean;
  fn: () => Promise<number | void>;
}

const checkUsageRules = (
  level: ChefLevel,
  stats: ChefUsageStats,
): string | null => {
  const { usageRules } = level;

  if (
    usageRules.minDefinitions !== undefined &&
    stats.definedNames.length < usageRules.minDefinitions
  ) {
    return `Define at least ${usageRules.minDefinitions} ${usageRules.minDefinitions === 1 ? "recipe" : "recipes"} using '+ New Recipe' instead of putting every block loose in main.`;
  }

  if (
    usageRules.minCalls !== undefined &&
    stats.callCount < usageRules.minCalls
  ) {
    return `Call your recipe ${usageRules.minCalls} ${usageRules.minCalls === 1 ? "time" : "times"} so the robot reuses your function (${stats.callCount}/${usageRules.minCalls} calls).`;
  }

  if (
    usageRules.minNestedCalls !== undefined &&
    stats.nestedCallCount < usageRules.minNestedCalls
  ) {
    return `Call one recipe from inside another recipe at least ${usageRules.minNestedCalls} ${usageRules.minNestedCalls === 1 ? "time" : "times"} to compose meals.`;
  }

  if (
    usageRules.minParamsUsed !== undefined &&
    stats.maxParamsUsed < usageRules.minParamsUsed
  ) {
    return `Create a recipe with ${usageRules.minParamsUsed} input ${usageRules.minParamsUsed === 1 ? "parameter" : "parameters"} and use it for the customer orders.`;
  }

  if (
    usageRules.minReturnCalls !== undefined &&
    stats.returnCallCount < usageRules.minReturnCalls
  ) {
    return `Use a returning function with a 'return' block at least ${usageRules.minReturnCalls} times.`;
  }

  return null;
};

/**
 * Executes a Robot Chef Kitchen program, emitting live call-stack, prep-plate,
 * and serving-counter events while checking dishes, bills, and function rules.
 */
export const executeChefKitchen = async ({
  code,
  level,
  signal,
  getDelayMs,
  onStep,
}: ChefRunOptions): Promise<ChefRunResult> => {
  const runner = compileChefRunner(code);

  const recipes = new Map<string, RegisteredRecipe>();
  const definedNameSet = new Set<string>();
  const callStack: ChefCallFrame[] = [];
  let currentPlate: ChefPrepStep[] = [];
  const servedEntries: ChefServedEntry[] = [];
  let lastReturn: { name: string; value: number } | null = null;
  let callCount = 0;
  let nestedCallCount = 0;
  let maxParamsUsed = 0;
  let returnCallCount = 0;
  let steps = 0;
  let eventSeq = 0;

  const assertBudget = () => {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    steps += 1;
    if (steps > MAX_STEPS) {
      throw new Error(
        "Kitchen step limit reached (250). Make sure your recipes and loops finish cleanly.",
      );
    }
  };

  const emit = (
    action: ChefStepAction,
    detail?: string,
    extra?: Partial<Pick<ChefStepEvent, "step" | "recipeName" | "billAmount">>,
  ) => {
    eventSeq += 1;
    onStep?.({
      action,
      callStack: callStack.map((frame) => ({
        name: frame.name,
        params: { ...frame.params },
      })),
      currentPlate: [...currentPlate],
      servedEntries: [...servedEntries],
      callCount,
      lastReturn,
      detail,
      stepSeq: eventSeq,
      ...extra,
    });
  };

  const invokeRecipe = async (
    name: string,
    args: (string | number)[],
    expectReturn: boolean,
  ): Promise<number | undefined> => {
    assertBudget();
    const def = recipes.get(name);
    if (!def) {
      throw new Error(
        `Recipe '${name}' does not exist on the workspace. Create it first with '+ New Recipe'.`,
      );
    }

    if (callStack.length >= MAX_CALL_DEPTH) {
      throw new Error(
        `Recursion limit reached (${MAX_CALL_DEPTH} nested calls). Avoid calling a recipe inside itself forever.`,
      );
    }

    if (callStack.length > 0) {
      nestedCallCount += 1;
    }

    callCount += 1;
    maxParamsUsed = Math.max(maxParamsUsed, def.paramNames.length);

    const frameParams: Record<string, string | number> = {};
    def.paramNames.forEach((paramName, idx) => {
      frameParams[paramName] = args[idx] ?? 0;
    });

    callStack.push({ name, params: frameParams });
    emit("call_enter", name, { recipeName: name });
    await sleep(Math.round(getDelayMs() * 0.75), signal);

    let returnedValue: number | void;
    try {
      returnedValue = await def.fn();
    } finally {
      callStack.pop();
    }

    if (expectReturn) {
      const numeric = roundCoins(Number(returnedValue));
      if (returnedValue === undefined || !Number.isFinite(numeric)) {
        throw new Error(
          `Function '${name}' finished without returning a number. Place a 'return' block inside '${name}'.`,
        );
      }
      returnCallCount += 1;
      lastReturn = { name, value: numeric };
      emit("return_value", `${name} -> ${numeric}`, { recipeName: name });
      await sleep(Math.round(getDelayMs() * 0.75), signal);
      return numeric;
    }

    emit("call_exit", name, { recipeName: name });
    await sleep(Math.round(getDelayMs() * 0.45), signal);
    return undefined;
  };

  const runtime: CompiledChefRuntime = {
    defineRecipe: (name, paramNames, returnsValue, fn) => {
      definedNameSet.add(name);
      recipes.set(name, { paramNames, returnsValue, fn });
    },

    callRecipe: async (name, args) => {
      await invokeRecipe(name, args, false);
    },

    callValueFn: async (name, args) => {
      const res = await invokeRecipe(name, args, true);
      return res ?? 0;
    },

    getParam: (paramName) => {
      const currentFrame = callStack[callStack.length - 1];
      if (!currentFrame) {
        throw new Error(
          `Input '${paramName}' can only be used inside its recipe definition.`,
        );
      }
      return currentFrame.params[paramName] ?? 0;
    },

    recordReturn: async (rawVal) => {
      assertBudget();
      const val = roundCoins(Number(rawVal));
      if (!Number.isFinite(val)) {
        throw new Error("'return' needs a valid number.");
      }
      return val;
    },

    addLayer: async (rawLayer) => {
      assertBudget();
      const layer = String(rawLayer) as ChefPrepStep;
      if (!(layer in CHEF_STEP_LABELS)) {
        throw new Error(`Unknown ingredient '${String(rawLayer)}'.`);
      }
      currentPlate.push(layer);
      emit("add_layer", CHEF_STEP_LABELS[layer], { step: layer });
      await sleep(getDelayMs(), signal);
    },

    cookPlate: async (action) => {
      assertBudget();
      currentPlate.push(action);
      emit("cook", CHEF_STEP_LABELS[action], { step: action });
      await sleep(getDelayMs(), signal);
    },

    servePlate: async () => {
      assertBudget();
      const orderIdx = servedEntries.length;
      const expectedOrder = level.orders[orderIdx];
      const servedLayers = [...currentPlate];
      currentPlate = [];

      let passed = false;
      let reason: string | undefined;

      if (!expectedOrder) {
        reason = `Served an extra plate (#${orderIdx + 1}), but this level only has ${level.orders.length} ${level.orders.length === 1 ? "order" : "orders"}.`;
      } else if (expectedOrder.kind !== "dish") {
        reason = `${expectedOrder.label}: This order asks for a bill using 'serve bill', not a plate.`;
      } else if (servedLayers.length === 0) {
        reason = `${expectedOrder.label}: Served an empty plate. Add ingredients before calling 'serve plate'.`;
      } else {
        const expected = expectedOrder.expectedLayers ?? [];
        if (layersEqual(servedLayers, expected)) {
          passed = true;
        } else {
          reason = `${expectedOrder.label}: Served [${formatLayers(servedLayers)}], expected [${formatLayers(expected)}].`;
        }
      }

      servedEntries.push({
        orderIndex: orderIdx,
        kind: "dish",
        layers: servedLayers,
        passed,
        reason,
      });

      emit("serve_dish", expectedOrder?.label ?? `Plate #${orderIdx + 1}`);
      await sleep(getDelayMs(), signal);
    },

    serveBill: async (rawAmount) => {
      assertBudget();
      const bill = roundCoins(Number(rawAmount));
      if (!Number.isFinite(bill)) {
        throw new Error("'serve bill' needs a valid number.");
      }
      const orderIdx = servedEntries.length;
      const expectedOrder = level.orders[orderIdx];

      let passed = false;
      let reason: string | undefined;

      if (!expectedOrder) {
        reason = `Served an extra bill (#${orderIdx + 1}), but this level only has ${level.orders.length} orders.`;
      } else if (expectedOrder.kind !== "bill") {
        reason = `${expectedOrder.label}: This order expects a plated dish using 'serve plate'.`;
      } else {
        const expected = expectedOrder.expectedBill ?? 0;
        if (Math.abs(bill - expected) <= 0.001) {
          passed = true;
        } else {
          reason = `${expectedOrder.label}: Served ${bill} coins, expected ${expected} coins.`;
        }
      }

      servedEntries.push({
        orderIndex: orderIdx,
        kind: "bill",
        bill,
        passed,
        reason,
      });

      emit("serve_bill", `${bill} coins`, { billAmount: bill });
      await sleep(getDelayMs(), signal);
    },

    tick: async () => {
      assertBudget();
    },
  };

  let executionError: string | null = null;
  try {
    await runner(runtime);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    executionError =
      err instanceof Error ? err.message : "Failed to run Robot Chef program.";
  }

  const stats: ChefUsageStats = {
    definedNames: Array.from(definedNameSet),
    callCount,
    nestedCallCount,
    maxParamsUsed,
    returnCallCount,
  };

  let firstError = executionError;

  if (!firstError) {
    const failedEntry = servedEntries.find((entry) => !entry.passed);
    if (failedEntry?.reason) {
      firstError = failedEntry.reason;
    } else if (servedEntries.length < level.orders.length) {
      const nextMissing = level.orders[servedEntries.length];
      if (currentPlate.length > 0) {
        firstError = `Plate has ingredients [${formatLayers(currentPlate)}], but you forgot to call 'serve plate'!`;
      } else if (definedNameSet.size > 0 && callCount === 0) {
        firstError = `You defined a recipe, but never called it! Snap a 'cook' block outside your recipe to serve ${nextMissing.label}.`;
      } else {
        firstError = `Only ${servedEntries.length} of ${level.orders.length} orders were served. Still waiting on ${nextMissing.label}.`;
      }
    } else if (servedEntries.length > level.orders.length) {
      firstError = `Served ${servedEntries.length} orders, expected ${level.orders.length}. Remove extra calls.`;
    } else {
      firstError = checkUsageRules(level, stats);
    }
  }

  const passedCount = servedEntries.filter(
    (entry, idx) => idx < level.orders.length && entry.passed,
  ).length;

  const passed =
    firstError === null &&
    servedEntries.length === level.orders.length &&
    passedCount === level.orders.length;

  return {
    passed,
    passedCount,
    totalCount: level.orders.length,
    servedEntries,
    stats,
    firstError,
  };
};
