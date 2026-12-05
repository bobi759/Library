import { useState } from "react";
import "./StarRating.css";

type StarRatingProps = {
  value?: number; // current rating 1–5, undefined = not rated
  onChange?: (rating: number | undefined) => void; // leave out for read-only stars
};

const STARS = [1, 2, 3, 4, 5];
const LABELS = [
  "did not like it",
  "it was ok",
  "liked it",
  "really liked it",
  "it was amazing",
];

export default function StarRating({ value, onChange }: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? value ?? 0;
  const readOnly = !onChange;

  if (readOnly) {
    return (
      <div
        className="star-rating is-readonly"
        aria-label={value ? `Rated ${value} out of 5` : "Not rated"}
      >
        {STARS.map((star) => (
          <span
            key={star}
            className={`star ${star <= shown ? "is-filled" : ""}`}
            aria-hidden="true"
          >
            ★
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="star-rating" onMouseLeave={() => setHovered(null)}>
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          className={`star ${star <= shown ? "is-filled" : ""}`}
          title={LABELS[star - 1]}
          aria-label={`Rate ${star} out of 5 – ${LABELS[star - 1]}`}
          aria-pressed={value === star}
          onMouseEnter={() => setHovered(star)}
          onClick={() => onChange(value === star ? undefined : star)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
