import { Navigate, Outlet, ScrollRestoration } from "react-router-dom";
import App from "./App";
import ErrorPage from "./Layout/ErrorPage";
import Loader from "./Components/Loader";
import RequireCheckout from "./Components/RequireCheckout";

const lazyPage = (load) => async () => ({ Component: (await load()).default });

export const routes = [
    {
        element: (
            <>
                <Outlet />
                <ScrollRestoration />
            </>
        ),
        errorElement: <ErrorPage />,
        HydrateFallback: Loader,
        children: [
            { path: "/", element: <App /> },
            { path: "/home", element: <App scrollTo="home" /> },
            { path: "/supplements", element: <App scrollTo="supplements" /> },
            { path: "/contactus", element: <App scrollTo="contactus" /> },
            { path: "/shop", lazy: lazyPage(() => import("./Layout/Shop")) },
            {
                path: "/product-details/:id",
                lazy: lazyPage(() => import("./Layout/ProductDetails")),
            },
            // The address used before products had their own URLs.
            {
                path: "/product-details",
                element: <Navigate to="/shop" replace />,
            },
            { path: "/cart", lazy: lazyPage(() => import("./Layout/Cart")) },
            {
                element: <RequireCheckout />,
                children: [
                    {
                        path: "/shipping",
                        lazy: lazyPage(() => import("./Layout/Shipping")),
                    },
                    {
                        path: "/checkout",
                        lazy: lazyPage(() => import("./Layout/Checkout")),
                    },
                ],
            },
            {
                path: "/success",
                lazy: lazyPage(() => import("./Layout/Success")),
            },
            {
                path: "/policy/:name",
                lazy: lazyPage(() => import("./Layout/Policy")),
            },
            {
                path: "*",
                lazy: lazyPage(() => import("./Layout/NotFound")),
            },
        ],
    },
];
