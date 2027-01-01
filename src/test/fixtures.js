import { HttpResponse, http } from "msw";

export const API = "http://api.test";

export const whey = {
    _id: "a".repeat(24),
    name: "Whey",
    brand: "SAN",
    category: "Whey Protein",
    price: 19.99,
    review: "4.5",
    description: "Protein powder.",
    image: ["/whey-vanilla.jpg", "/whey-chocolate.jpg"],
    variant: ["Vanilla", "Chocolate"],
};

const simple = (letter, name, price, brand, category) => ({
    _id: letter.repeat(24),
    name,
    brand,
    category,
    price,
    image: [`/${name}.jpg`],
    variant: [],
});

export const products = [
    whey,
    simple("b", "Creatine", 0.29, "Nutrex", "Creatine"),
    simple("c", "Gainer", 54.95, "Finaflex", "Mass Gainers"),
    simple("d", "Gummies", 18.75, "USN", "Multivitamin"),
];

export const address = {
    firstName: "Alex",
    lastName: "Sample",
    email: "alex@example.com",
    streetAdd1: "1 Example Street",
    streetAdd2: "",
    state: "MA",
    city: "Springfield",
    zip: "01089",
    phone: "555 010 0199",
};

export const handlers = [
    http.get(`${API}/products`, () => HttpResponse.json(products)),
    http.get(`${API}/products/:id`, ({ params }) => {
        const product = products.find(({ _id }) => _id === params.id);
        return product
            ? HttpResponse.json(product)
            : HttpResponse.json({ error: "Not found" }, { status: 404 });
    }),
];
