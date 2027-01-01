import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { routes } from "../routes";
import { createStore } from "../store";

/** Renders the real routes and store at the given address. */
export function renderApp(path) {
    const store = createStore();
    const router = createMemoryRouter(routes, { initialEntries: [path] });

    render(
        <Provider store={store}>
            <RouterProvider router={router} />
        </Provider>
    );

    return { store, router };
}
