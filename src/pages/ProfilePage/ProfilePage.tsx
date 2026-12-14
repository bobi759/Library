import { useEffect, useState } from "react";
import ProfileSidebar from "../../components/profile/ProfileSidebar.tsx";
import ReadingChallenge from "../../components/profile/ReadingChallenge.tsx";
import BookCard from "../../components/profile/BookCard.tsx";
import EditProfileModal from "../../components/profile/EditProfileModal.tsx";
import ErrorPage from "../ErrorPage/ErrorPage.tsx";
import { useUser } from "../../context/UserContext.ts";
import { userService, type ProfileBook, type Shelf } from "../../hooks/userService.ts";
import "./ProfilePage.css";

const SHELVES: { id: Shelf; label: string }[] = [
  { id: "reading", label: "Currently reading" },
  { id: "read", label: "Read" },
  { id: "want", label: "Want to read" },
];

export default function ProfilePage() {
  const [activeShelf, setActiveShelf] = useState<Shelf>("reading");
  const [books, setBooks] = useState<ProfileBook[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState<string | null>(null);
  const { user, loading: userLoading, error: userError, setUser, refetchUser } = useUser();
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    userService
      .getProfileBooks(controller.signal)
      .then((loaded) => {
        setBooks(loaded);
        setBooksLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setBooksError(err instanceof Error ? err.message : "Failed to load shelf books");
        setBooksLoading(false);
      });

    return () => controller.abort();
  }, []);

  function rateBook(id: number, rating: number | undefined) {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, rating } : b)));
    userService.rateProfileBook(id, rating).catch(() => {
      // Keep optimistic rating on transient failure
    });
  }

  function changePage(id: number, currentPage: number) {
    const previousPage = books.find((b) => b.id === id)?.currentPage;
    const setPage = (page: number | undefined) =>
      setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, currentPage: page } : b)));

    setPage(currentPage);
    // Go back to the old page if it wasn't saved, so progress isn't silently lost later
    userService.updateCurrentPage(id, currentPage).catch(() => setPage(previousPage));
  }

  if (userLoading || booksLoading) {
    return <p className="shelf-empty">Loading profile...</p>;
  }

  const errorMessage = userError ?? booksError;
  if (errorMessage || !user) {
    return (
      <ErrorPage
        code={503}
        eyebrow="Profile Unavailable"
        title="We couldn’t load your reading profile."
        message="Make sure the local API server is running and try again."
        details={errorMessage ?? undefined}
        onRetry={() => {
          refetchUser();
          setBooksLoading(true);
          setBooksError(null);
          userService
            .getProfileBooks()
            .then((loaded) => {
              setBooks(loaded);
              setBooksLoading(false);
            })
            .catch((err: unknown) => {
              setBooksError(err instanceof Error ? err.message : "Failed to load shelf books");
              setBooksLoading(false);
            });
        }}
      />
    );
  }

  const countOn = (shelf: Shelf) =>
    books.filter((b) => b.shelf === shelf).length;
  const visibleBooks = books.filter((b) => b.shelf === activeShelf);

  const currentYear = new Date().getFullYear();
  const readThisYear = books.filter(
    (b) => b.shelf === "read" && b.finishedAt?.startsWith(String(currentYear)),
  );
  const pagesThisYear = readThisYear.reduce((sum, b) => sum + b.pages, 0);

  const ratings = books
    .map((b) => b.rating)
    .filter((r): r is number => r !== undefined);
  const averageRating = ratings.length
    ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1)
    : "–";

  const stats = [
    { label: `Read in ${currentYear}`, value: readThisYear.length },
    { label: `Pages in ${currentYear}`, value: pagesThisYear.toLocaleString() },
    ...SHELVES.map((s) => ({ label: s.label, value: countOn(s.id) })),
    {
      label: "Avg rating",
      value: averageRating === "–" ? "–" : `${averageRating} ★`,
    },
  ];

  return (
    <div className="profile-page">
      <ProfileSidebar user={user} stats={stats} onEdit={() => setIsEditing(true)}>
        <ReadingChallenge
          year={currentYear}
          read={readThisYear.length}
          goal={user.readingGoal}
        />
      </ProfileSidebar>

      <section className="profile-shelves">
        <div className="shelf-tabs" role="tablist">
          {SHELVES.map((shelf) => (
            <button
              key={shelf.id}
              type="button"
              role="tab"
              aria-selected={activeShelf === shelf.id}
              className={`shelf-tab ${activeShelf === shelf.id ? "is-active" : ""}`}
              onClick={() => setActiveShelf(shelf.id)}
            >
              {shelf.label}{" "}
              <span className="shelf-tab__count">{countOn(shelf.id)}</span>
            </button>
          ))}
        </div>

        {visibleBooks.length > 0 ? (
          <div className="book-grid">
            {visibleBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onRate={(rating) => rateBook(book.id, rating)}
                onPageChange={(page) => changePage(book.id, page)}
              />
            ))}
          </div>
        ) : (
          <p className="shelf-empty">No books on this shelf yet.</p>
        )}
      </section>

      {isEditing && (
        <EditProfileModal
          user={user}
          onClose={() => setIsEditing(false)}
          onSave={(updated) => {
            setUser(updated);
            setIsEditing(false);
          }}
        />
      )}
    </div>
  );
}
