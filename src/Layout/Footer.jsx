import { Link } from "react-router-dom";

const ATHLETES = [
    { name: "CHRIS BUMSTEAD", image: "chris-bumstead.jpeg" },
    { name: "VLADISLAVA", image: "vladislava.jpg" },
    { name: "MIKE THURSTON", image: "mike-thurston.jpeg" },
];

const POLICY_LINKS = [
    { to: "/policy/privacy", label: "Privacy Policy" },
    { to: "/policy/shipping", label: "Shipping Policy" },
    { to: "/policy/returnsrefund", label: "Returns and Refunds Policy" },
];

const MENU_LINKS = [
    { to: "/home", label: "Home", section: true },
    { to: "/shop", label: "Shop" },
    { to: "/supplements", label: "Supplements", section: true },
    { to: "/contactus", label: "Contact Us", section: true },
    { to: "/cart", label: "Cart" },
];

const MAP_URL =
    "https://www.google.com/maps/search/?api=1&query=945+New+Saddle+Drive+West+Springfield+MA+01089";

const contactClass = "pb-2 font-pt-serif text-xl hover:underline";

function FooterLinks({ title, links, className }) {
    return (
        <div className={`flex flex-col items-center ${className}`}>
            <h2 className="pb-2 font-pt-sans text-2xl">{title}</h2>
            {links.map(({ to, label, section }) => (
                <Link
                    key={to}
                    to={to}
                    preventScrollReset={section}
                    className="pb-2 font-pt-serif text-xl hover:text-primary-1"
                >
                    {label}
                </Link>
            ))}
        </div>
    );
}

function Footer() {
    return (
        <section className="pattern-img-background">
            <h2 className="mb-6 pt-20 text-center font-pt-sans text-4xl font-bold text-primary-1">
                OUR ATHLETES
            </h2>

            <div className="align-center mb-20 mr-8 flex flex-col justify-center p-10 lg:mr-0 lg:flex-row lg:justify-around">
                {ATHLETES.map(({ name, image }) => (
                    <div
                        key={name}
                        className="relative m-6 w-full border lg:w-4/12"
                    >
                        <img
                            className="h-[600px] w-full object-cover lg:h-full"
                            src={`/images/footer/${image}`}
                            alt=""
                            draggable="false"
                            loading="lazy"
                        />
                        <h3 className="absolute bottom-0 z-30 mb-10 -translate-x-8 bg-tertiary-1 p-6 font-pt-sans text-2xl tracking-widest text-white">
                            {name}
                        </h3>
                    </div>
                ))}
            </div>

            <footer className="flex flex-col bg-tertiary-1">
                <div className="flex flex-col items-center justify-center p-10 text-white lg:flex-row">
                    <div className="m-4 flex w-full flex-col items-center justify-center text-center">
                        <FooterLinks
                            title="OUR POLICY"
                            links={POLICY_LINKS}
                            className="lg:items-start"
                        />
                    </div>
                    <FooterLinks
                        title="MENU"
                        links={MENU_LINKS}
                        className="m-4 w-full justify-center"
                    />
                    <address
                        id="contactus"
                        className="m-4 flex w-full flex-col items-center justify-center not-italic"
                    >
                        <div className="flex flex-col items-center justify-center text-center lg:items-start lg:text-left">
                            <h2 className="pb-2 font-pt-sans text-2xl">
                                CONTACT US
                            </h2>
                            <a
                                className={contactClass}
                                href="mailto:customerserv@example.com?subject=Inquiry%20Active%20Lift"
                            >
                                Email: customerserv@example.com
                            </a>
                            <a
                                className={contactClass}
                                href="tel:+639211234341"
                            >
                                Phone: +63 921 123 4341
                            </a>
                            <a
                                className={contactClass}
                                href={MAP_URL}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Address: 945 New Saddle Drive West
                                <br />
                                Springfield, MA 01089
                            </a>
                        </div>
                    </address>
                </div>
                <Link
                    to="/home"
                    preventScrollReset
                    className="mx-auto mb-32 flex flex-col items-center justify-center pb-10 text-white"
                >
                    <img
                        src="/images/main/white-logo.png"
                        alt=""
                        width="201"
                        height="131"
                        draggable="false"
                        loading="lazy"
                    />
                    <span className="font-pt-sans">2023 Active Lift, LLC</span>
                </Link>
            </footer>
        </section>
    );
}

export default Footer;
