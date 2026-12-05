import { useState } from "react";
import { useBooks } from "../hooks/useBook";
// import "./EmptyPage.css";

export default function EmptyPage() {
  const { books, loading, error, refetch } = useBooks();
  const [search, setSearch] = useState("");

  const filteredBooks = books.filter((book) => {
    const q = search.toLowerCase();
    return (
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      (book.genre && book.genre.toLowerCase().includes(q))
    );
  });

  if (loading) return <div className="status-message">Loading books...</div>;
  if (error) return <div className="status-message error">Error: {error}</div>;

  return (
    <div className="bookshelf-page">
      {/* Main Content */}
      <main className="main-container">
        <div className="section-header">
          <h2>Available Books</h2>
          <div className="header-buttons">
            <button className="btn-secondary">Filters</button>
            <button className="btn-primary">+ Add Book</button>
          </div>
        </div>

        {filteredBooks.length === 0 ? (
          <p className="status-message">No books found.</p>
        ) : (
          <div className="books-grid">
            {filteredBooks.map((book) => (
              <div key={book.id} className="book-card">
                <div className="cover-wrapper">
                  {book.genre && (
                    <span className="genre-badge">{book.genre.toUpperCase()}</span>
                  )}
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="book-cover"
                    />
                  ) : (
                    <div className="cover-placeholder">{book.title}</div>
                  )}
                </div>

                <div className="book-info">
                  <h3 className="book-title" title={book.title}>
                    {book.title}
                  </h3>
                  <p className="book-author">{book.author}</p>

                  <div className="book-meta">
                    <span className="book-rating">
                      <span className="star">★</span> {book.rating ?? "N/A"}
                    </span>
                    <span className="book-year">{book.publishedYear ?? ""}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
