import { Link } from "react-router-dom";
import Loader from "../Components/Loader";
import LoadError from "../Components/LoadError";
import Reviews from "../Components/Reviews";
import { formatCents, toCents } from "../lib/money";
import { useFetchProductsQuery } from "../store/api";

function Explore() {
    const { data, isError, refetch } = useFetchProductsQuery();

    return (
        <section id="supplements" className="relative bg-primary-gray-1 pb-20">
            <h2 className="mb-14 text-center font-pt-sans text-4xl">
                EXPLORE PRODUCTS
            </h2>

            {!data && !isError && <Loader className="h-[480px]" />}
            {!data && isError && (
                <LoadError
                    message="Products could not be loaded."
                    onRetry={refetch}
                />
            )}

            <div className="flex flex-row flex-wrap items-center justify-center font-pt-sans">
                {data?.slice(0, 8).map((product) => (
                    <Link
                        key={product._id}
                        to="/shop"
                        className="m-4 block h-full w-full border border-outline bg-white lg:h-[480px] lg:w-72"
                    >
                        <img
                            className="aspect-square w-full object-cover"
                            src={product.image[0]}
                            alt=""
                            draggable="false"
                            loading="lazy"
                        />
                        <div className="mt-4 flex flex-col items-center justify-center text-center">
                            <h3 className="text-xl">{product.name}</h3>
                            <Reviews review={product.review} />
                            <p className="py-2 text-xl">
                                {formatCents(toCents(product.price))}
                            </p>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default Explore;
