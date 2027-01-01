import { Link } from "react-router-dom";
import usePageTitle from "../hooks/use-page-title";

function NotFound() {
    usePageTitle("Page not found");

    return (
        <main className="flex h-screen flex-col items-center justify-center p-6 text-center font-pt-sans">
            <h1 className="mb-6 text-4xl text-primary-1">PAGE NOT FOUND</h1>
            <Link className="w-72 bg-primary-gray-4 p-4 text-white" to="/shop">
                BACK TO SHOP
            </Link>
        </main>
    );
}

export default NotFound;
