export { cn } from "cn";

import { type ComponentType } from "react";
import {
  Binary,
  Cpu,
  Database,
  FlaskConical,
  GitBranch,
  Layers,
  SlidersHorizontal,
  Terminal,
} from "lucide-react";

export type TrackCategory =
  | "All"
  | "Core Logic"
  | "Data Structures"
  | "Algorithms"
  | "Systems";

export type Difficulty = "All" | "Beginner" | "Intermediate" | "Advanced";

export interface Track {
  id: string;
  code: string;
  title: string;
  category: "Core Logic" | "Data Structures" | "Algorithms" | "Systems";
  description: string;
  context: string;
  exercisesCount: number;
  estimatedHours: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  runtime: string;
  icon: ComponentType<{ className?: string }>;
  topics: string[];
  completedCount?: number;
  accessiblity: boolean;
  url?: string;
}

export const CATEGORIES: TrackCategory[] = [
  "All",
  "Core Logic",
  "Data Structures",
  "Algorithms",
  "Systems",
];

export const DIFFICULTIES: Difficulty[] = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
];

export const TRACKS: Track[] = [
  {
    id: "core-logic",
    code: "LOG-101",
    title: "Maze",
    category: "Core Logic",
    description:
      "Truth tables, conditional guards, short-circuit evaluation, and pattern-matching control flow.",
    context:
      "You are a scout running an obstacle maze with one goal: reach the finish flag. Guide your character through corridors and sharp corners without bumping into a wall.",
    exercisesCount: 16,
    estimatedHours: "2.5h",
    difficulty: "Beginner",
    runtime: "TypeScript 5.x",
    icon: GitBranch,
    topics: ["Conditionals", "Guard Clauses", "Pattern Matching"],
    completedCount: 16,
    accessiblity: true,
    url: "/maze",
  },
  {
    id: "primitive-data",
    code: "DAT-102",
    title: "Turtle",
    category: "Core Logic",
    description:
      "Stack vs. heap allocation, immutable primitives, floating-point precision, and bitwise manipulation.",
    context:
      "You are an illustrator commanding a drawing turtle on a blank canvas. Move it forward and turn at exact angles to sketch target shapes like staircases and five-pointed stars.",
    exercisesCount: 14,
    estimatedHours: "2.0h",
    difficulty: "Beginner",
    runtime: "TypeScript / WASM",
    icon: Binary,
    topics: ["Memory Layout", "Bitwise Ops", "IEEE-754 Floats"],
    completedCount: 8,
    accessiblity: true,
    url: "/turtle",
  },
  {
    id: "conveyor-sorter",
    code: "CON-103",
    title: "Conveyor Sorter",
    category: "Core Logic",
    description:
      "Route package batches using if, else if, numeric comparisons, and compound AND/OR/NOT conditions.",
    context:
      "You run the sorting line at a busy parcel depot. Check each package rolling down the conveyor belt for its color, weight, or warning tag, then send it to the right bin before the next box arrives.",
    exercisesCount: 15,
    estimatedHours: "2.0h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: SlidersHorizontal,
    topics: ["If / Else If", "Comparisons", "AND / OR / NOT"],
    accessiblity: true,
    url: "/sorter",
  },
  {
    id: "potion-lab",
    code: "VAR-104",
    title: "Potion Lab",
    category: "Core Logic",
    description:
      "Create and name custom variables, update stored values, swap containers with temp, and combine variables with loops.",
    context:
      "You are an apprentice alchemist working at the Potion Lab bench. Name your own variable beakers to hold and update liquid amounts, then pour the exact milliliters each customer order asks for.",
    exercisesCount: 15,
    estimatedHours: "2.0h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: FlaskConical,
    topics: ["Variables", "Updating Values", "Swapping & Math"],
    accessiblity: true,
    url: "/potion",
  },
  {
    id: "arrays-buffers",
    code: "ARR-201",
    title: "Maze (Text-Code)",
    category: "Data Structures",
    description:
      "In-place partition techniques, sliding-window buffers, dynamic array growth, and cache locality.",
    context: "",
    exercisesCount: 20,
    estimatedHours: "3.5h",
    difficulty: "Intermediate",
    runtime: "TypeScript",
    icon: Layers,
    topics: ["Sliding Window", "In-place Mutation", "Ring Buffers"],
    accessiblity: false,
  },
  {
    id: "hash-tables",
    code: "MAP-202",
    title: "Turtle (Text-Code)",
    category: "Data Structures",
    description:
      "Collision mitigation, Robin Hood hashing schemes, amortized insertion models, and LRU eviction.",
    context: "",
    exercisesCount: 18,
    estimatedHours: "3.0h",
    difficulty: "Intermediate",
    runtime: "TypeScript",
    icon: Database,
    topics: ["Collision Resolution", "LRU Eviction", "Hash Functions"],
    accessiblity: false,
  },
  {
    id: "concurrency",
    code: "ASY-301",
    title: "Concurrency & Event Loops",
    category: "Systems",
    description:
      "Microtask queues, race hazard identification, non-blocking asynchronous locks, and backpressure.",
    context: "",
    exercisesCount: 18,
    estimatedHours: "4.0h",
    difficulty: "Advanced",
    runtime: "Async WASM",
    icon: Cpu,
    topics: ["Microtask Loop", "Mutex Locking", "Backpressure"],
    accessiblity: false,
  },
  {
    id: "state-machines",
    code: "AUT-302",
    title: "State Machines & Parsers",
    category: "Systems",
    description:
      "Deterministic finite automata, streaming tokenizers, recursive descent syntax trees, and stack machines.",
    context: "",
    exercisesCount: 24,
    estimatedHours: "5.0h",
    difficulty: "Advanced",
    runtime: "TypeScript / WASM",
    icon: Terminal,
    topics: ["DFA Invariants", "AST Parsing", "Tokenizers"],
    accessiblity: false,
  },
];
