import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";

import "./index.css";
import router from "./router";
import AuthProvider from "./context/AuthContext";

// Entry point. Note the react-router v8 import split used by class-11:
//   createBrowserRouter  -> "react-router"
//   RouterProvider       -> "react-router/dom"
// The whole app is wrapped in AuthProvider so any page can read the session.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
);
