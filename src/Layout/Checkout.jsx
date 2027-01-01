import { useEffect, useRef, useState } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import CheckoutForm from "../Components/CheckoutForm";
import Loader from "../Components/Loader";
import LoadError from "../Components/LoadError";
import usePageTitle from "../hooks/use-page-title";
import { stripePromise } from "../lib/stripe";
import { errorMessage, useCreatePaymentIntentMutation } from "../store/api";
import { selectCheckoutCart } from "../store/cartSlice";

function Checkout() {
    usePageTitle("Checkout");
    const cart = useSelector(selectCheckoutCart);
    const [createPaymentIntent, { data, error }] =
        useCreatePaymentIntentMutation();
    const [stripeFailed, setStripeFailed] = useState(!stripePromise);
    const requested = useRef(false);

    useEffect(() => {
        // One payment per visit, including under StrictMode's double effects.
        if (requested.current) return;
        requested.current = true;
        createPaymentIntent(cart);
    }, [cart, createPaymentIntent]);

    useEffect(() => {
        stripePromise?.catch(() => setStripeFailed(true));
    }, []);

    let content = <Loader />;

    if (stripeFailed) {
        content = (
            <LoadError
                message="Payments are not available right now."
                onRetry={() => window.location.reload()}
            />
        );
    } else if (error) {
        content = (
            <LoadError
                message={errorMessage(error)}
                onRetry={() => createPaymentIntent(cart)}
            />
        );
    } else if (data) {
        content = (
            <Elements
                stripe={stripePromise}
                options={{ clientSecret: data.clientSecret }}
            >
                <CheckoutForm
                    clientSecret={data.clientSecret}
                    totals={data.totals}
                />
            </Elements>
        );
    }

    return (
        <main className="flex w-full flex-col font-pt-sans lg:py-20">
            <div className="flex w-full flex-row justify-between px-4 pt-8 md:px-10">
                <h1 className="text-3xl text-primary-2 md:text-4xl">
                    EXPRESS CHECKOUT
                </h1>
                <Link className="self-center underline" to="/cart">
                    Edit cart
                </Link>
            </div>
            {content}
        </main>
    );
}

export default Checkout;
