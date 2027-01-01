import { TfiArrowCircleLeft } from "react-icons/tfi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import OrderTotals from "../Components/OrderTotals";
import QuantityStepper from "../Components/QuantityStepper";
import usePageTitle from "../hooks/use-page-title";
import { formatCents, toCents } from "../lib/money";
import {
    lineCents,
    removeItem,
    selectCount,
    selectTotals,
    setShippingOption,
    updateQuantity,
} from "../store/cartSlice";

const SHIPPING_OPTIONS = [
    { value: "Delivery", note: "Local or International Shipping $30.00" },
    { value: "Pick Up", note: "In Store $0.00" },
];

const itemKey = (item) => `${item.productId}:${item.variant}`;

function CartItem({ item }) {
    const dispatch = useDispatch();
    const fullName = item.variant ? `${item.name}, ${item.variant}` : item.name;

    return (
        <li className="mt-6 flex w-full flex-col border-b border-outline bg-white lg:mt-0 lg:min-h-[420px] lg:flex-row">
            <div className="flex w-full flex-row items-center justify-center lg:w-2/5">
                <img
                    className="h-72 w-72 border border-outline object-cover"
                    src={item.image}
                    alt=""
                    draggable="false"
                    loading="lazy"
                />
            </div>

            <div className="flex w-full flex-col items-center justify-center lg:w-3/5">
                <div className="flex w-full flex-row justify-between py-10 text-xl sm:p-10 lg:-translate-y-10">
                    <div>
                        <h3>{item.name}</h3>
                        {item.variant && (
                            <p className="text-base text-primary-gray-3">
                                {item.variant}
                            </p>
                        )}
                    </div>
                    <p>{formatCents(toCents(item.price))}</p>
                </div>
                <div className="p-10 pt-0 lg:pt-10">
                    <QuantityStepper
                        value={item.quantity}
                        onChange={(quantity) =>
                            dispatch(updateQuantity({ ...item, quantity }))
                        }
                        name={fullName}
                    />
                </div>
                <button
                    type="button"
                    className="w-full bg-primary-gray-2 p-4 text-white lg:w-1/2"
                    aria-label={`Remove ${fullName}`}
                    onClick={() => dispatch(removeItem(item))}
                >
                    REMOVE
                </button>
            </div>
        </li>
    );
}

function Cart() {
    usePageTitle("Cart");
    const dispatch = useDispatch();
    const items = useSelector((state) => state.cart.items);
    const shippingOption = useSelector((state) => state.cart.shippingOption);
    const count = useSelector(selectCount);
    const totals = useSelector(selectTotals);
    const isEmpty = items.length === 0;

    return (
        <main className="flex min-h-screen flex-col font-pt-sans lg:h-screen lg:flex-row">
            <div className="flex w-full flex-col p-6 sm:p-10 lg:w-3/5">
                <Link
                    className="mb-6 flex flex-row items-center self-start text-2xl text-primary-2"
                    to="/shop"
                >
                    <TfiArrowCircleLeft
                        className="mr-3"
                        size={26}
                        aria-hidden="true"
                    />
                    Back to Shop
                </Link>
                <div className="flex w-full flex-row">
                    <h1 className="mb-6 text-4xl text-primary-2">CART</h1>
                    <p className="p-2" aria-live="polite">
                        ({count} {count === 1 ? "item" : "items"} :{" "}
                        {formatCents(totals.subtotalCents)})
                    </p>
                </div>

                <fieldset className="text-lg">
                    <legend>HOW TO GET IT</legend>
                    <div className="flex flex-col lg:flex-row">
                        {SHIPPING_OPTIONS.map(({ value, note }) => (
                            <label
                                key={value}
                                className="mb-2 block min-h-[120px] w-full cursor-pointer border border-outline p-4 lg:m-2"
                            >
                                <input
                                    type="radio"
                                    name="delivery"
                                    value={value}
                                    checked={shippingOption === value}
                                    onChange={() =>
                                        dispatch(setShippingOption(value))
                                    }
                                />
                                <span className="m-2">{value}</span>
                                <span className="m-2 ml-5 block">{note}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <h2 className="mt-4 border bg-tertiary-1 p-4 text-2xl text-white lg:m-2">
                    ORDER ITEMS
                </h2>
                {isEmpty && (
                    <p className="mt-4 w-full p-4 text-2xl lg:m-2">
                        NO ITEMS ADDED TO CART
                    </p>
                )}
                {/* On wide screens the list scrolls inside its column. */}
                <ul className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                    {items.map((item) => (
                        <CartItem key={itemKey(item)} item={item} />
                    ))}
                </ul>
            </div>

            <div className="w-full border-outline p-6 sm:p-10 lg:w-2/5 lg:overflow-y-auto lg:border-l lg:py-20">
                <h2 className="mb-6 text-4xl text-primary-2">ORDER SUMMARY</h2>
                {isEmpty && (
                    <p className="mb-6 text-2xl text-primary-2">
                        You have no items in your cart.
                    </p>
                )}
                <ul className="text-lg">
                    {items.map((item) => (
                        <li
                            key={itemKey(item)}
                            className="flex flex-row justify-between pb-4"
                        >
                            <span>{item.name}</span>
                            <span>{formatCents(lineCents(item))}</span>
                        </li>
                    ))}
                </ul>
                <div className="mt-2 border-y border-outline p-6 text-xl sm:p-10">
                    <OrderTotals totals={totals} />
                </div>

                <Link
                    className="mt-6 flex h-14 items-center justify-center bg-primary-gray-2 px-4 text-xl font-bold text-white"
                    to={isEmpty ? "/shop" : "/shipping"}
                >
                    {isEmpty ? "CONTINUE SHOPPING" : "EXPRESS CHECKOUT"}
                </Link>
            </div>
        </main>
    );
}

export default Cart;
