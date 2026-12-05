import { Link } from "react-router";

export default function Logo() {
  return (
    <Link to="/" className="brand-logo" aria-label="ByTheBook – home">
      {/* Open book with a ribbon bookmark hanging from the spine */}
      <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
        {/* Pages */}
        <path className="brand-mark__page" d="M20 10.5C15.5 7.5 9.5 7.2 4 8.8V30c5.5-1.6 11.5-1.3 16 1.7Z" />
        <path className="brand-mark__page" d="M20 10.5c4.5-3 10.5-3.3 16-1.7V30c-5.5-1.6-11.5-1.3-16 1.7Z" />

        {/* Text lines on the pages */}
        <g className="brand-mark__lines">
          <path d="M8 13.2c2.8-.6 5.6-.4 8.4.6" />
          <path d="M8 17.2c2.8-.6 5.6-.4 8.4.6" />
          <path d="M8 21.2c2.8-.6 5.6-.4 8.4.6" />
          <path d="M32 13.2c-2.8-.6-5.6-.4-8.4.6" />
          <path d="M32 17.2c-2.8-.6-5.6-.4-8.4.6" />
        </g>

        {/* Spine */}
        <path className="brand-mark__spine" d="M20 10.5v21.2" />

        {/* Ribbon bookmark */}
        <path className="brand-mark__ribbon" d="M22.2 11.5h3.2v25.5l-1.6-2.2-1.6 2.2Z" />
      </svg>

      <span className="brand-name">
        By<span className="brand-name__the">the</span>Book
      </span>
    </Link>
  );
}
