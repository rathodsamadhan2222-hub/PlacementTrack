
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api.js";
import { useAuth } from "../context/useAuth.js";
import "./Interviews.css";

const MODES = ["Online", "In-person", "Phone"];
const RESULTS = ["Pending", "Passed", "Failed"];

const EMPTY_FORM = {
  applicationId: "",
  roundName: "",
  scheduledAt: "",
  mode: "Online",
  result: "Pending",
  notes: "",
};

function getInitials(value = "Company") {
  return String(value)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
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

function toDateTimeInput(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getApplicationLabel(application) {
  if (!application) return "Application unavailable";

  return `${application.companyName || "Company"} — ${
    application.jobRole || "Job role"
  }`;
}

function getApiError(error, fallback) {
  const validationMessage =
    error.response?.data?.errors?.[0]?.message;

  return (
    validationMessage ||
    error.response?.data?.message ||
    error.message ||
    fallback
  );
}

function Interviews() {
  const { user } = useAuth();

  // Data
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(0);

  // Errors
  const [pageError, setPageError] = useState("");
  const [applicationError, setApplicationError] = useState("");

  // Refresh control
  const [refreshKey, setRefreshKey] = useState(0);

  // Search and filters
  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");

  // Modal and form
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Load all interviews belonging to the authenticated user.
  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/interviews", {
        signal: controller.signal,
      })
      .then((response) => {
        if (!response.data?.success) {
          throw new Error("Unable to load interviews.");
        }

        setInterviews(
  Array.isArray(response.data.interviews)
    ? response.data.interviews
    : []
);

setCurrentTime(Date.now());
setPageError("");

      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        console.error("Interview fetch error:", error);

        setPageError(
          getApiError(error, "Unable to load interviews.")
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [refreshKey]);

  // Load the student's applications for the scheduling form.
  // The backend allows a maximum page size of 50.
  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/applications", {
        params: {
          page: 1,
          limit: 50,
        },
        signal: controller.signal,
      })
      .then((response) => {
        const data = response.data;

        setApplications(
          Array.isArray(data?.applications)
            ? data.applications
            : []
        );

        setApplicationError("");
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        console.error("Application options fetch error:", error);

        setApplicationError(
          getApiError(
            error,
            "Unable to load your applications."
          )
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setApplicationsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  
  // Summary statistics
const upcomingCount = interviews.filter((interview) => {
  const scheduledDate = new Date(interview.scheduledAt).getTime();

  return (
    Number.isFinite(scheduledDate) &&
    scheduledDate >= currentTime &&
    interview.result === "Pending"
  );
}).length;

  const pendingCount = interviews.filter(
    (interview) => interview.result === "Pending"
  ).length;

  const passedCount = interviews.filter(
    (interview) => interview.result === "Passed"
  ).length;

  // Client-side filters: the interviews endpoint returns all records.
  const filteredInterviews = useMemo(() => {
    return interviews.filter((interview) => {
      const company =
        interview.applicationId?.companyName || "";

      const jobRole =
        interview.applicationId?.jobRole || "";

      const round = interview.roundName || "";

      const matchesSearch = [
        company,
        jobRole,
        round,
      ].some((value) =>
        value.toLowerCase().includes(search.trim().toLowerCase())
      );

      const matchesResult =
        !resultFilter || interview.result === resultFilter;

      const matchesMode =
        !modeFilter || interview.mode === modeFilter;

      return matchesSearch && matchesResult && matchesMode;
    });
  }, [interviews, search, resultFilter, modeFilter]);

  // Open create modal
  const openCreateModal = () => {
    setEditingInterview(null);
    setForm({
      ...EMPTY_FORM,
      applicationId: applications[0]?._id || "",
    });
    setFormError("");
    setModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (interview) => {
    setEditingInterview(interview);

    setForm({
      applicationId: interview.applicationId?._id || "",
      roundName: interview.roundName || "",
      scheduledAt: toDateTimeInput(interview.scheduledAt),
      mode: interview.mode || "Online",
      result: interview.result || "Pending",
      notes: interview.notes || "",
    });

    setFormError("");
    setModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingInterview(null);
    setFormError("");
  };

  // Form input changes
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update interview
  const handleSave = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!editingInterview && !form.applicationId) {
      setFormError("Please select an application.");
      return;
    }

    if (form.roundName.trim().length < 2) {
      setFormError(
        "Interview round name must contain at least 2 characters."
      );
      return;
    }

    if (!form.scheduledAt) {
      setFormError("Please select an interview date and time.");
      return;
    }

    const scheduledDate = new Date(form.scheduledAt);

    if (Number.isNaN(scheduledDate.getTime())) {
      setFormError("Please enter a valid interview date and time.");
      return;
    }

    const commonPayload = {
      roundName: form.roundName.trim(),
      scheduledAt: scheduledDate.toISOString(),
      mode: form.mode,
      result: form.result,
      notes: form.notes.trim(),
    };

    try {
      setSaving(true);

      if (editingInterview) {
        // applicationId is intentionally excluded.
        // The backend update schema does not permit changing it.
        await api.patch(
          `/interviews/${editingInterview._id}`,
          commonPayload
        );
      } else {
        await api.post("/interviews", {
          applicationId: form.applicationId,
          ...commonPayload,
        });
      }

      setModalOpen(false);
      setEditingInterview(null);
      setFormError("");

      setLoading(true);
      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      console.error("Save interview error:", error);

      setFormError(
        getApiError(
          error,
          "Unable to save interview. Please check the entered details."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete interview
  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await api.delete(`/interviews/${deleteTarget._id}`);

      setDeleteTarget(null);
      setLoading(true);
      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      console.error("Delete interview error:", error);

      setPageError(
        getApiError(error, "Unable to delete this interview.")
      );

      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // Refresh button
  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  const clearFilters = () => {
    setSearch("");
    setResultFilter("");
    setModeFilter("");
  };

  const hasFilters = search || resultFilter || modeFilter;

  // Loading screen
  if (loading && interviews.length === 0) {
    return (
      <div className="interviews-loading">
        <i className="bx bx-loader-alt bx-spin" />
        <p>Loading your interviews...</p>
      </div>
    );
  }

  return (
    <div className="interviews-page">
      {/* Topbar */}
      <header className="interviews-topbar">
        <div>
          <span className="interviews-breadcrumb">
            WORKSPACE / INTERVIEWS
          </span>
          <h1>Interviews</h1>
        </div>

        <div className="interviews-user">
          <div className="interviews-user-avatar">
            {getInitials(user?.name)}
          </div>
          <span>{user?.name || "Student"}</span>
        </div>
      </header>

      <main className="interviews-content">
        {/* Page heading */}
        <section className="interviews-heading">
          <div>
            <h2>Manage your interviews</h2>
            <p>
              Schedule interview rounds, track results and stay
              prepared for every opportunity.
            </p>
          </div>

          <button
            type="button"
            className="interviews-primary-button"
            onClick={openCreateModal}
            disabled={
              applicationsLoading || applications.length === 0
            }
          >
            <i className="bx bx-plus" />
            Schedule Interview
          </button>
        </section>

        {/* Application availability */}
        {applicationError && (
          <div className="interviews-alert">
            <i className="bx bx-error-circle" />
            <span>{applicationError}</span>
          </div>
        )}

        {!applicationsLoading &&
          !applicationError &&
          applications.length === 0 && (
            <div className="interviews-info-banner">
              <i className="bx bx-info-circle" />
              <span>
                You need at least one application before scheduling
                an interview.
              </span>
              <Link to="/applications">Go to Applications</Link>
            </div>
          )}

        {/* Summary cards */}
        <section className="interviews-stats">
          <article className="interview-stat-card">
            <div className="interview-stat-icon purple">
              <i className="bx bx-calendar-check" />
            </div>
            <div>
              <span>Total Interviews</span>
              <strong>{interviews.length}</strong>
              <small>All scheduled rounds</small>
            </div>
          </article>

          <article className="interview-stat-card">
            <div className="interview-stat-icon teal">
              <i className="bx bx-calendar-event" />
            </div>
            <div>
              <span>Upcoming</span>
              <strong>{upcomingCount}</strong>
              <small>Future pending rounds</small>
            </div>
          </article>

          <article className="interview-stat-card">
            <div className="interview-stat-icon amber">
              <i className="bx bx-time-five" />
            </div>
            <div>
              <span>Pending</span>
              <strong>{pendingCount}</strong>
              <small>Awaiting result</small>
            </div>
          </article>

          <article className="interview-stat-card">
            <div className="interview-stat-icon green">
              <i className="bx bx-check-circle" />
            </div>
            <div>
              <span>Passed</span>
              <strong>{passedCount}</strong>
              <small>Successfully completed</small>
            </div>
          </article>
        </section>

        {/* Main panel */}
        <section className="interviews-table-panel">
          <div className="interviews-panel-header">
            <div>
              <h3>All Interviews</h3>
              <p>
                View and manage all your scheduled interview rounds.
              </p>
            </div>

            <button
              type="button"
              className="interviews-refresh-button"
              onClick={handleRefresh}
              disabled={loading}
            >
              <i
                className={`bx bx-refresh ${
                  loading ? "bx-spin" : ""
                }`}
              />
              Refresh
            </button>
          </div>

          {pageError && (
            <div className="interviews-alert">
              <i className="bx bx-error-circle" />
              <span>{pageError}</span>
              <button
                type="button"
                onClick={handleRefresh}
              >
                Retry
              </button>
            </div>
          )}

          {/* Search and filters */}
          <div className="interviews-filters">
            <div className="interviews-search">
              <i className="bx bx-search" />
              <input
                type="search"
                placeholder="Search company, role or round..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search interviews"
              />
            </div>

            <select
              value={resultFilter}
              onChange={(event) => setResultFilter(event.target.value)}
              aria-label="Filter by result"
            >
              <option value="">All results</option>
              {RESULTS.map((result) => (
                <option key={result} value={result}>
                  {result}
                </option>
              ))}
            </select>

            <select
              value={modeFilter}
              onChange={(event) => setModeFilter(event.target.value)}
              aria-label="Filter by mode"
            >
              <option value="">All modes</option>
              {MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                className="interviews-clear-button"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Interviews table */}
          <div className="interviews-table-container">
            <table className="interviews-table">
              <thead>
                <tr>
                  <th>COMPANY / ROLE</th>
                  <th>INTERVIEW ROUND</th>
                  <th>DATE & TIME</th>
                  <th>MODE</th>
                  <th>RESULT</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">
                      <div className="interviews-table-state">
                        <i className="bx bx-loader-alt bx-spin" />
                        Loading interviews...
                      </div>
                    </td>
                  </tr>
                ) : filteredInterviews.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <div className="interviews-empty">
                        <div className="interviews-empty-icon">
                          <i className="bx bx-calendar-check" />
                        </div>

                        <strong>
                          {hasFilters
                            ? "No matching interviews"
                            : "No interviews scheduled"}
                        </strong>

                        <span>
                          {hasFilters
                            ? "Try adjusting your search or filters."
                            : "Schedule your first interview to keep track of your placement progress."}
                        </span>

                        {hasFilters ? (
                          <button
                            type="button"
                            onClick={clearFilters}
                          >
                            Clear filters
                          </button>
                        ) : applications.length > 0 ? (
                          <button
                            type="button"
                            onClick={openCreateModal}
                          >
                            <i className="bx bx-plus" />
                            Schedule your first interview
                          </button>
                        ) : (
                          <Link to="/applications">
                            Add an application first
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredInterviews.map((interview) => (
                    <tr key={interview._id}>
                      <td>
                        <div className="interview-company-cell">
                          <div className="interview-company-avatar">
                            {getInitials(
                              interview.applicationId?.companyName ||
                                "Company"
                            )}
                          </div>

                          <div className="interview-company-info">
                            <strong>
                              {interview.applicationId?.companyName ||
                                "Company unavailable"}
                            </strong>
                            <span>
                              {interview.applicationId?.jobRole ||
                                "Application unavailable"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <strong className="interview-round-name">
                          {interview.roundName}
                        </strong>
                      </td>

                      <td>
                        <div className="interview-datetime">
                          <strong>
                            {formatDate(interview.scheduledAt)}
                          </strong>
                          <span>
                            <i className="bx bx-time-five" />
                            {formatTime(interview.scheduledAt)}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="interview-mode">
                          <i
                            className={
                              interview.mode === "Online"
                                ? "bx bx-video"
                                : interview.mode === "Phone"
                                  ? "bx bx-phone"
                                  : "bx bx-map-pin"
                            }
                          />
                          {interview.mode}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`interview-result-badge ${interview.result?.toLowerCase() || "pending"}`}
                        >
                          <span className="result-indicator" />
                          {interview.result || "Pending"}
                        </span>
                      </td>

                      <td>
                        <div className="interview-actions">
                          <button
                            type="button"
                            className="interview-action-button"
                            onClick={() => openEditModal(interview)}
                            title="Edit interview"
                            aria-label="Edit interview"
                          >
                            <i className="bx bx-edit-alt" />
                          </button>

                          <button
                            type="button"
                            className="interview-action-button delete"
                            onClick={() => setDeleteTarget(interview)}
                            title="Delete interview"
                            aria-label="Delete interview"
                          >
                            <i className="bx bx-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="interviews-table-footer">
            Showing <strong>{filteredInterviews.length}</strong> of{" "}
            <strong>{interviews.length}</strong> interviews
          </div>
        </section>

        {/* Back to dashboard */}
        <div className="interviews-back-link">
          <Link to="/dashboard">
            <i className="bx bx-arrow-back" />
            Back to Dashboard
          </Link>
        </div>
      </main>

      {/* Add / Edit Interview Modal */}
      {modalOpen && (
        <div
          className="interview-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            className="interview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="interview-modal-title"
          >
            <div className="interview-modal-header">
              <div>
                <span>PLACEMENT TRACK / INTERVIEWS</span>

                <h2 id="interview-modal-title">
                  {editingInterview
                    ? "Edit Interview"
                    : "Schedule Interview"}
                </h2>

                <p>
                  Add the interview round and scheduling details.
                </p>
              </div>

              <button
                type="button"
                className="interview-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close dialog"
              >
                <i className="bx bx-x" />
              </button>
            </div>

            <form
              className="interview-form"
              onSubmit={handleSave}
            >
              {formError && (
                <div className="interview-form-error">
                  <i className="bx bx-error-circle" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="interview-form-grid">
                {/* Application selection */}
                <label className="interview-field full-width">
                  <span>Associated Application *</span>

                  {editingInterview ? (
                    <div className="interview-associated-application">
                      <i className="bx bx-briefcase" />
                      {getApplicationLabel(
                        editingInterview.applicationId
                      )}
                      <small>Cannot be changed when editing</small>
                    </div>
                  ) : (
                    <select
                      name="applicationId"
                      value={form.applicationId}
                      onChange={handleFormChange}
                      required
                      disabled={applicationsLoading}
                    >
                      <option value="">
                        {applicationsLoading
                          ? "Loading applications..."
                          : "Select an application"}
                      </option>

                      {applications.map((application) => (
                        <option
                          key={application._id}
                          value={application._id}
                        >
                          {getApplicationLabel(application)}
                        </option>
                      ))}
                    </select>
                  )}
                </label>

                <label className="interview-field full-width">
                  <span>Interview Round *</span>

                  <input
                    type="text"
                    name="roundName"
                    value={form.roundName}
                    onChange={handleFormChange}
                    placeholder="e.g. Technical Round 1, HR Round"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </label>

                <label className="interview-field">
                  <span>Interview Date & Time *</span>

                  <input
                    type="datetime-local"
                    name="scheduledAt"
                    value={form.scheduledAt}
                    onChange={handleFormChange}
                    required
                  />
                </label>

                <label className="interview-field">
                  <span>Interview Mode *</span>

                  <select
                    name="mode"
                    value={form.mode}
                    onChange={handleFormChange}
                    required
                  >
                    {MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="interview-field full-width">
                  <span>Interview Result</span>

                  <select
                    name="result"
                    value={form.result}
                    onChange={handleFormChange}
                  >
                    {RESULTS.map((result) => (
                      <option key={result} value={result}>
                        {result}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="interview-field full-width">
                  <span>Notes</span>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleFormChange}
                    placeholder="Add preparation notes, interviewer details or reminders..."
                    rows={4}
                    maxLength={2000}
                  />
                </label>
              </div>

              <div className="interview-form-footer">
                <button
                  type="button"
                  className="interview-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="interviews-primary-button"
                  disabled={
                    saving ||
                    (!editingInterview && applications.length === 0)
                  }
                >
                  {saving ? (
                    <>
                      <i className="bx bx-loader-alt bx-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="bx bx-check" />
                      {editingInterview
                        ? "Save Changes"
                        : "Schedule Interview"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="interview-modal-backdrop">
          <section
            className="interview-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="interview-delete-title"
          >
            <div className="interview-delete-icon">
              <i className="bx bx-trash" />
            </div>

            <h2 id="interview-delete-title">
              Delete this interview?
            </h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget.roundName}</strong> for{" "}
              <strong>
                {deleteTarget.applicationId?.companyName ||
                  "this application"}
              </strong>
              ? This cannot be undone.
            </p>

            <div className="interview-delete-actions">
              <button
                type="button"
                className="interview-cancel-button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="interview-confirm-delete"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Interview"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Interviews;
