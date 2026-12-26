import { useState, useEffect } from "react";
import { Search, Bell, ChevronDown, User } from "lucide-react";
import logo from "../assets/logos/fangflix.svg";
import "../styles/Navbar.css";

function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 50);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>

      <div className="navbar-left">

        <img src={logo} alt="FangFlix" className="navbar-logo" />

        <nav className="nav-links">
          <a href="/" className="active">Home</a>
          <a href="/movies">Movies</a>
          <a href="/my-list">Tv Shows</a>
          <a href="/my-list">My List</a>
         
        </nav>

      </div>

      <div className="navbar-right">

        <button className="icon-btn" aria-label="Search">
          <Search size={26} strokeWidth={1.7} />
        </button>

        <button className="icon-btn notification" aria-label="Notifications">
          <Bell size={26} strokeWidth={1.7} />
          <span className="notification-dot"></span>
        </button>

        <button className="profile-btn" aria-label="Profile">
          <div className="profile-avatar">
            <User size={23} />
          </div>
          <ChevronDown size={20} />
        </button>

      </div>

    </header>
  );
}

export default Navbar;