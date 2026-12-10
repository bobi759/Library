import { useState } from "react";

type BookCoverProps = {
  src?: string;
  title: string;
  author: string;
  className?: string;
};

/**
 * Renders a book cover image with a clothbound typographic fallback
 * if the cover URL is missing or fails to load.
 */
export default function BookCover({ src, title, author, className = "" }: BookCoverProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`cover-fallback ${className}`.trim()} aria-label={title}>
        <span className="cover-fallback__spine" aria-hidden="true" />
        <span className="cover-fallback__ornament" aria-hidden="true">✦</span>
        <span className="cover-fallback__title">{title}</span>
        <span className="cover-fallback__author">{author}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Cover of ${title}`}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
