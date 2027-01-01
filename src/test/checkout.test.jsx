import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { API, address, whey } from "./fixtures";
import { renderApp } from "./render";
import { server } from "./setup";

// Stripe.js only runs in a browser against Stripe's servers. These stand-ins
// record how the app calls it.
const stripe = vi.hoisted(() => ({ confirmPayment: vi.fn() }));
const elements = vi.hoisted(() => ({ submit: vi.fn() }));

vi.mock("../lib/stripe", () => ({ stripePromise: Promise.resolve({}) }));
vi.mock("@stripe/react-stripe-js", () => ({
    Elements: ({ children }) => children,
    PaymentElement: () => <div>Card fields</div>,
    useStripe: () => stripe,
    useElements: () => elements,
}));

const ORDER_ID = "e".repeat(24);
const totals = {
    subtotalCents: 2099,
    shippingCents: 3000,
    taxCents: 0,
    totalCents: 5099,
};
const item = {
    productId: whey._id,
    name: "Whey",
    image: "/whey.jpg",
    price: 19.99,
    variant: "Vanilla",
    quantity: 1,
};

const saveCart = (overrides = {}) =>
    localStorage.setItem(
        "active-lift:cart",
        JSON.stringify({ items: [item], ...overrides })
    );

let intents, orders;

beforeEach(() => {
    intents = [];
    orders = [];
    stripe.confirmPayment.mockReset().mockResolvedValue({});
    elements.submit.mockReset().mockResolvedValue({});
    saveCart();
    sessionStorage.setItem("active-lift:address", JSON.stringify(address));

    server.use(
        http.post(`${API}/create-payment-intent`, async ({ request }) => {
            intents.push(await request.json());
            return HttpResponse.json({
                clientSecret: "pi_1_secret_x",
                totals,
            });
        }),
        http.post(`${API}/create-orders`, async ({ request }) => {
            orders.push(await request.json());
            return HttpResponse.json(
                { id: ORDER_ID, accessToken: "token" },
                { status: 201 }
            );
        })
    );
});

const payButton = () => screen.findByRole("button", { name: "Checkout" });

describe("shipping", () => {
    it("validates the address, then continues to checkout", async () => {
        sessionStorage.clear();
        const { store, router } = renderApp("/shipping");

        await userEvent.type(await screen.findByLabelText("Email"), "nope");
        await userEvent.click(
            screen.getByRole("button", { name: "Submit Address" })
        );
        expect(
            await screen.findByText("Please enter a valid email.")
        ).toBeInTheDocument();
        expect(screen.getByLabelText("First Name")).toBeInvalid();
        expect(screen.getByLabelText(/Street Address 2/)).toBeValid();

        await userEvent.clear(screen.getByLabelText("Email"));
        for (const [name, value] of Object.entries(address)) {
            if (value) {
                await userEvent.type(document.getElementById(name), value);
            }
        }
        await userEvent.click(
            screen.getByRole("button", { name: "Submit Address" })
        );

        await waitFor(() =>
            expect(router.state.location.pathname).toBe("/checkout")
        );
        expect(store.getState().cart.address).toEqual(address);
    });

    it("comes before payment", async () => {
        sessionStorage.clear();
        const { router } = renderApp("/checkout");
        await screen.findByLabelText("Email");
        expect(router.state.location.pathname).toBe("/shipping");
        expect(intents).toHaveLength(0);
    });
});

describe("checkout", () => {
    it("asks the server to price the cart and shows the server's totals", async () => {
        renderApp("/checkout");

        expect(await screen.findByText("$50.99")).toBeInTheDocument();
        expect(intents).toEqual([
            {
                items: [
                    { productId: whey._id, variant: "Vanilla", quantity: 1 },
                ],
                shippingOption: "Delivery",
            },
        ]);
    });

    it("creates the order, then confirms the payment", async () => {
        const { store } = renderApp("/checkout");
        await userEvent.click(await payButton());

        await waitFor(() => expect(stripe.confirmPayment).toHaveBeenCalled());
        expect(orders).toEqual([
            { ...address, ...intents[0], paymentIntentId: "pi_1" },
        ]);
        expect(
            stripe.confirmPayment.mock.calls[0][0].confirmParams.return_url
        ).toBe(`${window.location.origin}/success?id=${ORDER_ID}`);
        expect(store.getState().cart).toMatchObject({
            items: [item],
            order: { id: ORDER_ID, accessToken: "token", settled: false },
        });
    });

    it("lets a declined card be retried without a second order", async () => {
        stripe.confirmPayment.mockResolvedValueOnce({
            error: { message: "Your card was declined." },
        });
        renderApp("/checkout");

        await userEvent.click(await payButton());
        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Your card was declined."
        );

        await userEvent.click(await payButton());
        await waitFor(() =>
            expect(stripe.confirmPayment).toHaveBeenCalledTimes(2)
        );
        expect(orders).toHaveLength(1);
    });

    it("creates no order while the card fields are incomplete", async () => {
        elements.submit.mockResolvedValue({
            error: { message: "Your card number is incomplete." },
        });
        renderApp("/checkout");
        await userEvent.click(await payButton());

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "incomplete"
        );
        expect(orders).toHaveLength(0);
    });

    it("does not charge when the order is refused", async () => {
        server.use(
            http.post(`${API}/create-orders`, () =>
                HttpResponse.json(
                    { error: "Your cart or its prices changed." },
                    { status: 409 }
                )
            )
        );
        renderApp("/checkout");
        await userEvent.click(await payButton());

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "prices changed"
        );
        expect(stripe.confirmPayment).not.toHaveBeenCalled();
    });

    it("offers a retry when the payment cannot be prepared", async () => {
        server.use(
            http.post(
                `${API}/create-payment-intent`,
                () => HttpResponse.json({ error: "x" }, { status: 502 }),
                { once: true }
            )
        );
        renderApp("/checkout");
        await userEvent.click(
            await screen.findByRole("button", { name: "TRY AGAIN" })
        );
        expect(await payButton()).toBeEnabled();
    });
});

describe("success", () => {
    const serveOrder = (status) => {
        const tokens = [];
        server.use(
            http.get(`${API}/orders/:id`, ({ request }) => {
                tokens.push(request.headers.get("authorization"));
                return HttpResponse.json({
                    ...address,
                    ...totals,
                    id: ORDER_ID,
                    status,
                    shippingOption: "Delivery",
                });
            })
        );
        return tokens;
    };

    const order = { id: ORDER_ID, accessToken: "token", settled: false };

    it("shows the order and empties the cart", async () => {
        const tokens = serveOrder("paid");
        saveCart({ order });
        const { store } = renderApp(`/success?id=${ORDER_ID}`);

        expect(
            await screen.findByText("Thank you for your order!")
        ).toBeInTheDocument();
        expect(screen.getByText("$50.99")).toBeInTheDocument();
        expect(tokens).toEqual(["Bearer token"]);
        expect(store.getState().cart.items).toEqual([]);
    });

    it("leaves a newer cart alone when the page is opened again", async () => {
        serveOrder("paid");
        saveCart({ order: { ...order, settled: true } });
        const { store } = renderApp(`/success?id=${ORDER_ID}`);

        await screen.findByText("Thank you for your order!");
        expect(store.getState().cart.items).toHaveLength(1);
    });

    it("keeps the cart when the payment failed", async () => {
        serveOrder("pending");
        saveCart({ order });
        const { store } = renderApp(
            `/success?id=${ORDER_ID}&redirect_status=failed`
        );

        expect(
            await screen.findByText("Payment was not completed")
        ).toBeInTheDocument();
        expect(store.getState().cart.items).toHaveLength(1);
    });

    it("reveals nothing in a browser that did not place the order", async () => {
        const tokens = serveOrder("paid");
        renderApp(`/success?id=${ORDER_ID}`);

        expect(
            await screen.findByText(/only available in the browser/)
        ).toBeInTheDocument();
        expect(tokens).toEqual([]);
    });
});
