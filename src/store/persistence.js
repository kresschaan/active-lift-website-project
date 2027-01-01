import { SHIPPING_CENTS, clampQuantity, initialCart } from "./cartSlice";

const CART_KEY = "active-lift:cart";
const ADDRESS_KEY = "active-lift:address";

// Written by redux-persist in earlier versions.
const LEGACY_CART_KEY = "persist:cart";
const LEGACY_KEYS = [
    LEGACY_CART_KEY,
    "persist:products",
    "persist:orders",
    "isRegistered",
];

function readJson(storage, key) {
    try {
        return JSON.parse(storage.getItem(key));
    } catch {
        return null;
    }
}

/** redux-persist stored JSON inside JSON, and ids as product id + variant. */
function readLegacyItems() {
    try {
        const items = JSON.parse(readJson(localStorage, LEGACY_CART_KEY).cart);
        return items.map((item) => ({
            ...item,
            productId: item.id.slice(0, 24),
        }));
    } catch {
        return [];
    }
}

const isUsable = (item) =>
    /^[a-f\d]{24}$/i.test(item?.productId) &&
    typeof item.name === "string" &&
    Number.isFinite(item.price);

const cleanItem = (item) => ({
    productId: item.productId,
    name: item.name,
    image: item.image,
    price: item.price,
    variant: item.variant ?? "",
    quantity: clampQuantity(item.quantity),
});

/** Restores the saved cart. Anything unreadable is dropped, never thrown. */
export function loadCart() {
    const saved = readJson(localStorage, CART_KEY);
    const items = saved ? saved.items : readLegacyItems();

    return {
        items: Array.isArray(items)
            ? items.filter(isUsable).map(cleanItem)
            : [],
        shippingOption: Object.hasOwn(
            SHIPPING_CENTS,
            saved?.shippingOption ?? ""
        )
            ? saved.shippingOption
            : initialCart.shippingOption,
        address: readJson(sessionStorage, ADDRESS_KEY),
        order: saved?.order ?? null,
    };
}

/** The address goes to sessionStorage so it is gone when the tab closes. */
export function saveCart({ address, ...cart }) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        sessionStorage.setItem(ADDRESS_KEY, JSON.stringify(address));
        LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
        // Storage is full or blocked. The cart still works for this visit.
    }
}
