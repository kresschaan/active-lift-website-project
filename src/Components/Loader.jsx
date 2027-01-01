const DELAYS = ["-0.4s", "-0.3s", "-0.2s", "-0.1s", "-0.9s", "-0.8s"];

function Loader({ className = "h-screen" }) {
    return (
        <div
            role="status"
            className={`flex flex-col items-center justify-center ${className}`}
        >
            <span className="sr-only">Loading</span>
            <div className="flex flex-row items-center justify-center">
                {DELAYS.map((animationDelay) => (
                    <div
                        key={animationDelay}
                        className="m-2 h-8 w-8 animate-bounce rounded-full bg-primary-1 sm:h-10 sm:w-10"
                        style={{ animationDelay }}
                    ></div>
                ))}
            </div>
        </div>
    );
}

export default Loader;
