// import { About } from "@/screen/About";
// import { Catalog } from "@/screen/Catalog";
// import Hero from "@/screen/Hero";
import { About } from "@/screen/About";
import { Catalog } from "@/screen/Catalog";
import Home from "@/screen/Home";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/about",
    Component: About,
  },
  {
    path: "/catalog",
    Component: Catalog,
  },
]);
