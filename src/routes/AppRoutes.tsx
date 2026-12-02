
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";
import RegisterPage from "../features/auth/RegisterPage";
import LoginPage from "../features/auth/LoginPage";
import VerifyEmailPage from "../features/auth/VerifyEmailPage";
import ProtectedRoute from "./ProtectedRoute";
import DashboardPage from "../pages/DashboardPage";
import ProfilePage from "../features/profile/ProfilePage";
import InboxPage from "../features/messages/InboxPage";
import SentMessagesPage from "../features/messages/SentMessagesPage";
import SendMessagePage from "../features/messages/SendMessagePage";
import SettingsPage from "../features/settings/SettingsPage";
function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication Pages */}
        <Route element={<AuthLayout />}>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
        </Route>

        {/* Protected Pages */}
        <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="/sent-messages" element={<SentMessagesPage />} />
            <Route path="/send-message" element={<SendMessagePage />} />
            <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Default Route */}
        <Route
          path="/"
          element={<DashboardPage />}
        />

        {/* Not Found */}
        <Route
          path="*"
          element={<DashboardPage />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
