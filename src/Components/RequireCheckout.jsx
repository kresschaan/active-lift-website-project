import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

/** Keeps the checkout steps in order: cart, then address, then payment. */
function RequireCheckout() {
    const { pathname } = useLocation();
    const hasItems = useSelector((state) => state.cart.items.length > 0);
    const hasAddress = useSelector((state) => Boolean(state.cart.address));

    if (!hasItems) return <Navigate to="/cart" replace />;
    if (pathname === "/checkout" && !hasAddress) {
        return <Navigate to="/shipping" replace />;
    }
    return <Outlet />;
}

export default RequireCheckout;
