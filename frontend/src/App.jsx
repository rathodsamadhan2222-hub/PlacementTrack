
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
const Profile = lazy(() => import("./pages/Profile.jsx"));
// Lazy-loaded pages
const Landing = lazy(() => import("./pages/Landing.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Applications = lazy(() => import("./pages/Applications.jsx"));
const Interviews = lazy(() => import("./pages/Interviews.jsx"));
const Analytics = lazy(() => import("./pages/Analytics.jsx"));

// Keep the authentication guard available for protected routes.
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

// Loading fallback
function PageLoader() {
  return (
    <div
      className="route-loading"
      role="status"
      aria-live="polite"
    >
      <span className="bx bx-loader-alt bx-spin" />
      <p>Loading Placement Track...</p>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/interviews" element={<Interviews />} />
          <Route path="/analytics" element={<Analytics />} />
        <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
