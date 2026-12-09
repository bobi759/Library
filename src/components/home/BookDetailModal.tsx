import { useEffect, useRef } from "react";
import type { Book } from "../../hooks/bookService";
import BookCover from "./BookCover";

type BookDetailModalProps = {
  book: Book;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
};

export default function BookDetailModal({
  book,
  isSaved,
  onToggleSave,
  onClose,
}: BookDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const ratingValue = book.rating !== undefined ? Math.max(0, Math.min(5, book.rating)) : null;
  const filledStars = ratingValue !== null ? Math.round(ratingValue) : 0;

  return (
    <dialog
      ref={dialogRef}
      className="modal book-detail-modal"
      aria-labelledby="book-detail-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="modal__content">
        <header className="modal__header">
          <div className="book-detail-modal__header-tags">
            {book.genre && <span className="genre-pill">{book.genre}</span>}
            {book.inStock !== undefined && (
              <span className={`stock-pill ${book.inStock ? "is-available" : "is-out"}`}>
                {book.inStock ? "Available now" : "Checked out"}
              </span>
            )}
          </div>
          <button type="button" className="modal__close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>

        <div className="modal__body book-detail-modal__body">
          <div className="book-detail-modal__cover-wrap">
            <BookCover
              src={book.coverUrl}
              title={book.title}
              author={book.author}
              className="book-detail-modal__cover"
            />
          </div>

          <div className="book-detail-modal__info">
            <h2 id="book-detail-title" className="book-detail-modal__title">
              {book.title}
            </h2>
            <p className="book-detail-modal__author">by {book.author}</p>

            {ratingValue !== null && (
              <div className="book-detail-modal__rating" aria-label={`Rated ${ratingValue} out of 5`}>
                <span className="book-detail-modal__stars" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={star <= filledStars ? "is-filled" : ""}>
                      ★
                    </span>
                  ))}
                </span>
                <strong>{ratingValue.toFixed(1)}</strong>
              </div>
            )}

            <dl className="book-detail-modal__facts">
              {book.publishedYear && (
                <div>
                  <dt>Published</dt>
                  <dd>{book.publishedYear}</dd>
                </div>
              )}
              {book.pages && (
                <div>
                  <dt>Length</dt>
                  <dd>{book.pages} pages</dd>
                </div>
              )}
              {book.genre && (
                <div>
                  <dt>Genre</dt>
                  <dd>{book.genre}</dd>
                </div>
              )}
            </dl>

            <p className="book-detail-modal__description">
              {book.description?.trim() ||
                "No synopsis is available for this volume yet. Add it to your reading list to keep track of it for later."}
            </p>
          </div>
        </div>

        <footer className="modal__footer">
          <button type="button" className="home-btn home-btn--ghost" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className={`home-btn ${isSaved ? "home-btn--saved" : "home-btn--primary"}`}
            onClick={() => onToggleSave(book.id)}
          >
            {isSaved ? "✓ Saved to Reading List" : "+ Save to Reading List"}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
