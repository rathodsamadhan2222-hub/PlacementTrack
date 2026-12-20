
import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/useAuth.js";
import "./Auth.css";

function Register() {
  const { register, isAuthenticated, loading } = useAuth();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="auth-loading">
        <span className="bx bx-loader-alt bx-spin" />
        Checking your session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="auth-logo">
            <i className="bx bx-briefcase-alt-2" />
          </div>

          <h1>Placement Track</h1>

          <p>
            Start organizing your placement journey.
          </p>
        </div>

        <div className="auth-form-container">
          <div className="auth-heading">
            <h2>Create an account</h2>
            <p>Enter your details to get started.</p>
          </div>

          {error && (
            <div className="auth-alert" role="alert">
              <i className="bx bx-error-circle" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="auth-field">
              <label htmlFor="name">Full name</label>

              <div className="auth-input-wrapper">
                <i className="bx bx-user" />

                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={50}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="email">Email address</label>

              <div className="auth-input-wrapper">
                <i className="bx bx-envelope" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  maxLength={100}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <div className="auth-input-wrapper">
                <i className="bx bx-lock-alt" />

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />
              </div>
              <small className="auth-helper">
                Use at least 8 characters.
              </small>
            </div>

            <div className="auth-field">
              <label htmlFor="confirmPassword">
                Confirm password
              </label>

              <div className="auth-input-wrapper">
                <i className="bx bx-lock-alt" />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <i className="bx bx-loader-alt bx-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <i className="bx bx-right-arrow-alt" />
                </>
              )}
            </button>

          </form>

          <div className="auth-divider">
            <span>Already registered?</span>
          </div>

          <p className="auth-footer">
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </p>
        </div>

      </div>

      <p className="auth-copyright">
        © {new Date().getFullYear()} Placement Track. All rights reserved.
      </p>
    </main>
  );
}

export default Register;
