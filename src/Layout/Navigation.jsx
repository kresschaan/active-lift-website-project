import { useState } from "react";
import { FaCartShopping } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { selectCount } from "../store/cartSlice";

// Sections of the home page scroll into view from wherever the visitor is, so
// their links skip the usual jump to the top.
const LINKS = [
    { to: "/home", label: "Home", section: true },
    { to: "/shop", label: "Shop" },
    { to: "/supplements", label: "Supplements", section: true },
    { to: "/contactus", label: "Contact Us", section: true },
];

const linkClass = "font-bold text-white hover:text-primary-1";

function NavLink({ to, label, section, className = "", onClick }) {
    return (
        <Link
            to={to}
            preventScrollReset={section}
            className={`${linkClass} ${className}`}
            onClick={onClick}
        >
            {label}
        </Link>
    );
}

function Navigation() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const count = useSelector(selectCount);
    const cartLabel = `Cart, ${count} ${count === 1 ? "item" : "items"}`;
    const closeMenu = () => setIsMenuOpen(false);

    return (
        <div className="flex items-center justify-center">
            <nav
                aria-label="Main"
                className="fixed bottom-0 z-40 mb-8 h-20 w-1/2 rounded-full bg-primary-nav backdrop-blur-lg md:w-5/6 lg:w-2/5"
            >
                {isMenuOpen && (
                    <div
                        id="mobile-menu"
                        className="absolute flex h-[230px] w-full -translate-y-[250px] flex-col items-center justify-center rounded-xl bg-primary-gray-4 backdrop-blur-2xl md:hidden"
                    >
                        {LINKS.map((link) => (
                            <NavLink
                                key={link.to}
                                {...link}
                                className="p-2"
                                onClick={closeMenu}
                            />
                        ))}
                        <Link
                            to="/cart"
                            aria-label={cartLabel}
                            className={`flex flex-row items-center justify-center p-2 ${linkClass}`}
                        >
                            Cart
                            {count > 0 && (
                                <span className="ml-4 h-6 min-w-6 rounded-full bg-red-400 px-1 text-center">
                                    {count}
                                </span>
                            )}
                        </Link>
                    </div>
                )}

                <div className="flex h-full flex-row items-center justify-evenly md:hidden">
                    <NavLink {...LINKS[3]} onClick={closeMenu} />
                    <button
                        type="button"
                        aria-label="Menu"
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-menu"
                        className={`group relative my-2 h-12 w-12 text-white ${
                            isMenuOpen ? "open" : ""
                        }`}
                        onClick={() => setIsMenuOpen((open) => !open)}
                    >
                        <span className="hamburger-top group-hover:bg-primary-1"></span>
                        <span className="hamburger-middle group-hover:bg-primary-1"></span>
                        <span className="hamburger-bottom group-hover:bg-primary-1"></span>
                    </button>
                </div>

                <div className="hidden h-full flex-row items-center justify-evenly md:flex">
                    {LINKS.map((link) => (
                        <NavLink key={link.to} {...link} />
                    ))}
                    <Link
                        to="/cart"
                        aria-label={cartLabel}
                        className={linkClass}
                    >
                        {count > 0 && (
                            <span className="absolute h-6 min-w-6 -translate-y-3 translate-x-4 rounded-full bg-red-400 px-1 text-center text-white">
                                {count}
                            </span>
                        )}
                        <FaCartShopping
                            className="h-8 w-8"
                            aria-hidden="true"
                        />
                    </Link>
                </div>
            </nav>
        </div>
    );
}

export default Navigation;
