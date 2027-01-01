import { useParams } from "react-router-dom";
import { policies } from "../content/policies";
import usePageTitle from "../hooks/use-page-title";
import Navigation from "./Navigation";
import NotFound from "./NotFound";

function Block({ content }) {
    if (!Array.isArray(content)) return <p className="p-2">{content}</p>;

    return (
        <ul className="list-disc pl-6">
            {content.map((item) => (
                <li key={item}>{item}</li>
            ))}
        </ul>
    );
}

function Policy() {
    const { name } = useParams();
    const policy = Object.hasOwn(policies, name) ? policies[name] : null;
    usePageTitle(policy?.title);

    if (!policy) return <NotFound />;

    return (
        <main className="pattern-img-background h-full">
            <div className="flex flex-col px-6 py-12 pb-40 font-pt-sans md:p-20 md:pb-40">
                <h1 className="mb-6 text-center text-4xl font-bold text-primary-gray-4">
                    {policy.title}
                </h1>
                {policy.lead.map((line) => (
                    <p key={line} className="p-2 text-xl">
                        {line}
                    </p>
                ))}
                {policy.intro.map((line) => (
                    <Block key={line} content={line} />
                ))}
                {policy.sections.map(({ heading, body }) => (
                    <section key={heading}>
                        <h2 className="p-2 font-bold">{heading}</h2>
                        {body.map((content) => (
                            <Block key={content} content={content} />
                        ))}
                    </section>
                ))}
                <Navigation />
            </div>
        </main>
    );
}

export default Policy;
