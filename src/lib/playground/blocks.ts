import * as Blockly from "blockly";

export const PLAYGROUND_DARK_THEME = Blockly.Theme.defineTheme(
  "playgroundDark",
  {
    name: "playgroundDark",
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
  },
);

export const PLAYGROUND_TOOLBOX: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: "categoryToolbox",
  contents: [
    {
      kind: "category",
      name: "Logic",
      colour: "#3b82f6",
      contents: [
        { kind: "block", type: "controls_if" },
        { kind: "block", type: "logic_compare" },
        { kind: "block", type: "logic_operation" },
        { kind: "block", type: "logic_boolean" },
      ],
    },
    {
      kind: "category",
      name: "Loops",
      colour: "#0ea5e9",
      contents: [
        { kind: "block", type: "controls_repeat_ext" },
        { kind: "block", type: "controls_whileUntil" },
      ],
    },
    {
      kind: "category",
      name: "Math",
      colour: "#6366f1",
      contents: [
        {
          kind: "block",
          type: "math_number",
          fields: {
            NUM: 5,
          },
        },
        { kind: "block", type: "math_arithmetic" },
      ],
    },
    {
      kind: "category",
      name: "Text",
      colour: "#10b981",
      contents: [
        { kind: "block", type: "text" },
        { kind: "block", type: "text_print" },
      ],
    },
  ],
};
