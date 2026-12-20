
import { Link } from "react-router-dom";

function CTASection() {
  return (
    <section className="cta-section" id="about">
      <div className="container">
        <div className="cta-content">
          <span className="eyebrow">YOUR NEXT STEP STARTS HERE</span>
          <h2>Make your placement journey more organized.</h2>
          <p>
            Start managing your applications and interviews with
            one dedicated workspace.
          </p>
          <Link to="/register" className="btn btn-primary">
            Create your free account
            <i className="bx bx-right-arrow-alt"></i>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
