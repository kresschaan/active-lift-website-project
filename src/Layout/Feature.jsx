import { BiRightArrowAlt } from "react-icons/bi";
import { Link } from "react-router-dom";

const BRANDS = [
    { name: "LYLE FUEL", image: "lyfefuel.jpg" },
    { name: "EVOGEN", image: "evogen.jpg" },
    { name: "NATURE ZEN", image: "naturezen.jpg" },
    { name: "OPTIMUM NUTRITION", image: "optimumnutrition.jpg" },
];

function Feature() {
    return (
        <section className="relative h-4/5 bg-primary-gray-1 py-20">
            <div className="flex flex-col items-center justify-center text-center">
                <h1 className="mb-6 font-pt-sans text-4xl">ACTIVE LIFT</h1>
                <h2 className="p-6 font-pt-sans text-3xl font-bold tracking-widest text-primary-1 md:text-4xl lg:text-5xl xl:p-0">
                    WE CARRY THE HIGHEST QUALITY SUPPLEMENTS
                </h2>
            </div>

            <div className="align-center flex flex-col justify-center p-4 lg:flex-row lg:justify-around">
                {BRANDS.map(({ name, image }) => (
                    <div
                        key={name}
                        className="relative mb-6 h-[800px] w-full border lg:m-4 lg:mb-0 lg:w-4/12"
                    >
                        <img
                            className="h-full w-full object-cover"
                            src={`/images/feature/${image}`}
                            alt=""
                            draggable="false"
                            loading="lazy"
                        />
                        <h3 className="absolute bottom-0 z-30 w-full p-10 text-center font-pt-serif text-4xl tracking-widest text-white lg:px-2 lg:text-3xl xl:text-4xl">
                            {name}
                        </h3>
                        <div className="absolute bottom-0 left-0 right-0 top-0 bg-feature"></div>
                    </div>
                ))}
            </div>

            <div className="flex flex-row justify-center p-10 text-white">
                <Link className="flex flex-row" to="/shop">
                    <span className="mb-8 flex h-16 w-60 items-center justify-center rounded-full border bg-primary-gray-2 font-bold sm:w-72">
                        Shop Now
                    </span>
                    <span className="h-16 w-16 rounded-full border bg-primary-gray-2 p-3">
                        <BiRightArrowAlt
                            className="text-4xl"
                            aria-hidden="true"
                        />
                    </span>
                </Link>
            </div>
        </section>
    );
}

export default Feature;
