import usePageTitle from "../hooks/use-page-title";

/** Shown by the router when a page fails to render or its code fails to load. */
function ErrorPage() {
    usePageTitle("Something went wrong");

    return (
        <main
            role="alert"
            className="flex h-screen flex-col items-center justify-center p-6 text-center font-pt-sans"
        >
            <h1 className="mb-6 text-4xl text-primary-1">
                SOMETHING WENT WRONG
            </h1>
            <button
                type="button"
                className="w-72 bg-primary-gray-4 p-4 text-white"
                onClick={() => window.location.reload()}
            >
                RELOAD THE PAGE
            </button>
        </main>
    );
}

export default ErrorPage;
