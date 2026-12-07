export interface MazeLevel {
  id: number;
  title: string;
  description: string;
  hint: string;
  unlockedBlockNote?: string;
  maxBlocks: number | null;
  grid: number[][];
}

export const MAZE_LEVELS: MazeLevel[] = [
  {
    id: 1,
    title: "Straight Sprint",
    description:
      "Stack sequential move forward blocks to reach the goal flag three tiles ahead.",
    hint: "Drag three 'move forward' blocks and snap them from top to bottom.",
    unlockedBlockNote: "Starter block: 'move forward'",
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
    title: "Right Corner",
    description:
      "Move forward to the bend, turn right, and continue down to the goal flag.",
    hint: "Stack: move forward, move forward, turn right, move forward, move forward.",
    unlockedBlockNote: "Unlocked: 'turn right' block",
    maxBlocks: null,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 2, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 3, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 3,
    title: "Zigzag Step",
    description:
      "Navigate a two-corner path in sequence using forward, turn right, and turn left blocks.",
    hint: "Move forward twice, turn right, move forward twice, turn left, then move forward twice.",
    unlockedBlockNote: "Unlocked: 'turn left' block",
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
    id: 4,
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
    id: 5,
    title: "Endless Corridor",
    description:
      "Reach the end of the long hallway using only 2 blocks by wrapping move forward inside repeat until goal.",
    hint: "Place a single 'move forward' block inside a 'repeat until goal' loop.",
    unlockedBlockNote: "Unlocked: 'repeat until goal' loop block",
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
    id: 6,
    title: "Turn Then Sprint",
    description:
      "Combine sequential setup blocks with a repeat until goal loop to turn down the shaft in 4 blocks.",
    hint: "Before the loop, move forward once and turn right. Then add 'repeat until goal' with 'move forward' inside.",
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
    title: "Descending Stairs",
    description:
      "Climb down the staircase pattern to the goal within 5 blocks using a repeat until goal loop.",
    hint: "Inside 'repeat until goal', repeat one staircase step: move forward, turn right, move forward, turn left.",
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
    id: 8,
    title: "Right-Turn Track",
    description:
      "Use your first conditional sensor block to turn right whenever a side path opens in at most 4 blocks.",
    hint: "Inside 'repeat until goal', put 'move forward' and 'if path to the right do turn right'.",
    unlockedBlockNote: "Unlocked: 'if path ... do' conditional block",
    maxBlocks: 4,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 2, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 0],
      [0, 3, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 9,
    title: "Left-Turn Spiral",
    description:
      "Guide the agent inward around the counter-clockwise spiral using at most 4 blocks.",
    hint: "Inside 'repeat until goal', move forward and check 'if path to the left do turn left'.",
    maxBlocks: 4,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 3, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 2, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 10,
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
    id: 11,
    title: "Forked Hallway",
    description:
      "Ignore dead-end side branches and turn left only when blocked ahead. Solve within 5 blocks.",
    hint: "Inside 'repeat until goal', use 'if path ahead do move forward else turn left'.",
    unlockedBlockNote: "Unlocked: 'if path ... do ... else' block",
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
    id: 12,
    title: "Decoy Crossroads",
    description:
      "Walk past false side openings along this inward clockwise spiral and turn right only at walls in 5 blocks.",
    hint: "Inside 'repeat until goal', use 'if path ahead do move forward else turn right'.",
    maxBlocks: 5,
    grid: [
      [0, 0, 0, 1, 0, 0, 0, 0],
      [0, 2, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 1, 0, 1, 0],
      [0, 1, 1, 3, 0, 1, 1, 0],
      [1, 1, 0, 0, 0, 0, 1, 1],
      [0, 1, 0, 1, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 1, 0, 0, 0],
    ],
  },
  {
    id: 13,
    title: "Split-Choice Corridor",
    description:
      "Keep walking straight past decoy side tunnels, and pick between left or right when a wall blocks you ahead.",
    hint: "Inside 'repeat until goal': 'if path ahead do move forward else { if path to the left do turn left else turn right }'.",
    maxBlocks: 7,
    grid: [
      [0, 0, 1, 0, 0, 0, 0, 0],
      [0, 2, 1, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 1, 0, 0],
      [0, 0, 0, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 0, 0, 1, 0, 0],
      [0, 0, 1, 1, 1, 3, 0, 0],
    ],
  },
  {
    id: 14,
    title: "Branching Cavern",
    description:
      "Escape a cavern filled with branching dead ends using a wall-following strategy in at most 7 blocks.",
    hint: "Follow the right wall inside 'repeat until goal': check 'if path to the right' (turn right), then 'if path ahead' (move forward) 'else' (turn left), or hug the left wall.",
    maxBlocks: 7,
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0, 1, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 0],
      [0, 1, 0, 1, 1, 1, 0, 0],
      [0, 1, 0, 0, 0, 1, 0, 0],
      [0, 2, 1, 1, 0, 1, 3, 0],
      [0, 0, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 15,
    title: "Grand Labyrinth",
    description:
      "Solve the final branching labyrinth with a compact wall-following algorithm using at most 7 blocks.",
    hint: "Hug the left wall inside 'repeat until goal': check 'if path to the left' (turn left), then 'if path ahead' (move forward) 'else' (turn right).",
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
