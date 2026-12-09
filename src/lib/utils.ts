export { cn } from "cn";

import { type ComponentType } from "react";
import { CHEF_LEVELS } from "@/lib/chef/levels";
import { getFinishedChefLevels } from "@/lib/chef/storage";
import { MAZE_LEVELS } from "@/lib/maze/map";
import { getFinishedMazeLevels } from "@/lib/maze/storage";
import { POTION_LEVELS } from "@/lib/potion/levels";
import { getFinishedPotionLevels } from "@/lib/potion/storage";
import { SORTER_LEVELS } from "@/lib/sorter/levels";
import { getFinishedSorterLevels } from "@/lib/sorter/storage";
import { TURTLE_QUESTIONS } from "@/lib/turtle/question";
import { getFinishedTurtleLevels } from "@/lib/turtle/storage";
import {
  ChefHat,
  Database,
  FlaskConical,
  Layers,
  SlidersHorizontal,
  Terminal,
  Footprints,
  PencilSparkles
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
    exercisesCount: MAZE_LEVELS.length,
    estimatedHours: "1.0h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: Footprints,
    topics: ["Sequencing", "Loops", "Path Conditionals"],
    accessiblity: true,
    url: "/catalog/maze",
  },
  {
    id: "primitive-data",
    code: "DAT-102",
    title: "Turtle",
    category: "Core Logic",
    description:
      "Sequential drawing commands, repeat loops, nested patterns, and pen state control on canvas.",
    context:
      "You are an illustrator commanding a drawing turtle on a blank canvas. Move it forward and turn at exact angles to sketch target shapes like staircases and five-pointed stars.",
    exercisesCount: TURTLE_QUESTIONS.length,
    estimatedHours: "1.0h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: PencilSparkles,
    topics: ["Geometry", "Loops & Angles", "Canvas Drawing"],
    accessiblity: true,
    url: "/catalog/turtle",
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
    exercisesCount: SORTER_LEVELS.length,
    estimatedHours: "1.0h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: SlidersHorizontal,
    topics: ["If / Else If", "Comparisons", "AND / OR / NOT"],
    accessiblity: true,
    url: "/catalog/sorter",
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
    exercisesCount: POTION_LEVELS.length,
    estimatedHours: "1.0h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: FlaskConical,
    topics: ["Variables", "Updating Values", "Swapping & Math"],
    accessiblity: true,
    url: "/catalog/potion",
  },
  {
    id: "robot-chef",
    code: "FUN-105",
    title: "Robot Chef Kitchen",
    category: "Core Logic",
    description:
      "Define reusable recipe functions, compose helpers inside helpers, pass input parameters, and calculate return values.",
    context:
      "You are the head programmer of a busy robot kitchen. Write reusable recipe functions with custom inputs and price calculations so your robot serves every customer ticket on time.",
    exercisesCount: CHEF_LEVELS.length,
    estimatedHours: "1.5h",
    difficulty: "Beginner",
    runtime: "Blockly / JS",
    icon: ChefHat,
    topics: ["Functions", "Parameters", "Return Values"],
    accessiblity: true,
    url: "/catalog/chef",
  },
  {
    id: "arrays-buffers",
    code: "ARR-201",
    title: "Maze (Text-Code)",
    category: "Data Structures",
    description:
      "In-place partition techniques, sliding-window buffers, dynamic array growth, and cache locality.",
    context: "",
    exercisesCount: 0,
    estimatedHours: "1.5h",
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
    exercisesCount: 0,
    estimatedHours: "1.0h",
    difficulty: "Intermediate",
    runtime: "TypeScript",
    icon: Database,
    topics: ["Collision Resolution", "LRU Eviction", "Hash Functions"],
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
    exercisesCount: 0,
    estimatedHours: "2.0h",
    difficulty: "Advanced",
    runtime: "TypeScript / WASM",
    icon: Terminal,
    topics: ["DFA Invariants", "AST Parsing", "Tokenizers"],
    accessiblity: false,
  },
];

/**
 * Returns curriculum tracks populated with live completedCount values
 * read from per-track localStorage progress.
 */
export const getTracksWithProgress = (): Track[] => {
  const completedByTrackId: Record<string, number> = {
    "core-logic": getFinishedMazeLevels().length,
    "primitive-data": getFinishedTurtleLevels().length,
    "conveyor-sorter": getFinishedSorterLevels().length,
    "potion-lab": getFinishedPotionLevels().length,
    "robot-chef": getFinishedChefLevels().length,
  };

  return TRACKS.map((track) => {
    const finished = completedByTrackId[track.id];
    if (finished === undefined) {
      return track;
    }
    return {
      ...track,
      completedCount: Math.min(track.exercisesCount, finished),
    };
  });
};
