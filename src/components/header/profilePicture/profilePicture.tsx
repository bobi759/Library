import { Link } from "react-router";
import { useUser } from "../../../context/UserContext";

export default function ProfilePicture() {
  const { user } = useUser();

  return (
    <Link to="/profile" className="profile-avatar">
      <img src={user.avatar} alt={`${user.name}'s profile`} />
    </Link>
  );
}
