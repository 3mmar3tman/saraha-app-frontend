
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import DashboardLayout from "../components/layout/DashboardLayout";
import { getCurrentUser } from "../features/auth/auth.api";
import { logout, setUser } from "../features/auth/authSlice";

function DashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector((state) => state.auth.user);
  const token = useAppSelector((state) => state.auth.token);

  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  // Fetch current user from backend
  useEffect(() => {
    if (!token) return;

    const fetchCurrentUser = async () => {
      try {
        const response = await getCurrentUser();

        dispatch(setUser(response.data));
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          localStorage.removeItem("saraha_token");
          dispatch(logout());
          navigate("/login", { replace: true });
          toast.error("Session expired. Please login again.");
        } else {
          toast.error("Failed to load your profile. Please try again.");
        }
      }
    };

    fetchCurrentUser();
  }, [token, dispatch, navigate]);

  // Handle dark mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <DashboardLayout
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {user?.name || "User"}!
          </h1>

          <p className="mt-2 text-slate-500">
            Here's what's happening with your Sarahah account.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-semibold">Your Dashboard</h2>
          <p className="mt-2 text-slate-500">
            Your messages and account statistics will appear here.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default DashboardPage;
