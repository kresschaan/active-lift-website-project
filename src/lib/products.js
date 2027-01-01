export function filterProducts(
    products,
    { search = "", brand = "all", category = "all", sortBy = "default" }
) {
    const term = search.trim().toLowerCase();

    const matches = products.filter(
        (product) =>
            product.name.toLowerCase().includes(term) &&
            (brand === "all" || product.brand === brand) &&
            (category === "all" || product.category === category)
    );

    if (sortBy === "Low to High") matches.sort((a, b) => a.price - b.price);
    if (sortBy === "High to Low") matches.sort((a, b) => b.price - a.price);

    return matches;
}

/** Images are stored in the same order as varieties, when there is one each. */
export function variantImage(product, variant) {
    return product.image[product.variant.indexOf(variant)] ?? product.image[0];
}

export const toCartItem = (product, variant) => ({
    productId: product._id,
    name: product.name,
    image: variantImage(product, variant),
    price: product.price,
    variant,
});
