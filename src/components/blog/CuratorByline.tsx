import type { Curator } from "../../hooks/blogService";
import "./CuratorByline.css";

type CuratorBylineProps = {
  curator: Curator;
  publishedAt: string;
};

// Dates are stored as YYYY-MM-DD (parsed as UTC), so format in UTC to avoid
// showing the previous day in timezones behind it.
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function CuratorByline({ curator, publishedAt }: CuratorBylineProps) {
  const initials = curator.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <div className="curator-byline">
      <span className="curator-byline__avatar" aria-hidden="true">
        {initials}
      </span>
      <span className="curator-byline__text">
        <span className="curator-byline__name">{curator.name}</span>
        <span className="curator-byline__meta">
          {curator.role} · <time dateTime={publishedAt}>{dateFormat.format(new Date(publishedAt))}</time>
        </span>
      </span>
    </div>
  );
}
