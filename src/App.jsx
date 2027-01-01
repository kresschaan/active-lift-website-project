import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import usePageTitle from "./hooks/use-page-title";
import Explore from "./Layout/Explore";
import Feature from "./Layout/Feature";
import Footer from "./Layout/Footer";
import Home from "./Layout/Home";

function scrollToSection(id) {
    const element = document.getElementById(id);
    if (!element) return;

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;
    element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

    // A section that is already in view will not move, so pulse it instead.
    const { top, bottom } = element.getBoundingClientRect();
    if (top >= 0 && bottom <= window.innerHeight) {
        element.classList.remove("motion-safe:animate-pulse", "animate-twice");
        requestAnimationFrame(() =>
            element.classList.add("motion-safe:animate-pulse", "animate-twice")
        );
    }
}

function App({ scrollTo }) {
    usePageTitle();
    // The key changes on every navigation, so a repeated click scrolls again.
    const { key } = useLocation();

    useEffect(() => {
        if (scrollTo) scrollToSection(scrollTo);
    }, [scrollTo, key]);

    return (
        <main>
            <Home />
            <Feature />
            <Explore />
            <Footer />
        </main>
    );
}

export default App;
