
const features = [
  {
    icon: "bx-briefcase",
    title: "Application tracking",
    description:
      "Keep all your job applications organized. Track companies, roles, application dates and current status.",
    color: "purple",
  },
  {
    icon: "bx-calendar-check",
    title: "Interview management",
    description:
      "Manage interview schedules, rounds, results and notes without losing track of important details.",
    color: "teal",
  },
  {
    icon: "bx-bar-chart-alt-2",
    title: "Placement analytics",
    description:
      "Understand your application activity and placement progress through meaningful statistics.",
    color: "orange",
  },
  {
    icon: "bx-target-lock",
    title: "Career organization",
    description:
      "Keep your placement journey structured with one workspace for your career activities.",
    color: "blue",
  },
  {
    icon: "bx-time-five",
    title: "Stay on schedule",
    description:
      "Keep upcoming interviews and important placement activities visible in one place.",
    color: "pink",
  },
  {
    icon: "bx-user-check",
    title: "Personal workspace",
    description:
      "Manage your own applications and interviews through a private student account.",
    color: "green",
  },
];

function Features() {
  return (
    <section className="section features-section" id="features">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">BUILT FOR YOUR JOURNEY</span>
          <h2>Everything you need to stay ahead</h2>
          <p>
            A structured workspace to organize your applications,
            interviews and placement progress.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className={`feature-icon ${feature.color}`}>
                <i className={`bx ${feature.icon}`}></i>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href="#how-it-works" className="feature-link">
                Learn more <i className="bx bx-right-arrow-alt"></i>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;
