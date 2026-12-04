import * as Blockly from "blockly";
import {
  JavascriptGenerator,
  javascriptGenerator,
  Order,
} from "blockly/javascript";
import { type PotionDispenserId, type PotionFlaskId } from "./levels";

export const POTION_DISPENSER_OPTIONS: [string, PotionDispenserId][] = [
  ["Dispenser A", "A"],
  ["Dispenser B", "B"],
];

export const POTION_FLASK_OPTIONS: [string, PotionFlaskId][] = [
  ["Flask A", "A"],
  ["Flask B", "B"],
];

/**
 * Isolated JS generator for Potion Lab so variable set/change/get hooks
 * never mutate the global javascriptGenerator used by Playground.
 */
export const potionGenerator = new JavascriptGenerator("PotionJS");
Object.assign(potionGenerator.forBlock, javascriptGenerator.forBlock);
potionGenerator.finish = (code: string) => code;

const resolveVarName = (block: Blockly.Block): string => {
  const varId = block.getFieldValue("VAR");
  const model = block.workspace.getVariableMap().getVariableById(varId);
  return model?.getName() ?? String(varId || "potion");
};

let registered = false;

export const registerPotionBlocks = () => {
  if (registered) return;
  registered = true;

  Blockly.defineBlocksWithJsonArray([
    {
      type: "potion_read_dispenser",
      message0: "read %1",
      args0: [
        {
          type: "field_dropdown",
          name: "DISPENSER",
          options: POTION_DISPENSER_OPTIONS,
        },
      ],
      output: "Number",
      colour: "#0ea5e9",
      tooltip: "Reads the current order amount (in ml) from the dispenser.",
    },
    {
      type: "potion_pour",
      message0: "pour %1 into %2",
      args0: [
        {
          type: "input_value",
          name: "AMOUNT",
          check: "Number",
        },
        {
          type: "field_dropdown",
          name: "FLASK",
          options: POTION_FLASK_OPTIONS,
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Pours a number or variable amount into the selected target flask.",
    },
    {
      type: "potion_repeat",
      message0: "repeat %1 times",
      args0: [
        {
          type: "field_number",
          name: "TIMES",
          value: 4,
          min: 1,
          max: 20,
          precision: 1,
        },
      ],
      message1: "do %1",
      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#8b5cf6",
      tooltip: "Repeats the blocks inside a fixed number of times.",
    },
  ]);

  potionGenerator.forBlock["variables_set"] = (block, generator) => {
    const varName = resolveVarName(block);
    const val = generator.valueToCode(block, "VALUE", Order.ASSIGNMENT) || "0";
    return `await setVar(${JSON.stringify(varName)}, ${val});\n`;
  };

  potionGenerator.forBlock["math_change"] = (block, generator) => {
    const varName = resolveVarName(block);
    const delta = generator.valueToCode(block, "DELTA", Order.ADDITION) || "0";
    return `await changeVar(${JSON.stringify(varName)}, ${delta});\n`;
  };

  potionGenerator.forBlock["variables_get"] = (block) => {
    const varName = resolveVarName(block);
    return [`getVar(${JSON.stringify(varName)})`, Order.FUNCTION_CALL];
  };

  potionGenerator.forBlock["potion_read_dispenser"] = (block) => {
    const slot = block.getFieldValue("DISPENSER") || "A";
    return [`readInput(${JSON.stringify(slot)})`, Order.FUNCTION_CALL];
  };

  potionGenerator.forBlock["potion_pour"] = (block, generator) => {
    const amount = generator.valueToCode(block, "AMOUNT", Order.NONE) || "0";
    const flask = block.getFieldValue("FLASK") || "A";
    return `await pourInto(${JSON.stringify(flask)}, ${amount});\n`;
  };

  potionGenerator.forBlock["potion_repeat"] = (block, generator) => {
    const rawTimes = Number.parseInt(
      String(block.getFieldValue("TIMES") ?? 1),
      10,
    );
    const times = Number.isFinite(rawTimes)
      ? Math.max(1, Math.min(20, rawTimes))
      : 1;
    const branch = generator.statementToCode(block, "DO");
    return `for (let __i = 0; __i < ${times}; __i++) {\n  await tick();\n${branch}}\n`;
  };
};

/**
 * Dynamic flyout builder for the Variables category so newly created or renamed
 * custom variables immediately appear as set, change-by, and getter blocks.
 */
export const buildPotionVariablesFlyout = (
  workspace: Blockly.WorkspaceSvg,
  level: number,
): Blockly.utils.toolbox.FlyoutItemInfoArray => {
  const contents: Blockly.utils.toolbox.FlyoutItemInfoArray = [
    {
      kind: "button",
      text: "Create variable...",
      callbackkey: "CREATE_POTION_VARIABLE",
    },
  ];

  const vars = workspace.getVariableMap().getAllVariables();
  if (vars.length === 0) {
    contents.push({
      kind: "label",
      text: "Create a variable to start!",
    });
    return contents;
  }

  const latest = vars[vars.length - 1];
  const latestField = {
    VAR: {
      id: latest.getId(),
      name: latest.getName(),
      type: latest.getType(),
    },
  };

  contents.push({
    kind: "block",
    type: "variables_set",
    fields: latestField,
    inputs: {
      VALUE: {
        shadow: {
          type: "math_number",
          fields: { NUM: 10 },
        },
      },
    },
  });

  if (level >= 5) {
    contents.push({
      kind: "block",
      type: "math_change",
      fields: latestField,
      inputs: {
        DELTA: {
          shadow: {
            type: "math_number",
            fields: { NUM: 5 },
          },
        },
      },
    });
  }

  for (const variable of vars) {
    contents.push({
      kind: "block",
      type: "variables_get",
      fields: {
        VAR: {
          id: variable.getId(),
          name: variable.getName(),
          type: variable.getType(),
        },
      },
    });
  }

  return contents;
};

/**
 * Progressive kid-friendly toolbox that reveals pouring targets, dispensers,
 * math operators, loops, and conditionals only as each concept is introduced.
 */
export const getPotionToolbox = (
  level: number,
): Blockly.utils.toolbox.ToolboxDefinition => {
  const labBenchBlocks: Blockly.utils.toolbox.BlockInfo[] = [
    {
      kind: "block",
      type: "potion_pour",
      fields: { FLASK: "A" },
    },
  ];

  if (level === 3 || level === 12 || level === 13 || level === 15) {
    labBenchBlocks.push({
      kind: "block",
      type: "potion_pour",
      fields: { FLASK: "B" },
    });
  }

  if (level >= 8) {
    labBenchBlocks.push({
      kind: "block",
      type: "potion_read_dispenser",
      fields: { DISPENSER: "A" },
    });
  }

  if (level === 11 || level === 13 || level === 15) {
    labBenchBlocks.push({
      kind: "block",
      type: "potion_read_dispenser",
      fields: { DISPENSER: "B" },
    });
  }

  const mathBlocks: Blockly.utils.toolbox.BlockInfo[] = [
    {
      kind: "block",
      type: "math_number",
      fields: { NUM: 10 },
    },
  ];

  if (level >= 9) {
    mathBlocks.push({
      kind: "block",
      type: "math_arithmetic",
      fields: { OP: level === 10 ? "MULTIPLY" : "ADD" },
    });
  }

  const categories: Blockly.utils.toolbox.ToolboxItemInfo[] = [
    {
      kind: "category",
      name: "Variables",
      colour: "#f59e0b",
      custom: "POTION_VARIABLES",
    },
    {
      kind: "category",
      name: "Lab Bench",
      colour: "#10b981",
      contents: labBenchBlocks,
    },
    {
      kind: "category",
      name: "Math",
      colour: "#0ea5e9",
      contents: mathBlocks,
    },
  ];

  if (level >= 14) {
    categories.push({
      kind: "category",
      name: "Loops",
      colour: "#8b5cf6",
      contents: [
        {
          kind: "block",
          type: "potion_repeat",
          fields: { TIMES: 4 },
        },
      ],
    });
  }

  if (level >= 15) {
    categories.push({
      kind: "category",
      name: "Logic",
      colour: "#6366f1",
      contents: [
        { kind: "block", type: "controls_ifelse" },
        {
          kind: "block",
          type: "logic_compare",
          fields: { OP: "GT" },
        },
      ],
    });
  }

  return {
    kind: "categoryToolbox",
    contents: categories,
  };
};

export const POTION_DARK_THEME = Blockly.Theme.defineTheme("potionDark", {
  name: "potionDark",
  base: Blockly.Themes.Zelos,
  componentStyles: {
    workspaceBackgroundColour: "#09090b",
    toolboxBackgroundColour: "#18181b",
    toolboxForegroundColour: "#e4e4e7",
    flyoutBackgroundColour: "#18181b",
    flyoutForegroundColour: "#e4e4e7",
    flyoutOpacity: 1,
    scrollbarColour: "#3f3f46",
    insertionMarkerColour: "#10b981",
    insertionMarkerOpacity: 0.4,
    scrollbarOpacity: 0.6,
    cursorColour: "#10b981",
  },
  fontStyle: {
    family: "'Geist Variable', sans-serif",
    weight: "300",
    size: 12,
  },
});
