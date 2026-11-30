import RootLayout from "@/RootLayout";
import { About } from "@/screen/About";
import { Catalog } from "@/screen/Catalog";
import { Hero } from "@/screen/Hero";
import MazeScreen from "@/screen/Maze";
import Playground from "@/screen/Playground";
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
      // {
      //   path: "/get-started",
      //   Component: About,
      // },
      {
        path: "/about",
        Component: About,
      },
      {
        path: "/catalog",
        Component: Catalog,
      },
      {
        path: "/playground",
        Component: Playground,
      },
      {
        path: "/maze/:level?",
        Component: MazeScreen,
      },
      {
        path: "/turtle",
        Component: TurtleScreen,
      },
    ],
  },
]);
