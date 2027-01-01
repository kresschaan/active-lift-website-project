import { useRef, useState } from "react";
import {
    PaymentElement,
    useElements,
    useStripe,
} from "@stripe/react-stripe-js";
import { ImSpinner3 } from "react-icons/im";
import { useDispatch, useSelector } from "react-redux";
import { errorMessage, useCreateOrderMutation } from "../store/api";
import { orderPlaced, selectCheckoutCart } from "../store/cartSlice";
import OrderTotals from "./OrderTotals";

function CheckoutForm({ clientSecret, totals }) {
    const stripe = useStripe();
    const elements = useElements();
    const dispatch = useDispatch();
    const cart = useSelector(selectCheckoutCart);
    const address = useSelector((state) => state.cart.address);
    const [createOrder] = useCreateOrderMutation();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    // A declined card is retried against the same order, not a second one.
    const orderId = useRef(null);

    const pay = async () => {
        // Validates the card fields first, so a typo does not create an order.
        const { error: formError } = await elements.submit();
        if (formError) return formError.message;

        if (!orderId.current) {
            const result = await createOrder({
                ...address,
                ...cart,
                paymentIntentId: clientSecret.split("_secret_")[0],
            });
            if (result.error) return errorMessage(result.error);

            orderId.current = result.data.id;
            dispatch(orderPlaced(result.data));
        }

        // On success the browser leaves for return_url and this never resolves.
        const { error: paymentError } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/success?id=${orderId.current}`,
            },
        });
        return paymentError?.message;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!stripe || !elements || isSubmitting) return;

        setIsSubmitting(true);
        setError("");

        const problem = await pay().catch(
            () => "Something went wrong. Please try again."
        );

        if (problem) setError(problem);
        setIsSubmitting(false);
    };

    return (
        <form className="form-checkout-container" onSubmit={handleSubmit}>
            <h2 className="mb-10 text-2xl text-primary-2">Payment Method</h2>
            <PaymentElement
                onLoadError={() =>
                    setError(
                        "The payment form could not be loaded. Please reload the page."
                    )
                }
            />
            <div className="mt-16 flex flex-col text-xl md:p-10">
                <OrderTotals totals={totals} />
            </div>

            <div className="mt-6 text-sm text-gray-500">
                <p>Demo</p>
                <p>Card Number: 4242 4242 4242 4242</p>
                <p>Expiration: Any future date</p>
                <p>CVC: Any 3 digits</p>
                <p>Country: Any</p>
            </div>

            {error && (
                <p role="alert" className="mt-6 text-red-600">
                    {error}
                </p>
            )}

            <button
                className="mt-10 flex h-12 w-full items-center justify-center rounded-[8px] border-2 bg-primary-2 px-16 text-white disabled:opacity-70"
                disabled={!stripe || isSubmitting}
            >
                {isSubmitting ? (
                    <>
                        <ImSpinner3
                            className="animate-spin text-2xl"
                            aria-hidden="true"
                        />
                        <span className="sr-only">Processing payment</span>
                    </>
                ) : (
                    "Checkout"
                )}
            </button>
        </form>
    );
}

export default CheckoutForm;
