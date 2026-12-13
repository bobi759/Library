import { Link } from "react-router";
import { useUser } from "../../../context/UserContext";

export default function ProfilePicture() {
  const { user } = useUser();

  return (
    <Link to="/profile" className="profile-avatar" aria-label="View profile">
      {user ? (
        <img src={user.avatar} alt={`${user.name}'s profile`} />
      ) : (
        <span className="profile-avatar__placeholder" aria-hidden="true" />
      )}
    </Link>
  );
}
