import { Link, useLocation, useNavigate } from "react-router";
import "./ErrorPage.css";

export type ErrorPageProps = {
  code?: number | string;
  eyebrow?: string;
  title?: string;
  message?: string;
  details?: string;
  onRetry?: () => void;
};

export default function ErrorPage({
  code = 404,
  eyebrow,
  title,
  message,
  details,
  onRetry,
}: ErrorPageProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isNotFound = String(code) === "404";

  const resolvedEyebrow =
    eyebrow ?? (isNotFound ? "Missing Chapter · Error 404" : `Library Notice · Error ${code}`);

  const resolvedTitle =
    title ?? (isNotFound ? "This page has wandered off the shelf." : "Something interrupted your reading.");

  const resolvedMessage =
    message ??
    (isNotFound
      ? "The link may be mistyped, moved, or tucked into another volume. Use the search bar above or head back to the main collection."
      : "An unexpected hiccup occurred while rendering this view. You can try reloading the page or returning to the bookshelf.");

  return (
    <section className="error-page" aria-labelledby="error-page-title">
      <div className="error-card">
        <div className="error-card__visual" aria-hidden="true">
          <div className="error-card__code">{code}</div>
          <svg
            className="error-card__illustration"
            viewBox="0 0 180 124"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Soft shelf shadow */}
            <ellipse cx="90" cy="112" rx="68" ry="7" fill="rgba(59, 29, 20, 0.1)" />

            {/* Book cover base */}
            <path
              d="M22 30C22 25.5817 25.5817 22 30 22H84C87.3137 22 90 24.6863 90 28V102C90 99.7909 88.2091 98 86 98H28C24.6863 98 22 95.3137 22 92V30Z"
              fill="#3b1d14"
            />
            <path
              d="M158 30C158 25.5817 154.418 22 150 22H96C92.6863 22 90 24.6863 90 28V102C90 99.7909 91.7909 98 94 98H152C155.314 98 158 95.3137 158 92V30Z"
              fill="#3b1d14"
            />

            {/* Left and right parchment pages */}
            <path
              d="M90 29C74 19 50 18 29 24.5V91.5C50 85 74 86 90 96V29Z"
              fill="#fcf9f4"
              stroke="#ddccb8"
              strokeWidth="1.5"
            />
            <path
              d="M90 29C106 19 130 18 151 24.5V91.5C130 85 106 86 90 96V29Z"
              fill="#fcf9f4"
              stroke="#ddccb8"
              strokeWidth="1.5"
            />

            {/* Subtle text lines on left page */}
            <path
              d="M40 38C53 34.5 66 35 78 39M40 49C53 45.5 66 46 78 50M40 60C53 56.5 66 57 78 61M40 71C51 68 61 68 71 71"
              stroke="#cdb496"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Question mark / missing page motif on right page */}
            <path
              d="M113 47C113 41.5 117.5 38 122.5 38C127.5 38 131.5 41.2 131.5 45.8C131.5 49.5 128.8 51.5 125.5 53.3C122.8 54.8 121.8 56.3 121.8 59.5"
              stroke="#78472b"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="121.8" cy="66.5" r="2" fill="#78472b" />

            {/* Spine */}
            <path d="M90 28V98" stroke="#78472b" strokeWidth="2" />

            {/* Ribbon bookmark */}
            <path d="M97 29H106V110L101.5 104.5L97 110V29Z" fill="#c39d76" />
          </svg>
        </div>

        <span className="error-card__eyebrow">{resolvedEyebrow}</span>
        <h1 id="error-page-title" className="error-card__title">
          {resolvedTitle}
        </h1>
        <p className="error-card__message">{resolvedMessage}</p>

        {isNotFound && location.pathname !== "/" && (
          <p className="error-card__path">
            Requested path: <code>{location.pathname}</code>
          </p>
        )}

        {details && (
          <pre className="error-card__details" aria-label="Error details">
            {details}
          </pre>
        )}

        <div className="error-card__actions">
          {onRetry ? (
            <button type="button" className="error-btn error-btn--primary" onClick={onRetry}>
              Try again
            </button>
          ) : (
            <Link to="/" className="error-btn error-btn--primary">
              Back to Bookshelf
            </Link>
          )}

          <button
            type="button"
            className="error-btn error-btn--outline"
            onClick={() => navigate(-1)}
          >
            Go back
          </button>

          {onRetry ? (
            <Link to="/" className="error-btn error-btn--ghost">
              Home
            </Link>
          ) : (
            <Link to="/profile" className="error-btn error-btn--ghost">
              My Profile
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
