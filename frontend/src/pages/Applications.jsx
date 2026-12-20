
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api.js";
import { useAuth } from "../context/useAuth.js";
import "./Applications.css";

const PAGE_SIZE = 8;

const STATUSES = [
  "Applied",
  "Shortlisted",
  "Assessment",
  "Interview",
  "Offered",
  "Rejected",
  "Withdrawn",
];

const JOB_TYPES = [
  "Internship",
  "Full-time",
  "Part-time",
  "Contract",
];

const WORK_MODES = ["On-site", "Remote", "Hybrid"];

const getTodayDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const EMPTY_FORM = {
  companyName: "",
  jobRole: "",
  jobType: "Internship",
  location: "",
  workMode: "Hybrid",
  ctc: "",
  appliedAt: getTodayDate(),
  status: "Applied",
  jobUrl: "",
  notes: "",
};

const STATUS_COLORS = {
  Applied: "applied",
  Shortlisted: "shortlisted",
  Assessment: "assessment",
  Interview: "interview",
  Offered: "offered",
  Rejected: "rejected",
  Withdrawn: "withdrawn",
};

function formatDate(value) {
  if (!value) return "—";

  if (typeof value === "string") {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

    if (dateOnly) {
      const [, year, month, day] = dateOnly;
      const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
      );

      if (!Number.isNaN(date.getTime())) {
        return date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
      }
    }
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateInput(value) {
  if (!value) return getTodayDate();

  if (typeof value === "string") {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

    if (dateOnly) {
      return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}`;
    }
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitials(value = "Company") {
  return String(value)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function getApplicationsFromResponse(data) {
  return {
    applications: Array.isArray(data?.applications)
      ? data.applications
      : [],
    pagination: data?.pagination || {},
  };
}

function getApiErrorMessage(error, fallback) {
  const validationErrors = error.response?.data?.errors;

  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    return validationErrors
      .map((item) => item.message)
      .join(" ");
  }

  return error.response?.data?.message || fallback;
}

function Applications() {
  const { user } = useAuth();

  // Application data
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Search and filters
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Create and edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch applications from backend
  const fetchApplications = useCallback(
    async (signal, overrides = {}) => {
      try {
        setLoading(true);
        setPageError("");

        const params = {
          page: overrides.page ?? page,
          limit: PAGE_SIZE,
        };

        if (search) params.search = search;
        if (statusFilter) params.status = statusFilter;
        if (jobTypeFilter) params.jobType = jobTypeFilter;
        if (workModeFilter) params.workMode = workModeFilter;

        const response = await api.get("/applications", {
          params,
          signal,
        });

        const result = getApplicationsFromResponse(response.data);
        const metadata = result.pagination;
        const total = Number(metadata.total ?? result.applications.length);
        const pages = Number(
          metadata.totalPages ?? Math.max(1, Math.ceil(total / PAGE_SIZE))
        );

        setApplications(result.applications);
        setTotalItems(total);
        setTotalPages(Math.max(1, pages));
      } catch (error) {
        if (signal?.aborted) return;

        console.error("Applications fetch error:", error);
        setPageError(
          getApiErrorMessage(
            error,
            "Unable to load applications. Please try again."
          )
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page, search, statusFilter, jobTypeFilter, workModeFilter]
  );

  useEffect(() => {
    const controller = new AbortController();

    Promise.resolve().then(() =>
      fetchApplications(controller.signal)
    );

    return () => controller.abort();
  }, [fetchApplications]);


  // Open create modal
  const openCreateModal = () => {
    setSuccessMessage("");
    setEditingApplication(null);
    setForm({
      ...EMPTY_FORM,
      appliedAt: getTodayDate(),
    });
    setFormError("");
    setModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (application) => {
    setSuccessMessage("");
    setEditingApplication(application);

    setForm({
      companyName: application.companyName || "",
      jobRole: application.jobRole || "",
      jobType: application.jobType || "Internship",
      location: application.location || "",
      workMode: application.workMode || "Hybrid",
      ctc: application.ctc || "",
      appliedAt: toDateInput(
        application.appliedAt || application.createdAt
      ),
      status: application.status || "Applied",
      jobUrl: application.jobUrl || "",
      notes: application.notes || "",
    });

    setFormError("");
    setModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingApplication(null);
    setFormError("");
  };

  // Handle form input
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update application
  const handleSave = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.companyName.trim() || !form.jobRole.trim()) {
      setFormError("Company name and job role are required.");
      return;
    }

    if (
      form.jobUrl.trim() &&
      !/^https?:\/\/.+/i.test(form.jobUrl.trim())
    ) {
      setFormError(
        "Enter a valid job URL starting with http:// or https://."
      );
      return;
    }

    // Prepare API payload
    const payload = {
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      jobType: form.jobType,
      location: form.location.trim() || undefined,
      workMode: form.workMode,
      ctc: form.ctc.trim() || undefined,
      appliedAt: form.appliedAt || undefined,
      status: form.status,
      jobUrl: form.jobUrl.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };

    try {
      setSaving(true);

      if (editingApplication) {
        // Update existing application
        await api.patch(
          `/applications/${editingApplication._id}`,
          payload
        );
      } else {
        // Create new application
        await api.post("/applications", payload);
      }

      setModalOpen(false);
      setEditingApplication(null);
      setSuccessMessage(
        editingApplication
          ? "Application updated successfully."
          : "Application created successfully."
      );

      // Refresh application list
      if (!editingApplication && page !== 1) {
        setPage(1);
      } else {
        await fetchApplications();
      }
    } catch (error) {
      console.error("Save application error:", error);

      setFormError(
        getApiErrorMessage(
          error,
          "Unable to save application. Check the entered details and try again."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete application
  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await api.delete(`/applications/${deleteTarget._id}`);

      setDeleteTarget(null);
      setSuccessMessage("Application deleted successfully.");

      if (applications.length === 1 && page > 1) {
        const previousPage = page - 1;
        setPage(previousPage);
      } else {
        await fetchApplications();
      }
    } catch (error) {
      console.error("Delete application error:", error);

      setPageError(
        getApiErrorMessage(
          error,
          "Unable to delete this application. Please try again."
        )
      );

      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSuccessMessage("");
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setJobTypeFilter("");
    setWorkModeFilter("");
    setPage(1);
  };

  const hasFilters =
    search || statusFilter || jobTypeFilter || workModeFilter;

  const firstItem =
    totalItems === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(page * PAGE_SIZE, totalItems);

  return (
    <div className="applications-page">
      {/* Top Navigation */}
      <header className="applications-topbar">
        <div>
          <span className="applications-breadcrumb">
            WORKSPACE / APPLICATIONS
          </span>
          <h1>Applications</h1>
        </div>

        <div className="applications-user">
          <div className="applications-user-avatar">
            {getInitials(user?.name)}
          </div>
          <span>{user?.name || "Student"}</span>
        </div>
      </header>

      <main className="applications-content">
        {/* Page Heading */}
        <section className="applications-heading">
          <div>
            <h2>Manage your applications</h2>
            <p>
              Keep track of every opportunity, from your first
              application to your final offer.
            </p>
          </div>

          <button
            type="button"
            className="applications-add-button"
            onClick={openCreateModal}
          >
            <i className="bx bx-plus" />
            Add Application
          </button>
        </section>

        {/* Summary */}
        <section className="applications-summary">
          <div className="applications-summary-icon">
            <i className="bx bx-briefcase-alt-2" />
          </div>

          <div>
            <span>Total tracked applications</span>
            <strong>{totalItems}</strong>
          </div>

          <Link to="/dashboard" className="back-dashboard-link">
            <i className="bx bx-arrow-back" />
            Back to Dashboard
          </Link>
        </section>

        {/* Error Message */}
        {pageError && (
          <div className="applications-alert">
            <i className="bx bx-error-circle" />
            <span>{pageError}</span>

            <button
              type="button"
              onClick={() => fetchApplications()}
            >
              Retry
            </button>
          </div>
        )}

        {successMessage && (
          <div className="applications-success">
            <i className="bx bx-check-circle" />
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss success message"
            >
              <i className="bx bx-x" />
            </button>
          </div>
        )}

        {/* Applications Table Panel */}
        <section className="applications-table-panel">
          <div className="applications-panel-header">
            <div>
              <h3>All Applications</h3>
              <p>Search, filter and manage your job opportunities.</p>
            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={() => fetchApplications()}
              disabled={loading}
              title="Refresh applications"
            >
              <i
                className={`bx bx-refresh ${
                  loading ? "bx-spin" : ""
                }`}
              />
              Refresh
            </button>
          </div>

          {/* Search and Filters */}
          <div className="applications-filters">
            <div className="application-search">
              <i className="bx bx-search" />

              <input
                type="search"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search company or job role..."
                aria-label="Search applications"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>

              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={jobTypeFilter}
              onChange={(event) => {
                setJobTypeFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by job type"
            >
              <option value="">All job types</option>

              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              value={workModeFilter}
              onChange={(event) => {
                setWorkModeFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by work mode"
            >
              <option value="">All work modes</option>

              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                className="clear-filters-button"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Table */}
          <div className="applications-table-container">
            <table className="applications-table">
              <thead>
                <tr>
                  <th>COMPANY / ROLE</th>
                  <th>JOB TYPE</th>
                  <th>LOCATION</th>
                  <th>APPLIED DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">
                      <div className="applications-table-state">
                        <i className="bx bx-loader-alt bx-spin" />
                        <span>Loading applications...</span>
                      </div>
                    </td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <div className="applications-table-state applications-empty">
                        <div className="applications-empty-icon">
                          <i className="bx bx-briefcase" />
                        </div>

                        <strong>
                          {hasFilters
                            ? "No matching applications"
                            : "No applications yet"}
                        </strong>

                        <span>
                          {hasFilters
                            ? "Try changing your search or filters."
                            : "Add your first application to start tracking your placement journey."}
                        </span>

                        {hasFilters ? (
                          <button
                            type="button"
                            onClick={clearFilters}
                          >
                            Clear filters
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={openCreateModal}
                          >
                            <i className="bx bx-plus" />
                            Add your first application
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  applications.map((application) => (
                    <tr key={application._id}>
                      <td>
                        <div className="application-company-cell">
                          <div className="application-company-avatar">
                            {getInitials(application.companyName)}
                          </div>

                          <div className="application-company-info">
                            <strong>{application.companyName}</strong>
                            <span>{application.jobRole}</span>
                          </div>
                        </div>
                      </td>

                      <td>{application.jobType || "—"}</td>

                      <td>
                        <div className="application-location">
                          <i className="bx bx-map-pin" />
                          {application.location || "—"}

                          {application.workMode && (
                            <small>{application.workMode}</small>
                          )}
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
                          className={`application-status-badge ${
                            STATUS_COLORS[application.status] ||
                            "applied"
                          }`}
                        >
                          <span className="status-indicator" />
                          {application.status || "Applied"}
                        </span>
                      </td>

                      <td>
                        <div className="application-actions">
                          {application.jobUrl && (
                            <a
                              href={application.jobUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="application-action-button"
                              title="Open job posting"
                              aria-label="Open job posting"
                            >
                              <i className="bx bx-link-external" />
                            </a>
                          )}

                          <button
                            type="button"
                            className="application-action-button"
                            onClick={() =>
                              openEditModal(application)
                            }
                            title="Edit application"
                            aria-label={`Edit ${application.companyName}`}
                          >
                            <i className="bx bx-edit-alt" />
                          </button>

                          <button
                            type="button"
                            className="application-action-button delete"
                            onClick={() =>
                              setDeleteTarget(application)
                            }
                            title="Delete application"
                            aria-label={`Delete ${application.companyName}`}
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

          {/* Pagination */}
          <div className="applications-pagination">
            <span>
              Showing <strong>{firstItem}–{lastItem}</strong> of{" "}
              <strong>{totalItems}</strong> applications
            </span>

            <div className="pagination-controls">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() =>
                  setPage((previous) => previous - 1)
                }
              >
                <i className="bx bx-chevron-left" />
                Previous
              </button>

              <span>
                Page <strong>{page}</strong> of{" "}
                <strong>{totalPages}</strong>
              </span>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
              >
                Next
                <i className="bx bx-chevron-right" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Add / Edit Application Modal */}
      {modalOpen && (
        <div
          className="application-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
          >
            <div className="application-modal-header">
              <div>
                <span>PLACEMENT TRACK / APPLICATIONS</span>

                <h2 id="application-modal-title">
                  {editingApplication
                    ? "Edit Application"
                    : "Add New Application"}
                </h2>

                <p>
                  Enter the details of the job opportunity you are tracking.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close dialog"
              >
                <i className="bx bx-x" />
              </button>
            </div>

            <form
              className="application-form"
              onSubmit={handleSave}
            >
              {formError && (
                <div className="application-form-error">
                  <i className="bx bx-error-circle" />
                  {formError}
                </div>
              )}

              <div className="application-form-grid">
                <label className="application-field">
                  <span>Company Name *</span>

                  <input
                    name="companyName"
                    value={form.companyName}
                    onChange={handleFormChange}
                    placeholder="e.g. Infosys"
                    required
                    maxLength={100}
                  />
                </label>

                <label className="application-field">
                  <span>Job Role *</span>

                  <input
                    name="jobRole"
                    value={form.jobRole}
                    onChange={handleFormChange}
                    placeholder="e.g. Software Developer"
                    required
                    maxLength={100}
                  />
                </label>

                <label className="application-field">
                  <span>Job Type</span>

                  <select
                    name="jobType"
                    value={form.jobType}
                    onChange={handleFormChange}
                  >
                    {JOB_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="application-field">
                  <span>Work Mode</span>

                  <select
                    name="workMode"
                    value={form.workMode}
                    onChange={handleFormChange}
                  >
                    {WORK_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="application-field">
                  <span>Location</span>

                  <input
                    name="location"
                    value={form.location}
                    onChange={handleFormChange}
                    placeholder="e.g. Pune, Maharashtra"
                    maxLength={100}
                  />
                </label>

                <label className="application-field">
                  <span>CTC / Salary</span>

                  <input
                    name="ctc"
                    value={form.ctc}
                    onChange={handleFormChange}
                    placeholder="e.g. 6 LPA"
                    maxLength={50}
                  />
                </label>

                <label className="application-field">
                  <span>Applied Date</span>

                  <input
                    type="date"
                    name="appliedAt"
                    value={form.appliedAt}
                    onChange={handleFormChange}
                  />
                </label>

                <label className="application-field">
                  <span>Application Status</span>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="application-field full-width">
                  <span>Job Posting URL</span>

                  <input
                    type="url"
                    name="jobUrl"
                    value={form.jobUrl}
                    onChange={handleFormChange}
                    placeholder="https://company.com/careers/job"
                  />
                </label>

                <label className="application-field full-width">
                  <span>Notes</span>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleFormChange}
                    placeholder="Add reminders, recruiter details or other notes..."
                    rows={3}
                    maxLength={2000}
                  />
                </label>
              </div>

              <div className="application-form-footer">
                <button
                  type="button"
                  className="application-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="applications-add-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <i className="bx bx-loader-alt bx-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="bx bx-check" />
                      {editingApplication
                        ? "Save Changes"
                        : "Create Application"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="application-modal-backdrop">
          <section
            className="application-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
          >
            <div className="delete-dialog-icon">
              <i className="bx bx-trash" />
            </div>

            <h2 id="delete-dialog-title">
              Delete application?
            </h2>

            <p>
              Are you sure you want to delete the application for{" "}
              <strong>{deleteTarget.companyName}</strong>? This action
              cannot be undone.
            </p>

            <div className="delete-dialog-actions">
              <button
                type="button"
                className="application-cancel-button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-delete-button"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Application"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Applications;
