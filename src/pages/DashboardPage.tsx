import { useAppSelector } from "../app/hooks";
import DashboardLayout from "../components/layout/DashboardLayout";
import { useEffect, useState } from "react";


function DashboardPage() {
    
  const user = useAppSelector((state) => state.auth.user);

  const [isDark, setIsDark] = useState(() => {
 return localStorage.getItem("theme") === "dark";
});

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