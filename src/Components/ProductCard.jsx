import { Link } from "react-router-dom";
import { formatCents, toCents } from "../lib/money";
import AddToCart from "./AddToCart";
import Reviews from "./Reviews";

function ProductCard({ product }) {
    return (
        <li className="relative m-4 h-[570px] w-72 bg-white p-4 shadow-3xl">
            <img
                className="aspect-square w-full object-cover"
                src={product.image[0]}
                alt=""
                draggable="false"
                loading="lazy"
            />
            <div className="mt-4 flex flex-col items-center justify-center text-center">
                <h2 className="text-xl">
                    {/* The ::after covers the card, so all of it is clickable. */}
                    <Link
                        className="after:absolute after:inset-0"
                        to={`/product-details/${product._id}`}
                    >
                        {product.name}
                    </Link>
                </h2>
                <Reviews review={product.review} />

                <div className="absolute bottom-0 w-full p-4">
                    <p className="py-2 text-xl">
                        {formatCents(toCents(product.price))}
                    </p>
                    <AddToCart product={product} variant={product.variant[0]} />
                </div>
            </div>
        </li>
    );
}

export default ProductCard;
