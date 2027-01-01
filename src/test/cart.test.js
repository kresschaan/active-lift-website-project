import { describe, expect, it } from "vitest";
import { formatCents, toCents } from "../lib/money";
import { filterProducts, toCartItem } from "../lib/products";
import { createStore } from "../store";
import {
    addItem,
    orderPlaced,
    orderSettled,
    removeItem,
    selectCheckoutCart,
    selectTotals,
    setAddress,
    setShippingOption,
    updateQuantity,
} from "../store/cartSlice";
import { address, products, whey } from "./fixtures";

const vanilla = { ...toCartItem(whey, "Vanilla"), quantity: 1 };
const chocolate = { ...toCartItem(whey, "Chocolate"), quantity: 1 };
const creatine = { ...toCartItem(products[1], ""), quantity: 3 };

const storeWith = (...actions) => {
    const store = createStore();
    actions.forEach(store.dispatch);
    return store;
};

describe("money", () => {
    it("converts dollars without floating point drift", () => {
        expect(toCents(19.99)).toBe(1999);
        expect(toCents(0.29)).toBe(29);
        expect(formatCents(4085)).toBe("$40.85");
        expect(formatCents(0)).toBe("$0.00");
    });
});

describe("cart", () => {
    it("adds up in cents and applies the shipping option", () => {
        const store = storeWith(
            addItem({ ...vanilla, quantity: 2 }),
            addItem(creatine)
        );
        expect(selectTotals(store.getState())).toEqual({
            subtotalCents: 4085,
            shippingCents: 3000,
            taxCents: 0,
            totalCents: 7085,
        });

        store.dispatch(setShippingOption("Pick Up"));
        expect(selectTotals(store.getState()).totalCents).toBe(4085);
    });

    it("charges no shipping for an empty cart", () => {
        expect(selectTotals(storeWith().getState()).totalCents).toBe(0);
    });

    it("adds a typed quantity as a number, not as text", () => {
        const store = storeWith(
            addItem(vanilla),
            addItem({ ...vanilla, quantity: "2" })
        );
        expect(store.getState().cart.items[0].quantity).toBe(3);
    });

    it.each([
        [0, 1],
        [-5, 1],
        ["", 1],
        [NaN, 1],
        [2.9, 2],
        [1000, 99],
    ])("limits quantity %s to %s", (quantity, expected) => {
        const store = storeWith(
            addItem(vanilla),
            updateQuantity({ ...vanilla, quantity })
        );
        expect(store.getState().cart.items[0].quantity).toBe(expected);
    });

    it("keeps varieties of one product apart", () => {
        const store = storeWith(
            addItem(vanilla),
            addItem(chocolate),
            updateQuantity({ ...chocolate, quantity: 4 }),
            removeItem(vanilla)
        );
        expect(store.getState().cart.items).toEqual([
            { ...chocolate, quantity: 4 },
        ]);
    });

    it("sends the server no prices", () => {
        const store = storeWith(addItem(vanilla));
        expect(selectCheckoutCart(store.getState())).toEqual({
            items: [{ productId: whey._id, variant: "Vanilla", quantity: 1 }],
            shippingOption: "Delivery",
        });
    });
});

describe("persistence", () => {
    it("restores the cart, and keeps the address out of localStorage", () => {
        storeWith(
            addItem(vanilla),
            setShippingOption("Pick Up"),
            setAddress(address)
        );

        expect(JSON.stringify({ ...localStorage })).not.toContain(
            address.email
        );
        expect(createStore().getState().cart).toEqual({
            items: [vanilla],
            shippingOption: "Pick Up",
            address,
            order: null,
        });
    });

    it("carries over a cart saved by redux-persist and removes the old keys", () => {
        localStorage.setItem(
            "persist:cart",
            JSON.stringify({
                cart: JSON.stringify([
                    {
                        id: `${whey._id}Vanilla`,
                        name: "Whey",
                        image: "/whey-vanilla.jpg",
                        quantity: "2",
                        price: 19.99,
                        variant: "Vanilla",
                    },
                    { id: "broken" },
                ]),
                address: JSON.stringify([address]),
            })
        );
        localStorage.setItem("persist:products", "{}");

        expect(createStore().getState().cart.items).toEqual([
            { ...vanilla, quantity: 2 },
        ]);
        expect(Object.keys(localStorage)).toEqual(["active-lift:cart"]);
    });

    it.each(["not json", "null", '{"items":"x"}', '{"items":[null,{}]}'])(
        "starts empty when storage holds %s",
        (value) => {
            localStorage.setItem("active-lift:cart", value);
            expect(createStore().getState().cart.items).toEqual([]);
        }
    );

    it("empties the cart when an order settles and remembers that it did", () => {
        storeWith(
            addItem(vanilla),
            setAddress(address),
            orderPlaced({ id: "1", accessToken: "t" }),
            orderSettled()
        );
        expect(createStore().getState().cart).toMatchObject({
            items: [],
            address: null,
            order: { id: "1", accessToken: "t", settled: true },
        });
    });
});

describe("products", () => {
    const names = (filters) =>
        filterProducts(products, filters).map(({ name }) => name);

    it("combines search, brand, category and sorting", () => {
        expect(names({ search: " G " })).toEqual(["Gainer", "Gummies"]);
        expect(names({ brand: "SAN", category: "Creatine" })).toEqual([]);
        expect(names({ sortBy: "Low to High" })[0]).toBe("Creatine");
        expect(names({ sortBy: "High to Low" })[0]).toBe("Gainer");
    });

    it("uses the image that belongs to the chosen variety", () => {
        expect(vanilla.image).toBe("/whey-vanilla.jpg");
        expect(chocolate.image).toBe("/whey-chocolate.jpg");
        expect(toCartItem(whey, "Unknown").image).toBe("/whey-vanilla.jpg");
    });
});
