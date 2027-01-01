import { useState } from "react";
import { PiMinusBold, PiPlusBold } from "react-icons/pi";
import { MAX_QUANTITY } from "../store/cartSlice";

const buttonClass =
    "bg-primary-gray-2 p-3 text-white disabled:cursor-not-allowed disabled:opacity-50";

function QuantityStepper({ value, onChange, name }) {
    // Holds unfinished typing, such as an empty field. Cleared on blur, which
    // puts the last valid quantity back.
    const [draft, setDraft] = useState(null);

    const handleType = (text) => {
        setDraft(text);
        const typed = Number(text);
        if (Number.isInteger(typed) && typed >= 1 && typed <= MAX_QUANTITY) {
            onChange(typed);
        }
    };

    const step = (next) => {
        setDraft(null);
        onChange(next);
    };

    return (
        <div className="flex items-center justify-center">
            <button
                type="button"
                className={buttonClass}
                aria-label={`Decrease quantity of ${name}`}
                disabled={value <= 1}
                onClick={() => step(value - 1)}
            >
                <PiMinusBold aria-hidden="true" />
            </button>
            <input
                type="number"
                min="1"
                max={MAX_QUANTITY}
                aria-label={`Quantity of ${name}`}
                className="h-10 w-24 rounded-none border border-outline text-center text-sm"
                value={draft ?? value}
                onChange={(event) => handleType(event.target.value)}
                onBlur={() => setDraft(null)}
            />
            <button
                type="button"
                className={buttonClass}
                aria-label={`Increase quantity of ${name}`}
                disabled={value >= MAX_QUANTITY}
                onClick={() => step(value + 1)}
            >
                <PiPlusBold aria-hidden="true" />
            </button>
        </div>
    );
}

export default QuantityStepper;
