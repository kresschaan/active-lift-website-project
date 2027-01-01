import { createSelector, createSlice } from "@reduxjs/toolkit";
import { toCents } from "../lib/money";

export const MAX_QUANTITY = 99;

/** Shown in the cart. The server applies its own fees at checkout. */
export const SHIPPING_CENTS = { Delivery: 3000, "Pick Up": 0 };

export const clampQuantity = (value) =>
    Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(Number(value)) || 1));

export const initialCart = {
    items: [],
    shippingOption: "Delivery",
    address: null,
    // The latest order: { id, accessToken, settled }.
    order: null,
};

const findItem = (state, { productId, variant }) =>
    state.items.find(
        (item) => item.productId === productId && item.variant === variant
    );

const cartSlice = createSlice({
    name: "cart",
    initialState: initialCart,
    reducers: {
        addItem(state, { payload }) {
            const quantity = clampQuantity(payload.quantity);
            const existing = findItem(state, payload);

            if (existing) {
                existing.quantity = clampQuantity(existing.quantity + quantity);
            } else {
                state.items.push({ ...payload, quantity });
            }
        },
        updateQuantity(state, { payload }) {
            const item = findItem(state, payload);
            if (item) item.quantity = clampQuantity(payload.quantity);
        },
        removeItem(state, { payload }) {
            state.items = state.items.filter(
                (item) => item !== findItem(state, payload)
            );
        },
        setShippingOption(state, { payload }) {
            state.shippingOption = payload;
        },
        setAddress(state, { payload }) {
            state.address = payload;
        },
        orderPlaced(state, { payload }) {
            state.order = { ...payload, settled: false };
        },
        /** Empties the cart once, so reloading the receipt leaves a new cart alone. */
        orderSettled(state) {
            state.items = [];
            state.address = null;
            state.order.settled = true;
        },
    },
});

export const {
    addItem,
    updateQuantity,
    removeItem,
    setShippingOption,
    setAddress,
    orderPlaced,
    orderSettled,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;

export const lineCents = (item) => toCents(item.price) * item.quantity;

export const selectCount = (state) =>
    state.cart.items.reduce((count, item) => count + item.quantity, 0);

export const selectTotals = createSelector(
    (state) => state.cart.items,
    (state) => state.cart.shippingOption,
    (items, shippingOption) => {
        const subtotalCents = items.reduce(
            (sum, item) => sum + lineCents(item),
            0
        );
        const shippingCents = items.length ? SHIPPING_CENTS[shippingOption] : 0;

        return {
            subtotalCents,
            shippingCents,
            taxCents: 0,
            totalCents: subtotalCents + shippingCents,
        };
    }
);

/** What the server needs to price the cart. Prices are deliberately left out. */
export const selectCheckoutCart = createSelector(
    (state) => state.cart.items,
    (state) => state.cart.shippingOption,
    (items, shippingOption) => ({
        items: items.map(({ productId, variant, quantity }) => ({
            productId,
            variant,
            quantity,
        })),
        shippingOption,
    })
);
