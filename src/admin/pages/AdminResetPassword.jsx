import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { adminResetPasswordAPI } from "../admin.api";
import { useAdminAuth } from "../adminAuthStore";
import { getErrorMessage } from "../admin.utils";
import { useSEO } from "@/hooks/useSEO";

const AdminResetPassword = () => {
  useSEO({
    title: "Reset Password | Raushan Mehta",
    description: "Set a new admin password.",
    path: "/password/reset",
    robots: "noindex, nofollow",
  });

  const { token } = useParams();
  const navigate = useNavigate();
  const { setUser } = useAdminAuth();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Password and confirm password do not match");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminResetPasswordAPI(token, password, confirmPassword);
      if (res?.data?.user) {
        setUser(res.data.user);
      }
      toast.success(res?.data?.message || "Password reset successfully!");
      navigate("/admin", { replace: true });
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Reset link is invalid or has expired")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white text-[#1c1e21]">
      {/* LEFT PANEL */}
      <div className="hidden lg:flex relative items-center justify-center overflow-hidden bg-[#1e1a18]">
        <img
          src="/assets/admin-login-bg.jpg"
          alt=""
          onError={(e) => {
            e.currentTarget.src = "/assets/img/Login.png";
          }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 text-center px-8">
          <img
            src="/favicon-icon.svg"
            alt="Raushan Mehta"
            className="h-16 w-16 mx-auto mb-4 rounded-full bg-white p-1.5 shadow-2xl"
          />
          <p className="text-white text-xl font-semibold drop-shadow">
            Admin Account Recovery
          </p>
          <p className="text-white/85 text-sm mt-2 max-w-xs mx-auto drop-shadow">
            Create a strong new password (minimum 8 characters) to regain access.
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex flex-col items-center justify-center min-h-screen px-6 sm:px-10 py-10 bg-white">
        <div className="w-full max-w-[400px] flex flex-col items-center">
          <img
            src="/favicon-icon.svg"
            alt="Raushan Mehta"
            className="h-14 w-14 mb-5 object-contain"
          />

          <h1 className="text-[19px] font-semibold text-[#1c1e21] text-center mb-2">
            Set a new password
          </h1>
          <p className="text-[13px] text-[#65676b] text-center mb-6">
            Enter your new admin password below.
          </p>

          <form onSubmit={handleSubmit} className="w-full space-y-3.5">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password"
                autoComplete="new-password"
                required
                className="h-[56px] w-full rounded-[14px] border border-[#ccd0d5] bg-white pl-4 pr-12 text-[15px] text-[#1c1e21] placeholder:text-[#65676b] outline-none transition focus:border-[#0866FF] focus:ring-2 focus:ring-[#0866FF]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#65676b] hover:text-[#1c1e21] transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              required
              className="h-[56px] w-full rounded-[14px] border border-[#ccd0d5] bg-white px-4 text-[15px] text-[#1c1e21] placeholder:text-[#65676b] outline-none transition focus:border-[#0866FF] focus:ring-2 focus:ring-[#0866FF]/20"
            />

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 h-[46px] w-full rounded-full bg-[#0866FF] hover:bg-[#075CE5] active:scale-[0.99] text-white text-[15px] font-semibold transition flex items-center justify-center gap-2 disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Updating...
                </>
              ) : (
                "Reset password"
              )}
            </button>
          </form>

          <Link
            to="/admin/login"
            className="mt-6 text-[14px] font-medium text-[#1c1e21] hover:text-[#0866FF] transition"
          >
            Back to log in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminResetPassword;
