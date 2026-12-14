import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ApiError } from "../../hooks/api.ts";
import { blogService, type BlogPost } from "../../hooks/blogService.ts";
import { bookService, type Book } from "../../hooks/bookService.ts";
import BookCover from "../../components/home/BookCover.tsx";
import BookDetailModal from "../../components/home/BookDetailModal.tsx";
import CuratorByline from "../../components/blog/CuratorByline.tsx";
import ErrorPage from "../ErrorPage/ErrorPage.tsx";
import "../../components/profile/EditProfileModal.css";
import "../HomePage/HomePage.css";
import "./BlogPostPage.css";

export default function BlogPostPage() {
  const { slug = "" } = useParams();
  // Remount per post so nothing from the previous one lingers
  return <BlogPostView key={slug} slug={slug} />;
}

function BlogPostView({ slug }: { slug: string }) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeBook, setActiveBook] = useState<Book | null>(null);

  useEffect(() => {
    // The router keeps the scroll position of the page we came from
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    blogService
      .getBySlug(slug, controller.signal)
      .then(setPost)
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(err instanceof Error ? err : new Error("Failed to load post"));
      });
    bookService
      .getSavedIds(controller.signal)
      .then(setSavedIds)
      .catch(() => {
        // Leave savedIds empty if backend is unreachable
      });
    return () => controller.abort();
  }, [slug, attempt]);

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

  if (error instanceof ApiError && error.status === 404) {
    return <ErrorPage />;
  }

  if (error) {
    return (
      <ErrorPage
        code={503}
        eyebrow="Post Unavailable"
        title="We couldn’t load this post."
        message="Make sure the local API server is running and try again."
        details={error.message}
        onRetry={() => {
          setError(null);
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  if (!post) {
    return <p className="blog-post__status">Loading post...</p>;
  }

  const PicksList = post.ranked ? "ol" : "ul";

  return (
    <article className="blog-post">
      <Link to="/blog" className="blog-post__back">
        ← All posts
      </Link>

      <header className="blog-post__header">
        <p className="blog-post__category">{post.category}</p>
        <h1 className="blog-post__title">{post.title}</h1>
        <CuratorByline curator={post.curator} publishedAt={post.publishedAt} />
      </header>

      <div className="blog-post__prose">
        {post.intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <PicksList className="blog-picks">
        {post.picks.map(({ book, comment }, index) => (
          <li key={book.id} className="blog-pick">
            <div className="blog-pick__cover-frame">
              <BookCover
                src={book.coverUrl}
                title={book.title}
                author={book.author}
                className="blog-pick__cover"
              />
            </div>
            <div className="blog-pick__body">
              <h2 className="blog-pick__title">
                {post.ranked && <span className="blog-pick__rank">{index + 1}.</span>} {book.title}
              </h2>
              <p className="blog-pick__author">
                {book.author}
                {book.publishedYear && `, ${book.publishedYear}`}
              </p>
              <p className="blog-pick__comment">{comment}</p>
              <button
                type="button"
                className="home-btn home-btn--outline home-btn--sm"
                aria-label={`View details for ${book.title}`}
                onClick={() => setActiveBook(book)}
              >
                View book
              </button>
            </div>
          </li>
        ))}
      </PicksList>

      {post.closing && (
        <div className="blog-post__prose">
          <p>{post.closing}</p>
        </div>
      )}

      <footer className="blog-post__footer">
        <strong>About {post.curator.name}</strong>
        <p>{post.curator.bio}</p>
      </footer>

      {activeBook && (
        <BookDetailModal
          book={activeBook}
          isSaved={savedIds.includes(activeBook.id)}
          onToggleSave={toggleSave}
          onClose={() => setActiveBook(null)}
        />
      )}
    </article>
  );
}
