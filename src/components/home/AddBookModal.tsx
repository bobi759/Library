import { useEffect, useRef, useState, type FormEvent } from "react";
import type { NewBookInput } from "../../hooks/bookService";

type AddBookModalProps = {
  onAdd: (book: NewBookInput) => Promise<void>;
  onClose: () => void;
};

export default function AddBookModal({ onAdd, onClose }: AddBookModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("Fiction");
  const [publishedYear, setPublishedYear] = useState(String(new Date().getFullYear()));
  const [pages, setPages] = useState("280");
  const [rating, setRating] = useState("4.5");
  const [coverUrl, setCoverUrl] = useState("");
  const [description, setDescription] = useState("");
  const [inStock, setInStock] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    titleInputRef.current?.focus();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !author.trim() || submitting) return;

    setSubmitting(true);
    setSubmitError(null);

    const newBook: NewBookInput = {
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim() || undefined,
      publishedYear: publishedYear ? Number(publishedYear) : undefined,
      pages: pages ? Number(pages) : undefined,
      rating: rating ? Number(rating) : undefined,
      coverUrl: coverUrl.trim() || undefined,
      description: description.trim() || undefined,
      inStock,
    };

    try {
      await onAdd(newBook);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Could not save book");
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal add-book-modal"
      aria-labelledby="add-book-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!submitting) onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !submitting) onClose();
      }}
    >
      <form className="modal__content" onSubmit={handleSubmit}>
        <header className="modal__header">
          <h2 id="add-book-title">Add a book to the shelf</h2>
          <button
            type="button"
            className="modal__close"
            aria-label="Close"
            disabled={submitting}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="modal__body">
          {submitError && (
            <p className="add-book-modal__error" role="alert">
              {submitError}
            </p>
          )}

          <label className="field">
            <span className="field__label">Title</span>
            <input
              ref={titleInputRef}
              type="text"
              required
              maxLength={120}
              placeholder="e.g. The Shadow of the Wind"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field__label">Author</span>
            <input
              type="text"
              required
              maxLength={80}
              placeholder="e.g. Carlos Ruiz Zafón"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </label>

          <div className="add-book-modal__row">
            <label className="field">
              <span className="field__label">Genre</span>
              <input
                type="text"
                maxLength={40}
                placeholder="Fiction, Sci-Fi, Mystery..."
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              />
            </label>

            <label className="field">
              <span className="field__label">Published year</span>
              <input
                type="number"
                min={1400}
                max={2100}
                value={publishedYear}
                onChange={(e) => setPublishedYear(e.target.value)}
              />
            </label>
          </div>

          <div className="add-book-modal__row">
            <label className="field">
              <span className="field__label">Pages</span>
              <input
                type="number"
                min={1}
                max={5000}
                value={pages}
                onChange={(e) => setPages(e.target.value)}
              />
            </label>

            <label className="field">
              <span className="field__label">Rating (0–5)</span>
              <input
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span className="field__label">Cover image URL</span>
            <input
              type="url"
              placeholder="https://..."
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
            />
            <span className="field__hint">Optional — leaves a clothbound cover if blank</span>
          </label>

          <label className="field">
            <span className="field__label">Synopsis</span>
            <textarea
              rows={3}
              maxLength={500}
              placeholder="A brief note about this book..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <label className="add-book-modal__checkbox">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
            />
            <span>Available in stock right now</span>
          </label>
        </div>

        <footer className="modal__footer">
          <button
            type="button"
            className="home-btn home-btn--ghost"
            disabled={submitting}
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="home-btn home-btn--primary" disabled={submitting}>
            {submitting ? "Saving..." : "Add to Shelf"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
