
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAuth } from "../context/useAuth.js";
import api from "../services/api.js";
import "./Analytics.css";

const STATUS_COLORS = {
  Applied: "#696cff",
  Shortlisted: "#20c7b7",
  Assessment: "#ffbd59",
  Interview: "#8b7cff",
  Offered: "#38c98b",
  Rejected: "#ff647c",
  Withdrawn: "#777b91",
};

const RESULT_COLORS = {
  Pending: "#ffbd59",
  Passed: "#20c7b7",
  Failed: "#ff647c",
};
const EMPTY_ARRAY = Object.freeze([]);

function getInitials(name = "Student") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Analytics() {
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch analytics from the existing dashboard API.
  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/dashboard/stats", {
        signal: controller.signal,
      })
      .then((response) => {
        if (!response.data?.success) {
          throw new Error("Unable to load analytics.");
        }

        setReport(response.data);
        setError("");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        console.error("Analytics fetch error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load analytics. Please try again."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [refreshKey]);

  const stats = report?.stats;

  const applicationStatuses =
  stats?.applicationStatusCounts ?? EMPTY_ARRAY;

const interviewResults =
  stats?.interviewResultCounts ?? EMPTY_ARRAY;

  const recentApplications =
    report?.recentApplications || [];

  const upcomingInterviews =
    report?.upcomingInterviews || [];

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

  // Chart datasets
  const applicationChartData = useMemo(
    () =>
      applicationStatuses
        .filter((item) => item.count > 0)
        .map((item) => ({
          ...item,
          fill: STATUS_COLORS[item.status] || "#777b91",
        })),
    [applicationStatuses]
  );

  const interviewChartData = useMemo(
    () =>
      interviewResults
        .filter((item) => item.count > 0)
        .map((item) => ({
          ...item,
          fill: RESULT_COLORS[item.result] || "#777b91",
        })),
    [interviewResults]
  );

  const exportSummary = () => {
    const rows = [
      ["Placement Track - Analytics Summary"],
      ["Generated for", user?.name || "Student"],
      [],
      ["Placement Metric", "Count"],
      ["Total Applications", totalApplications],
      ["Total Interviews", totalInterviews],
      ["Shortlisted Applications", shortlistedCount],
      ["Offers Received", offeredCount],
      [],
      ["Application Status", "Count", "Percentage"],
      ...applicationStatuses.map((item) => [
        item.status,
        item.count,
        totalApplications > 0
          ? `${((item.count / totalApplications) * 100).toFixed(1)}%`
          : "0%",
      ]),
      [],
      ["Interview Result", "Count"],
      ...interviewResults.map((item) => [
        item.result,
        item.count,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            const escaped = String(value ?? "").replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "placement-track-analytics.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);
  };

  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  const chartTooltipStyle = {
    background: "#222438",
    border: "1px solid rgba(255,255,255,.1)",
    borderRadius: "9px",
    color: "#f5f6fc",
  };

  if (loading) {
    return (
      <div className="analytics-loading">
        <i className="bx bx-loader-alt bx-spin" />
        <p>Loading your analytics...</p>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      {/* Topbar */}
      <header className="analytics-topbar">
        <div>
          <span className="analytics-breadcrumb">
            WORKSPACE / ANALYTICS
          </span>
          <h1>Analytics & Reports</h1>
        </div>

        <div className="analytics-user">
          <div className="analytics-user-avatar">
            {getInitials(user?.name)}
          </div>
          <span>{user?.name || "Student"}</span>
        </div>
      </header>

      <main className="analytics-content">
        {/* Page heading */}
        <section className="analytics-heading">
          <div>
            <span className="analytics-eyebrow">
              PLACEMENT PERFORMANCE
            </span>

            <h2>Understand your placement progress.</h2>

            <p>
              Track your applications, review interview outcomes
              and monitor your placement journey.
            </p>
          </div>

          <div className="analytics-heading-actions">
            <button
              type="button"
              className="analytics-secondary-button"
              onClick={handleRefresh}
            >
              <i className="bx bx-refresh" />
              Refresh
            </button>

            <button
              type="button"
              className="analytics-export-button"
              onClick={exportSummary}
            >
              <i className="bx bx-download" />
              Export Summary
            </button>
          </div>
        </section>

        {error && (
          <div className="analytics-error">
            <i className="bx bx-error-circle" />
            <span>{error}</span>
            <button type="button" onClick={handleRefresh}>
              Retry
            </button>
          </div>
        )}

        {/* KPI cards */}
        <section className="analytics-stats">
          <article className="analytics-stat-card">
            <div className="analytics-stat-top">
              <span>Total Applications</span>
              <div className="analytics-stat-icon purple">
                <i className="bx bx-briefcase-alt-2" />
              </div>
            </div>
            <strong>{totalApplications}</strong>
            <small>All tracked opportunities</small>
          </article>

          <article className="analytics-stat-card">
            <div className="analytics-stat-top">
              <span>Total Interviews</span>
              <div className="analytics-stat-icon teal">
                <i className="bx bx-calendar-check" />
              </div>
            </div>
            <strong>{totalInterviews}</strong>
            <small>All recorded interview rounds</small>
          </article>

          <article className="analytics-stat-card">
            <div className="analytics-stat-top">
              <span>Shortlisted</span>
              <div className="analytics-stat-icon amber">
                <i className="bx bx-check-circle" />
              </div>
            </div>
            <strong>{shortlistedCount}</strong>
            <small>Shortlisted applications</small>
          </article>

          <article className="analytics-stat-card">
            <div className="analytics-stat-top">
              <span>Offers Received</span>
              <div className="analytics-stat-icon green">
                <i className="bx bx-trophy" />
              </div>
            </div>
            <strong>{offeredCount}</strong>
            <small>Applications with offers</small>
          </article>
        </section>

        {/* Charts */}
        <section className="analytics-chart-grid">
          {/* Application distribution */}
          <article className="analytics-panel">
            <div className="analytics-panel-heading">
              <div>
                <h3>Application Distribution</h3>
                <p>How your applications are progressing</p>
              </div>
              <span className="analytics-period">All time</span>
            </div>

            {applicationChartData.length > 0 ? (
              <>
                <div className="analytics-donut-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={applicationChartData}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={75}
                        outerRadius={112}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {applicationChartData.map((item) => (
                          <Cell
                            key={item.status}
                            fill={item.fill}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        formatter={(value, name) => [value, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="analytics-donut-center">
                    <strong>{totalApplications}</strong>
                    <span>Applications</span>
                  </div>
                </div>

                <div className="analytics-chart-legend">
                  {applicationStatuses.map((item) => (
                    <div
                      key={item.status}
                      className="analytics-legend-item"
                    >
                      <span
                        className="analytics-legend-dot"
                        style={{
                          background:
                            STATUS_COLORS[item.status] || "#777b91",
                        }}
                      />

                      <span>{item.status}</span>
                      <strong>{item.count}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="analytics-empty">
                <i className="bx bx-pie-chart-alt-2" />
                <strong>No application data yet</strong>
                <span>Add applications to see their distribution.</span>
                <Link to="/applications">Manage applications</Link>
              </div>
            )}
          </article>

          {/* Interview outcomes */}
          <article className="analytics-panel">
            <div className="analytics-panel-heading">
              <div>
                <h3>Interview Outcomes</h3>
                <p>Results across your recorded interviews</p>
              </div>
              <span className="analytics-period">All time</span>
            </div>

            {interviewChartData.length > 0 ? (
              <>
                <div className="analytics-outcome-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={interviewResults}
                      layout="vertical"
                      margin={{
                        top: 10,
                        right: 22,
                        left: 5,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        stroke="rgba(255,255,255,.07)"
                        horizontal={false}
                      />

                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{
                          fill: "#777b91",
                          fontSize: 10,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        type="category"
                        dataKey="result"
                        width={65}
                        tick={{
                          fill: "#a6a8ba",
                          fontSize: 11,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        cursor={{
                          fill: "rgba(255,255,255,.03)",
                        }}
                      />

                      <Bar
                        dataKey="count"
                        name="Interviews"
                        radius={[0, 5, 5, 0]}
                        barSize={24}
                      >
                        {interviewResults.map((item) => (
                          <Cell
                            key={item.result}
                            fill={
                              RESULT_COLORS[item.result] || "#777b91"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="analytics-result-summary">
                  {interviewResults.map((item) => (
                    <div
                      key={item.result}
                      className="analytics-result-item"
                    >
                      <span
                        className="analytics-legend-dot"
                        style={{
                          background:
                            RESULT_COLORS[item.result] || "#777b91",
                        }}
                      />
                      <span>{item.result}</span>
                      <strong>{item.count}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="analytics-empty">
                <i className="bx bx-bar-chart-alt-2" />
                <strong>No interview results yet</strong>
                <span>Schedule interviews to track their outcomes.</span>
                <Link to="/interviews">Manage interviews</Link>
              </div>
            )}
          </article>
        </section>

        {/* Detailed application breakdown */}
        <section className="analytics-panel analytics-breakdown-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Application Status Breakdown</h3>
              <p>Detailed view of your placement pipeline</p>
            </div>
            <Link to="/applications" className="analytics-view-link">
              View applications
              <i className="bx bx-right-arrow-alt" />
            </Link>
          </div>

          <div className="analytics-breakdown-list">
            {applicationStatuses.map((item) => {
              const percentage =
                totalApplications > 0
                  ? (item.count / totalApplications) * 100
                  : 0;

              return (
                <div
                  className="analytics-breakdown-row"
                  key={item.status}
                >
                  <div className="analytics-breakdown-label">
                    <span
                      className="analytics-legend-dot"
                      style={{
                        background:
                          STATUS_COLORS[item.status] || "#777b91",
                      }}
                    />

                    <span>{item.status}</span>
                  </div>

                  <div className="analytics-progress-track">
                    <div
                      className="analytics-progress-fill"
                      style={{
                        width: `${percentage}%`,
                        background:
                          STATUS_COLORS[item.status] || "#777b91",
                      }}
                    />
                  </div>

                  <strong>{item.count}</strong>

                  <span className="analytics-percentage">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent applications and upcoming interviews */}
        <section className="analytics-lower-grid">
          <article className="analytics-panel">
            <div className="analytics-panel-heading">
              <div>
                <h3>Recent Applications</h3>
                <p>Your five latest application records</p>
              </div>

              <Link
                to="/applications"
                className="analytics-view-link"
              >
                View all <i className="bx bx-right-arrow-alt" />
              </Link>
            </div>

            {recentApplications.length > 0 ? (
              <div className="analytics-recent-list">
                {recentApplications.map((application) => (
                  <div
                    className="analytics-recent-item"
                    key={application._id}
                  >
                    <div className="analytics-company-avatar">
                      {getInitials(application.companyName)}
                    </div>

                    <div className="analytics-recent-info">
                      <strong>{application.companyName}</strong>
                      <span>{application.jobRole}</span>
                    </div>

                    <span
                      className={`analytics-status-pill status-${application.status?.toLowerCase() || "applied"}`}
                    >
                      {application.status || "Applied"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="analytics-empty compact">
                <i className="bx bx-briefcase" />
                <span>No recent applications.</span>
                <Link to="/applications">Add application</Link>
              </div>
            )}
          </article>

          <article className="analytics-panel">
            <div className="analytics-panel-heading">
              <div>
                <h3>Upcoming Interviews</h3>
                <p>Your next scheduled rounds</p>
              </div>

              <Link
                to="/interviews"
                className="analytics-view-link"
              >
                View all <i className="bx bx-right-arrow-alt" />
              </Link>
            </div>

            {upcomingInterviews.length > 0 ? (
              <div className="analytics-upcoming-list">
                {upcomingInterviews.map((interview) => (
                  <div
                    key={interview._id}
                    className="analytics-upcoming-item"
                  >
                    <div className="analytics-upcoming-icon">
                      <i className="bx bx-calendar-check" />
                    </div>

                    <div className="analytics-upcoming-info">
                      <strong>
                        {interview.applicationId?.companyName ||
                          "Company unavailable"}
                      </strong>
                      <span>{interview.roundName}</span>
                      <small>
                        {formatDate(interview.scheduledAt)} ·{" "}
                        {formatTime(interview.scheduledAt)}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="analytics-empty compact">
                <i className="bx bx-calendar" />
                <span>No upcoming interviews.</span>
                <Link to="/interviews">Manage interviews</Link>
              </div>
            )}
          </article>
        </section>

        {/* Report note */}
        <div className="analytics-report-note">
          <i className="bx bx-info-circle" />
          <span>
            All figures are based on your saved Placement Track records.
            The CSV download contains aggregate counts, not individual
            application or interview records.
          </span>
        </div>

        <div className="analytics-back-link">
          <Link to="/dashboard">
            <i className="bx bx-arrow-back" />
            Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}

export default Analytics;
