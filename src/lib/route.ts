import RootLayout from "@/RootLayout";
import { About } from "@/screen/About";
import { Catalog } from "@/screen/Catalog";
import { Hero } from "@/screen/Hero";
import Playground from "@/screen/Playground";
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
    ],
  },
]);
