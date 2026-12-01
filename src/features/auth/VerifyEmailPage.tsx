
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { MailCheck } from "lucide-react";
import { verifyEmail } from "./auth.api";

function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email as string | undefined;

  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email not found. Please register again.");
      navigate("/register");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await verifyEmail({
        email,
        otp,
      });

      toast.success(response.message);

      navigate("/login", { replace: true });
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
          "Invalid or expired OTP."
        );
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
      <div className="flex flex-col items-center text-center mb-7">
        <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-5">
          <MailCheck size={32} className="text-indigo-400" />
        </div>

        <h2 className="text-2xl font-bold">
          Verify your email
        </h2>

        <p className="text-slate-400 text-sm mt-2">
          We sent a 6-digit verification code to:
        </p>

        <p className="text-indigo-400 font-medium mt-2 break-all">
          {email || "Email not available"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2">
            Verification code
          </label>

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, ""))
            }
            placeholder="Enter 6-digit code"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-4 px-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || otp.length !== 6}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition"
        >
          {isSubmitting ? "Verifying..." : "Verify Email"}
        </button>
      </form>

      <p className="text-center text-slate-400 text-sm mt-6">
        Already verified?{" "}
        <Link
          to="/login"
          className="text-indigo-400 hover:text-indigo-300 font-medium"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default VerifyEmailPage;
