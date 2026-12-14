import type { ProfileBook as Book } from "../../hooks/userService";
import StarRating from "./StarRating";

type BookCardProps = {
  book: Book;
  onRate?: (rating: number | undefined) => void;
  onPageChange: (page: number) => void;
};

export default function BookCard({ book, onRate, onPageChange }: BookCardProps) {
  const progress =
    book.currentPage !== undefined
      ? Math.round((book.currentPage / book.pages) * 100)
      : undefined;

  function commitPage(input: HTMLInputElement) {
    // Empty input keeps the old page; anything past the end becomes the last page
    const page =
      input.value === "" ? book.currentPage : Math.min(Number(input.value), book.pages);
    input.value = String(page);
    if (page !== undefined && page !== book.currentPage) onPageChange(page);
  }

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
              page{" "}
              <input
                key={book.currentPage}
                className="book-card__page-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label={`Current page of ${book.title}, out of ${book.pages}`}
                title="Edit your current page"
                defaultValue={book.currentPage}
                style={{ width: `${String(book.pages).length + 0.5}ch` }}
                onFocus={(e) => e.currentTarget.select()}
                onInput={(e) => {
                  const digits = e.currentTarget.value.replace(/\D/g, "");
                  if (digits !== e.currentTarget.value) e.currentTarget.value = digits;
                }}
                onBlur={(e) => commitPage(e.currentTarget)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") e.currentTarget.value = String(book.currentPage);
                  if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
                }}
              />{" "}
              of {book.pages}
            </span>
            <strong>{progress}%</strong>
          </p>
        </div>
      )}

      {book.shelf === "read" && <StarRating value={book.rating} onChange={onRate} />}
    </article>
  );
}
