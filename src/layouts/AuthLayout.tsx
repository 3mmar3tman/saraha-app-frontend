
import { Outlet } from "react-router-dom";

function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Sarahah
          </h1>

          <p className="text-slate-400 mt-2">
            Share your thoughts freely
          </p>
        </div>

        <Outlet />

        <p className="text-center text-slate-500 text-sm mt-8">
          © {new Date().getFullYear()} Sarahah. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default AuthLayout;
