// src/components/Header.tsx
import { Outlet } from "react-router";
import "./Header.css";
import SearchBar from "../searchBar/SearchBar";
import ProfilePicture from "../profilePicture/ProfilePicture";
import Notification from "../notification/Notification";
import Logo from "../logo/Logo";

export default function Header() {
  return (
    <>
      <header className="navbar-container">
        <div className="navbar-content">
          {/* Left: Brand Logo & Title */}
          <Logo />
          {/* Center: Search Bar */}
          <form className="search-bar">
            {/* Search Magnifying Glass Icon */}
            <SearchBar />
          </form>
          {/* Right: Notification Bell & Profile Avatar */}
          <div className="navbar-actions">
            <Notification />

            <ProfilePicture />
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </>
  );
}
