
const steps = [
  {
    number: "01",
    icon: "bx-user-plus",
    title: "Create your account",
    description:
      "Register and create your personal placement workspace.",
  },
  {
    number: "02",
    icon: "bx-briefcase",
    title: "Organize applications",
    description:
      "Add companies, job roles, application status and interview details.",
  },
  {
    number: "03",
    icon: "bx-trending-up",
    title: "Track your progress",
    description:
      "Review your placement activity and keep your career journey moving.",
  },
];

function HowItWorks() {
  return (
    <section className="section workflow-section" id="how-it-works">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">SIMPLE WORKFLOW</span>
          <h2>From applications to a clearer plan</h2>
          <p>Three simple steps to organize your placement journey.</p>
        </div>

        <div className="steps-grid">
          {steps.map((step, index) => (
            <article className="step-card" key={step.number}>
              <div className="step-top">
                <span>{step.number}</span>
                <i className={`bx ${step.icon}`}></i>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              {index !== steps.length - 1 && (
                <i className="bx bx-right-arrow-alt step-arrow"></i>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
