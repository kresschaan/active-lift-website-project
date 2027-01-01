import { formatCents } from "../lib/money";

const ROWS = [
    ["SUBTOTAL", "subtotalCents"],
    ["SHIPPING", "shippingCents"],
    ["TAX", "taxCents"],
    ["TOTAL", "totalCents"],
];

function OrderTotals({ totals }) {
    return (
        <dl>
            {ROWS.map(([label, key]) => (
                <div key={key} className="flex flex-row justify-between pb-4">
                    <dt className="font-bold">{label}</dt>
                    <dd>{formatCents(totals[key])}</dd>
                </div>
            ))}
        </dl>
    );
}

export default OrderTotals;
