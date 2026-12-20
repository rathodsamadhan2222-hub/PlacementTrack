
import { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="container navbar">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <i className="bx bx-target-lock"></i>
          </span>
          <span>Placement<span className="brand-highlight">Track</span></span>
        </Link>

        <button
          className="mobile-menu-button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className={`bx ${menuOpen ? "bx-x" : "bx-menu"}`}></i>
        </button>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>
          <a href="#about" onClick={closeMenu}>About</a>

          <div className="nav-actions">
            <Link to="/login" className="nav-login" onClick={closeMenu}>
              Log in
            </Link>
            <Link
              to="/register"
              className="btn btn-primary nav-cta"
              onClick={closeMenu}
            >
              Get Started <i className="bx bx-right-arrow-alt"></i>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
