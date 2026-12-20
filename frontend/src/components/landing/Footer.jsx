
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <span className="brand-icon">
                <i className="bx bx-target-lock"></i>
              </span>
              <span>
                Placement<span className="brand-highlight">Track</span>
              </span>
            </Link>
            <p>
              One workspace to organize applications,
              interviews and your placement journey.
            </p>
          </div>

          <div className="footer-column">
            <h4>Platform</h4>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <Link to="/register">Get started</Link>
          </div>

          <div className="footer-column">
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Placement Track. All rights reserved.
          </span>
          <span>Built to organize your career journey.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
