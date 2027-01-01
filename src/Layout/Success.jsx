import { useEffect } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import Loader from "../Components/Loader";
import LoadError from "../Components/LoadError";
import usePageTitle from "../hooks/use-page-title";
import { formatCents } from "../lib/money";
import { useFetchOrderQuery } from "../store/api";
import { orderSettled } from "../store/cartSlice";

function statusText(status, redirectStatus) {
    if (status === "paid") {
        return "Your payment is confirmed and we are getting your order ready.";
    }
    if (redirectStatus === "succeeded") {
        return "Your payment went through and is being confirmed. Reload this page to see the latest status.";
    }
    return "We have not received a payment for this order yet.";
}

function Receipt({ order, redirectStatus }) {
    return (
        <div className="p-6 lg:mb-10 lg:border lg:border-outline lg:p-10">
            <h2 className="mb-8 text-2xl">Customer Information</h2>
            <p className="mb-10">{statusText(order.status, redirectStatus)}</p>
            <div className="flex w-full flex-col justify-evenly gap-6 xl:flex-row">
                <div>
                    <h3>Shipping Address:</h3>
                    <p>{`${order.firstName} ${order.lastName}`}</p>
                    <p>{order.streetAdd1}</p>
                    <p>{order.streetAdd2}</p>
                    <p>{`${order.city}, ${order.state} ${order.zip}`}</p>
                    <p>Phone: {order.phone}</p>
                    <p>Shipping Method: {order.shippingOption}</p>
                </div>
                <div>
                    <h3>Payment Method:</h3>
                    <p>Card, processed by Stripe</p>
                    <dl className="mt-5">
                        {[
                            ["Shipping:", order.shippingCents],
                            ["Tax:", order.taxCents],
                            ["Total:", order.totalCents],
                        ].map(([label, cents]) => (
                            <div
                                key={label}
                                className="flex flex-row justify-between"
                            >
                                <dt>{label}</dt>
                                <dd>{formatCents(cents)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </div>
    );
}

function Success() {
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();
    const id = searchParams.get("id");
    const redirectStatus = searchParams.get("redirect_status");
    const saved = useSelector((state) => state.cart.order);
    const isSavedOrder = Boolean(id) && saved?.id === id;

    const {
        data: order,
        error,
        refetch,
    } = useFetchOrderQuery(
        { id, accessToken: saved?.accessToken },
        { skip: !isSavedOrder }
    );

    const isPaid = order?.status === "paid" || redirectStatus === "succeeded";
    const shouldSettle = Boolean(order) && isPaid && !saved?.settled;

    usePageTitle(isPaid ? "Order confirmed" : "Order");

    useEffect(() => {
        if (shouldSettle) dispatch(orderSettled());
    }, [shouldSettle, dispatch]);

    if (!id) return <Navigate to="/home" replace />;

    let details;

    if (!isSavedOrder) {
        details = (
            <p className="p-10">
                Order details are only available in the browser that placed the
                order.
            </p>
        );
    } else if (order) {
        details = <Receipt order={order} redirectStatus={redirectStatus} />;
    } else if (error) {
        details = (
            <LoadError
                message="Your order details could not be loaded."
                onRetry={refetch}
            />
        );
    } else {
        return <Loader />;
    }

    const needsPayment = Boolean(order) && !isPaid;

    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center lg:flex-row">
            <div className="z-10 m-4 flex flex-1 flex-col items-center justify-center rounded-xl bg-white/90 lg:rounded-none">
                <div className="flex flex-row px-4 pt-10 lg:mb-16">
                    {isPaid && (
                        <FaCheckCircle
                            className="mx-2 mt-1 shrink-0 text-3xl text-tertiary-1"
                            aria-hidden="true"
                        />
                    )}
                    <h1 className="font-pt-sans text-2xl tracking-wider md:text-4xl">
                        {needsPayment
                            ? "Payment was not completed"
                            : isPaid
                              ? "Thank you for your order!"
                              : "Your order"}
                    </h1>
                </div>

                <div className="flex w-full flex-col px-4 pb-14 font-pt-sans lg:px-20">
                    {details}
                    <Link
                        className="rounded-[8px] border-2 bg-primary-gray-3 p-4 text-center text-xl font-bold text-white"
                        to={needsPayment ? "/cart" : "/shop"}
                    >
                        {needsPayment ? "Return to Cart" : "Continue Shopping"}
                    </Link>
                </div>
            </div>

            <div className="absolute inset-0 lg:static lg:h-screen lg:flex-1">
                <img
                    className="h-full w-full object-cover"
                    src="/images/checkout/checkout-img.jpg"
                    alt=""
                    draggable="false"
                />
            </div>
        </main>
    );
}

export default Success;
