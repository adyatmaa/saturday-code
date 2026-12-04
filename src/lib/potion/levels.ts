export type PotionDispenserId = "A" | "B";
export type PotionFlaskId = "A" | "B";

export interface PotionOrderCase {
  id: string;
  label: string;
  inputs: Partial<Record<PotionDispenserId, number>>;
  expectedFlasks: Partial<Record<PotionFlaskId, number>>;
}

export interface PotionUsageRules {
  minVariablesUsed?: number;
  minWrites?: number;
  minReads?: number;
  minOverwrites?: number;
  minChanges?: number;
  minUpdates?: number;
}

export interface PotionLevel {
  id: number;
  title: string;
  concept: string;
  description: string;
  hint: string;
  unlockedBlockNote?: string;
  activeDispensers: PotionDispenserId[];
  requiredFlasks: PotionFlaskId[];
  orders: PotionOrderCase[];
  usageRules: PotionUsageRules;
}

export const POTION_LEVELS: PotionLevel[] = [
  {
    id: 1,
    title: "First Potion",
    concept: "Create & Store",
    description:
      "Create your own custom variable beaker, store 30 ml in it using 'set', and pour that variable into Flask A.",
    hint: "Click '+ New Variable' (or open Variables and click 'Create variable...') and name it something like 'potion'. Snap 'set [potion] to 30', then attach 'pour [potion] into Flask A'.",
    unlockedBlockNote:
      "Unlocked: '+ New Variable' button, 'set [var] to', variable getter, and 'pour into Flask A'",
    activeDispensers: [],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-101",
        label: "Starter Order",
        inputs: {},
        expectedFlasks: { A: 30 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
    },
  },
  {
    id: 2,
    title: "Bigger Measure",
    concept: "Store & Read",
    description:
      "Create a variable beaker for this new customer order, store 75 ml in it, and pour it into Flask A.",
    hint: "Use '+ New Variable' to name a beaker, set its value to 75, then drag its oval block into 'pour [ ] into Flask A'.",
    activeDispensers: [],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-102",
        label: "Single Flask 75 ml",
        inputs: {},
        expectedFlasks: { A: 75 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
    },
  },
  {
    id: 3,
    title: "Two Ingredients",
    concept: "Multiple Variables",
    description:
      "Create two different variable beakers. Store 20 ml in the first and 45 ml in the second, then pour them into Flask A and Flask B.",
    hint: "Create two variables (for example 'berry' and 'mint'). Set berry = 20 and pour it into Flask A, then set mint = 45 and pour it into Flask B.",
    unlockedBlockNote: "Unlocked: 'pour [ ] into Flask B' in Lab Bench",
    activeDispensers: [],
    requiredFlasks: ["A", "B"],
    orders: [
      {
        id: "ORD-103",
        label: "Dual Order (20 ml / 45 ml)",
        inputs: {},
        expectedFlasks: { A: 20, B: 45 },
      },
    ],
    usageRules: {
      minVariablesUsed: 2,
      minWrites: 2,
      minReads: 2,
    },
  },
  {
    id: 4,
    title: "Fresh Refill",
    concept: "Overwriting",
    description:
      "Variables can hold a new value later. Set a variable to 20 ml first, overwrite the same variable with 60 ml, and then pour it into Flask A.",
    hint: "Use one variable twice with 'set': first set it to 20, then set the exact same variable to 60. Only after overwriting, pour it into Flask A.",
    activeDispensers: [],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-104",
        label: "Refill to 60 ml",
        inputs: {},
        expectedFlasks: { A: 60 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 2,
      minReads: 1,
      minOverwrites: 1,
    },
  },
  {
    id: 5,
    title: "Top It Up",
    concept: "Change By (+)",
    description:
      "Start a variable at 25 ml, use 'change [var] by' to add 15 ml on top of what is inside, and pour all 40 ml into Flask A.",
    hint: "Set your variable to 25, snap 'change [var] by 15' underneath, and then pour your variable into Flask A.",
    unlockedBlockNote: "Unlocked: 'change [var] by' inside Variables",
    activeDispensers: [],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-105",
        label: "25 + 15 = 40 ml",
        inputs: {},
        expectedFlasks: { A: 40 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
      minChanges: 1,
    },
  },
  {
    id: 6,
    title: "Careful Pour Out",
    concept: "Change By (-)",
    description:
      "Start a variable at 50 ml, reduce it by 12 ml using 'change [var] by -12', and pour the remaining 38 ml into Flask A.",
    hint: "Set your variable to 50, then use 'change [var] by -12' (negative numbers subtract from a variable) before pouring into Flask A.",
    activeDispensers: [],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-106",
        label: "50 - 12 = 38 ml",
        inputs: {},
        expectedFlasks: { A: 38 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
      minChanges: 1,
    },
  },
  {
    id: 7,
    title: "Three-Step Brew",
    concept: "Chained Updates",
    description:
      "Follow a three-step recipe on one variable: start at 10 ml, change it by +25 ml, then change it by -5 ml, and pour the result into Flask A.",
    hint: "Chain: set your variable to 10 -> change by 25 (now 35) -> change by -5 (now 30) -> pour into Flask A.",
    activeDispensers: [],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-107",
        label: "10 + 25 - 5 = 30 ml",
        inputs: {},
        expectedFlasks: { A: 30 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
      minChanges: 2,
    },
  },
  {
    id: 8,
    title: "Echo Dispenser",
    concept: "Dynamic Input A",
    description:
      "Customers now send three different orders! Read Dispenser A into a variable, then pour your variable into Flask A so one program handles every order.",
    hint: "Snap 'set [var] to [read Dispenser A]', then 'pour [var] into Flask A'. Do not type 15 or 40 directly because Dispenser A changes on every order!",
    unlockedBlockNote: "Unlocked: 'read Dispenser A' in Lab Bench",
    activeDispensers: ["A"],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-108-1",
        label: "Order 1 (15 ml)",
        inputs: { A: 15 },
        expectedFlasks: { A: 15 },
      },
      {
        id: "ORD-108-2",
        label: "Order 2 (40 ml)",
        inputs: { A: 40 },
        expectedFlasks: { A: 40 },
      },
      {
        id: "ORD-108-3",
        label: "Order 3 (65 ml)",
        inputs: { A: 65 },
        expectedFlasks: { A: 65 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
    },
  },
  {
    id: 9,
    title: "Add a Boost",
    concept: "Variable + Math",
    description:
      "Read Dispenser A into a variable, add a 10 ml boost using Math blocks (or 'change by 10'), and pour the boosted amount into Flask A.",
    hint: "Either use 'set [var] to [read Dispenser A] + [10]' or read into [var] first and then 'change [var] by 10'.",
    unlockedBlockNote: "Unlocked: Math operator (+, -, *) in Math",
    activeDispensers: ["A"],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-109-1",
        label: "10 + 10 = 20 ml",
        inputs: { A: 10 },
        expectedFlasks: { A: 20 },
      },
      {
        id: "ORD-109-2",
        label: "25 + 10 = 35 ml",
        inputs: { A: 25 },
        expectedFlasks: { A: 35 },
      },
      {
        id: "ORD-109-3",
        label: "50 + 10 = 60 ml",
        inputs: { A: 50 },
        expectedFlasks: { A: 60 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
    },
  },
  {
    id: 10,
    title: "Double Recipe",
    concept: "Multiplication",
    description:
      "Read Dispenser A into a variable, double its value using multiplication (x 2), and pour the doubled batch into Flask A.",
    hint: "Store 'read Dispenser A' in a variable, then pour '[var] x 2' (or update the variable with 'set [var] to [var] x 2' before pouring).",
    activeDispensers: ["A"],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-110-1",
        label: "Double 12 = 24 ml",
        inputs: { A: 12 },
        expectedFlasks: { A: 24 },
      },
      {
        id: "ORD-110-2",
        label: "Double 30 = 60 ml",
        inputs: { A: 30 },
        expectedFlasks: { A: 60 },
      },
      {
        id: "ORD-110-3",
        label: "Double 45 = 90 ml",
        inputs: { A: 45 },
        expectedFlasks: { A: 90 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 1,
    },
  },
  {
    id: 11,
    title: "Mix Two Dispensers",
    concept: "Two Inputs + Sum",
    description:
      "Read Dispenser A into one variable and Dispenser B into a second variable, then pour their combined total into Flask A.",
    hint: "Store Dispenser A in cupA and Dispenser B in cupB. You can pour '[cupA] + [cupB]' directly or store their sum in a 'total' variable first!",
    unlockedBlockNote: "Unlocked: 'read Dispenser B' in Lab Bench",
    activeDispensers: ["A", "B"],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-111-1",
        label: "10 + 15 = 25 ml",
        inputs: { A: 10, B: 15 },
        expectedFlasks: { A: 25 },
      },
      {
        id: "ORD-111-2",
        label: "30 + 20 = 50 ml",
        inputs: { A: 30, B: 20 },
        expectedFlasks: { A: 50 },
      },
      {
        id: "ORD-111-3",
        label: "12 + 48 = 60 ml",
        inputs: { A: 12, B: 48 },
        expectedFlasks: { A: 60 },
      },
    ],
    usageRules: {
      minVariablesUsed: 2,
      minWrites: 2,
      minReads: 2,
    },
  },
  {
    id: 12,
    title: "Safe Copy",
    concept: "Independent Snapshots",
    description:
      "Read Dispenser A into a first variable, copy it into a second variable, then add 20 ml to the first variable. Pour the boosted first variable into Flask A and the untouched copy into Flask B.",
    hint: "Copying a value ('set copy to [original]') makes an independent snapshot. When you change 'original' by 20, 'copy' keeps the starting Dispenser A amount!",
    activeDispensers: ["A"],
    requiredFlasks: ["A", "B"],
    orders: [
      {
        id: "ORD-112-1",
        label: "A:15 -> (35 / 15)",
        inputs: { A: 15 },
        expectedFlasks: { A: 35, B: 15 },
      },
      {
        id: "ORD-112-2",
        label: "A:40 -> (60 / 40)",
        inputs: { A: 40 },
        expectedFlasks: { A: 60, B: 40 },
      },
      {
        id: "ORD-112-3",
        label: "A:55 -> (75 / 55)",
        inputs: { A: 55 },
        expectedFlasks: { A: 75, B: 55 },
      },
    ],
    usageRules: {
      minVariablesUsed: 2,
      minWrites: 2,
      minReads: 2,
    },
  },
  {
    id: 13,
    title: "The Potion Swap",
    concept: "Classic Temp Swap",
    description:
      "Read Dispenser A and Dispenser B into two variables, swap the values inside those two variables using a 3rd temporary beaker, and then pour the first into Flask A and the second into Flask B.",
    hint: "If you have cupA, cupB, and temp: (1) set temp to [cupA], (2) set cupA to [cupB], (3) set cupB to [temp]. Then pour cupA into Flask A and cupB into Flask B!",
    activeDispensers: ["A", "B"],
    requiredFlasks: ["A", "B"],
    orders: [
      {
        id: "ORD-113-1",
        label: "Swap (20, 55)",
        inputs: { A: 20, B: 55 },
        expectedFlasks: { A: 55, B: 20 },
      },
      {
        id: "ORD-113-2",
        label: "Swap (60, 15)",
        inputs: { A: 60, B: 15 },
        expectedFlasks: { A: 15, B: 60 },
      },
      {
        id: "ORD-113-3",
        label: "Swap (35, 80)",
        inputs: { A: 35, B: 80 },
        expectedFlasks: { A: 80, B: 35 },
      },
    ],
    usageRules: {
      minVariablesUsed: 3,
      minWrites: 4,
      minReads: 3,
      minOverwrites: 2,
    },
  },
  {
    id: 14,
    title: "Loop Accumulator",
    concept: "Variables + Loops",
    description:
      "Start a total variable at 0 ml, use a 'repeat 4 times' loop to add Dispenser A each round, and pour the final accumulated total into Flask A.",
    hint: "Set 'total' to 0 before the loop. Inside 'repeat 4 times', use 'change [total] by [read Dispenser A]'. After the loop, pour [total] into Flask A.",
    unlockedBlockNote: "Unlocked: Loops category ('repeat [N] times')",
    activeDispensers: ["A"],
    requiredFlasks: ["A"],
    orders: [
      {
        id: "ORD-114-1",
        label: "4 x 5 = 20 ml",
        inputs: { A: 5 },
        expectedFlasks: { A: 20 },
      },
      {
        id: "ORD-114-2",
        label: "4 x 12 = 48 ml",
        inputs: { A: 12 },
        expectedFlasks: { A: 48 },
      },
      {
        id: "ORD-114-3",
        label: "4 x 20 = 80 ml",
        inputs: { A: 20 },
        expectedFlasks: { A: 80 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 4,
      minReads: 1,
      minUpdates: 4,
    },
  },
  {
    id: 15,
    title: "Master Alchemist",
    concept: "Overflow Cap",
    description:
      "Mix Dispenser A + Dispenser B into a variable. Flask A can hold at most 80 ml: if your total is greater than 80, pour 80 into Flask A and the leftover (total - 80) into Flask B; otherwise pour total into Flask A and 0 into Flask B.",
    hint: "Set 'total' to [read Dispenser A] + [read Dispenser B]. Use 'if [total] > 80' -> pour 80 into Flask A and [total] - 80 into Flask B; 'else' -> pour [total] into Flask A and 0 into Flask B.",
    unlockedBlockNote: "Unlocked: Logic category ('if / else' and '>')",
    activeDispensers: ["A", "B"],
    requiredFlasks: ["A", "B"],
    orders: [
      {
        id: "ORD-115-1",
        label: "Under cap (25 + 30)",
        inputs: { A: 25, B: 30 },
        expectedFlasks: { A: 55, B: 0 },
      },
      {
        id: "ORD-115-2",
        label: "Exact cap (50 + 30)",
        inputs: { A: 50, B: 30 },
        expectedFlasks: { A: 80, B: 0 },
      },
      {
        id: "ORD-115-3",
        label: "Overflow (60 + 35)",
        inputs: { A: 60, B: 35 },
        expectedFlasks: { A: 80, B: 15 },
      },
      {
        id: "ORD-115-4",
        label: "Big Overflow (70 + 45)",
        inputs: { A: 70, B: 45 },
        expectedFlasks: { A: 80, B: 35 },
      },
    ],
    usageRules: {
      minVariablesUsed: 1,
      minWrites: 1,
      minReads: 2,
    },
  },
];
