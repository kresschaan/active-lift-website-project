import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import "@fontsource/pt-sans/latin-400.css";
import "@fontsource/pt-sans/latin-700.css";
import "@fontsource/pt-serif/latin-400.css";
import "./index.css";
import { routes } from "./routes";
import { createStore } from "./store";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <Provider store={createStore()}>
            <RouterProvider router={createBrowserRouter(routes)} />
        </Provider>
    </StrictMode>
);
