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
    title: "L-Shape Corner",
    description:
      "Stack sequential commands to move forward 120px, turn right 90°, and move forward 120px.",
    hint: "Use three blocks in order from top to bottom: move forward by 120, turn right by 90, and move forward by 120.",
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
    id: 2,
    title: "Staircase",
    description:
      "Practice step-by-step sequencing with 60px steps by alternating right and left 90° turns.",
    hint: "Stack in sequence: move forward 60, turn right 90, move forward 60, turn left 90, move forward 60, turn right 90, move forward 60.",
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
    id: 3,
    title: "Square",
    description:
      "Replace repeated sequential blocks with a loop to draw a square with 120px sides.",
    hint: "Place move forward by 120 and turn right by 90 inside a repeat 4 times loop.",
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
    id: 4,
    title: "Triangle",
    description:
      "Adjust the loop count and exterior turn angle to draw an equilateral triangle with 140px sides.",
    hint: "A triangle has 3 sides. Repeat 3 times: move forward by 140, then turn right by 120 degrees (360 / 3).",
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
    id: 5,
    title: "Hexagon",
    description:
      "Use a loop to draw a six-sided polygon where each side is 80px long.",
    hint: "A hexagon has 6 equal sides. Repeat 6 times: move forward by 80 and turn right by 60 degrees (360 / 6).",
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
    id: 6,
    title: "Dashed Line",
    description:
      "Set the pen colour to Emerald, then loop pen-down and pen-up steps to draw 4 dashes (30px dash, 20px gap).",
    hint: "First set colour to Emerald. Then repeat 4 times: pen down, move forward 30, pen up, move forward 20.",
    startX: 200,
    startY: 290,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: true,
    drawAnswer: (turtle) => {
      turtle.penColour("#10b981");
      for (let count = 0; count < 4; count++) {
        turtle.penDown();
        turtle.moveForward(30);
        turtle.penUp();
        turtle.moveForward(20);
      }
    },
  },
  {
    id: 7,
    title: "Yellow Star",
    description:
      "Combine sequential setup with a loop: set the pen colour to Yellow and draw a 120px five-pointed star.",
    hint: "Set colour to Yellow first, then repeat 5 times: move forward by 120 and turn right by 144 degrees.",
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
    id: 8,
    title: "Simple House",
    description:
      "Combine two loops in sequence: draw a 100px square base, move to the roof corner, then loop a 100px triangle roof.",
    hint: "Loop 4 times (forward 100, right 90) for the base. Next, move forward 100 and turn right 30. Finally, loop 3 times (forward 100, right 120) for the roof.",
    startX: 150,
    startY: 290,
    startHeading: 0,
    defaultColour: DEFAULT_PEN_COLOUR,
    defaultWidth: DEFAULT_PEN_WIDTH,
    checkColour: false,
    drawAnswer: (turtle) => {
      for (let count = 0; count < 4; count++) {
        turtle.moveForward(100);
        turtle.turnRight(90);
      }
      turtle.moveForward(100);
      turtle.turnRight(30);
      for (let count = 0; count < 3; count++) {
        turtle.moveForward(100);
        turtle.turnRight(120);
      }
    },
  },
  {
    id: 9,
    title: "Four Stars",
    description:
      "Use a nested loop to draw four 50px yellow stars arranged at the corners of a 150px square.",
    hint: "Set colour to Yellow, then repeat 4 times: draw a 50px star (inner loop of 5), pen up, move forward 150, turn right 90, pen down.",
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
    id: 10,
    title: "Night Sky",
    description:
      "Draw three 50px yellow stars in a 120° triangle, reposition sequentially, switch to White, and loop a full 360° moon.",
    hint: "Loop 3 times: 50px yellow star, pen up, forward 150, right 120, pen down. Next: pen up, left 90, forward 100, set colour White, pen down. Finally loop 360 times: forward 50, backward 50, right 1.",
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
