
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/useAuth.js";
import "./Profile.css";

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
    month: "long",
    year: "numeric",
  });
}

function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    college: user?.college || "",
    graduationYear:
      user?.graduationYear != null
        ? String(user.graduationYear)
        : "",
  });

  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const college = form.college.trim();
    const yearValue = form.graduationYear.trim();

    if (name.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    const graduationYear = yearValue
      ? Number(yearValue)
      : null;

    if (
      graduationYear !== null &&
      (!Number.isInteger(graduationYear) ||
        graduationYear < 2000 ||
        graduationYear > 2100)
    ) {
      setError("Enter a valid graduation year between 2000 and 2100.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateProfile({
        name,
        college,
        graduationYear,
      });

      setForm({
        name: response.user.name || "",
        college: response.user.college || "",
        graduationYear:
          response.user.graduationYear != null
            ? String(response.user.graduationYear)
            : "",
      });

      setSuccess("Profile updated successfully.");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
      setError("Unable to logout. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="profile-page">

      <header className="profile-topbar">
        <div>
          <span className="profile-breadcrumb">
            WORKSPACE / PROFILE
          </span>
          <h1>Profile & Settings</h1>
        </div>

        <div className="profile-user">
          <div className="profile-user-avatar">
            {getInitials(user?.name)}
          </div>
          <span>{user?.name || "Student"}</span>
        </div>
      </header>

      <main className="profile-content">

        <section className="profile-heading">
          <span className="profile-eyebrow">
            ACCOUNT MANAGEMENT
          </span>

          <h2>Your Profile</h2>

          <p>
            Manage your personal and academic information
            associated with Placement Track.
          </p>
        </section>

        {error && (
          <div className="profile-message profile-error">
            <i className="bx bx-error-circle" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="profile-message profile-success">
            <i className="bx bx-check-circle" />
            <span>{success}</span>
          </div>
        )}

        <div className="profile-grid">

          <section className="profile-panel">
            <div className="profile-panel-heading">
              <div>
                <h3>Personal Information</h3>
                <p>Update your student profile details.</p>
              </div>

              <i className="bx bx-user-circle" />
            </div>

            <div className="profile-identity">
              <div className="profile-large-avatar">
                {getInitials(user?.name)}
              </div>

              <div>
                <h3>{user?.name || "Student"}</h3>
                <span>Placement Track Student</span>
              </div>
            </div>

            <form className="profile-form" onSubmit={handleSave}>

              <label className="profile-field">
                <span>Full Name</span>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  minLength={2}
                  maxLength={50}
                  required
                />
              </label>

              <label className="profile-field">
                <span>Email Address</span>

                <input
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  disabled
                />

                <small>Email address cannot be changed here.</small>
              </label>

              <label className="profile-field">
                <span>College / University</span>

                <input
                  type="text"
                  name="college"
                  value={form.college}
                  onChange={handleChange}
                  placeholder="Enter college name"
                  maxLength={100}
                />
              </label>

              <label className="profile-field">
                <span>Graduation Year</span>

                <input
                  type="number"
                  name="graduationYear"
                  value={form.graduationYear}
                  onChange={handleChange}
                  placeholder="e.g. 2027"
                  min="2000"
                  max="2100"
                />
              </label>

              <div className="profile-form-footer">
                <button
                  type="submit"
                  className="profile-save-button"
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
                      Save Changes
                    </>
                  )}
                </button>
              </div>

            </form>
          </section>

          <aside className="profile-side-column">

            <section className="profile-panel">
              <div className="profile-panel-heading">
                <div>
                  <h3>Account Information</h3>
                  <p>Your account details.</p>
                </div>

                <i className="bx bx-shield-quarter" />
              </div>

              <div className="account-detail">
                <span>Account Type</span>
                <strong>Student Account</strong>
              </div>

              <div className="account-detail">
                <span>Registered Email</span>
                <strong>{user?.email || "—"}</strong>
              </div>

              <div className="account-detail">
                <span>Member Since</span>
                <strong>{formatDate(user?.createdAt)}</strong>
              </div>

              <div className="account-detail">
                <span>Graduation Year</span>
                <strong>{user?.graduationYear || "Not provided"}</strong>
              </div>
            </section>

            <section className="profile-panel">
              <div className="profile-panel-heading">
                <div>
                  <h3>Security & Session</h3>
                  <p>Manage your account session.</p>
                </div>

                <i className="bx bx-lock-alt" />
              </div>

              <div className="security-information">
                <i className="bx bx-shield-check" />

                <div>
                  <strong>Protected Account</strong>
                  <p>
                    Your account uses JWT authentication
                    with an HttpOnly session cookie.
                  </p>
                </div>
              </div>

              <div className="security-information">
                <i className="bx bx-key" />

                <div>
                  <strong>Password Management</strong>
                  <p>
                    Password changes are not yet available.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="profile-logout-button"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <i className="bx bx-log-out" />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </section>

          </aside>
        </div>

        <div className="profile-back-link">
          <Link to="/dashboard">
            <i className="bx bx-arrow-back" />
            Back to Dashboard
          </Link>
        </div>

      </main>
    </div>
  );
}

export default Profile;
