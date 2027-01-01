import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { handlers } from "./fixtures";

export const server = setupServer(...handlers);

// jsdom does not implement these.
window.scrollTo = vi.fn();
window.matchMedia = vi.fn(() => ({ matches: false }));
Element.prototype.scrollIntoView = vi.fn();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

afterEach(() => {
    cleanup();
    server.resetHandlers();
    localStorage.clear();
    sessionStorage.clear();
});

afterAll(() => server.close());
