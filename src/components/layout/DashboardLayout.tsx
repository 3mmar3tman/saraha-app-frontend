
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { logout } from "../../features/auth/authSlice";
import { getUnreadMessagesCount } from "../../features/messages/messages.api";

import {
  LayoutDashboard,
  Inbox,
  Send,
  MessageSquarePlus,
  UserRound,
  Settings,
  MessageCircle,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  isDark: boolean;
  onToggleTheme: () => void;
}

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Inbox", icon: Inbox, path: "/inbox" },
  { label: "Sent Messages", icon: Send, path: "/sent-messages" },
  { label: "Send Message", icon: MessageSquarePlus, path: "/send-message" },
  { label: "Profile", icon: UserRound, path: "/profile" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

const DashboardLayout = ({
  children,
  isDark,
  onToggleTheme,
}: DashboardLayoutProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector((state) => state.auth.user);

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await getUnreadMessagesCount();
        setUnreadCount(response.unreadCount);
      } catch {
        // Keep the current count if the request fails.
      }
    };

    const handleUnreadCountUpdated = () => {
      fetchUnreadCount();
    };

    fetchUnreadCount();

    window.addEventListener(
      "unread-count-updated",
      handleUnreadCountUpdated
    );

    return () => {
      window.removeEventListener(
        "unread-count-updated",
        handleUnreadCountUpdated
      );
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("saraha_token");
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const userInitial = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#0b0b12] dark:text-white">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#11111b] lg:block">
        {/* Logo */}
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white">
            <MessageCircle size={23} />
          </div>

          <span className="text-xl font-bold">
            Sarahah<span className="text-purple-600">.</span>
          </span>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Menu
        </p>

        {/* Navigation */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                      : "text-slate-500 hover:bg-slate-100 hover:text-purple-600 dark:text-slate-400 dark:hover:bg-white/5"
                  }`
                }
              >
                <Icon size={19} />

                <span>{item.label}</span>

                {item.path === "/inbox" && unreadCount > 0 && (
                  <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-6 left-6 right-6">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500 hover:bg-red-50 hover:text-red-500 dark:text-slate-400 dark:hover:bg-red-500/10"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/80 px-5 backdrop-blur-xl dark:border-white/10 dark:bg-[#11111b]/80 sm:px-8">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Welcome back,
            </p>

            <h2 className="font-semibold">
              {user?.name || "User"} 👋
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-200 p-2.5 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
            >
              {isDark ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* User Avatar */}
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 font-semibold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
              {userInitial}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-5 sm:p-8">{children}</div>
      </main>
    </div>
  );
};

export default DashboardLayout;
