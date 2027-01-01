import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { describe, expect, it, vi } from "vitest";
import { API, whey } from "./fixtures";
import { renderApp } from "./render";
import { server } from "./setup";

const cards = () => screen.queryAllByRole("heading", { level: 2 });

describe("shop", () => {
    it("shows a loader, then products a page at a time", async () => {
        renderApp("/shop");
        expect(await screen.findByText("Loading")).toBeInTheDocument();

        expect(
            await screen.findByRole("heading", { name: "Whey" })
        ).toBeInTheDocument();
        expect(cards()).toHaveLength(3);

        await userEvent.click(
            screen.getByRole("button", { name: "LOAD MORE" })
        );
        expect(cards()).toHaveLength(4);
        expect(screen.queryByText("LOAD MORE")).not.toBeInTheDocument();
    });

    it("says so when no product matches", async () => {
        renderApp("/shop");
        await screen.findByRole("heading", { name: "Whey" });
        await userEvent.type(screen.getByLabelText("Search"), "zzz");

        expect(cards()).toHaveLength(0);
        expect(screen.getByText(/no products found/i)).toBeInTheDocument();
    });

    it("recovers from a failed request", async () => {
        server.use(
            http.get(`${API}/products`, () => HttpResponse.error(), {
                once: true,
            })
        );
        renderApp("/shop");

        await userEvent.click(
            await screen.findByRole("button", { name: "TRY AGAIN" })
        );
        expect(
            await screen.findByRole("heading", { name: "Whey" })
        ).toBeInTheDocument();
    });
});

describe("product details", () => {
    it("opens from a shared link and adds the chosen variety and quantity", async () => {
        const { store } = renderApp(`/product-details/${whey._id}`);

        await userEvent.selectOptions(
            await screen.findByLabelText("Variety"),
            "Chocolate"
        );
        const quantity = screen.getByLabelText("Quantity of Whey");
        await userEvent.clear(quantity);
        await userEvent.type(quantity, "2");
        await userEvent.click(
            screen.getByRole("button", { name: "Increase quantity of Whey" })
        );
        expect(quantity).toHaveValue(3);
        await userEvent.click(
            screen.getByRole("button", { name: /add to cart/i })
        );

        expect(store.getState().cart.items).toEqual([
            expect.objectContaining({
                productId: whey._id,
                variant: "Chocolate",
                image: "/whey-chocolate.jpg",
                quantity: 3,
            }),
        ]);
    });

    it("shows the 404 page for an unknown product", async () => {
        renderApp(`/product-details/${"f".repeat(24)}`);
        expect(await screen.findByText("PAGE NOT FOUND")).toBeInTheDocument();
    });
});

describe("cart page", () => {
    it("updates totals when quantity and shipping change", async () => {
        const { router } = renderApp("/shop");
        await userEvent.click(
            await screen.findByRole("button", { name: /add to cart whey/i })
        );
        await router.navigate("/cart");

        await userEvent.click(
            await screen.findByRole("button", {
                name: "Increase quantity of Whey, Vanilla",
            })
        );
        await userEvent.click(screen.getByLabelText(/Pick Up/));
        const total = screen.getByText("TOTAL").parentElement;
        expect(within(total).getByText("$39.98")).toBeInTheDocument();

        await userEvent.click(
            screen.getByRole("button", { name: "Remove Whey, Vanilla" })
        );
        expect(screen.getByText("NO ITEMS ADDED TO CART")).toBeInTheDocument();
    });
});

describe("routing", () => {
    it.each([
        ["/nope", "PAGE NOT FOUND"],
        ["/policy/nope", "PAGE NOT FOUND"],
        ["/policy/privacy", "ACTIVE LIFT PRIVACY POLICY"],
        ["/product-details", "SHOP"],
        ["/shipping", "CART"],
        ["/checkout", "CART"],
    ])("%s shows %s", async (path, heading) => {
        renderApp(path);
        expect(
            await screen.findByRole("heading", { level: 1, name: heading })
        ).toBeInTheDocument();
    });

    it("links to home page sections from other pages", async () => {
        const { router } = renderApp("/shop");
        await userEvent.click(
            (await screen.findAllByRole("link", { name: "Supplements" }))[0]
        );
        expect(router.state.location.pathname).toBe("/supplements");
        await waitFor(() =>
            expect(Element.prototype.scrollIntoView).toHaveBeenCalled()
        );
    });

    it("shows the error page when a page fails to render", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        // A malformed product makes the details page throw.
        server.use(
            http.get(`${API}/products/:id`, () =>
                HttpResponse.json({ _id: whey._id, name: "Broken" })
            )
        );
        renderApp(`/product-details/${whey._id}`);
        expect(
            await screen.findByText("SOMETHING WENT WRONG")
        ).toBeInTheDocument();
        vi.restoreAllMocks();
    });
});
