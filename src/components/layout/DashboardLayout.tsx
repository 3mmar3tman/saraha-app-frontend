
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
  Menu,
  X,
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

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

    window.addEventListener("unread-count-updated", handleUnreadCountUpdated);

    return () => {
      window.removeEventListener(
        "unread-count-updated",
        handleUnreadCountUpdated
      );
    };
  }, []);

  // Reset image error when the user's profile picture changes.
  useEffect(() => {
    setImageError(false);
  }, [user?.profilePicture]);

  // Prevent background scrolling while mobile sidebar is open.
  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  const handleLogout = () => {
    localStorage.removeItem("saraha_token");
    dispatch(logout());
    setIsSidebarOpen(false);
    navigate("/login", { replace: true });
  };

  const closeSidebar = () => setIsSidebarOpen(false);

  const userInitial = user?.name?.charAt(0).toUpperCase() || "U";

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="mb-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-white">
            <MessageCircle size={23} />
          </div>

          <span className="text-xl font-bold">
            Sarahah<span className="text-purple-600">.</span>
          </span>
        </div>

        {/* Close button - mobile/tablet */}
        <button
          onClick={closeSidebar}
          aria-label="Close menu"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 lg:hidden"
        >
          <X size={21} />
        </button>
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
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "text-slate-500 hover:bg-slate-100 hover:text-purple-600 dark:text-slate-400 dark:hover:bg-white/5"
                }`
              }
            >
              <Icon size={19} className="shrink-0" />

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
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500 transition hover:bg-red-50 hover:text-red-500 dark:text-slate-400 dark:hover:bg-red-500/10"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-colors dark:bg-[#0b0b12] dark:text-white">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#11111b] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile/Tablet Overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Mobile/Tablet Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-slate-200 bg-white p-6 shadow-2xl transition-transform duration-300 dark:border-white/10 dark:bg-[#11111b] lg:hidden ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-[#11111b]/90 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Menu button */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open menu"
              aria-expanded={isSidebarOpen}
              className="shrink-0 rounded-xl border border-slate-200 p-2.5 transition hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Welcome back,
              </p>

              <h2 className="truncate text-sm font-semibold sm:text-base">
                {user?.name || "User"} 👋
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-200 p-2.5 transition hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
            >
              {isDark ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* User Avatar */}
            {/* User Avatar */}
<div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-purple-100 dark:bg-purple-500/20 sm:h-10 sm:w-10">
  {user?.profilePicture && !imageError ? (
    <img
      src={user.profilePicture}
      alt={user.name || "User"}
      className="block h-full w-full rounded-full object-cover object-center"
      onError={() => setImageError(true)}
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-purple-700 dark:text-purple-300">
      {userInitial}
    </div>
  )}
</div>
          </div>
        </header>

        {/* Page Content */}
        <div className="w-full min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
