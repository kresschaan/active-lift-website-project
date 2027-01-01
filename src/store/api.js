import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const DEFAULT_API_URL = import.meta.env.DEV
    ? "http://localhost:3010"
    : "https://active-lift-server.onrender.com";

export const API_URL = (
    import.meta.env.VITE_API_URL || DEFAULT_API_URL
).replace(/\/$/, "");

export const api = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
    endpoints: (builder) => ({
        fetchProducts: builder.query({ query: () => "/products" }),
        fetchProduct: builder.query({ query: (id) => `/products/${id}` }),
        fetchOrder: builder.query({
            query: ({ id, accessToken }) => ({
                url: `/orders/${id}`,
                headers: { Authorization: `Bearer ${accessToken}` },
            }),
        }),
        createPaymentIntent: builder.mutation({
            query: (body) => ({
                url: "/create-payment-intent",
                method: "POST",
                body,
            }),
        }),
        createOrder: builder.mutation({
            query: (body) => ({ url: "/create-orders", method: "POST", body }),
        }),
    }),
});

/** The server's message for an expected problem, otherwise a general one. */
export function errorMessage(error) {
    return error?.status === 409 || error?.status === 429
        ? error.data.error
        : "Something went wrong. Please try again.";
}

export const {
    useFetchProductsQuery,
    useFetchProductQuery,
    useFetchOrderQuery,
    useCreatePaymentIntentMutation,
    useCreateOrderMutation,
} = api;
