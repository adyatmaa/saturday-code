import { RouterProvider } from "react-router-dom";

import { router } from "./lib/route";
const App = () => {
  return (
    <>
      <RouterProvider router={router} />
    </>
  );
};

export default App;
