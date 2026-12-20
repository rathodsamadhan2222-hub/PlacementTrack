
function ProductPreview() {
  return (
    <div className="preview-window">
      <div className="preview-topbar">
        <div className="window-dots">
          <span></span><span></span><span></span>
        </div>
        <span>Placement Track / Overview</span>
        <i className="bx bx-grid-alt"></i>
      </div>

      <div className="preview-body">
        <aside className="preview-sidebar">
          <div className="preview-logo">
            <i className="bx bx-target-lock"></i>
          </div>

          <span className="preview-side-item active">
            <i className="bx bx-grid-alt"></i>
          </span>
          <span className="preview-side-item">
            <i className="bx bx-briefcase"></i>
          </span>
          <span className="preview-side-item">
            <i className="bx bx-calendar"></i>
          </span>
          <span className="preview-side-item">
            <i className="bx bx-bar-chart-alt-2"></i>
          </span>
        </aside>

        <div className="preview-main">
          <div className="preview-heading">
            <div>
              <span>STUDENT WORKSPACE</span>
              <h3>Your overview</h3>
            </div>
            <div className="preview-avatar">S</div>
          </div>

          <div className="preview-stats">
            <div className="preview-stat">
              <i className="bx bx-briefcase"></i>
              <span>Applications</span>
              <strong>24</strong>
              <small>Illustrative data</small>
            </div>

            <div className="preview-stat">
              <i className="bx bx-calendar-check"></i>
              <span>Interviews</span>
              <strong>08</strong>
              <small>Illustrative data</small>
            </div>
          </div>

          <div className="preview-chart-card">
            <div className="preview-card-heading">
              <strong>Application activity</strong>
              <span>Sample</span>
            </div>

            <div className="preview-bars">
              {[35, 55, 42, 75, 50, 90, 65, 100, 72, 84, 58, 95].map(
                (height, index) => (
                  <span key={index} style={{ height: `${height}%` }}></span>
                )
              )}
            </div>
            <div className="preview-chart-labels">
              <span>Jan</span><span>Mar</span><span>May</span>
              <span>Jul</span><span>Sep</span><span>Dec</span>
            </div>
          </div>

          <div className="preview-application">
            <strong>Recent applications</strong>
            <div>
              <span className="company-mark">T</span>
              <span>TCS</span>
              <span className="status-pill">Applied</span>
            </div>
            <div>
              <span className="company-mark purple">I</span>
              <span>Infosys</span>
              <span className="status-pill shortlisted">Shortlisted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductPreview;
