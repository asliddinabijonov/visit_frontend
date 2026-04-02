import { useEffect } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import DestinationsPage from "./pages/DestinationsPage";
import ExperiencesPage from "./pages/ExperiencesPage";
import LoginPage from "./pages/LoginPage";
import PlanTripPage from "./pages/PlanTripPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
import RegionPage from "./pages/RegionPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import RegionServicesPage from "./pages/RegionServicesPage";
import { clearAuthSession, getSessionExpiresAt, isAuthenticated, refreshSessionActivity } from "./api/visitApi";

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    let timeoutId;

    const scheduleLogout = () => {
      window.clearTimeout(timeoutId);

      if (!isAuthenticated()) {
        return;
      }

      const expiresAt = getSessionExpiresAt() || refreshSessionActivity();
      if (!expiresAt) {
        return;
      }

      const remainingMs = Math.max(expiresAt - Date.now(), 0);
      timeoutId = window.setTimeout(() => {
        clearAuthSession();
        navigate("/login", { replace: true, state: { sessionExpired: true } });
      }, remainingMs);
    };

    const syncActivity = () => {
      if (!isAuthenticated()) {
        return;
      }

      refreshSessionActivity();
      scheduleLogout();
    };

    const activityEvents = ["click", "keydown", "mousemove", "scroll", "touchstart"];

    scheduleLogout();
    activityEvents.forEach((eventName) => window.addEventListener(eventName, syncActivity, { passive: true }));
    window.addEventListener("visit-auth-changed", scheduleLogout);
    window.addEventListener("storage", scheduleLogout);

    return () => {
      window.clearTimeout(timeoutId);
      activityEvents.forEach((eventName) => window.removeEventListener(eventName, syncActivity));
      window.removeEventListener("visit-auth-changed", scheduleLogout);
      window.removeEventListener("storage", scheduleLogout);
    };
  }, [navigate]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/destinations" element={<DestinationsPage />} />
      <Route path="/experiences" element={<ExperiencesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/plan-trip" element={<PlanTripPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/region/:slug" element={<RegionPage />} />
      <Route path="/region/:slug/services/:type" element={<RegionServicesPage />} />
      <Route path="/region/:slug/services/:type/:itemKey" element={<ServiceDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
