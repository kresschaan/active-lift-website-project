import { FaStar } from "react-icons/fa";

/** Shows stars only when the stored review is a rating from 0 to 5. */
function Reviews({ review }) {
    if (!review) return null;

    const rating = Number(review);
    const hasRating = rating >= 0 && rating <= 5;

    return (
        <div className="flex flex-row items-center justify-center p-2">
            {hasRating &&
                [1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                        key={star}
                        aria-hidden="true"
                        className={
                            star <= Math.round(rating) ? "text-yellow-300" : ""
                        }
                        size={30}
                    />
                ))}
            <p className="pl-2 pt-1 text-xl">
                {review}
                {hasRating && <span className="sr-only"> out of 5 stars</span>}
            </p>
        </div>
    );
}

export default Reviews;
