import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { FaCheckCircle, FaShoppingCart } from "react-icons/fa";
import { toCartItem } from "../lib/products";
import { addItem } from "../store/cartSlice";

function AddToCart({ product, variant = "", quantity = 1 }) {
    const dispatch = useDispatch();
    const [justAdded, setJustAdded] = useState(false);

    useEffect(() => {
        if (!justAdded) return;
        const timer = setTimeout(() => setJustAdded(false), 1000);
        return () => clearTimeout(timer);
    }, [justAdded]);

    const handleClick = () => {
        dispatch(addItem({ ...toCartItem(product, variant), quantity }));
        setJustAdded(true);
    };

    const Icon = justAdded ? FaCheckCircle : FaShoppingCart;

    return (
        <button
            type="button"
            className="relative z-10 mt-4 flex h-[60px] w-full items-center justify-center bg-tertiary-1 py-4 text-base leading-none text-white"
            onClick={handleClick}
        >
            <Icon className="m-2" size={20} aria-hidden="true" />
            <span aria-live="polite">
                {justAdded ? "Added" : "Add to Cart"}
            </span>{" "}
            <span className="sr-only">{product.name}</span>
        </button>
    );
}

export default AddToCart;
