import type { ReactNode } from "react";
import type { UserProfile } from "../../hooks/userService";

type ProfileSidebarProps = {
  user: UserProfile;
  stats: { label: string; value: number | string }[];
  onEdit: () => void;
  children?: ReactNode; // extra sidebar sections, e.g. the reading challenge
};

export default function ProfileSidebar({ user, stats, onEdit, children }: ProfileSidebarProps) {
  return (
    <aside className="profile-sidebar">
      <div className="profile-card">
        <img className="profile-card__avatar" src={user.avatar} alt={user.name} />
        <h1 className="profile-card__name">{user.name}</h1>
        <p className="profile-card__username">@{user.username}</p>
        <p className="profile-card__joined">Joined {user.joined}</p>

        <p className="profile-card__bio">{user.bio}</p>

        <ul className="profile-card__genres">
          {user.favoriteGenres.map((genre) => (
            <li key={genre} className="genre-tag">
              {genre}
            </li>
          ))}
        </ul>

        <button type="button" className="profile-btn" onClick={onEdit}>
          Edit profile
        </button>
      </div>

      {children}

      <section>
        <h2 className="sidebar-heading">Stats</h2>
        <ul className="profile-stats">
          {stats.map((stat) => (
            <li key={stat.label}>
              <span className="profile-stats__label">{stat.label}</span>
              <span className="profile-stats__value">{stat.value}</span>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
