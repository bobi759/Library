import type { ProfileBook as Book } from "../../hooks/userService";
import StarRating from "./StarRating";

type BookCardProps = {
  book: Book;
  onRate?: (rating: number | undefined) => void;
};

export default function BookCard({ book, onRate }: BookCardProps) {
  const progress =
    book.currentPage !== undefined
      ? Math.round((book.currentPage / book.pages) * 100)
      : undefined;

  return (
    <article className="book-card">
      <img
        className="book-card__cover"
        src={book.cover}
        alt={`Cover of ${book.title}`}
      />
      <h3 className="book-card__title" title={book.title}>{book.title}</h3>
      <p className="book-card__author" title={book.author}>{book.author}</p>

      {progress !== undefined && (
        <div className="book-card__reading">
          <div
            className="progress progress--small"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress__bar" style={{ width: `${progress}%` }} />
          </div>
          <p className="book-card__progress-text">
            <span>
              page {book.currentPage} of {book.pages}
            </span>
            <strong>{progress}%</strong>
          </p>
        </div>
      )}

      {book.shelf === "read" && <StarRating value={book.rating} onChange={onRate} />}
    </article>
  );
}
