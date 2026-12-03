export type SorterColor = "emerald" | "amber" | "crimson" | "sky";

export type SorterBinId = "A" | "B" | "C" | "REJECT";

export interface SorterItem {
  id: string;
  color: SorterColor;
  weight: number;
  priority: 1 | 2 | 3;
  fragile: boolean;
  verified: boolean;
  hazardous: boolean;
}

export interface SorterBinDefinition {
  id: SorterBinId;
  label: string;
  ruleSummary: string;
}

export interface SorterLevel {
  id: number;
  title: string;
  concept: string;
  unlockedBlockNote?: string;
  description: string;
  hint: string;
  bins: SorterBinDefinition[];
  items: SorterItem[];
  expectedBin: (item: SorterItem) => SorterBinId;
}

export const COLOR_LABELS: Record<SorterColor, string> = {
  emerald: "Emerald",
  amber: "Amber",
  crimson: "Crimson",
  sky: "Sky",
};

const makeItem = (
  id: string,
  color: SorterColor,
  weight: number,
  opts?: Partial<Pick<SorterItem, "priority" | "fragile" | "verified" | "hazardous">>,
): SorterItem => ({
  id,
  color,
  weight,
  priority: opts?.priority ?? 2,
  fragile: opts?.fragile ?? false,
  verified: opts?.verified ?? true,
  hazardous: opts?.hazardous ?? false,
});

export const SORTER_LEVELS: SorterLevel[] = [
  {
    id: 1,
    title: "Green Goes to Bin A",
    concept: "Basic if / else",
    description:
      "Send every Emerald package to Bin A, and send all other packages to Bin B.",
    hint: "Place 'item colour = Emerald' in the if condition, put 'send to Bin A' inside do, and 'send to Bin B' inside else.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Emerald packages" },
      { id: "B", label: "Bin B", ruleSummary: "All other packages" },
    ],
    items: [
      makeItem("PKG-01", "emerald", 3),
      makeItem("PKG-02", "amber", 4),
      makeItem("PKG-03", "emerald", 2),
      makeItem("PKG-04", "amber", 5),
    ],
    expectedBin: (item) => (item.color === "emerald" ? "A" : "B"),
  },
  {
    id: 2,
    title: "Sky Express",
    concept: "Color matching",
    description:
      "Send Sky blue packages to Bin A, and route every other color to Bin B.",
    hint: "Check if 'item colour = Sky'. If true, send to Bin A; else send to Bin B.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Sky packages" },
      { id: "B", label: "Bin B", ruleSummary: "Other colors" },
    ],
    items: [
      makeItem("PKG-01", "sky", 3),
      makeItem("PKG-02", "crimson", 4),
      makeItem("PKG-03", "emerald", 2),
      makeItem("PKG-04", "sky", 5),
      makeItem("PKG-05", "amber", 3),
    ],
    expectedBin: (item) => (item.color === "sky" ? "A" : "B"),
  },
  {
    id: 3,
    title: "Handle With Care",
    concept: "Boolean flag check",
    unlockedBlockNote: "Unlocked: 'item is fragile' sensor block",
    description:
      "Fragile packages need extra padding. Send fragile packages to Bin B, and normal packages to Bin A.",
    hint: "Plug 'item is fragile' directly into the if block (no '=' needed). Send fragile items to Bin B, else Bin A.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Standard (not fragile)" },
      { id: "B", label: "Bin B", ruleSummary: "Fragile packages" },
    ],
    items: [
      makeItem("PKG-01", "amber", 2, { fragile: true }),
      makeItem("PKG-02", "emerald", 4, { fragile: false }),
      makeItem("PKG-03", "sky", 3, { fragile: true }),
      makeItem("PKG-04", "crimson", 5, { fragile: false }),
      makeItem("PKG-05", "amber", 1, { fragile: true }),
    ],
    expectedBin: (item) => (item.fragile ? "B" : "A"),
  },
  {
    id: 4,
    title: "Safety Check",
    concept: "Boolean property",
    unlockedBlockNote: "Unlocked: 'verified' option in the item sensor",
    description:
      "Only verified packages can enter the fast belt. Send verified packages to Bin A and unverified ones to Bin B.",
    hint: "Use the 'item is verified' block in your if condition: send verified items to Bin A, else Bin B.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Verified packages" },
      { id: "B", label: "Bin B", ruleSummary: "Unverified packages" },
    ],
    items: [
      makeItem("PKG-01", "emerald", 3, { verified: true }),
      makeItem("PKG-02", "amber", 4, { verified: false }),
      makeItem("PKG-03", "sky", 2, { verified: true }),
      makeItem("PKG-04", "crimson", 6, { verified: false }),
      makeItem("PKG-05", "emerald", 5, { verified: true }),
    ],
    expectedBin: (item) => (item.verified ? "A" : "B"),
  },
  {
    id: 5,
    title: "Heavy Boxes",
    concept: "Greater-than comparison (>)",
    unlockedBlockNote: "Unlocked: 'item weight' and number blocks",
    description:
      "Sort packages by weight. Send packages heavier than 5 kg to Bin A, and lighter ones to Bin B.",
    hint: "Use the compare block with '>' to check 'item weight > 5'. Send heavier packages to Bin A, else Bin B.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Heavy (weight > 5 kg)" },
      { id: "B", label: "Bin B", ruleSummary: "Light (5 kg or less)" },
    ],
    items: [
      makeItem("PKG-01", "amber", 2),
      makeItem("PKG-02", "crimson", 7),
      makeItem("PKG-03", "sky", 3),
      makeItem("PKG-04", "emerald", 9),
      makeItem("PKG-05", "amber", 4),
    ],
    expectedBin: (item) => (item.weight > 5 ? "A" : "B"),
  },
  {
    id: 6,
    title: "Right on the Line",
    concept: "Boundary values (> vs >=)",
    description:
      "Watch the 5 kg boundary carefully! Only packages strictly heavier than 5 kg go to Bin A. A 5 kg box goes to Bin B.",
    hint: "Check 'item weight > 5' (not '>='). A package that weighs exactly 5 kg is not greater than 5, so it belongs in Bin B.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Strictly > 5 kg" },
      { id: "B", label: "Bin B", ruleSummary: "5 kg or lighter" },
    ],
    items: [
      makeItem("PKG-01", "emerald", 5),
      makeItem("PKG-02", "crimson", 6),
      makeItem("PKG-03", "sky", 4),
      makeItem("PKG-04", "amber", 5),
      makeItem("PKG-05", "crimson", 8),
      makeItem("PKG-06", "emerald", 2),
    ],
    expectedBin: (item) => (item.weight > 5 ? "A" : "B"),
  },
  {
    id: 7,
    title: "Express Lane",
    concept: "Exact number match (=)",
    unlockedBlockNote: "Unlocked: 'item priority' sensor block",
    description:
      "Packages have priority 1, 2, or 3. Send Priority 1 packages to Bin A (Express), and all others to Bin B.",
    hint: "Compare 'item priority = 1'. Send matches to Bin A, else Bin B.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Express (priority = 1)" },
      { id: "B", label: "Bin B", ruleSummary: "Regular (priority 2 or 3)" },
    ],
    items: [
      makeItem("PKG-01", "sky", 3, { priority: 1 }),
      makeItem("PKG-02", "amber", 5, { priority: 2 }),
      makeItem("PKG-03", "emerald", 2, { priority: 3 }),
      makeItem("PKG-04", "crimson", 6, { priority: 1 }),
      makeItem("PKG-05", "sky", 4, { priority: 2 }),
      makeItem("PKG-06", "amber", 3, { priority: 1 }),
    ],
    expectedBin: (item) => (item.priority === 1 ? "A" : "B"),
  },
  {
    id: 8,
    title: "Three Color Lanes",
    concept: "if / else if / else",
    unlockedBlockNote: "Unlocked: 'if / else if / else' and Bin C",
    description:
      "Now there are three bins! Send Emerald to Bin A, Amber to Bin B, and every other color to Bin C.",
    hint: "Use the 'if / else if / else' block: if colour = Emerald -> Bin A, else if colour = Amber -> Bin B, else -> Bin C.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Emerald" },
      { id: "B", label: "Bin B", ruleSummary: "Amber" },
      { id: "C", label: "Bin C", ruleSummary: "Crimson or Sky" },
    ],
    items: [
      makeItem("PKG-01", "emerald", 3),
      makeItem("PKG-02", "amber", 4),
      makeItem("PKG-03", "sky", 2),
      makeItem("PKG-04", "crimson", 5),
      makeItem("PKG-05", "amber", 6),
      makeItem("PKG-06", "emerald", 4),
    ],
    expectedBin: (item) => {
      if (item.color === "emerald") return "A";
      if (item.color === "amber") return "B";
      return "C";
    },
  },
  {
    id: 9,
    title: "Small, Medium, Heavy",
    concept: "Numeric ranges with else if",
    description:
      "Split packages into three weight bins: under 3 kg to Bin A, up to 7 kg to Bin B, and over 7 kg to Bin C.",
    hint: "Check in order: if weight < 3 -> Bin A; else if weight <= 7 -> Bin B; else -> Bin C.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Small (weight < 3 kg)" },
      { id: "B", label: "Bin B", ruleSummary: "Medium (3 to 7 kg)" },
      { id: "C", label: "Bin C", ruleSummary: "Heavy (weight > 7 kg)" },
    ],
    items: [
      makeItem("PKG-01", "sky", 2),
      makeItem("PKG-02", "amber", 3),
      makeItem("PKG-03", "emerald", 5),
      makeItem("PKG-04", "crimson", 7),
      makeItem("PKG-05", "crimson", 8),
      makeItem("PKG-06", "sky", 1),
      makeItem("PKG-07", "amber", 9),
    ],
    expectedBin: (item) => {
      if (item.weight < 3) return "A";
      if (item.weight <= 7) return "B";
      return "C";
    },
  },
  {
    id: 10,
    title: "Fragile Comes First",
    concept: "Branch order & precedence",
    description:
      "Fragile items ALWAYS go to Bin B, even if they are heavy! Otherwise, heavy items (> 5 kg) go to Bin A and the rest go to Bin C.",
    hint: "Order matters! Check 'item is fragile' FIRST (Bin B), then 'else if item weight > 5' (Bin A), then 'else' (Bin C).",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Heavy (> 5 kg, not fragile)" },
      { id: "B", label: "Bin B", ruleSummary: "Any fragile item (priority)" },
      { id: "C", label: "Bin C", ruleSummary: "Light & standard" },
    ],
    items: [
      makeItem("PKG-01", "amber", 8, { fragile: true }),
      makeItem("PKG-02", "crimson", 8, { fragile: false }),
      makeItem("PKG-03", "sky", 2, { fragile: true }),
      makeItem("PKG-04", "emerald", 3, { fragile: false }),
      makeItem("PKG-05", "crimson", 6, { fragile: false }),
      makeItem("PKG-06", "amber", 6, { fragile: true }),
      makeItem("PKG-07", "sky", 5, { fragile: false }),
    ],
    expectedBin: (item) => {
      if (item.fragile) return "B";
      if (item.weight > 5) return "A";
      return "C";
    },
  },
  {
    id: 11,
    title: "Both Must Match",
    concept: "Compound AND logic",
    unlockedBlockNote: "Unlocked: 'and / or' logic block",
    description:
      "Send a package to Bin A only if it is BOTH Crimson AND heavier than 5 kg. All other packages go to Bin B.",
    hint: "Combine two conditions with the 'and' block: '(item colour = Crimson) and (item weight > 5)'.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Crimson AND weight > 5 kg" },
      { id: "B", label: "Bin B", ruleSummary: "All other packages" },
    ],
    items: [
      makeItem("PKG-01", "crimson", 7),
      makeItem("PKG-02", "crimson", 3),
      makeItem("PKG-03", "emerald", 8),
      makeItem("PKG-04", "sky", 2),
      makeItem("PKG-05", "crimson", 5),
      makeItem("PKG-06", "crimson", 9),
    ],
    expectedBin: (item) =>
      item.color === "crimson" && item.weight > 5 ? "A" : "B",
  },
  {
    id: 12,
    title: "Either One Triggers",
    concept: "Compound OR logic",
    description:
      "Send a package to Bin A (Special Care) if it is EITHER fragile OR heavier than 8 kg. Everything else goes to Bin B.",
    hint: "Switch the logic block dropdown to 'or': '(item is fragile) or (item weight > 8)'.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Fragile OR weight > 8 kg" },
      { id: "B", label: "Bin B", ruleSummary: "Regular packages" },
    ],
    items: [
      makeItem("PKG-01", "amber", 3, { fragile: true }),
      makeItem("PKG-02", "crimson", 9, { fragile: false }),
      makeItem("PKG-03", "sky", 10, { fragile: true }),
      makeItem("PKG-04", "emerald", 6, { fragile: false }),
      makeItem("PKG-05", "amber", 8, { fragile: false }),
      makeItem("PKG-06", "sky", 2, { fragile: false }),
    ],
    expectedBin: (item) => (item.fragile || item.weight > 8 ? "A" : "B"),
  },
  {
    id: 13,
    title: "The Guard Gate",
    concept: "Negation (NOT) & Reject Bin",
    unlockedBlockNote: "Unlocked: 'not' block and Reject Bin",
    description:
      "Block unverified packages! If a package is NOT verified, send it to the Reject Bin. Verified packages go to Bin A.",
    hint: "Snap 'item is verified' into a 'not' block: if 'not (item is verified)' -> send to Reject Bin, else -> Bin A.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Verified packages" },
      { id: "REJECT", label: "Reject Bin", ruleSummary: "NOT verified" },
    ],
    items: [
      makeItem("PKG-01", "emerald", 4, { verified: true }),
      makeItem("PKG-02", "crimson", 3, { verified: false }),
      makeItem("PKG-03", "sky", 5, { verified: true }),
      makeItem("PKG-04", "amber", 7, { verified: false }),
      makeItem("PKG-05", "emerald", 2, { verified: true }),
      makeItem("PKG-06", "sky", 6, { verified: false }),
    ],
    expectedBin: (item) => (!item.verified ? "REJECT" : "A"),
  },
  {
    id: 14,
    title: "Hazard & Express Gate",
    concept: "Guard clause + else if",
    unlockedBlockNote: "Unlocked: 'hazardous' sensor option",
    description:
      "Reject any package that is NOT verified OR is hazardous. Among safe packages, send Priority 1 to Bin A and the rest to Bin B.",
    hint: "First: if '(not item is verified) or (item is hazardous)' -> Reject Bin. Else if 'item priority = 1' -> Bin A. Else -> Bin B.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Safe & Priority 1" },
      { id: "B", label: "Bin B", ruleSummary: "Safe standard" },
      {
        id: "REJECT",
        label: "Reject Bin",
        ruleSummary: "NOT verified OR hazardous",
      },
    ],
    items: [
      makeItem("PKG-01", "emerald", 3, { priority: 1, verified: true }),
      makeItem("PKG-02", "crimson", 5, {
        priority: 1,
        verified: true,
        hazardous: true,
      }),
      makeItem("PKG-03", "sky", 4, { priority: 2, verified: true }),
      makeItem("PKG-04", "amber", 2, { priority: 1, verified: false }),
      makeItem("PKG-05", "emerald", 6, { priority: 3, verified: true }),
      makeItem("PKG-06", "crimson", 8, {
        priority: 2,
        verified: false,
        hazardous: true,
      }),
      makeItem("PKG-07", "sky", 3, { priority: 1, verified: true }),
      makeItem("PKG-08", "amber", 4, { priority: 2, hazardous: true }),
    ],
    expectedBin: (item) => {
      if (!item.verified || item.hazardous) return "REJECT";
      if (item.priority === 1) return "A";
      return "B";
    },
  },
  {
    id: 15,
    title: "Master Dispatch Center",
    concept: "4-bin conditional capstone",
    description:
      "Run the full 4-bin center! Reject NOT verified or hazardous items. Next, route fragile AND heavy (> 5 kg) items to Bin B. Next, route Priority 1 OR Emerald items to Bin A. Everything else goes to Bin C.",
    hint: "Use the gear icon on 'if' to add a second 'else if' branch: (1) NOT verified OR hazardous -> Reject, (2) fragile AND weight > 5 -> Bin B, (3) priority = 1 OR colour = Emerald -> Bin A, (4) else -> Bin C.",
    bins: [
      { id: "A", label: "Bin A", ruleSummary: "Priority 1 OR Emerald" },
      { id: "B", label: "Bin B", ruleSummary: "Fragile AND > 5 kg" },
      { id: "C", label: "Bin C", ruleSummary: "Standard" },
      {
        id: "REJECT",
        label: "Reject Bin",
        ruleSummary: "NOT verified OR hazardous",
      },
    ],
    items: [
      makeItem("PKG-01", "emerald", 4, { priority: 2, verified: true }),
      makeItem("PKG-02", "amber", 7, { fragile: true, priority: 1 }),
      makeItem("PKG-03", "crimson", 3, { priority: 1, verified: false }),
      makeItem("PKG-04", "sky", 6, { priority: 2, hazardous: true }),
      makeItem("PKG-05", "sky", 3, { priority: 1, fragile: true }),
      makeItem("PKG-06", "amber", 4, { priority: 2 }),
      makeItem("PKG-07", "crimson", 9, { priority: 3, fragile: true }),
      makeItem("PKG-08", "crimson", 6, { priority: 3 }),
    ],
    expectedBin: (item) => {
      if (!item.verified || item.hazardous) return "REJECT";
      if (item.fragile && item.weight > 5) return "B";
      if (item.priority === 1 || item.color === "emerald") return "A";
      return "C";
    },
  },
];
