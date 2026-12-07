export type ChefIngredient =
  | "bread"
  | "bun"
  | "butter"
  | "cheese"
  | "egg"
  | "patty"
  | "lettuce"
  | "tomato"
  | "sauce"
  | "noodle";

export type ChefPrepStep = ChefIngredient | "toasted" | "grilled";

export const CHEF_STEP_LABELS: Record<ChefPrepStep, string> = {
  bread: "Bread",
  bun: "Bun",
  butter: "Butter",
  cheese: "Cheese",
  egg: "Egg",
  patty: "Patty",
  lettuce: "Lettuce",
  tomato: "Tomato",
  sauce: "Sauce",
  noodle: "Noodle",
  toasted: "Toasted",
  grilled: "Grilled",
};

export interface ChefOrderTarget {
  id: string;
  label: string;
  kind: "dish" | "bill";
  expectedLayers?: ChefPrepStep[];
  expectedBill?: number;
}

export interface ChefUsageRules {
  minDefinitions?: number;
  minCalls?: number;
  minNestedCalls?: number;
  minParamsUsed?: number;
  minReturnCalls?: number;
}

export interface ChefLevel {
  id: number;
  title: string;
  concept: string;
  description: string;
  hint: string;
  unlockedBlockNote?: string;
  maxBlocks: number | null;
  orders: ChefOrderTarget[];
  usageRules: ChefUsageRules;
  suggestedRecipeNames: string[];
}

export const CHEF_LEVELS: ChefLevel[] = [
  {
    id: 1,
    title: "First Recipe",
    concept: "Define & Call",
    description:
      "Define your own recipe for Buttered Toast (Bread, Toast, Butter, Serve Plate), then call that recipe once so the robot cooks it.",
    hint: "Click '+ New Recipe' and name it 'makeToast'. Put Bread -> Toast -> Butter -> Serve Plate inside it, then snap a 'cook makeToast' block outside in the main flow.",
    unlockedBlockNote:
      "Unlocked: '+ New Recipe', 'cook [recipe]', Kitchen ingredient, toast, and serve blocks",
    maxBlocks: null,
    orders: [
      {
        id: "TKT-101",
        label: "Buttered Toast",
        kind: "dish",
        expectedLayers: ["bread", "toasted", "butter"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 1,
    },
    suggestedRecipeNames: ["makeToast", "prepToast", "cookToast"],
  },
  {
    id: 2,
    title: "Double Order",
    concept: "Reuse 2x",
    description:
      "A customer wants two Cheese Sandwiches (Bread, Cheese, Bread). Define one recipe and call it twice within 8 blocks.",
    hint: "Define 'makeSandwich' (Bread, Cheese, Bread, Serve Plate), then snap two 'cook makeSandwich' blocks outside the recipe.",
    maxBlocks: 8,
    orders: [
      {
        id: "TKT-201",
        label: "Cheese Sandwich #1",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
      {
        id: "TKT-202",
        label: "Cheese Sandwich #2",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 2,
    },
    suggestedRecipeNames: ["makeSandwich", "cheeseMelt", "prepLunch"],
  },
  {
    id: 3,
    title: "Breakfast Rush",
    concept: "Reuse 3x",
    description:
      "Serve three Egg Toasts (Bread, Toast, Egg) during the morning rush using one recipe within 9 blocks.",
    hint: "Define 'eggToast' with Bread, Toast, Egg, and Serve Plate, then call 'cook eggToast' three times.",
    maxBlocks: 9,
    orders: [
      {
        id: "TKT-301",
        label: "Egg Toast #1",
        kind: "dish",
        expectedLayers: ["bread", "toasted", "egg"],
      },
      {
        id: "TKT-302",
        label: "Egg Toast #2",
        kind: "dish",
        expectedLayers: ["bread", "toasted", "egg"],
      },
      {
        id: "TKT-303",
        label: "Egg Toast #3",
        kind: "dish",
        expectedLayers: ["bread", "toasted", "egg"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 3,
    },
    suggestedRecipeNames: ["eggToast", "makeBreakfast", "cookOrder"],
  },
  {
    id: 4,
    title: "Tall Burger",
    concept: "Multi-Step Recipe",
    description:
      "Pack six steps into one recipe (Bun, Patty, Grill, Cheese, Lettuce, Bun, Serve Plate) and call it twice within 11 blocks.",
    hint: "Build the full 6-layer burger inside a single recipe definition, then call it twice in the main sequence.",
    maxBlocks: 11,
    orders: [
      {
        id: "TKT-401",
        label: "Classic Burger #1",
        kind: "dish",
        expectedLayers: ["bun", "patty", "grilled", "cheese", "lettuce", "bun"],
      },
      {
        id: "TKT-402",
        label: "Classic Burger #2",
        kind: "dish",
        expectedLayers: ["bun", "patty", "grilled", "cheese", "lettuce", "bun"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 2,
    },
    suggestedRecipeNames: ["makeBurger", "grillBurger", "classicBurger"],
  },
  {
    id: 5,
    title: "Lunch Trio",
    concept: "Single Definition",
    description:
      "Serve three Garden Salads (Lettuce, Tomato, Cheese, Sauce) using one shared recipe in at most 10 blocks.",
    hint: "Put Lettuce, Tomato, Cheese, Sauce, and Serve Plate inside one recipe, then call it three times.",
    maxBlocks: 10,
    orders: [
      {
        id: "TKT-501",
        label: "Garden Salad #1",
        kind: "dish",
        expectedLayers: ["lettuce", "tomato", "cheese", "sauce"],
      },
      {
        id: "TKT-502",
        label: "Garden Salad #2",
        kind: "dish",
        expectedLayers: ["lettuce", "tomato", "cheese", "sauce"],
      },
      {
        id: "TKT-503",
        label: "Garden Salad #3",
        kind: "dish",
        expectedLayers: ["lettuce", "tomato", "cheese", "sauce"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 3,
    },
    suggestedRecipeNames: ["makeSalad", "tossSalad", "gardenBowl"],
  },
  {
    id: 6,
    title: "Two-Item Menu",
    concept: "Multiple Recipes",
    description:
      "Create two recipes: one for Cheese Sandwich (Bread, Cheese, Bread) and one for Garden Salad (Lettuce, Tomato, Sauce). Serve Sandwich, Salad, then Sandwich.",
    hint: "Create 'makeSandwich' and 'makeSalad' using '+ New Recipe', then call them in exact order: Sandwich -> Salad -> Sandwich.",
    maxBlocks: 14,
    orders: [
      {
        id: "TKT-601",
        label: "Cheese Sandwich",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
      {
        id: "TKT-602",
        label: "Garden Salad",
        kind: "dish",
        expectedLayers: ["lettuce", "tomato", "sauce"],
      },
      {
        id: "TKT-603",
        label: "Cheese Sandwich",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
    ],
    usageRules: {
      minDefinitions: 2,
      minCalls: 3,
    },
    suggestedRecipeNames: ["makeSandwich", "makeSalad", "prepMeal"],
  },
  {
    id: 7,
    title: "Double Decker",
    concept: "Recipe Calls Recipe",
    description:
      "Serve two Double-Decker Burgers (Bun, Patty, Grill, Cheese, Patty, Grill, Cheese, Bun). Create a helper recipe for one grilled cheesy patty and call it twice inside your burger recipe.",
    hint: "Define 'cheesyPatty' (Patty, Grill, Cheese). Then define 'doubleBurger' (Bun -> cook cheesyPatty -> cook cheesyPatty -> Bun -> Serve Plate), and call 'doubleBurger' twice.",
    maxBlocks: 13,
    orders: [
      {
        id: "TKT-701",
        label: "Double Decker #1",
        kind: "dish",
        expectedLayers: [
          "bun",
          "patty",
          "grilled",
          "cheese",
          "patty",
          "grilled",
          "cheese",
          "bun",
        ],
      },
      {
        id: "TKT-702",
        label: "Double Decker #2",
        kind: "dish",
        expectedLayers: [
          "bun",
          "patty",
          "grilled",
          "cheese",
          "patty",
          "grilled",
          "cheese",
          "bun",
        ],
      },
    ],
    usageRules: {
      minDefinitions: 2,
      minCalls: 4,
      minNestedCalls: 1,
    },
    suggestedRecipeNames: ["cheesyPatty", "doubleBurger", "grillLayer"],
  },
  {
    id: 8,
    title: "Family Combo",
    concept: "Composing Meals",
    description:
      "Define 'makeBurger' (Bun, Patty, Grill, Bun, Serve) and 'makeSalad' (Lettuce, Tomato, Sauce, Serve), then compose them inside a third 'serveCombo' recipe called twice.",
    hint: "Define 3 recipes: 'makeBurger', 'makeSalad', and 'serveCombo' (which calls makeBurger then makeSalad). Call 'serveCombo' twice in main.",
    maxBlocks: 17,
    orders: [
      {
        id: "TKT-801",
        label: "Combo 1: Burger",
        kind: "dish",
        expectedLayers: ["bun", "patty", "grilled", "bun"],
      },
      {
        id: "TKT-802",
        label: "Combo 1: Salad",
        kind: "dish",
        expectedLayers: ["lettuce", "tomato", "sauce"],
      },
      {
        id: "TKT-803",
        label: "Combo 2: Burger",
        kind: "dish",
        expectedLayers: ["bun", "patty", "grilled", "bun"],
      },
      {
        id: "TKT-804",
        label: "Combo 2: Salad",
        kind: "dish",
        expectedLayers: ["lettuce", "tomato", "sauce"],
      },
    ],
    usageRules: {
      minDefinitions: 3,
      minCalls: 4,
      minNestedCalls: 2,
    },
    suggestedRecipeNames: ["serveCombo", "makeBurger", "makeSalad"],
  },
  {
    id: 9,
    title: "Custom Filling",
    concept: "1 Parameter",
    description:
      "Create one recipe with an input parameter (like 'filling'). Use 'add layer [input]' inside it, then call your recipe with Cheese, Egg, and Tomato.",
    hint: "In '+ New Recipe', type 'makeSandwich' and Input 1 = 'filling'. Inside it stack Bread, 'add layer [input filling]', Bread, Serve Plate. Call it 3 times with Cheese, Egg, and Tomato.",
    unlockedBlockNote:
      "Unlocked: Input 1 parameter in '+ New Recipe', 'add layer [ ]', and 'ingredient [ ]'",
    maxBlocks: 14,
    orders: [
      {
        id: "TKT-901",
        label: "Cheese Sandwich",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
      {
        id: "TKT-902",
        label: "Egg Sandwich",
        kind: "dish",
        expectedLayers: ["bread", "egg", "bread"],
      },
      {
        id: "TKT-903",
        label: "Tomato Sandwich",
        kind: "dish",
        expectedLayers: ["bread", "tomato", "bread"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 3,
      minParamsUsed: 1,
    },
    suggestedRecipeNames: ["makeSandwich", "customSub", "buildToast"],
  },
  {
    id: 10,
    title: "Patty Stacks",
    concept: "Number Input + Loop",
    description:
      "Create a recipe with a numeric input (like 'layers') and put a 'repeat [layers] times' loop inside to add patties between two buns. Serve 2, 3, and 4 patties.",
    hint: "Create 'makeStack(layers)'. Inside it: add Bun -> repeat [input layers] times (add Patty) -> add Bun -> Serve Plate. Call with 2, 3, and 4.",
    unlockedBlockNote:
      "Unlocked: Loops category ('repeat N times') and number blocks in Math",
    maxBlocks: 14,
    orders: [
      {
        id: "TKT-1001",
        label: "Double Stack (2)",
        kind: "dish",
        expectedLayers: ["bun", "patty", "patty", "bun"],
      },
      {
        id: "TKT-1002",
        label: "Triple Stack (3)",
        kind: "dish",
        expectedLayers: ["bun", "patty", "patty", "patty", "bun"],
      },
      {
        id: "TKT-1003",
        label: "Quad Stack (4)",
        kind: "dish",
        expectedLayers: ["bun", "patty", "patty", "patty", "patty", "bun"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 3,
      minParamsUsed: 1,
    },
    suggestedRecipeNames: ["makeStack", "pattyTower", "burgerStack"],
  },
  {
    id: 11,
    title: "Two-Topping Bowls",
    concept: "2 Parameters",
    description:
      "Create one recipe with two inputs (base and topping), finish each bowl with Sauce, and serve Noodle+Egg, Noodle+Tomato, and Lettuce+Cheese bowls.",
    hint: "In '+ New Recipe', set Input 1 = 'base' and Input 2 = 'topping'. Stack add layer [base], add layer [topping], add Sauce, Serve Plate. Call it 3 times.",
    unlockedBlockNote: "Unlocked: Input 2 parameter in '+ New Recipe'",
    maxBlocks: 18,
    orders: [
      {
        id: "TKT-1101",
        label: "Egg Noodle Bowl",
        kind: "dish",
        expectedLayers: ["noodle", "egg", "sauce"],
      },
      {
        id: "TKT-1102",
        label: "Tomato Noodle Bowl",
        kind: "dish",
        expectedLayers: ["noodle", "tomato", "sauce"],
      },
      {
        id: "TKT-1103",
        label: "Cheese Salad Bowl",
        kind: "dish",
        expectedLayers: ["lettuce", "cheese", "sauce"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 3,
      minParamsUsed: 2,
    },
    suggestedRecipeNames: ["makeBowl", "mixBowl", "buildBowl"],
  },
  {
    id: 12,
    title: "Price Calculator",
    concept: "Return Value",
    description:
      "Each sandwich costs 6 coins. Define a function with 'Returns a number' enabled that computes count x 6, then pass its result into 'serve bill [ ] coins' for orders of 2, 5, and 8.",
    hint: "Toggle 'Returns a number' ON in '+ New Recipe' and name Input 1 = 'count'. Put 'return [input count] x 6' inside, then snap 'result of calcCost' into 'serve bill'.",
    unlockedBlockNote:
      "Unlocked: 'Returns a number' toggle, 'return [ ]', Math operators, and 'serve bill'",
    maxBlocks: 16,
    orders: [
      {
        id: "TKT-1201",
        label: "Order of 2 (12 coins)",
        kind: "bill",
        expectedBill: 12,
      },
      {
        id: "TKT-1202",
        label: "Order of 5 (30 coins)",
        kind: "bill",
        expectedBill: 30,
      },
      {
        id: "TKT-1203",
        label: "Order of 8 (48 coins)",
        kind: "bill",
        expectedBill: 48,
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 3,
      minReturnCalls: 3,
      minParamsUsed: 1,
    },
    suggestedRecipeNames: ["calcCost", "getPrice", "billTotal"],
  },
  {
    id: 13,
    title: "Combo Pricing",
    concept: "Return + 2 Inputs",
    description:
      "Burgers cost 8 coins and salads cost 5 coins. Define a returning function with 2 inputs (burgers, salads) to calculate total coins for (2, 1), (1, 3), and (3, 2).",
    hint: "Enable 'Returns a number' with Input 1 = 'burgers' and Input 2 = 'salads'. Return '([burgers] x 8) + ([salads] x 5)' and pass each result to 'serve bill'.",
    maxBlocks: 24,
    orders: [
      {
        id: "TKT-1301",
        label: "2 Burgers + 1 Salad (21)",
        kind: "bill",
        expectedBill: 21,
      },
      {
        id: "TKT-1302",
        label: "1 Burger + 3 Salads (23)",
        kind: "bill",
        expectedBill: 23,
      },
      {
        id: "TKT-1303",
        label: "3 Burgers + 2 Salads (34)",
        kind: "bill",
        expectedBill: 34,
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 3,
      minReturnCalls: 3,
      minParamsUsed: 2,
    },
    suggestedRecipeNames: ["comboCost", "calcCombo", "orderBill"],
  },
  {
    id: 14,
    title: "Catering Batch",
    concept: "Loops + Functions",
    description:
      "A party ordered 4 Cheese Sandwiches followed by 3 Egg Sandwiches. Use a parameterized recipe combined with repeat loops to serve all 7 plates within 18 blocks.",
    hint: "Define 'makeSandwich(filling)' (Bread, add layer [filling], Bread, Serve Plate). In main: repeat 4 times cook makeSandwich(Cheese), then repeat 3 times cook makeSandwich(Egg).",
    maxBlocks: 18,
    orders: [
      {
        id: "TKT-1401",
        label: "Cheese #1",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
      {
        id: "TKT-1402",
        label: "Cheese #2",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
      {
        id: "TKT-1403",
        label: "Cheese #3",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
      {
        id: "TKT-1404",
        label: "Cheese #4",
        kind: "dish",
        expectedLayers: ["bread", "cheese", "bread"],
      },
      {
        id: "TKT-1405",
        label: "Egg #1",
        kind: "dish",
        expectedLayers: ["bread", "egg", "bread"],
      },
      {
        id: "TKT-1406",
        label: "Egg #2",
        kind: "dish",
        expectedLayers: ["bread", "egg", "bread"],
      },
      {
        id: "TKT-1407",
        label: "Egg #3",
        kind: "dish",
        expectedLayers: ["bread", "egg", "bread"],
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 7,
      minParamsUsed: 1,
    },
    suggestedRecipeNames: ["makeSandwich", "caterPlate", "prepSub"],
  },
  {
    id: 15,
    title: "Head Chef Discount",
    concept: "Functions + If/Else",
    description:
      "Define 'finalPrice(plates, price)'. If (plates x price) is greater than 30 coins, apply a 5-coin group discount and return (plates x price) - 5; otherwise return (plates x price). Serve bills for (2,10), (4,10), (3,10), and (5,8).",
    hint: "Inside a returning function with 'plates' and 'price', check 'if ([plates] x [price]) > 30' -> 'return ([plates] x [price]) - 5', else 'return [plates] x [price]'.",
    unlockedBlockNote: "Unlocked: Logic category ('if / else' and '>')",
    maxBlocks: null,
    orders: [
      {
        id: "TKT-1501",
        label: "2 x 10 = 20 coins",
        kind: "bill",
        expectedBill: 20,
      },
      {
        id: "TKT-1502",
        label: "4 x 10 - 5 = 35 coins",
        kind: "bill",
        expectedBill: 35,
      },
      {
        id: "TKT-1503",
        label: "3 x 10 = 30 coins",
        kind: "bill",
        expectedBill: 30,
      },
      {
        id: "TKT-1504",
        label: "5 x 8 - 5 = 35 coins",
        kind: "bill",
        expectedBill: 35,
      },
    ],
    usageRules: {
      minDefinitions: 1,
      minCalls: 4,
      minReturnCalls: 4,
      minParamsUsed: 2,
    },
    suggestedRecipeNames: ["finalPrice", "discountBill", "calcTotal"],
  },
];
