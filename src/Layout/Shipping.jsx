import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import usePageTitle from "../hooks/use-page-title";
import { setAddress } from "../store/cartSlice";

// Limits match the server's validation in routes/checkout.js.
const FIELD_ROWS = [
    [
        {
            name: "firstName",
            label: "First Name",
            autoComplete: "given-name",
            maxLength: 50,
            error: "Please enter a valid first name.",
        },
        {
            name: "lastName",
            label: "Last Name",
            autoComplete: "family-name",
            maxLength: 50,
            error: "Please enter a valid last name.",
        },
    ],
    [
        {
            name: "email",
            label: "Email",
            type: "email",
            autoComplete: "email",
            maxLength: 254,
            pattern: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
            error: "Please enter a valid email.",
        },
    ],
    [
        {
            name: "streetAdd1",
            label: "Street Address 1",
            autoComplete: "address-line1",
            maxLength: 100,
            error: "Please enter a valid street address",
        },
    ],
    [
        {
            name: "streetAdd2",
            label: "Street Address 2 (optional)",
            autoComplete: "address-line2",
            maxLength: 100,
            optional: true,
            error: "Please enter a valid street address",
        },
    ],
    [
        {
            name: "state",
            label: "State/Province",
            autoComplete: "address-level1",
            maxLength: 50,
            error: "Please enter a valid state or province",
        },
        {
            name: "city",
            label: "City",
            autoComplete: "address-level2",
            maxLength: 50,
            error: "Please enter a valid city",
        },
    ],
    [
        {
            name: "zip",
            label: "Zip/Postal Code",
            autoComplete: "postal-code",
            maxLength: 10,
            pattern: /^[a-z\d][a-z\d\s-]{2,9}$/i,
            error: "Please enter a valid zipcode.",
        },
        {
            name: "phone",
            label: "Phone",
            type: "tel",
            autoComplete: "tel",
            maxLength: 20,
            pattern: /^\+?[\d\s().-]{7,20}$/,
            error: "Please enter a valid phone.",
        },
    ],
];

function Field({ field, register, hasError }) {
    const { name, label, type = "text", autoComplete } = field;

    return (
        <div className="flex w-full flex-col p-2">
            <label htmlFor={name} className="pb-4">
                {label}
            </label>
            <input
                id={name}
                className="checkout-input"
                type={type}
                autoComplete={autoComplete}
                aria-invalid={hasError}
                aria-describedby={hasError ? `${name}-error` : undefined}
                {...register(name, {
                    setValueAs: (value) => value?.trim(),
                    maxLength: field.maxLength,
                    pattern: field.pattern,
                    validate: (value) =>
                        field.optional || Boolean(value?.trim()),
                })}
            />
            {hasError && (
                <p id={`${name}-error`} className="error">
                    {field.error}
                </p>
            )}
        </div>
    );
}

function Shipping() {
    usePageTitle("Shipping");
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const address = useSelector((state) => state.cart.address);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({ defaultValues: address ?? {} });

    const onSubmit = (data) => {
        dispatch(setAddress(data));
        navigate("/checkout");
    };

    return (
        <main className="flex w-full flex-col font-pt-sans lg:py-20">
            <h1 className="px-4 pt-8 text-3xl text-primary-2 md:px-10 md:text-4xl">
                EXPRESS CHECKOUT
            </h1>

            <form
                className="shipping-container"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <h2 className="mb-6 text-2xl text-primary-2">
                    Shipping Address
                </h2>
                {FIELD_ROWS.map((row) => (
                    <div
                        key={row[0].name}
                        className="mb-6 flex w-full flex-col md:flex-row"
                    >
                        {row.map((field) => (
                            <Field
                                key={field.name}
                                field={field}
                                register={register}
                                hasError={Boolean(errors[field.name])}
                            />
                        ))}
                    </div>
                ))}
                <button className="mt-10 flex h-12 w-full items-center justify-center rounded-[8px] border-2 bg-primary-2 px-4 text-white">
                    Submit Address
                </button>
            </form>
        </main>
    );
}

export default Shipping;
