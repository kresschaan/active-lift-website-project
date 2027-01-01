function LoadError({ message, onRetry }) {
    return (
        <div
            role="alert"
            className="flex flex-col items-center justify-center p-10 text-center font-pt-sans"
        >
            <p className="mb-6 text-xl">{message}</p>
            <button
                type="button"
                className="w-72 border bg-primary-gray-4 p-4 text-white"
                onClick={onRetry}
            >
                TRY AGAIN
            </button>
        </div>
    );
}

export default LoadError;
