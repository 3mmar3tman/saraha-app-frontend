import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../app/hooks";
import { logout } from "../../features/auth/authSlice";
import {
  LayoutDashboard,
  Inbox,
  Send,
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

const DashboardLayout = ({
  children,
  isDark,
  onToggleTheme,
}: DashboardLayoutProps) => {

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("saraha_token");
    dispatch(logout());
    navigate("/login");
  };
  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Inbox", icon: Inbox },
    { label: "Sent Messages", icon: Send },
    { label: "Profile", icon: UserRound },
    { label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#0b0b12] dark:text-white">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#11111b] lg:block">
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
        

        <nav className="space-y-2">
          {navItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  index === 0
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "text-slate-500 hover:bg-slate-100 hover:text-purple-600 dark:text-slate-400 dark:hover:bg-white/5"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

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

      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/80 px-5 backdrop-blur-xl dark:border-white/10 dark:bg-[#11111b]/80 sm:px-8">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Welcome back,
            </p>
            <h2 className="font-semibold">Ammar 👋</h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-200 p-2.5 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
            >
              {isDark ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 font-semibold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
              A
            </div>
          </div>
        </header>

        <div className="p-5 sm:p-8">{children}</div>
      </main>
    </div>
  );
};

export default DashboardLayout;
