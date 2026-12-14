import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import "./Header.css";
import ProfilePicture from "../profilePicture/profilePicture.tsx";
import Notification from "../notification/notification.tsx";
import Logo from "../logo/logo.tsx";
import SearchBar from "../searchBar/searchBar.tsx";
import type { HeaderOutletContext } from "../headerContext";

export default function Header() {
  const [search, setSearch] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  function handleSearchChange(value: string) {
    setSearch(value);
    if (location.pathname !== "/" && value.trim().length > 0) {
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
          <Logo />
          <form className="search-bar" onSubmit={handleSubmit} role="search">
            <SearchBar value={search} onChange={handleSearchChange} />
          </form>
          <div className="navbar-actions">
            <nav className="navbar-links" aria-label="Main">
              <NavLink to="/" end className="navbar-link">
                Books
              </NavLink>
              <NavLink to="/blog" className="navbar-link">
                Blog
              </NavLink>
            </nav>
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