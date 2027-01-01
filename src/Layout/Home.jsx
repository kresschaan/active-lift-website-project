import Navigation from "./Navigation";

function Home() {
    return (
        <section id="home" className="main-img-background h-screen">
            <div className="absolute">
                <img
                    src="/images/main/white-logo.png"
                    alt="Active Lift"
                    width="201"
                    height="131"
                    draggable="false"
                />
            </div>
            <Navigation />
        </section>
    );
}

export default Home;
