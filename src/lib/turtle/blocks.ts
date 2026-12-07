import * as Blockly from "blockly";
import { javascriptGenerator, Order } from "blockly/javascript";

export const TURTLE_COLOURS: [string, string][] = [
  ["Yellow", "#facc15"],
  ["White", "#ffffff"],
  ["Emerald", "#10b981"],
  ["Sky Blue", "#38bdf8"],
  ["Coral Red", "#f43f5e"],
  ["Orange", "#fb923c"],
  ["Violet", "#a855f7"],
  ["Canvas Black", "#09090b"],
];

let registered = false;

export const registerTurtleBlocks = () => {
  if (registered) return;
  registered = true;

  Blockly.defineBlocksWithJsonArray([
    {
      type: "turtle_move",
      message0: "move %1 by %2",
      args0: [
        {
          type: "field_dropdown",
          name: "DIR",
          options: [
            ["forward", "moveForward"],
            ["backward", "moveBackward"],
          ],
        },
        {
          type: "input_value",
          name: "VALUE",
          check: "Number",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Moves the turtle forward or backward by the specified pixels.",
    },
    {
      type: "turtle_turn",
      message0: "turn %1 by %2 °",
      args0: [
        {
          type: "field_dropdown",
          name: "DIR",
          options: [
            ["right ↻", "turnRight"],
            ["left ↺", "turnLeft"],
          ],
        },
        {
          type: "input_value",
          name: "VALUE",
          check: "Number",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Turns the turtle right or left by the specified angle in degrees.",
    },
    {
      type: "turtle_pen",
      message0: "pen %1",
      args0: [
        {
          type: "field_dropdown",
          name: "STATE",
          options: [
            ["up", "penUp"],
            ["down", "penDown"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Lifts or lowers the pen to stop or resume drawing.",
    },
    {
      type: "turtle_visibility",
      message0: "%1 turtle",
      args0: [
        {
          type: "field_dropdown",
          name: "STATE",
          options: [
            ["hide", "hideTurtle"],
            ["show", "showTurtle"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Hides or shows the turtle pointer on the canvas.",
    },
    {
      type: "turtle_colour",
      message0: "set colour to %1",
      args0: [
        {
          type: "field_dropdown",
          name: "COLOUR",
          options: TURTLE_COLOURS,
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#f59e0b",
      tooltip: "Sets the stroke colour of the turtle pen.",
    },
    {
      type: "turtle_width",
      message0: "set pen width to %1",
      args0: [
        {
          type: "input_value",
          name: "WIDTH",
          check: "Number",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#f59e0b",
      tooltip: "Sets the stroke width of the turtle pen in pixels.",
    },
    {
      type: "turtle_repeat",
      message0: "repeat %1 times %2 do %3",
      args0: [
        {
          type: "input_value",
          name: "TIMES",
          check: "Number",
        },
        {
          type: "input_dummy",
        },
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#0ea5e9",
      tooltip: "Repeats the enclosed turtle blocks a specified number of times.",
    },
  ]);

  javascriptGenerator.forBlock["turtle_move"] = (block, generator) => {
    const dir = block.getFieldValue("DIR");
    const value = generator.valueToCode(block, "VALUE", Order.NONE) || "0";
    return `await ${dir}(${value});\n`;
  };

  javascriptGenerator.forBlock["turtle_turn"] = (block, generator) => {
    const dir = block.getFieldValue("DIR");
    const value = generator.valueToCode(block, "VALUE", Order.NONE) || "0";
    return `await ${dir}(${value});\n`;
  };

  javascriptGenerator.forBlock["turtle_pen"] = (block) => {
    const state = block.getFieldValue("STATE");
    return `await ${state}();\n`;
  };

  javascriptGenerator.forBlock["turtle_visibility"] = (block) => {
    const state = block.getFieldValue("STATE");
    return `await ${state}();\n`;
  };

  javascriptGenerator.forBlock["turtle_colour"] = (block) => {
    const colour = block.getFieldValue("COLOUR") || "#ffffff";
    return `await penColour(${JSON.stringify(colour)});\n`;
  };

  javascriptGenerator.forBlock["turtle_width"] = (block, generator) => {
    const width = generator.valueToCode(block, "WIDTH", Order.NONE) || "5";
    return `await penWidth(${width});\n`;
  };

  javascriptGenerator.forBlock["turtle_repeat"] = (block, generator) => {
    const times = generator.valueToCode(block, "TIMES", Order.NONE) || "0";
    const branch = generator.statementToCode(block, "DO");
    const safeId = block.id.replace(/[^a-zA-Z0-9_]/g, "_");
    const countVar = `__n_${safeId}`;
    const indexVar = `__i_${safeId}`;

    return (
      `const ${countVar} = Math.max(0, Math.min(1000, Math.floor(Number(${times}) || 0)));\n` +
      `for (let ${indexVar} = 0; ${indexVar} < ${countVar}; ${indexVar}++) {\n` +
      `  await tick();\n` +
      `${branch}` +
      `}\n`
    );
  };
};

/**
 * Progressive categorized Blockly Turtle toolbox.
 * Reveals only the categories and blocks needed up to the current level,
 * and excludes procedure blocks so learners use the Turtle API directly.
 */
export const getTurtleToolbox = (
  level: number,
): Blockly.utils.toolbox.ToolboxDefinition => {
  const turtleBlocks: Blockly.utils.toolbox.BlockInfo[] = [
    {
      kind: "block",
      type: "turtle_move",
      fields: { DIR: "moveForward" },
      inputs: {
        VALUE: {
          shadow: {
            type: "math_number",
            fields: { NUM: 100 },
          },
        },
      },
    },
  ];

  if (level >= 12) {
    turtleBlocks.push({
      kind: "block",
      type: "turtle_move",
      fields: { DIR: "moveBackward" },
      inputs: {
        VALUE: {
          shadow: {
            type: "math_number",
            fields: { NUM: 50 },
          },
        },
      },
    });
  }

  if (level >= 2) {
    turtleBlocks.push({
      kind: "block",
      type: "turtle_turn",
      fields: { DIR: "turnRight" },
      inputs: {
        VALUE: {
          shadow: {
            type: "math_number",
            fields: { NUM: 90 },
          },
        },
      },
    });
  }

  if (level >= 3) {
    turtleBlocks.push({
      kind: "block",
      type: "turtle_turn",
      fields: { DIR: "turnLeft" },
      inputs: {
        VALUE: {
          shadow: {
            type: "math_number",
            fields: { NUM: 90 },
          },
        },
      },
    });
  }

  if (level >= 7) {
    turtleBlocks.push(
      {
        kind: "block",
        type: "turtle_pen",
        fields: { STATE: "penUp" },
      },
      {
        kind: "block",
        type: "turtle_pen",
        fields: { STATE: "penDown" },
      },
    );
  }

  if (level >= 12) {
    turtleBlocks.push({
      kind: "block",
      type: "turtle_visibility",
      fields: { STATE: "hideTurtle" },
    });
  }

  const categories: Blockly.utils.toolbox.ToolboxItemInfo[] = [
    {
      kind: "category",
      name: "Turtle",
      colour: "#10b981",
      contents: turtleBlocks,
    },
  ];

  if (level >= 4) {
    categories.push({
      kind: "category",
      name: "Loops",
      colour: "#0ea5e9",
      contents: [
        {
          kind: "block",
          type: "turtle_repeat",
          inputs: {
            TIMES: {
              shadow: {
                type: "math_number",
                fields: { NUM: 4 },
              },
            },
          },
        },
      ],
    });
  }

  if (level >= 9) {
    const colourBlocks: Blockly.utils.toolbox.BlockInfo[] = [
      {
        kind: "block",
        type: "turtle_colour",
        fields: { COLOUR: "#facc15" },
      },
      {
        kind: "block",
        type: "turtle_colour",
        fields: { COLOUR: "#ffffff" },
      },
    ];

    if (level >= 11) {
      colourBlocks.push({
        kind: "block",
        type: "turtle_width",
        inputs: {
          WIDTH: {
            shadow: {
              type: "math_number",
              fields: { NUM: 5 },
            },
          },
        },
      });
    }

    categories.push({
      kind: "category",
      name: "Colour",
      colour: "#f59e0b",
      contents: colourBlocks,
    });
  }

  if (level >= 12) {
    categories.push({
      kind: "category",
      name: "Math",
      colour: "#6366f1",
      contents: [
        {
          kind: "block",
          type: "math_number",
          fields: { NUM: 100 },
        },
        {
          kind: "block",
          type: "math_arithmetic",
          fields: { OP: "DIVIDE" },
          inputs: {
            A: {
              shadow: {
                type: "math_number",
                fields: { NUM: 360 },
              },
            },
            B: {
              shadow: {
                type: "math_number",
                fields: { NUM: 5 },
              },
            },
          },
        },
      ],
    });
  }

  return {
    kind: "categoryToolbox",
    contents: categories,
  };
};

export const TURTLE_TOOLBOX: Blockly.utils.toolbox.ToolboxDefinition =
  getTurtleToolbox(15);

export const TURTLE_DARK_THEME = Blockly.Theme.defineTheme("turtleDark", {
  name: "turtleDark",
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
