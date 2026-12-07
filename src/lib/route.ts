import RootLayout from "@/RootLayout";
import { Catalog } from "@/screen/Catalog";
import ChefScreen from "@/screen/Chef";
import { Hero } from "@/screen/Hero";
import MazeScreen from "@/screen/Maze";
import Playground from "@/screen/Playground";
import PotionScreen from "@/screen/Potion";
import SorterScreen from "@/screen/Sorter";
import TurtleScreen from "@/screen/Turtle";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: Hero,
      },
      {
        path: "catalog",
        children: [
          {
            index: true,
            Component: Catalog,
          },
          {
            path: "maze/:level?",
            Component: MazeScreen,
          },
          {
            path: "turtle/:level?",
            Component: TurtleScreen,
          },
          {
            path: "sorter/:level?",
            Component: SorterScreen,
          },
          {
            path: "potion/:level?",
            Component: PotionScreen,
          },
          {
            path: "chef/:level?",
            Component: ChefScreen,
          },
        ],
      },
      {
        path: "/playground",
        Component: Playground,
      },
    ],
  },
]);
