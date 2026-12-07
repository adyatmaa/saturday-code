import * as Blockly from "blockly";
import {
  JavascriptGenerator,
  javascriptGenerator,
  Order,
} from "blockly/javascript";
import { type ChefIngredient } from "./levels";

export const CHEF_INGREDIENT_OPTIONS: [string, ChefIngredient][] = [
  ["Bread", "bread"],
  ["Bun", "bun"],
  ["Butter", "butter"],
  ["Cheese", "cheese"],
  ["Egg", "egg"],
  ["Patty", "patty"],
  ["Lettuce", "lettuce"],
  ["Tomato", "tomato"],
  ["Sauce", "sauce"],
  ["Noodle", "noodle"],
];

export const CHEF_COOK_OPTIONS: [string, "toasted" | "grilled"][] = [
  ["toast", "toasted"],
  ["grill", "grilled"],
];

export interface ChefRecipeSummary {
  name: string;
  params: string[];
  returnsValue: boolean;
}

const DEF_BLOCK_TYPES = new Set([
  "chef_def_0",
  "chef_def_1",
  "chef_def_2",
  "chef_def_ret_1",
  "chef_def_ret_2",
]);

/**
 * Isolated JS generator for Robot Chef Kitchen so custom recipe and return
 * code never modifies the global javascriptGenerator used by Playground.
 */
export const chefGenerator = new JavascriptGenerator("ChefJS");
Object.assign(chefGenerator.forBlock, javascriptGenerator.forBlock);
chefGenerator.finish = (code: string) => code;

let registered = false;

export const registerChefBlocks = () => {
  if (registered) return;
  registered = true;

  Blockly.defineBlocksWithJsonArray([
    {
      type: "chef_add_ingredient",
      message0: "add %1",
      args0: [
        {
          type: "field_dropdown",
          name: "INGREDIENT",
          options: CHEF_INGREDIENT_OPTIONS,
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Places an ingredient onto the active prep plate.",
    },
    {
      type: "chef_add_layer",
      message0: "add layer %1",
      args0: [
        {
          type: "input_value",
          name: "LAYER",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Adds a food ingredient or recipe input parameter onto the plate.",
    },
    {
      type: "chef_ingredient_value",
      message0: "ingredient %1",
      args0: [
        {
          type: "field_dropdown",
          name: "INGREDIENT",
          options: CHEF_INGREDIENT_OPTIONS,
        },
      ],
      output: "Ingredient",
      colour: "#f59e0b",
      tooltip: "An ingredient value to pass into a recipe parameter.",
    },
    {
      type: "chef_cook_action",
      message0: "%1 plate",
      args0: [
        {
          type: "field_dropdown",
          name: "ACTION",
          options: CHEF_COOK_OPTIONS,
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#f97316",
      tooltip: "Applies heat (toast or grill) to the current plate.",
    },
    {
      type: "chef_serve_plate",
      message0: "serve plate",
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Sends the finished plate to the Serving Counter.",
    },
    {
      type: "chef_serve_bill",
      message0: "serve bill %1 coins",
      args0: [
        {
          type: "input_value",
          name: "AMOUNT",
          check: "Number",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#10b981",
      tooltip: "Rings up the calculated coin amount on the serving counter.",
    },
    {
      type: "chef_repeat",
      message0: "repeat %1 times",
      args0: [
        {
          type: "input_value",
          name: "TIMES",
          check: "Number",
        },
      ],
      message1: "do %1",
      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#0ea5e9",
      tooltip: "Repeats the enclosed kitchen blocks a fixed number of times.",
    },
    {
      type: "chef_def_0",
      message0: "define recipe %1",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "makeToast",
        },
      ],
      message1: "do %1",
      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      colour: "#a855f7",
      tooltip: "Defines a reusable recipe. Call it from another block to run it.",
    },
    {
      type: "chef_def_1",
      message0: "define recipe %1 ( %2 )",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "makeSandwich",
        },
        {
          type: "field_label_serializable",
          name: "P1",
          text: "filling",
        },
      ],
      message1: "do %1",
      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      inputsInline: true,
      colour: "#a855f7",
      tooltip: "Defines a recipe with one input parameter.",
    },
    {
      type: "chef_def_2",
      message0: "define recipe %1 ( %2 , %3 )",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "makeBowl",
        },
        {
          type: "field_label_serializable",
          name: "P1",
          text: "base",
        },
        {
          type: "field_label_serializable",
          name: "P2",
          text: "topping",
        },
      ],
      message1: "do %1",
      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      inputsInline: true,
      colour: "#a855f7",
      tooltip: "Defines a recipe with two input parameters.",
    },
    {
      type: "chef_def_ret_1",
      message0: "define function %1 ( %2 ) -> number",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "calcCost",
        },
        {
          type: "field_label_serializable",
          name: "P1",
          text: "count",
        },
      ],
      message1: "do %1",
      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      inputsInline: true,
      colour: "#9333ea",
      tooltip: "Defines a function that takes 1 input and returns a number.",
    },
    {
      type: "chef_def_ret_2",
      message0: "define function %1 ( %2 , %3 ) -> number",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "comboCost",
        },
        {
          type: "field_label_serializable",
          name: "P1",
          text: "burgers",
        },
        {
          type: "field_label_serializable",
          name: "P2",
          text: "salads",
        },
      ],
      message1: "do %1",
      args1: [
        {
          type: "input_statement",
          name: "DO",
        },
      ],
      inputsInline: true,
      colour: "#9333ea",
      tooltip: "Defines a function that takes 2 inputs and returns a number.",
    },
    {
      type: "chef_call_0",
      message0: "cook %1",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "makeToast",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: "#a855f7",
      tooltip: "Runs the steps inside the named recipe.",
    },
    {
      type: "chef_call_1",
      message0: "cook %1 with %2",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "makeSandwich",
        },
        {
          type: "input_value",
          name: "ARG1",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#a855f7",
      tooltip: "Runs the recipe passing 1 argument value.",
    },
    {
      type: "chef_call_2",
      message0: "cook %1 with %2 and %3",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "makeBowl",
        },
        {
          type: "input_value",
          name: "ARG1",
        },
        {
          type: "input_value",
          name: "ARG2",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: "#a855f7",
      tooltip: "Runs the recipe passing 2 argument values.",
    },
    {
      type: "chef_call_ret_1",
      message0: "result of %1 ( %2 )",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "calcCost",
        },
        {
          type: "input_value",
          name: "ARG1",
          check: "Number",
        },
      ],
      inputsInline: true,
      output: "Number",
      colour: "#9333ea",
      tooltip: "Calls a returning function with 1 input and uses its result.",
    },
    {
      type: "chef_call_ret_2",
      message0: "result of %1 ( %2 , %3 )",
      args0: [
        {
          type: "field_label_serializable",
          name: "NAME",
          text: "comboCost",
        },
        {
          type: "input_value",
          name: "ARG1",
          check: "Number",
        },
        {
          type: "input_value",
          name: "ARG2",
          check: "Number",
        },
      ],
      inputsInline: true,
      output: "Number",
      colour: "#9333ea",
      tooltip: "Calls a returning function with 2 inputs and uses its result.",
    },
    {
      type: "chef_param",
      message0: "input %1",
      args0: [
        {
          type: "field_label_serializable",
          name: "PARAM",
          text: "filling",
        },
      ],
      output: null,
      colour: "#c084fc",
      tooltip: "Reads the input parameter value inside a recipe function.",
    },
    {
      type: "chef_return",
      message0: "return %1",
      args0: [
        {
          type: "input_value",
          name: "VALUE",
          check: "Number",
        },
      ],
      inputsInline: true,
      previousStatement: null,
      colour: "#9333ea",
      tooltip: "Sends a number back from a returning function.",
    },
  ]);

  chefGenerator.forBlock["chef_add_ingredient"] = (block) => {
    const ing = block.getFieldValue("INGREDIENT") || "bread";
    return `await addLayer(${JSON.stringify(ing)});\n`;
  };

  chefGenerator.forBlock["chef_add_layer"] = (block, generator) => {
    const val = generator.valueToCode(block, "LAYER", Order.NONE) || '"bread"';
    return `await addLayer(${val});\n`;
  };

  chefGenerator.forBlock["chef_ingredient_value"] = (block) => {
    const ing = block.getFieldValue("INGREDIENT") || "cheese";
    return [JSON.stringify(ing), Order.ATOMIC];
  };

  chefGenerator.forBlock["chef_cook_action"] = (block) => {
    const action = block.getFieldValue("ACTION") || "toasted";
    return `await cookPlate(${JSON.stringify(action)});\n`;
  };

  chefGenerator.forBlock["chef_serve_plate"] = () => {
    return "await servePlate();\n";
  };

  chefGenerator.forBlock["chef_serve_bill"] = (block, generator) => {
    const amount = generator.valueToCode(block, "AMOUNT", Order.NONE) || "0";
    return `await serveBill(${amount});\n`;
  };

  chefGenerator.forBlock["chef_repeat"] = (block, generator) => {
    const times = generator.valueToCode(block, "TIMES", Order.NONE) || "0";
    const branch = generator.statementToCode(block, "DO");
    const safeId = block.id.replace(/[^a-zA-Z0-9_]/g, "_");
    const countVar = `__n_${safeId}`;
    const indexVar = `__i_${safeId}`;
    return (
      `const ${countVar} = Math.max(0, Math.min(25, Math.floor(Number(${times}) || 0)));\n` +
      `for (let ${indexVar} = 0; ${indexVar} < ${countVar}; ${indexVar}++) {\n` +
      `  await tick();\n` +
      `${branch}` +
      `}\n`
    );
  };

  const makeDefGen =
    (paramFields: string[], returnsValue: boolean) =>
    (block: Blockly.Block, generator: JavascriptGenerator) => {
      const name = String(block.getFieldValue("NAME") || "recipe");
      const params = paramFields.map((field) =>
        String(block.getFieldValue(field) || field),
      );
      const branch = generator.statementToCode(block, "DO");
      return `defineRecipe(${JSON.stringify(name)}, ${JSON.stringify(params)}, ${returnsValue}, async () => {\n${branch}});\n`;
    };

  chefGenerator.forBlock["chef_def_0"] = makeDefGen([], false);
  chefGenerator.forBlock["chef_def_1"] = makeDefGen(["P1"], false);
  chefGenerator.forBlock["chef_def_2"] = makeDefGen(["P1", "P2"], false);
  chefGenerator.forBlock["chef_def_ret_1"] = makeDefGen(["P1"], true);
  chefGenerator.forBlock["chef_def_ret_2"] = makeDefGen(["P1", "P2"], true);

  chefGenerator.forBlock["chef_call_0"] = (block) => {
    const name = String(block.getFieldValue("NAME") || "recipe");
    return `await callRecipe(${JSON.stringify(name)}, []);\n`;
  };

  chefGenerator.forBlock["chef_call_1"] = (block, generator) => {
    const name = String(block.getFieldValue("NAME") || "recipe");
    const arg1 = generator.valueToCode(block, "ARG1", Order.NONE) || "0";
    return `await callRecipe(${JSON.stringify(name)}, [${arg1}]);\n`;
  };

  chefGenerator.forBlock["chef_call_2"] = (block, generator) => {
    const name = String(block.getFieldValue("NAME") || "recipe");
    const arg1 = generator.valueToCode(block, "ARG1", Order.NONE) || "0";
    const arg2 = generator.valueToCode(block, "ARG2", Order.NONE) || "0";
    return `await callRecipe(${JSON.stringify(name)}, [${arg1}, ${arg2}]);\n`;
  };

  chefGenerator.forBlock["chef_call_ret_1"] = (block, generator) => {
    const name = String(block.getFieldValue("NAME") || "calcCost");
    const arg1 = generator.valueToCode(block, "ARG1", Order.NONE) || "0";
    return [
      `(await callValueFn(${JSON.stringify(name)}, [${arg1}]))`,
      Order.ATOMIC,
    ];
  };

  chefGenerator.forBlock["chef_call_ret_2"] = (block, generator) => {
    const name = String(block.getFieldValue("NAME") || "comboCost");
    const arg1 = generator.valueToCode(block, "ARG1", Order.NONE) || "0";
    const arg2 = generator.valueToCode(block, "ARG2", Order.NONE) || "0";
    return [
      `(await callValueFn(${JSON.stringify(name)}, [${arg1}, ${arg2}]))`,
      Order.ATOMIC,
    ];
  };

  chefGenerator.forBlock["chef_param"] = (block) => {
    const paramName = String(block.getFieldValue("PARAM") || "filling");
    return [`getParam(${JSON.stringify(paramName)})`, Order.FUNCTION_CALL];
  };

  chefGenerator.forBlock["chef_return"] = (block, generator) => {
    const val = generator.valueToCode(block, "VALUE", Order.NONE) || "0";
    return `return await recordReturn(${val});\n`;
  };
};

/**
 * Extracts all custom recipe definitions currently placed on the workspace.
 */
export const getWorkspaceRecipes = (
  workspace: Blockly.Workspace,
): ChefRecipeSummary[] => {
  const recipes: ChefRecipeSummary[] = [];
  const seen = new Set<string>();

  for (const block of workspace.getAllBlocks(false)) {
    if (!DEF_BLOCK_TYPES.has(block.type)) continue;
    const name = String(block.getFieldValue("NAME") || "").trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());

    const params: string[] = [];
    if (
      block.type === "chef_def_1" ||
      block.type === "chef_def_2" ||
      block.type === "chef_def_ret_1" ||
      block.type === "chef_def_ret_2"
    ) {
      const p1 = String(block.getFieldValue("P1") || "").trim();
      if (p1) params.push(p1);
    }
    if (block.type === "chef_def_2" || block.type === "chef_def_ret_2") {
      const p2 = String(block.getFieldValue("P2") || "").trim();
      if (p2) params.push(p2);
    }

    recipes.push({
      name,
      params,
      returnsValue:
        block.type === "chef_def_ret_1" || block.type === "chef_def_ret_2",
    });
  }

  return recipes;
};

/**
 * Generates ChefJS code by hoisting all recipe definition blocks before
 * main-routine statement stacks, regardless of canvas position.
 */
export const generateChefCode = (workspace: Blockly.Workspace): string => {
  chefGenerator.init(workspace);
  const topBlocks = workspace.getTopBlocks(true);
  const defs: string[] = [];
  const main: string[] = [];

  for (const block of topBlocks) {
    if (!block.isEnabled()) continue;
    const blockCode = chefGenerator.blockToCode(block);
    const codeStr = Array.isArray(blockCode) ? blockCode[0] : blockCode;
    if (!codeStr) continue;
    if (DEF_BLOCK_TYPES.has(block.type)) {
      defs.push(codeStr);
    } else if (!block.outputConnection) {
      main.push(codeStr);
    }
  }

  return chefGenerator.finish(defs.concat(main).join("")).trim();
};

const makeShadowArg = (useNumberShadow: boolean) =>
  useNumberShadow
    ? {
        shadow: {
          type: "math_number",
          fields: { NUM: 2 },
        },
      }
    : {
        shadow: {
          type: "chef_ingredient_value",
          fields: { INGREDIENT: "cheese" },
        },
      };

/**
 * Dynamic flyout builder for the Recipes category, surfacing custom recipe call
 * blocks, parameter pills, and the return block (from L12+).
 */
export const buildChefRecipesFlyout = (
  workspace: Blockly.WorkspaceSvg,
  level: number,
): Blockly.utils.toolbox.FlyoutItemInfoArray => {
  const contents: Blockly.utils.toolbox.FlyoutItemInfoArray = [
    {
      kind: "button",
      text: "Create recipe...",
      callbackkey: "CREATE_CHEF_RECIPE",
    },
  ];

  if (level >= 12) {
    contents.push({
      kind: "block",
      type: "chef_return",
      inputs: {
        VALUE: {
          shadow: {
            type: "math_number",
            fields: { NUM: 0 },
          },
        },
      },
    });
  }

  const recipes = getWorkspaceRecipes(workspace);
  if (recipes.length === 0) {
    contents.push({
      kind: "label",
      text: "Create a recipe to start!",
    });
    return contents;
  }

  const useNumberShadow = level === 10 || level >= 12 && level !== 14;
  const paramNames: string[] = [];

  for (const recipe of recipes) {
    if (recipe.returnsValue) {
      if (recipe.params.length >= 2) {
        contents.push({
          kind: "block",
          type: "chef_call_ret_2",
          fields: { NAME: recipe.name },
          inputs: {
            ARG1: makeShadowArg(true),
            ARG2: makeShadowArg(true),
          },
        });
      } else {
        contents.push({
          kind: "block",
          type: "chef_call_ret_1",
          fields: { NAME: recipe.name },
          inputs: {
            ARG1: makeShadowArg(true),
          },
        });
      }
    } else if (recipe.params.length === 0) {
      contents.push({
        kind: "block",
        type: "chef_call_0",
        fields: { NAME: recipe.name },
      });
    } else if (recipe.params.length === 1) {
      contents.push({
        kind: "block",
        type: "chef_call_1",
        fields: { NAME: recipe.name },
        inputs: {
          ARG1: makeShadowArg(useNumberShadow),
        },
      });
    } else {
      contents.push({
        kind: "block",
        type: "chef_call_2",
        fields: { NAME: recipe.name },
        inputs: {
          ARG1: makeShadowArg(useNumberShadow),
          ARG2: makeShadowArg(useNumberShadow),
        },
      });
    }

    for (const param of recipe.params) {
      if (!paramNames.includes(param)) {
        paramNames.push(param);
      }
    }
  }

  for (const param of paramNames) {
    contents.push({
      kind: "block",
      type: "chef_param",
      fields: { PARAM: param },
    });
  }

  return contents;
};

/**
 * Progressive kid-friendly toolbox revealing kitchen, loop, math, and logic blocks
 * gradually across L01-L15. Always keeps kind: "categoryToolbox".
 */
export const getChefToolbox = (
  level: number,
): Blockly.utils.toolbox.ToolboxDefinition => {
  const isBillLevel = level === 12 || level === 13 || level === 15;
  const kitchenBlocks: Blockly.utils.toolbox.BlockInfo[] = [];

  if (isBillLevel) {
    kitchenBlocks.push({
      kind: "block",
      type: "chef_serve_bill",
      inputs: {
        AMOUNT: {
          shadow: {
            type: "math_number",
            fields: { NUM: 0 },
          },
        },
      },
    });
  } else {
    kitchenBlocks.push({
      kind: "block",
      type: "chef_add_ingredient",
      fields: { INGREDIENT: level === 4 || level === 7 || level === 8 ? "bun" : "bread" },
    });

    if (level === 9 || level === 11 || level === 14) {
      kitchenBlocks.push(
        {
          kind: "block",
          type: "chef_add_layer",
        },
        {
          kind: "block",
          type: "chef_ingredient_value",
          fields: { INGREDIENT: "cheese" },
        },
      );
    }

    if (
      level === 1 ||
      level === 3 ||
      level === 4 ||
      level === 7 ||
      level === 8
    ) {
      kitchenBlocks.push({
        kind: "block",
        type: "chef_cook_action",
        fields: {
          ACTION: level === 4 || level === 7 || level === 8 ? "grilled" : "toasted",
        },
      });
    }

    kitchenBlocks.push({
      kind: "block",
      type: "chef_serve_plate",
    });
  }

  const categories: Blockly.utils.toolbox.ToolboxItemInfo[] = [
    {
      kind: "category",
      name: "Recipes",
      colour: "#a855f7",
      custom: "CHEF_RECIPES",
    },
    {
      kind: "category",
      name: "Kitchen",
      colour: "#10b981",
      contents: kitchenBlocks,
    },
  ];

  if (level === 10 || level === 14) {
    categories.push({
      kind: "category",
      name: "Loops",
      colour: "#0ea5e9",
      contents: [
        {
          kind: "block",
          type: "chef_repeat",
          inputs: {
            TIMES: {
              shadow: {
                type: "math_number",
                fields: { NUM: 3 },
              },
            },
          },
        },
      ],
    });
  }

  if (level >= 10 && level !== 11) {
    const mathBlocks: Blockly.utils.toolbox.BlockInfo[] = [
      {
        kind: "block",
        type: "math_number",
        fields: { NUM: level === 12 ? 6 : level === 15 ? 30 : 2 },
      },
    ];

    if (level >= 12 && level !== 14) {
      mathBlocks.push({
        kind: "block",
        type: "math_arithmetic",
        fields: { OP: "MULTIPLY" },
      });
    }

    categories.push({
      kind: "category",
      name: "Math",
      colour: "#6366f1",
      contents: mathBlocks,
    });
  }

  if (level === 15) {
    categories.push({
      kind: "category",
      name: "Logic",
      colour: "#3b82f6",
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

export const CHEF_DARK_THEME = Blockly.Theme.defineTheme("chefDark", {
  name: "chefDark",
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
