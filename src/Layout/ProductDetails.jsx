import { useState } from "react";
import { FaPhone, FaShippingFast } from "react-icons/fa";
import { TfiArrowCircleLeft, TfiArrowCircleRight } from "react-icons/tfi";
import { Link, useParams } from "react-router-dom";
import AddToCart from "../Components/AddToCart";
import Loader from "../Components/Loader";
import LoadError from "../Components/LoadError";
import QuantityStepper from "../Components/QuantityStepper";
import usePageTitle from "../hooks/use-page-title";
import { formatCents, toCents } from "../lib/money";
import { useFetchProductQuery } from "../store/api";
import Navigation from "./Navigation";
import NotFound from "./NotFound";

const rowClass =
    "flex items-center justify-between border-b border-gray-200 py-6";

function Disclosure({ title, icon: Icon, children }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-gray-200 py-4">
            <h2>
                <button
                    type="button"
                    className="flex w-full items-center justify-between font-pt-sans text-lg leading-4 text-gray-800"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {title}
                    <Icon className="mr-4" size={22} aria-hidden="true" />
                </button>
            </h2>
            {isOpen && (
                <p className="mt-4 pr-12 pt-4 font-pt-serif leading-normal">
                    {children}
                </p>
            )}
        </div>
    );
}

function Product({ product }) {
    const [quantity, setQuantity] = useState(1);
    const [variant, setVariant] = useState(product.variant[0] ?? "");
    const [mainImage, setMainImage] = useState(product.image[0]);

    return (
        <div className="items-start justify-center px-4 py-12 lg:flex">
            <div className="flex flex-col items-center justify-center">
                <img
                    className="aspect-square w-[500px] max-w-full object-cover"
                    alt={product.name}
                    draggable="false"
                    src={mainImage}
                />
                <div className="mt-3 flex flex-row flex-wrap items-center justify-center lg:justify-between lg:pr-10">
                    {product.image.map((image, index) => (
                        <button
                            key={image}
                            type="button"
                            aria-label={`Show image ${index + 1} of ${product.image.length}`}
                            aria-pressed={image === mainImage}
                            onClick={() => setMainImage(image)}
                        >
                            <img
                                className="mb-2 h-28 w-28 border border-outline object-cover sm:h-48 sm:w-48"
                                alt=""
                                draggable="false"
                                loading="lazy"
                                src={image}
                            />
                        </button>
                    ))}
                </div>
            </div>
            <div className="mt-6 w-full md:mt-0 lg:ml-8 lg:w-1/2 xl:w-2/5">
                <div className={rowClass}>
                    <h1 className="font-pt-sans text-xl leading-none">
                        {product.name}
                    </h1>
                    <p className="font-pt-sans text-xl leading-none">
                        {formatCents(toCents(product.price))}
                    </p>
                </div>
                {product.variant.length > 0 && (
                    <div className={rowClass}>
                        <label
                            className="font-pt-sans text-lg leading-4"
                            htmlFor="variety"
                        >
                            Variety
                        </label>
                        <select
                            className="border p-4 text-primary-gray-3"
                            id="variety"
                            value={variant}
                            onChange={(event) => setVariant(event.target.value)}
                        >
                            {product.variant.map((option) => (
                                <option key={option}>{option}</option>
                            ))}
                        </select>
                    </div>
                )}
                <div className={rowClass}>
                    <p className="font-pt-sans text-lg leading-4">Quantity</p>
                    <QuantityStepper
                        value={quantity}
                        onChange={setQuantity}
                        name={product.name}
                    />
                </div>

                <p className="my-6 w-full font-pt-serif text-lg leading-relaxed">
                    {product.description}
                </p>
                <AddToCart
                    product={product}
                    variant={variant}
                    quantity={quantity}
                />
                <div className="mt-7 border-t border-gray-200">
                    <Disclosure
                        title="Shipping and Returns"
                        icon={FaShippingFast}
                    >
                        You will be responsible for paying for your own shipping
                        costs for returning your item. Shipping costs are
                        nonrefundable
                    </Disclosure>
                    <Disclosure title="Contact Us" icon={FaPhone}>
                        If you have any questions on how to return your item to
                        us, contact us.
                    </Disclosure>
                </div>
            </div>
        </div>
    );
}

function ProductDetails() {
    const { id } = useParams();
    const { currentData, error, refetch } = useFetchProductQuery(id);
    usePageTitle(currentData?.name ?? "Product");

    // 400 is the server's answer to an id that cannot exist.
    if (error?.status === 404 || error?.status === 400) return <NotFound />;

    return (
        <main className="relative h-full py-20">
            <div className="flex flex-row justify-between px-4 font-pt-sans text-xl text-primary-1 sm:px-10 sm:text-3xl">
                <Link className="flex flex-row items-center" to="/shop">
                    <TfiArrowCircleLeft
                        className="mr-3"
                        size={26}
                        aria-hidden="true"
                    />
                    Back to Shop
                </Link>
                <Link className="flex flex-row items-center" to="/cart">
                    Checkout
                    <TfiArrowCircleRight
                        className="ml-3"
                        size={26}
                        aria-hidden="true"
                    />
                </Link>
            </div>

            {currentData && (
                <Product key={currentData._id} product={currentData} />
            )}
            {!currentData && !error && <Loader />}
            {!currentData && error && (
                <LoadError
                    message="This product could not be loaded."
                    onRetry={refetch}
                />
            )}
            <Navigation />
        </main>
    );
}

export default ProductDetails;
