import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router";
import { useBooks } from "../hooks/useBook";
import { bookService, type Book, type NewBookInput } from "../hooks/bookService";
import { useUser } from "../context/UserContext";
import type { HeaderOutletContext } from "../components/header/headerContext";
import BookCover from "../components/home/BookCover";
import BookDetailModal from "../components/home/BookDetailModal";
import AddBookModal from "../components/home/AddBookModal";
import "../components/profile/EditProfileModal.css";
import "./EmptyPage.css";

type SortOption = "rating" | "newest" | "title" | "pages";

const SAVED_STORAGE_KEY = "bythebook_saved_ids";

function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function EmptyPage() {
  const outlet = useOutletContext<HeaderOutletContext | undefined>();
  const search = outlet?.search ?? "";
  const setSearch = outlet?.setSearch;

  const { books: allBooks, loading, error, refetch, createBook } = useBooks();
  const { user } = useUser();

  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortOption>("rating");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);

  const [savedIds, setSavedIds] = useState<string[]>(loadSavedIds);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    bookService
      .getSavedIds(controller.signal)
      .then((ids) => setSavedIds(ids))
      .catch(() => {
        // Keep localStorage fallback if API is offline
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const genreStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const book of allBooks) {
      const g = book.genre?.trim();
      if (g) {
        counts.set(g, (counts.get(g) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [allBooks]);

  const favoriteGenreSet = useMemo(
    () => new Set(user.favoriteGenres.map((g) => g.toLowerCase())),
    [user.favoriteGenres],
  );

  const featuredBook = useMemo(() => {
    if (allBooks.length === 0) return null;
    const scored = [...allBooks].sort((a, b) => {
      const aFav = a.genre && favoriteGenreSet.has(a.genre.toLowerCase()) ? 0.3 : 0;
      const bFav = b.genre && favoriteGenreSet.has(b.genre.toLowerCase()) ? 0.3 : 0;
      const aScore = (a.rating ?? 0) + aFav + (a.coverUrl ? 0.5 : 0);
      const bScore = (b.rating ?? 0) + bFav + (b.coverUrl ? 0.5 : 0);
      return bScore - aScore;
    });
    return scored[0];
  }, [allBooks, favoriteGenreSet]);

  const availableCount = useMemo(
    () => allBooks.filter((b) => b.inStock !== false).length,
    [allBooks],
  );

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allBooks.filter((book) => {
      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        (book.genre && book.genre.toLowerCase().includes(q));

      const matchesGenre =
        selectedGenre === "All" ||
        book.genre?.toLowerCase() === selectedGenre.toLowerCase();

      const matchesStock = !inStockOnly || book.inStock !== false;
      const matchesSaved = !savedOnly || savedIds.includes(book.id);
      const matchesRating = minRating === 0 || (book.rating ?? 0) >= minRating;

      return matchesSearch && matchesGenre && matchesStock && matchesSaved && matchesRating;
    });

    return list.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return (b.rating ?? 0) - (a.rating ?? 0);
        case "newest":
          return (b.publishedYear ?? 0) - (a.publishedYear ?? 0);
        case "title":
          return a.title.localeCompare(b.title);
        case "pages":
          return (a.pages ?? Number.MAX_SAFE_INTEGER) - (b.pages ?? Number.MAX_SAFE_INTEGER);
      }
    });
  }, [allBooks, search, selectedGenre, inStockOnly, savedOnly, minRating, savedIds, sortBy]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    selectedGenre !== "All" ||
    inStockOnly ||
    savedOnly ||
    minRating > 0;

  function toggleSave(id: string) {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    bookService
      .toggleSaved(id)
      .then((res) => setSavedIds(res.savedIds))
      .catch(() => {
        // Keep optimistic UI state on transient failure
      });
  }

  function resetFilters() {
    setSearch?.("");
    setSelectedGenre("All");
    setInStockOnly(false);
    setSavedOnly(false);
    setMinRating(0);
  }

  async function handleAddBook(newBook: NewBookInput) {
    await createBook(newBook);
    setIsAddOpen(false);
  }

  if (loading) {
    return (
      <div className="home-page" aria-busy="true" aria-label="Loading catalog">
        <section className="hero-banner hero-banner--skeleton">
          <div className="skeleton-block skeleton-hero-left" />
          <div className="skeleton-block skeleton-hero-right" />
        </section>
        <div className="catalog-grid">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-card">
              <div className="skeleton-block skeleton-card__cover" />
              <div className="skeleton-block skeleton-card__line" />
              <div className="skeleton-block skeleton-card__line skeleton-card__line--short" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-page">
        <div className="state-panel state-panel--error" role="alert">
          <p className="state-panel__eyebrow">Catalog unavailable</p>
          <h2>We couldn’t open the bookshelf right now</h2>
          <p className="state-panel__copy">{error}</p>
          <button type="button" className="home-btn home-btn--primary" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  const firstName = user.name.split(" ")[0] || "Reader";

  return (
    <div className="home-page">
      {/* Editorial Hero & Featured Pick */}
      <section className="hero-banner" aria-label="Library overview">
        <div className="hero-banner__intro">
          <span className="hero-banner__eyebrow">
            Welcome back, {firstName} · Curated Shelf
          </span>
          <h1 className="hero-banner__title">
            Find your next chapter, <em>by the book.</em>
          </h1>
          <p className="hero-banner__subtitle">
            Browse timeless classics, modern fiction, and reader favorites curated around your
            reading taste.
          </p>

          <div className="hero-banner__actions">
            <a href="#catalog" className="home-btn home-btn--primary">
              Browse Collection
            </a>
            <button
              type="button"
              className="home-btn home-btn--outline"
              onClick={() => setIsAddOpen(true)}
            >
              + Add Book
            </button>
            <Link to="/profile" className="home-btn home-btn--link">
              My Profile →
            </Link>
          </div>

          <dl className="hero-stats">
            <div className="hero-stats__item">
              <dt>Volumes</dt>
              <dd>{allBooks.length}</dd>
            </div>
            <div className="hero-stats__item">
              <dt>Available</dt>
              <dd>{availableCount}</dd>
            </div>
            <div className="hero-stats__item">
              <dt>Genres</dt>
              <dd>{genreStats.length}</dd>
            </div>
            <div className="hero-stats__item">
              <dt>Saved</dt>
              <dd>{savedIds.length}</dd>
            </div>
          </dl>
        </div>

        {featuredBook && (
          <article className="spotlight-card">
            <div className="spotlight-card__badge-row">
              <span className="spotlight-card__kicker">✦ Editor’s Spotlight</span>
              {featuredBook.genre && <span className="genre-pill">{featuredBook.genre}</span>}
            </div>

            <div className="spotlight-card__body">
              <div className="spotlight-card__cover-frame">
                <BookCover
                  src={featuredBook.coverUrl}
                  title={featuredBook.title}
                  author={featuredBook.author}
                  className="spotlight-card__cover"
                />
              </div>

              <div className="spotlight-card__meta">
                <h2 className="spotlight-card__title">{featuredBook.title}</h2>
                <p className="spotlight-card__author">{featuredBook.author}</p>

                <div className="spotlight-card__stats">
                  {featuredBook.rating !== undefined && (
                    <span className="rating-chip">
                      <span className="rating-chip__star" aria-hidden="true">★</span>
                      {featuredBook.rating.toFixed(1)}
                    </span>
                  )}
                  {featuredBook.publishedYear && <span>{featuredBook.publishedYear}</span>}
                  {featuredBook.pages && <span>{featuredBook.pages} pages</span>}
                </div>

                <p className="spotlight-card__excerpt">
                  {featuredBook.description?.trim() ||
                    "A standout favorite on the shelf—open the details to explore this title and save it to your reading list."}
                </p>

                <div className="spotlight-card__cta">
                  <button
                    type="button"
                    className="home-btn home-btn--primary home-btn--sm"
                    onClick={() => setActiveBook(featuredBook)}
                  >
                    Read details
                  </button>
                  <button
                    type="button"
                    className="home-btn home-btn--ghost home-btn--sm"
                    onClick={() => toggleSave(featuredBook.id)}
                  >
                    {savedIds.includes(featuredBook.id) ? "✓ Saved" : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="catalog-section" aria-label="Book catalog">
        <div className="catalog-header">
          <div>
            <h2 className="catalog-header__title">Available Books</h2>
            <p className="catalog-header__count">
              Showing <strong>{filteredBooks.length}</strong> of {allBooks.length} titles
              {search.trim() ? (
                <>
                  {" "}
                  for <span className="search-chip">“{search.trim()}”</span>
                </>
              ) : null}
            </p>
          </div>

          <div className="catalog-controls">
            <label className="sort-select">
              <span className="sort-select__label">Sort</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort books"
              >
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest First</option>
                <option value="title">Title (A–Z)</option>
                <option value="pages">Shortest Read</option>
              </select>
            </label>

            <button
              type="button"
              className={`home-btn home-btn--outline ${filtersOpen ? "is-active" : ""}`}
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              Filters
              {(inStockOnly || savedOnly || minRating > 0) && (
                <span className="filter-dot" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className="home-btn home-btn--primary"
              onClick={() => setIsAddOpen(true)}
            >
              + Add Book
            </button>
          </div>
        </div>

        {/* Genre Pills */}
        <div className="genre-strip" role="tablist" aria-label="Filter by genre">
          <button
            type="button"
            role="tab"
            aria-selected={selectedGenre === "All"}
            className={`genre-tab ${selectedGenre === "All" ? "is-active" : ""}`}
            onClick={() => setSelectedGenre("All")}
          >
            All <span className="genre-tab__count">{allBooks.length}</span>
          </button>

          {genreStats.map(([genre, count]) => {
            const isPreferred = favoriteGenreSet.has(genre.toLowerCase());
            return (
              <button
                key={genre}
                type="button"
                role="tab"
                aria-selected={selectedGenre === genre}
                className={`genre-tab ${selectedGenre === genre ? "is-active" : ""}`}
                onClick={() => setSelectedGenre(genre)}
              >
                {isPreferred && (
                  <span className="genre-tab__fav" title="One of your favorite genres">
                    ✦
                  </span>
                )}
                {genre}
                <span className="genre-tab__count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Expandable Filter Tray */}
        {filtersOpen && (
          <div className="filter-tray" role="region" aria-label="Additional filters">
            <label className="filter-toggle">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              <span>In stock only</span>
            </label>

            <label className="filter-toggle">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => setSavedOnly(e.target.checked)}
              />
              <span>Saved reading list ({savedIds.length})</span>
            </label>

            <div className="filter-rating">
              <span>Min rating:</span>
              {[0, 4, 4.5].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`rating-filter-btn ${minRating === value ? "is-active" : ""}`}
                  onClick={() => setMinRating(value)}
                >
                  {value === 0 ? "Any" : `${value}+ ★`}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button type="button" className="filter-reset" onClick={resetFilters}>
                Reset all
              </button>
            )}
          </div>
        )}

        {/* Books Grid / Empty State */}
        {filteredBooks.length === 0 ? (
          <div className="state-panel">
            <p className="state-panel__eyebrow">No matches</p>
            <h3>No books match those filters</h3>
            <p className="state-panel__copy">
              Try clearing your search query or switching to a different genre shelf.
            </p>
            <button type="button" className="home-btn home-btn--primary" onClick={resetFilters}>
              Show all books
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredBooks.map((book) => {
              const isSaved = savedIds.includes(book.id);
              const isFavoriteGenre =
                book.genre && favoriteGenreSet.has(book.genre.toLowerCase());

              return (
                <article
                  key={book.id}
                  className="catalog-card"
                  onClick={() => setActiveBook(book)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveBook(book);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${book.title} by ${book.author}`}
                >
                  <div className="catalog-card__cover-wrap">
                    {book.genre && (
                      <span className="catalog-card__genre">{book.genre}</span>
                    )}

                    <button
                      type="button"
                      className={`catalog-card__save ${isSaved ? "is-saved" : ""}`}
                      aria-label={isSaved ? "Remove from reading list" : "Save to reading list"}
                      aria-pressed={isSaved}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSave(book.id);
                      }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill={isSaved ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                    </button>

                    <BookCover
                      src={book.coverUrl}
                      title={book.title}
                      author={book.author}
                      className="catalog-card__cover"
                    />

                    <span className="catalog-card__hover-cta" aria-hidden="true">
                      Quick view
                    </span>
                  </div>

                  <div className="catalog-card__body">
                    <div className="catalog-card__top">
                      <h3 className="catalog-card__title" title={book.title}>
                        {book.title}
                      </h3>
                      <p className="catalog-card__author" title={book.author}>
                        {book.author}
                      </p>
                    </div>

                    <div className="catalog-card__footer">
                      <span className="catalog-card__rating">
                        <span className="catalog-card__star" aria-hidden="true">★</span>
                        {book.rating !== undefined ? book.rating.toFixed(1) : "—"}
                      </span>

                      <span className="catalog-card__meta">
                        {isFavoriteGenre && (
                          <span className="catalog-card__pick" title="Matches your favorite genres">
                            For you
                          </span>
                        )}
                        {book.publishedYear ?? (book.pages ? `${book.pages}p` : "")}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {activeBook && (
        <BookDetailModal
          book={activeBook}
          isSaved={savedIds.includes(activeBook.id)}
          onToggleSave={toggleSave}
          onClose={() => setActiveBook(null)}
        />
      )}

      {isAddOpen && (
        <AddBookModal onAdd={handleAddBook} onClose={() => setIsAddOpen(false)} />
      )}
    </div>
  );
}
