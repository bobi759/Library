import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { blogService, type BlogPostSummary, type Curator } from "../../hooks/blogService.ts";
import BookCover from "../../components/home/BookCover.tsx";
import CuratorByline from "../../components/blog/CuratorByline.tsx";
import ErrorPage from "../ErrorPage/ErrorPage.tsx";
import "../HomePage/HomePage.css";
import "./BlogPage.css";

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPostSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [curatorId, setCuratorId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    blogService
      .getAll(controller.signal)
      .then(setPosts)
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load posts");
      });
    return () => controller.abort();
  }, [attempt]);

  const curators = useMemo(() => {
    const byId = new Map<string, Curator>();
    for (const post of posts ?? []) byId.set(post.curator.id, post.curator);
    return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [posts]);

  if (error) {
    return (
      <ErrorPage
        code={503}
        eyebrow="Blog Unavailable"
        title="We couldn’t load the blog right now."
        message="Make sure the local API server is running and try again."
        details={error}
        onRetry={() => {
          setError(null);
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  if (!posts) {
    return <p className="blog-status">Loading posts...</p>;
  }

  const visiblePosts = curatorId ? posts.filter((p) => p.curator.id === curatorId) : posts;

  return (
    <div className="blog-page">
      <header className="blog-page__header">
        <h1 className="blog-page__title">From our curators</h1>
        <p className="blog-page__subtitle">
          Top tens, reading lists and honest opinions from the people who look after the shelves.
        </p>
      </header>

      {curators.length > 1 && (
        <div className="genre-strip" role="group" aria-label="Filter by curator">
          <button
            type="button"
            aria-pressed={curatorId === null}
            className={`genre-tab ${curatorId === null ? "is-active" : ""}`}
            onClick={() => setCuratorId(null)}
          >
            Everyone
          </button>
          {curators.map((curator) => (
            <button
              key={curator.id}
              type="button"
              aria-pressed={curatorId === curator.id}
              className={`genre-tab ${curatorId === curator.id ? "is-active" : ""}`}
              onClick={() => setCuratorId(curator.id)}
            >
              {curator.name}
            </button>
          ))}
        </div>
      )}

      {visiblePosts.length === 0 ? (
        <p className="blog-status">No posts yet.</p>
      ) : (
        <div className="blog-grid">
          {visiblePosts.map((post, index) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className={`blog-card ${index === 0 ? "blog-card--lead" : ""}`}
            >
              <div className="blog-card__covers" aria-hidden="true">
                {post.previewBooks.map((book) => (
                  <div key={book.id} className="blog-card__cover-frame">
                    <BookCover
                      src={book.coverUrl}
                      title={book.title}
                      author={book.author}
                      className="blog-card__cover"
                    />
                  </div>
                ))}
              </div>

              <div className="blog-card__body">
                <p className="blog-card__kicker">
                  {post.category} · {post.bookCount} {post.bookCount === 1 ? "book" : "books"}
                </p>
                <h2 className="blog-card__title">{post.title}</h2>
                <p className="blog-card__excerpt">{post.excerpt}</p>
                <CuratorByline curator={post.curator} publishedAt={post.publishedAt} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
