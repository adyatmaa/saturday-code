export interface MazeLevel {
  id: number;
  title: string;
  description: string;
  hint: string;
  maxBlocks: number | null;
  grid: number[][];
}

export const MAZE_LEVELS: MazeLevel[] = [
  {
    id: 1,
    title: "Short Sprint",
    description:
      "Use sequential move forward blocks to reach the goal flag three tiles ahead.",
    hint: "Stack three 'move forward' blocks in order.",
    maxBlocks: null,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 2, 1, 1, 3, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 2,
    title: "South Turn",
    description:
      "Navigate a two-corner path in sequence using forward, turn right, and turn left blocks.",
    hint: "Move forward twice, turn right, move forward twice, turn left, then move forward twice.",
    maxBlocks: null,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 1, 3, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 3,
    title: "U-Turn Alley",
    description:
      "Guide the agent around a U-shaped corridor using an ordered sequence of moves and right turns.",
    hint: "Move forward twice, turn right, move forward 3 times, turn right again, then move forward twice.",
    maxBlocks: null,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 2, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0],
      [0, 0, 3, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 4,
    title: "Endless Corridor",
    description:
      "Reach the end of the long hallway using only 2 blocks. Replace repeated moves with a repeat until loop.",
    hint: "Place a single 'move forward' block inside a 'repeat until goal' loop.",
    maxBlocks: 2,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [2, 1, 1, 1, 1, 1, 3, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 5,
    title: "Descending Stairs",
    description:
      "Climb down the staircase pattern to the goal within 5 blocks using a repeat until loop.",
    hint: "Inside 'repeat until goal', repeat the staircase step: move forward, turn right, move forward, turn left.",
    maxBlocks: 5,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 3, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 6,
    title: "Setup Before the Loop",
    description:
      "Combine sequential setup blocks with a repeat until loop to turn down the shaft and reach the goal in 4 blocks.",
    hint: "Before the loop, move forward once and turn right. Then use 'repeat until goal' with 'move forward' inside.",
    maxBlocks: 4,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0, 0, 0],
      [0, 0, 3, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 7,
    title: "Clockwise Spiral",
    description:
      "Follow the inward clockwise spiral to the goal using at most 4 blocks.",
    hint: "Inside 'repeat until goal', move forward and check 'if path to the right' then 'turn right' (or use if/else path ahead).",
    maxBlocks: 4,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 3, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 8,
    title: "Forked Corridor",
    description:
      "Ignore the side branches and turn only when blocked ahead. Solve within 5 blocks.",
    hint: "Inside 'repeat until goal', use 'if path ahead do move forward else turn left'.",
    maxBlocks: 5,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 0, 0],
      [0, 1, 0, 1, 0, 1, 0, 0],
      [0, 1, 0, 0, 0, 1, 0, 0],
      [0, 1, 1, 3, 0, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 0, 0],
      [0, 2, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
    ],
  },
  {
    id: 9,
    title: "Winding Canyon",
    description:
      "Navigate a winding path with both left and right corners inside a 6-block budget.",
    hint: "Inside 'repeat until goal', move forward, check 'if path to the left do turn left', and check 'if path to the right do turn right'.",
    maxBlocks: 6,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 3, 0, 0, 0],
    ],
  },
  {
    id: 10,
    title: "The Labyrinth",
    description:
      "Solve the branching labyrinth with a wall-following repeat until algorithm using at most 7 blocks.",
    hint: "Follow a wall inside 'repeat until goal': check 'if path to the left' (turn left), then 'if path ahead' (move forward) 'else' (turn right).",
    maxBlocks: 7,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0, 1, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 0],
      [0, 1, 0, 1, 1, 1, 1, 0],
      [0, 1, 1, 0, 0, 0, 1, 0],
      [0, 0, 3, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 1, 0, 1, 0],
      [0, 2, 1, 1, 1, 1, 1, 0],
    ],
  },
];

export const map: number[][][] = MAZE_LEVELS.map((level) => level.grid);
