import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api";
import { cartReducer } from "./cartSlice";
import { loadCart, saveCart } from "./persistence";

export function createStore() {
    const store = configureStore({
        reducer: {
            cart: cartReducer,
            [api.reducerPath]: api.reducer,
        },
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware().concat(api.middleware),
        preloadedState: { cart: loadCart() },
    });

    let saved = store.getState().cart;
    saveCart(saved);

    store.subscribe(() => {
        const { cart } = store.getState();
        if (cart === saved) return;
        saved = cart;
        saveCart(cart);
    });

    return store;
}
