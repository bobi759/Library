// src/components/Header.tsx
import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import "./Header.css";
import SearchBar from "../searchBar/SearchBar";
import ProfilePicture from "../profilePicture/ProfilePicture";
import Notification from "../notification/Notification";
import Logo from "../logo/Logo";
import type { HeaderOutletContext } from "../headerContext";

export default function Header() {
  const [search, setSearch] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  function handleSearchChange(value: string) {
    setSearch(value);
    if (location.pathname === "/profile" && value.trim().length > 0) {
      navigate("/");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (location.pathname !== "/") {
      navigate("/");
    }
  }

  return (
    <>
      <header className="navbar-container">
        <div className="navbar-content">
          {/* Left: Brand Logo & Title */}
          <Logo />
          {/* Center: Search Bar */}
          <form className="search-bar" onSubmit={handleSubmit} role="search">
            {/* Search Magnifying Glass Icon */}
            <SearchBar value={search} onChange={handleSearchChange} />
          </form>
          {/* Right: Notification Bell & Profile Avatar */}
          <div className="navbar-actions">
            <Notification />

            <ProfilePicture />
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet context={{ search, setSearch } satisfies HeaderOutletContext} />
      </main>
    </>
  );
}
