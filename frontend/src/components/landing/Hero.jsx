
import { Link } from "react-router-dom";
import ProductPreview from "./ProductPreview.jsx";

function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-glow"></div>

      <div className="container hero-container">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="live-dot"></span>
            YOUR CAREER JOURNEY STARTS HERE
          </div>

          <h1>
            Your placement journey.
            <span> One clear direction.</span>
          </h1>

          <p className="hero-description">
            Stop managing your placement journey across scattered
            spreadsheets and notes. Organize applications, track
            interviews and understand your progress in one place.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary hero-button">
              Start your journey
              <i className="bx bx-right-arrow-alt"></i>
            </Link>

            <a href="#features" className="btn btn-outline hero-button">
              Explore features
              <i className="bx bx-play-circle"></i>
            </a>
          </div>

          <div className="hero-trust">
            <i className="bx bx-check-circle"></i>
            <span>Built to help students stay organized and prepared.</span>
          </div>
        </div>

        <div className="hero-visual">
          <ProductPreview />
        </div>
      </div>
    </section>
  );
}

export default Hero;
