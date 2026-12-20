
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import { useAuth } from "../context/useAuth.js";
import api from "../services/api.js";
import "./Dashboard.css";

const STATUS_COLORS = {
  Applied: "#696cff",
  Shortlisted: "#20c7b7",
  Assessment: "#ffbd59",
  Interview: "#8b7cff",
  Offered: "#38c98b",
  Rejected: "#ff647c",
  Withdrawn: "#777b91",
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name = "Student") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard information from backend
  const fetchDashboard = useCallback(async () => {
    try {
      const response = await api.get("/dashboard/stats");

      if (!response.data?.success) {
        throw new Error("Unable to load dashboard data.");
      }

      // Update state after receiving the API response
      setDashboard(response.data);
      setError("");
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial dashboard loading
// Initial dashboard loading
useEffect(() => {
  const controller = new AbortController();

  api
    .get("/dashboard/stats", {
      signal: controller.signal,
    })
    .then((response) => {
      if (!response.data?.success) {
        throw new Error("Unable to load dashboard data.");
      }

      setDashboard(response.data);
      setError("");
    })
    .catch((err) => {
      if (controller.signal.aborted) return;

      console.error("Dashboard fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard. Please try again."
      );
    })
    .finally(() => {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    });

  return () => controller.abort();
}, []);

  // Retry dashboard request
  const handleRetry = async () => {
    setLoading(true);
    setError("");
    await fetchDashboard();
  };

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Unable to logout. Please try again.");
    }
  };

  // Dashboard data
  const stats = dashboard?.stats;

  const applicationStatuses =
    stats?.applicationStatusCounts || [];

  const interviewResults =
    stats?.interviewResultCounts || [];

  const recentApplications =
    dashboard?.recentApplications || [];

  const upcomingInterviews =
    dashboard?.upcomingInterviews || [];

  // Chart data
  const chartData = applicationStatuses.filter(
    (item) => item.count > 0
  );

  // Statistics
  const totalApplications = stats?.totalApplications ?? 0;
  const totalInterviews = stats?.totalInterviews ?? 0;

  const shortlistedCount =
    applicationStatuses.find(
      (item) => item.status === "Shortlisted"
    )?.count ?? 0;

  const offeredCount =
    applicationStatuses.find(
      (item) => item.status === "Offered"
    )?.count ?? 0;

  // Loading screen
  if (loading) {
    return (
      <div className="dashboard-loading">
        <span className="bx bx-loader-alt bx-spin" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="dashboard-brand">
          <span className="brand-icon">
            <i className="bx bx-target-lock" />
          </span>

          <span>Placement Track</span>
        </Link>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-navigation">
          <Link to="/profile" className="sidebar-link">
  <i className="bx bx-user" />
  <span>Profile & Settings</span>
</Link>
          <Link
            to="/dashboard"
            className="sidebar-link active"
          >
            <i className="bx bx-grid-alt" />
            <span>Overview</span>
          </Link>

          <Link
            to="/applications"
            className="sidebar-link"
          >
            <i className="bx bx-briefcase-alt-2" />
            <span>Applications</span>
          </Link>

          <Link to="/interviews" className="sidebar-link">
          <i className="bx bx-calendar-check" />
          <span>Interviews</span>
          <nav className="sidebar-navigation"></nav>
        </Link>

         <Link to="/analytics" className="sidebar-link">
      <i className="bx bx-bar-chart-alt-2" />
      <span>Analytics</span>
    </Link>
        </nav>

        {/* Sidebar User */}
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {getInitials(user?.name)}
            </div>

            <div className="sidebar-user-info">
              <strong>{user?.name || "Student"}</strong>
              <span>Student Account</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <i className="bx bx-log-out" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="dashboard-main">
        {/* Top Navigation */}
        <header className="dashboard-topbar">
          <div>
            <span className="topbar-label">
              STUDENT WORKSPACE
            </span>

            <h2>Dashboard</h2>
          </div>

          <div className="topbar-right">
            <span className="topbar-date">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>

            <div className="topbar-avatar">
              {getInitials(user?.name)}
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {/* Error Message */}
          {error && (
            <div className="dashboard-error">
              <i className="bx bx-error-circle" />

              <span>{error}</span>

              <button
                type="button"
                onClick={handleRetry}
              >
                Retry
              </button>
            </div>
          )}

          {/* Welcome Section */}
          <section
            className="welcome-section"
            id="overview"
          >
            <div>
              <span className="welcome-eyebrow">
                YOUR PLACEMENT OVERVIEW
              </span>

              <h1>
                Welcome back,{" "}
                {user?.name?.split(" ")[0] || "Student"}.
              </h1>

              <p>
                Here's what's happening with your placement
                journey. Keep moving towards your career goals.
              </p>
            </div>

            <Link
              to="/applications"
              className="dashboard-primary-button"
            >
              <i className="bx bx-plus" />
              Add Application
            </Link>
          </section>

          {/* Statistics Cards */}
          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-card-top">
                <span>Total Applications</span>

                <div className="stat-icon purple">
                  <i className="bx bx-briefcase-alt-2" />
                </div>
              </div>

              <h2>{totalApplications}</h2>
              <p>Applications tracked</p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Total Interviews</span>

                <div className="stat-icon teal">
                  <i className="bx bx-calendar-check" />
                </div>
              </div>

              <h2>{totalInterviews}</h2>
              <p>Interviews scheduled</p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Shortlisted</span>

                <div className="stat-icon amber">
                  <i className="bx bx-check-circle" />
                </div>
              </div>

              <h2>{shortlistedCount}</h2>
              <p>Applications shortlisted</p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Offers Received</span>

                <div className="stat-icon green">
                  <i className="bx bx-trophy" />
                </div>
              </div>

              <h2>{offeredCount}</h2>
              <p>Successful offers</p>
            </article>
          </section>

          {/* Analytics Panels */}
          <section
            className="dashboard-panels"
            id="analytics"
          >
            {/* Application Status Chart */}
            <article className="dashboard-panel application-chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Application Overview</h3>
                  <p>Distribution by application status</p>
                </div>

                <span className="panel-period">
                  All time
                </span>
              </div>

              {chartData.length > 0 ? (
                <>
                  <div className="chart-wrapper">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          innerRadius={72}
                          outerRadius={105}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {chartData.map((item) => (
                            <Cell
                              key={item.status}
                              fill={
                                STATUS_COLORS[item.status] ||
                                "#777b91"
                              }
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          contentStyle={{
                            background: "#222438",
                            border: "1px solid rgba(255,255,255,.1)",
                            borderRadius: "10px",
                            color: "#f5f6fc",
                          }}
                          formatter={(value, name) => [
                            value,
                            name,
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="chart-center">
                      <strong>{totalApplications}</strong>
                      <span>Applications</span>
                    </div>
                  </div>

                  <div className="chart-legend">
                    {applicationStatuses.map((item) => (
                      <div
                        className="legend-item"
                        key={item.status}
                      >
                        <span
                          className="legend-dot"
                          style={{
                            background:
                              STATUS_COLORS[item.status] ||
                              "#777b91",
                          }}
                        />

                        <span>{item.status}</span>

                        <strong>{item.count}</strong>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="dashboard-empty">
                  <i className="bx bx-pie-chart-alt-2" />
                  <p>No application data yet.</p>
                </div>
              )}
            </article>

            {/* Interview Results */}
            <article className="dashboard-panel interview-panel">
              <div className="panel-heading">
                <div>
                  <h3>Interview Results</h3>
                  <p>Your interview performance</p>
                </div>
              </div>

              <div className="interview-total">
                <strong>{totalInterviews}</strong>
                <span>Total Interviews</span>
              </div>

              <div className="result-list">
                {interviewResults.map((item) => (
                  <div
                    className="result-row"
                    key={item.result}
                  >
                    <span
                      className={`result-dot ${item.result.toLowerCase()}`}
                    />

                    <span>{item.result}</span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>

              <div className="interview-note">
                <i className="bx bx-info-circle" />

                <span>
                  Keep your interview records updated to monitor
                  your progress.
                </span>
              </div>
            </article>
          </section>

          {/* Recent Applications and Upcoming Interviews */}
          <section className="dashboard-panels lower-panels">
            {/* Recent Applications */}
            <article
              className="dashboard-panel recent-panel"
              id="recent-applications"
            >
              <div className="panel-heading">
                <div>
                  <h3>Recent Applications</h3>
                  <p>Your latest tracked opportunities</p>
                </div>

                <Link
                  to="/applications"
                  className="panel-link"
                >
                  View all
                  <i className="bx bx-right-arrow-alt" />
                </Link>
              </div>

              {recentApplications.length > 0 ? (
                <div className="application-table-wrap">
                  <table className="application-table">
                    <thead>
                      <tr>
                        <th>Company / Role</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentApplications.map((application) => (
                        <tr key={application._id}>
                          <td>
                            <div className="company-cell">
                              <div className="company-avatar">
                                {getInitials(
                                  application.companyName
                                )}
                              </div>

                              <div>
                                <strong>
                                  {application.companyName}
                                </strong>

                                <span>
                                  {application.jobRole}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            {formatDate(
                              application.appliedAt ||
                                application.createdAt
                            )}
                          </td>

                          <td>
                            <span
                              className={`status-badge status-${application.status?.toLowerCase() || "applied"}`}
                            >
                              {application.status || "Applied"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="dashboard-empty">
                  <i className="bx bx-briefcase" />

                  <p>No applications added yet.</p>

                  <Link to="/applications" className="sidebar-link">
                <i className="bx bx-briefcase-alt-2" />
                <span>Applications</span>
                </Link>
                </div>
              )}
            </article>

            {/* Upcoming Interviews */}
            <article
              className="dashboard-panel upcoming-panel"
              id="upcoming-interviews"
            >
              <div className="panel-heading">
                <div>
                  <h3>Upcoming Interviews</h3>
                  <p>Your next scheduled rounds</p>
                </div>

                    <Link to="/interviews" className="panel-link">
                View all
                <i className="bx bx-right-arrow-alt" />
              </Link>
              </div>

              {upcomingInterviews.length > 0 ? (
                <div className="upcoming-list">
                  {upcomingInterviews.map((interview) => {
                    const scheduledDate = new Date(
                      interview.scheduledAt
                    );

                    const validDate = !Number.isNaN(
                      scheduledDate.getTime()
                    );

                    return (
                      <div
                        className="upcoming-item"
                        key={interview._id}
                      >
                        <div className="upcoming-date">
                          <strong>
                            {validDate
                              ? scheduledDate.getDate()
                              : "—"}
                          </strong>

                          <span>
                            {validDate
                              ? scheduledDate.toLocaleDateString(
                                  "en-IN",
                                  { month: "short" }
                                )
                              : "—"}
                          </span>
                        </div>

                        <div className="upcoming-details">
                          <strong>
                            {interview.applicationId?.companyName ||
                              "Company unavailable"}
                          </strong>

                          <span>
                            {interview.roundName} · {interview.mode}
                          </span>

                          <small>
                            {formatTime(interview.scheduledAt)}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="dashboard-empty">
                  <i className="bx bx-calendar" />

                  <p>No upcoming interviews.</p>

                  <a href="#upcoming-interviews">
                    Interview management coming next
                  </a>
                </div>
              )}
            </article>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
