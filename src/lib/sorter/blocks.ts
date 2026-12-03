import * as Blockly from "blockly";
import { javascriptGenerator, Order } from "blockly/javascript";
import { type SorterBinId, type SorterColor } from "./levels";

export const SORTER_COLOR_OPTIONS: [string, SorterColor][] = [
  ["Emerald", "emerald"],
  ["Amber", "amber"],
  ["Crimson", "crimson"],
  ["Sky", "sky"],
];

export const SORTER_BIN_OPTIONS: [string, SorterBinId][] = [
  ["Bin A", "A"],
  ["Bin B", "B"],
  ["Bin C", "C"],
  ["Reject Bin", "REJECT"],
];

let registered = false;

export const registerSorterBlocks = () => {
  if (registered) return;
  registered = true;

  Blockly.defineBlocksWithJsonArray([
    {
      type: "sorter_item_color",
      message0: "item colour",
      output: "String",
      colour: "#0ea5e9",
      tooltip: "Returns the colour of the current package on the belt.",
    },
    {
      type: "sorter_color_value",
      message0: "%1",
      args0: [
        {
          type: "field_dropdown",
          name: "COLOR",
          options: SORTER_COLOR_OPTIONS,
        },
      ],
      output: "String",
      colour: "#f59e0b",
      tooltip: "A package colour value to compare against.",
    },
    {
      type: "sorter_item_weight",
      message0: "item weight (kg)",
      output: "Number",
      colour: "#0ea5e9",
      tooltip: "Returns the weight of the current package in kilograms.",
    },
    {
      type: "sorter_item_priority",
      message0: "item priority",
      output: "Number",
      colour: "#0ea5e9",
      tooltip:
        "Returns the priority number (1 = Express, 2 = Standard, 3 = Economy).",
    },
    {
      type: "sorter_item_flag",
      message0: "item is %1",
      args0: [
        {
          type: "field_dropdown",
          name: "FLAG",
          options: [
            ["fragile", "fragile"],
            ["verified", "verified"],
            ["hazardous", "hazardous"],
          ],
        },
      ],
      output: "Boolean",
      colour: "#0ea5e9",
      tooltip: "Checks whether the current package has the selected tag.",
    },
    {
      type: "sorter_send_bin",
      message0: "send to %1",
      args0: [
        {
          type: "field_dropdown",
          name: "BIN",
          options: SORTER_BIN_OPTIONS,
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Routes the current package into the selected output bin.",
    },
  ]);

  javascriptGenerator.forBlock["sorter_item_color"] = () => {
    return ["item.color", Order.MEMBER];
  };

  javascriptGenerator.forBlock["sorter_color_value"] = (block) => {
    const color = block.getFieldValue("COLOR") || "emerald";
    return [JSON.stringify(color), Order.ATOMIC];
  };

  javascriptGenerator.forBlock["sorter_item_weight"] = () => {
    return ["item.weight", Order.MEMBER];
  };

  javascriptGenerator.forBlock["sorter_item_priority"] = () => {
    return ["item.priority", Order.MEMBER];
  };

  javascriptGenerator.forBlock["sorter_item_flag"] = (block) => {
    const flag = block.getFieldValue("FLAG") || "fragile";
    return [`item.${flag}`, Order.MEMBER];
  };

  javascriptGenerator.forBlock["sorter_send_bin"] = (block) => {
    const bin = block.getFieldValue("BIN") || "A";
    return `sendToBin(${JSON.stringify(bin)});\n`;
  };
};

/**
 * Progressive kid-friendly toolbox that unlocks conditional blocks gradually
 * as the learner advances from Level 1 to Level 15.
 */
export const getSorterToolbox = (
  level: number,
): Blockly.utils.toolbox.ToolboxDefinition => {
  const logicBlocks: Blockly.utils.toolbox.BlockInfo[] = [
    { kind: "block", type: "controls_ifelse" },
  ];

  // Unlock if / else if / else starting Level 8
  if (level >= 8) {
    logicBlocks.push({
      kind: "block",
      type: "controls_if",
      extraState: {
        elseIfCount: 1,
        hasElse: true,
      },
    });
  }

  logicBlocks.push({
    kind: "block",
    type: "logic_compare",
    fields: { OP: level >= 5 && level !== 7 && level !== 8 ? "GT" : "EQ" },
  });

  // Unlock AND / OR starting Level 11
  if (level >= 11) {
    logicBlocks.push({
      kind: "block",
      type: "logic_operation",
      fields: { OP: level === 12 ? "OR" : "AND" },
    });
  }

  // Unlock NOT starting Level 13
  if (level >= 13) {
    logicBlocks.push({
      kind: "block",
      type: "logic_negate",
    });
  }

  const itemBlocks: Blockly.utils.toolbox.BlockInfo[] = [
    { kind: "block", type: "sorter_item_color" },
    {
      kind: "block",
      type: "sorter_color_value",
      fields: { COLOR: level === 2 ? "sky" : "emerald" },
    },
  ];

  if (level >= 3) {
    itemBlocks.push({
      kind: "block",
      type: "sorter_item_flag",
      fields: { FLAG: "fragile" },
    });
  }

  if (level >= 4) {
    itemBlocks.push({
      kind: "block",
      type: "sorter_item_flag",
      fields: { FLAG: "verified" },
    });
  }

  if (level >= 14) {
    itemBlocks.push({
      kind: "block",
      type: "sorter_item_flag",
      fields: { FLAG: "hazardous" },
    });
  }

  if (level >= 5) {
    itemBlocks.push(
      { kind: "block", type: "sorter_item_weight" },
      {
        kind: "block",
        type: "math_number",
        fields: { NUM: 5 },
      },
    );
  }

  if (level >= 7) {
    itemBlocks.push({ kind: "block", type: "sorter_item_priority" });
  }

  const routingBlocks: Blockly.utils.toolbox.BlockInfo[] = [
    {
      kind: "block",
      type: "sorter_send_bin",
      fields: { BIN: "A" },
    },
    {
      kind: "block",
      type: "sorter_send_bin",
      fields: { BIN: "B" },
    },
  ];

  if (level === 8 || level === 9 || level === 10 || level >= 15) {
    routingBlocks.push({
      kind: "block",
      type: "sorter_send_bin",
      fields: { BIN: "C" },
    });
  }

  if (level >= 13) {
    routingBlocks.push({
      kind: "block",
      type: "sorter_send_bin",
      fields: { BIN: "REJECT" },
    });
  }

  return {
    kind: "categoryToolbox",
    contents: [
      {
        kind: "category",
        name: "Logic",
        colour: "#6366f1",
        contents: logicBlocks,
      },
      {
        kind: "category",
        name: "Item",
        colour: "#0ea5e9",
        contents: itemBlocks,
      },
      {
        kind: "category",
        name: "Routing",
        colour: "#10b981",
        contents: routingBlocks,
      },
    ],
  };
};

export const SORTER_DARK_THEME = Blockly.Theme.defineTheme("sorterDark", {
  name: "sorterDark",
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
