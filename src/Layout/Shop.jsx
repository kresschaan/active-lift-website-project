import { useState } from "react";
import Loader from "../Components/Loader";
import LoadError from "../Components/LoadError";
import ProductCard from "../Components/ProductCard";
import usePageTitle from "../hooks/use-page-title";
import { filterProducts } from "../lib/products";
import { useFetchProductsQuery } from "../store/api";
import Navigation from "./Navigation";

const PAGE_SIZE = 3;

const CATEGORIES = [
    ["all", "All Category"],
    ["BCAA", "BCAAs"],
    ["Creatine", "Creatine"],
    ["Mass Gainers", "Mass Gainers"],
    ["Multivitamin", "Multivitamin"],
    ["Whey Protein", "Whey Protein"],
    ["Testosterone Booster", "Testosterone Booster"],
];

const BRANDS = [
    ["all", "All Brands"],
    ["Evogen", "EVOGEN"],
    ["Finaflex", "FINAFLEX"],
    ["LyleFuel", "LYLE FUEL"],
    ["Natures Craft", "Natures Craft"],
    ["Nature Zen", "NATURE ZEN"],
    ["Nutrex", "NUTREX"],
    ["ProSupps", "PROSUPPS"],
    ["Optimum Nutrition", "OPTIMUM NUTRITION"],
    ["SAN", "SAN"],
    ["USN", "USN"],
];

const SORTING = [
    ["default", "Default Sorting"],
    ["Low to High", "Low to High"],
    ["High to Low", "High to Low"],
];

const labelClass = "pb-2 text-lg font-bold text-primary-2";

function Filter({ id, label, options, value, onChange, className = "" }) {
    return (
        <div className="w-full p-2 md:w-72">
            <label className={labelClass} htmlFor={id}>
                {label}
            </label>
            <select
                id={id}
                className={`mt-4 w-full border p-4 text-primary-gray-3 ${className}`}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {options.map(([optionValue, text]) => (
                    <option key={optionValue} value={optionValue}>
                        {text}
                    </option>
                ))}
            </select>
        </div>
    );
}

function Shop() {
    usePageTitle("Shop");
    const { data, isError, refetch } = useFetchProductsQuery();
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [brand, setBrand] = useState("all");
    const [sortBy, setSortBy] = useState("default");

    const products = filterProducts(data ?? [], {
        search,
        category,
        brand,
        sortBy,
    });

    return (
        <main className="relative h-full py-10">
            <h1 className="mb-6 pl-10 font-pt-sans text-4xl text-primary-1">
                SHOP
            </h1>

            <div className="flex flex-col justify-between px-10 font-pt-sans md:flex-row md:px-14">
                <div className="flex flex-col lg:w-4/5 lg:flex-row">
                    <div className="w-full p-2 md:w-72">
                        <label className={labelClass} htmlFor="search">
                            Search
                        </label>
                        <input
                            type="text"
                            className="mt-4 w-full border p-[14px] text-primary-gray-3"
                            id="search"
                            placeholder="Search Product"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                    <Filter
                        id="category"
                        label="Category"
                        options={CATEGORIES}
                        value={category}
                        onChange={setCategory}
                    />
                    <Filter
                        id="brand"
                        label="Brands"
                        options={BRANDS}
                        value={brand}
                        onChange={setBrand}
                    />
                </div>
                <Filter
                    id="sort"
                    label="Sort By"
                    options={SORTING}
                    value={sortBy}
                    onChange={setSortBy}
                    className="bg-primary-gray-5"
                />
            </div>

            {!data && !isError && <Loader className="h-[570px]" />}
            {!data && isError && (
                <LoadError
                    message="Products could not be loaded."
                    onRetry={refetch}
                />
            )}

            <ul className="flex flex-row flex-wrap items-center justify-center font-pt-sans">
                {products.slice(0, visibleCount).map((product) => (
                    <ProductCard key={product._id} product={product} />
                ))}
            </ul>

            <p role="status" className="text-center font-pt-sans text-2xl">
                {data &&
                    products.length === 0 &&
                    "No products found. Change your filters for more results."}
            </p>

            <div className="my-10 flex flex-row items-center justify-center py-10">
                {visibleCount < products.length && (
                    <button
                        type="button"
                        className="w-72 border bg-primary-gray-4 p-4 text-center text-white"
                        onClick={() =>
                            setVisibleCount(visibleCount + PAGE_SIZE)
                        }
                    >
                        LOAD MORE
                    </button>
                )}
            </div>
            <Navigation />
        </main>
    );
}

export default Shop;
