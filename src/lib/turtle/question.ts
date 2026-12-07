import {
  clearCanvas,
  createSyncTurtle,
  DEFAULT_PEN_COLOUR,
  DEFAULT_PEN_WIDTH,
  type SyncTurtleAPI,
} from "./helper";

export interface TurtleQuestion {
  id: number;
  title: string;
  description: string;
  hint: string;
  unlockedBlockNote?: string;
  startX: number;
  startY: number;
  startHeading: number;
  defaultColour: string;
  defaultWidth: number;
  checkColour: boolean;
  drawAnswer: (turtle: SyncTurtleAPI) => void;
}

const drawStar = (turtle: SyncTurtleAPI, length: number) => {
  for (let count = 0; count < 5; count++) {
    turtle.moveForward(length);
    turtle.turnRight(144);
  }
};

export const TURTLE_QUESTIONS: TurtleQuestion[] = [
  {
    id: 1,
    title: "Straight Line",
    description:
      "Draw a straight vertical line by moving the turtle forward 160 pixels.",
    hint: "Drag 'move forward by 100' into the workspace and change 100 to 160.",
    unlockedBlockNote: "Starter block: 'move forward' in Turtle",
    startX: 200,
    startY: 290,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      turtle.moveForward(160);
    },
  },
  {
    id: 2,
    title: "L-Shape Corner",
    description:
      "Stack sequential commands to move forward 120px, turn right 90°, and move forward 120px.",
    hint: "Snap three blocks from top to bottom: move forward 120, turn right 90, and move forward 120.",
    unlockedBlockNote: "Unlocked: 'turn right' block in Turtle",
    startX: 140,
    startY: 260,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      turtle.moveForward(120);
      turtle.turnRight(90);
      turtle.moveForward(120);
    },
  },
  {
    id: 3,
    title: "Staircase",
    description:
      "Practice step-by-step sequencing with 60px steps by alternating right and left 90° turns.",
    hint: "Stack in sequence: forward 60, right 90, forward 60, left 90, forward 60, right 90, forward 60.",
    unlockedBlockNote: "Unlocked: 'turn left' block in Turtle",
    startX: 140,
    startY: 260,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      turtle.moveForward(60);
      turtle.turnRight(90);
      turtle.moveForward(60);
      turtle.turnLeft(90);
      turtle.moveForward(60);
      turtle.turnRight(90);
      turtle.moveForward(60);
    },
  },
  {
    id: 4,
    title: "Square",
    description:
      "Replace repeated moves with a loop to draw a square with 120px sides.",
    hint: "Place 'move forward by 120' and 'turn right by 90' inside a 'repeat 4 times' loop.",
    unlockedBlockNote: "Unlocked: Loops category ('repeat N times')",
    startX: 140,
    startY: 260,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      for (let count = 0; count < 4; count++) {
        turtle.moveForward(120);
        turtle.turnRight(90);
      }
    },
  },
  {
    id: 5,
    title: "Triangle",
    description:
      "Adjust the loop count and exterior turn angle to draw an equilateral triangle with 140px sides.",
    hint: "A triangle has 3 sides. Repeat 3 times: move forward 140, then turn right 120 degrees (360 / 3).",
    startX: 140,
    startY: 270,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      for (let count = 0; count < 3; count++) {
        turtle.moveForward(140);
        turtle.turnRight(120);
      }
    },
  },
  {
    id: 6,
    title: "Hexagon",
    description:
      "Use a loop to draw a six-sided polygon where each side is 80px long.",
    hint: "A hexagon has 6 equal sides. Repeat 6 times: move forward 80 and turn right 60 degrees (360 / 6).",
    startX: 130,
    startY: 240,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      for (let count = 0; count < 6; count++) {
        turtle.moveForward(80);
        turtle.turnRight(60);
      }
    },
  },
  {
    id: 7,
    title: "Dashed Line",
    description:
      "Use pen down and pen up inside a loop to draw 4 dashes (30px dash, 20px blank gap).",
    hint: "Repeat 4 times: pen down, move forward 30, pen up, move forward 20.",
    unlockedBlockNote: "Unlocked: 'pen up' and 'pen down' blocks in Turtle",
    startX: 200,
    startY: 290,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      for (let count = 0; count < 4; count++) {
        turtle.penDown();
        turtle.moveForward(30);
        turtle.penUp();
        turtle.moveForward(20);
      }
    },
  },
  {
    id: 8,
    title: "Twin Squares",
    description:
      "Draw a 90px square, lift the pen to jump 150px right without drawing, then draw a second 90px square.",
    hint: "Repeat 4 times (forward 90, right 90). Then pen up, right 90, forward 150, left 90, pen down. Finally repeat 4 times (forward 90, right 90).",
    startX: 80,
    startY: 245,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      for (let count = 0; count < 4; count++) {
        turtle.moveForward(90);
        turtle.turnRight(90);
      }
      turtle.penUp();
      turtle.turnRight(90);
      turtle.moveForward(150);
      turtle.turnLeft(90);
      turtle.penDown();
      for (let count = 0; count < 4; count++) {
        turtle.moveForward(90);
        turtle.turnRight(90);
      }
    },
  },
  {
    id: 9,
    title: "Yellow Star",
    description:
      "Switch the pen colour to Yellow and loop 5 times with 144° right turns to draw a 120px five-pointed star.",
    hint: "First set colour to Yellow. Then repeat 5 times: move forward 120 and turn right 144 degrees.",
    unlockedBlockNote: "Unlocked: Colour category ('set colour to')",
    startX: 185,
    startY: 260,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      turtle.penColour("#facc15");
      drawStar(turtle, 120);
    },
  },
  {
    id: 10,
    title: "Two-Tone House",
    description:
      "Draw a 100px White square base, move to the roof corner, switch to Coral Red, and draw a 100px triangle roof.",
    hint: "Loop 4 times (forward 100, right 90). Move forward 100 and turn right 30. Switch colour to Coral Red, then loop 3 times (forward 100, right 120).",
    startX: 150,
    startY: 290,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      for (let count = 0; count < 4; count++) {
        turtle.moveForward(100);
        turtle.turnRight(90);
      }
      turtle.moveForward(100);
      turtle.turnRight(30);
      turtle.penColour("#f43f5e");
      for (let count = 0; count < 3; count++) {
        turtle.moveForward(100);
        turtle.turnRight(120);
      }
    },
  },
  {
    id: 11,
    title: "Bold Octagon",
    description:
      "Set the pen colour to Sky Blue, set pen width to 12, and draw an 8-sided octagon with 60px sides.",
    hint: "Set colour to Sky Blue and set pen width to 12. Then repeat 8 times: move forward 60 and turn right 45 degrees (360 / 8).",
    unlockedBlockNote: "Unlocked: 'set pen width to' block in Colour",
    startX: 128,
    startY: 230,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      turtle.penColour("#38bdf8");
      turtle.penWidth(12);
      for (let count = 0; count < 8; count++) {
        turtle.moveForward(60);
        turtle.turnRight(45);
      }
    },
  },
  {
    id: 12,
    title: "Crystal Pinwheel",
    description:
      "Set colour to Emerald and use a nested loop to spin six 80px triangles around the center by 60° each turn.",
    hint: "Set colour to Emerald. Outer loop 6 times: inner loop 3 times (forward 80, right 120), then turn right 60.",
    unlockedBlockNote: "Unlocked: Math blocks, 'move backward', and 'hide/show turtle'",
    startX: 200,
    startY: 200,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      turtle.penColour("#10b981");
      for (let blade = 0; blade < 6; blade++) {
        for (let side = 0; side < 3; side++) {
          turtle.moveForward(80);
          turtle.turnRight(120);
        }
        turtle.turnRight(60);
      }
    },
  },
  {
    id: 13,
    title: "Four Stars",
    description:
      "Use a nested loop to draw four 50px Yellow stars arranged at the corners of a 150px square.",
    hint: "Set colour to Yellow, then repeat 4 times: draw a 50px star (inner loop of 5), pen up, forward 150, right 90, pen down.",
    startX: 125,
    startY: 275,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      turtle.penColour("#facc15");
      for (let corner = 0; corner < 4; corner++) {
        drawStar(turtle, 50);
        turtle.penUp();
        turtle.moveForward(150);
        turtle.turnRight(90);
        turtle.penDown();
      }
    },
  },
  {
    id: 14,
    title: "Sunburst",
    description:
      "Set the colour to Orange and draw 12 radial rays (95px out and 95px backward) rotating 30° between rays.",
    hint: "Set colour to Orange. Repeat 12 times: move forward 95, move backward 95, and turn right 30 degrees (360 / 12).",
    startX: 200,
    startY: 200,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      turtle.penColour("#fb923c");
      for (let ray = 0; ray < 12; ray++) {
        turtle.moveForward(95);
        turtle.moveBackward(95);
        turtle.turnRight(30);
      }
    },
  },
  {
    id: 15,
    title: "Night Sky",
    description:
      "Draw three 50px Yellow stars in a 120° triangle, reposition with pen up, switch to White, and loop a full 360° moon.",
    hint: "Loop 3 times: 50px Yellow star, pen up, forward 150, right 120, pen down. Next: pen up, left 90, forward 100, set colour White, pen down. Loop 360 times: forward 50, backward 50, right 1.",
    startX: 200,
    startY: 260,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      turtle.penColour("#facc15");
      for (let corner = 0; corner < 3; corner++) {
        drawStar(turtle, 50);
        turtle.penUp();
        turtle.moveForward(150);
        turtle.turnRight(120);
        turtle.penDown();
      }
      turtle.penUp();
      turtle.turnLeft(90);
      turtle.moveForward(100);
      turtle.penColour("#ffffff");
      turtle.penDown();
      for (let deg = 0; deg < 360; deg++) {
        turtle.moveForward(50);
        turtle.moveBackward(50);
        turtle.turnRight(1);
      }
    },
  },
];

/**
 * Draws the reference answer for a 1-based level onto a synchronous Turtle API.
 */
export const answer = (level: number, turtle: SyncTurtleAPI) => {
  const question = TURTLE_QUESTIONS[level - 1] ?? TURTLE_QUESTIONS[0];
  question.drawAnswer(turtle);
};

/**
 * Clears the given canvas context and renders the target question guide onto it.
 */
export const renderQuestionAnswer = (
  ctx: CanvasRenderingContext2D,
  question: TurtleQuestion,
) => {
  clearCanvas(ctx);
  const turtle = createSyncTurtle(ctx, {
    startX: question.startX,
    startY: question.startY,
    startHeading: question.startHeading,
    penColour: question.defaultColour,
    penWidth: question.defaultWidth,
  });
  question.drawAnswer(turtle);
};
