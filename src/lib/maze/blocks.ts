import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";

let registered = false;

export const registerMazeBlocks = () => {
  if (registered) return;
  registered = true;

  Blockly.defineBlocksWithJsonArray([
    {
      type: "maze_moveForward",
      message0: "move forward",
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Moves the agent one tile forward in the current direction.",
    },
    {
      type: "maze_turn",
      message0: "turn %1",
      args0: [
        {
          type: "field_dropdown",
          name: "DIR",
          options: [
            ["left ↺", "turnLeft"],
            ["right ↻", "turnRight"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Turns the agent 90 degrees left or right.",
    },
    {
      type: "maze_forever",
      message0: "repeat until goal %1 do %2",
      args0: [
        {
          type: "input_dummy",
        },
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      previousStatement: null,
      colour: "#0ea5e9",
      tooltip: "Repeats the enclosed blocks until the goal tile is reached.",
    },
    {
      type: "maze_if",
      message0: "if path %1 %2 do %3",
      args0: [
        {
          type: "field_dropdown",
          name: "DIR",
          options: [
            ["ahead", "isPathForward"],
            ["to the left", "isPathLeft"],
            ["to the right", "isPathRight"],
          ],
        },
        {
          type: "input_dummy",
        },
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#3b82f6",
      tooltip: "Runs the blocks inside if there is a valid path in that direction.",
    },
    {
      type: "maze_ifElse",
      message0: "if path %1 %2 do %3 else %4",
      args0: [
        {
          type: "field_dropdown",
          name: "DIR",
          options: [
            ["ahead", "isPathForward"],
            ["to the left", "isPathLeft"],
            ["to the right", "isPathRight"],
          ],
        },
        {
          type: "input_dummy",
        },
        {
          type: "input_statement",
          name: "DO",
        },
        {
          type: "input_statement",
          name: "ELSE",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#3b82f6",
      tooltip: "Runs the first branch if a path exists, otherwise runs the else branch.",
    },
  ]);

  javascriptGenerator.forBlock["maze_moveForward"] = () => {
    return "await moveForward();\n";
  };

  javascriptGenerator.forBlock["maze_turn"] = (block) => {
    const dir = block.getFieldValue("DIR");
    return `await ${dir}();\n`;
  };

  javascriptGenerator.forBlock["maze_forever"] = (block, generator) => {
    const branch = generator.statementToCode(block, "DO");
    return `while (notDone()) {\n  await tick();\n${branch}}\n`;
  };

  javascriptGenerator.forBlock["maze_if"] = (block, generator) => {
    const dir = block.getFieldValue("DIR");
    const branch = generator.statementToCode(block, "DO");
    return `if (${dir}()) {\n${branch}}\n`;
  };

  javascriptGenerator.forBlock["maze_ifElse"] = (block, generator) => {
    const dir = block.getFieldValue("DIR");
    const branchDo = generator.statementToCode(block, "DO");
    const branchElse = generator.statementToCode(block, "ELSE");
    return `if (${dir}()) {\n${branchDo}} else {\n${branchElse}}\n`;
  };
};

/**
 * Progressive kid-friendly toolbox that reveals only the blocks needed
 * for the current Maze level while keeping flyoutToolbox structure consistent.
 */
export const getMazeToolbox = (
  level: number,
): Blockly.utils.toolbox.ToolboxDefinition => {
  const contents: Blockly.utils.toolbox.FlyoutItemInfo[] = [
    { kind: "block", type: "maze_moveForward" },
  ];

  if (level >= 3) {
    contents.push({
      kind: "block",
      type: "maze_turn",
      fields: { DIR: "turnLeft" },
    });
  }

  if (level >= 2) {
    contents.push({
      kind: "block",
      type: "maze_turn",
      fields: { DIR: "turnRight" },
    });
  }

  if (level >= 5) {
    contents.push({ kind: "block", type: "maze_forever" });
  }

  if (level >= 8) {
    contents.push({ kind: "block", type: "maze_if" });
  }

  if (level >= 11) {
    contents.push({ kind: "block", type: "maze_ifElse" });
  }

  return {
    kind: "flyoutToolbox",
    contents,
  };
};

export const MAZE_TOOLBOX: Blockly.utils.toolbox.ToolboxDefinition =
  getMazeToolbox(15);

export const MAZE_DARK_THEME = Blockly.Theme.defineTheme("mazeDark", {
  name: "mazeDark",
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
