
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  LockKeyhole,
  Loader2,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useAppDispatch } from "../../app/hooks";
import { setToken } from "../auth/authSlice";
import { clearAuthSession } from "../auth/session";

import {
  changePassword,
  logoutAllDevices,
  type ChangePasswordData,
} from "../auth/auth.api";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[a-z]/, "Must contain a lowercase letter")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/[0-9]/, "Must contain a number"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different",
    path: ["newPassword"],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

const SettingsPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  // Change Password
  const onSubmit = async (data: ChangePasswordData) => {
    try {
      setIsSubmitting(true);

      const response = await changePassword(data);

      // The server rotates the session version and returns a fresh token so
      // this device stays logged in while every other device is signed out.
      if (response.token) {
        localStorage.setItem("saraha_token", response.token);
        dispatch(setToken(response.token));
      }

      toast.success(response.message);
      reset();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to change password"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Logout from All Devices
  const handleLogoutAllDevices = async () => {
    try {
      setIsLoggingOutAll(true);

      const response = await logoutAllDevices();

      clearAuthSession();

      toast.success(response.message);
      navigate("/login", { replace: true });
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to logout from all devices"
      );
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5 sm:space-y-8">
      {/* Page Header */}
      <div className="min-w-0">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
          Settings
        </h1>

        <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
          Manage your account security and preferences.
        </p>
      </div>

      {/* Change Password */}
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
        <div className="mb-5 flex min-w-0 items-center gap-3 sm:mb-6">
          <div className="shrink-0 rounded-xl bg-indigo-100 p-2.5 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400 sm:p-3">
            <LockKeyhole size={22} />
          </div>

          <div className="min-w-0">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Change Password
            </h2>

            <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              Update your account password.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="min-w-0 space-y-4 sm:space-y-5"
        >
          {(
            [
              {
                name: "currentPassword",
                label: "Current Password",
              },
              {
                name: "newPassword",
                label: "New Password",
              },
              {
                name: "confirmPassword",
                label: "Confirm New Password",
              },
            ] as const
          ).map((field) => (
            <div key={field.name} className="min-w-0">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                {field.label}
              </label>

              <input
                type="password"
                autoComplete="new-password"
                {...register(field.name)}
                className="w-full min-w-0 rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white sm:px-4"
                placeholder={`Enter ${field.label.toLowerCase()}`}
              />

              {errors[field.name] && (
                <p className="mt-1 break-words text-sm text-red-500">
                  {errors[field.name]?.message}
                </p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Updating...
              </>
            ) : (
              "Change Password"
            )}
          </button>
        </form>
      </section>

      {/* Account Security */}
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
        <div className="mb-5 flex min-w-0 items-center gap-3 sm:mb-6">
          <div className="shrink-0 rounded-xl bg-emerald-100 p-2.5 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400 sm:p-3">
            <ShieldCheck size={22} />
          </div>

          <div className="min-w-0">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Account Security
            </h2>

            <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              Manage your active sessions and account security.
            </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="font-medium text-gray-900 dark:text-white">
              Logout from all devices
            </h3>

            <p className="mt-1 max-w-md text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              Sign out of your account on all devices. You will need to
              login again to continue.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogoutAllDevices}
            disabled={isLoggingOutAll}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-red-300 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10 sm:w-auto"
          >
            {isLoggingOutAll ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Logging out...
              </>
            ) : (
              <>
                <LogOut size={18} />
                Logout all devices
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
