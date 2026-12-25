import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAdminAuth } from "../adminAuthStore";
import { adminForgotPasswordAPI } from "../admin.api";
import { useSEO } from "@/hooks/useSEO";
import { getErrorMessage } from "../admin.utils";

const QR_SIZE = 25;

const isFinderModule = (r, c) => {
  const inCorner = (tr, tc) => r >= tr && r < tr + 7 && c >= tc && c < tc + 7;
  return (
    inCorner(0, 0) ||
    inCorner(0, QR_SIZE - 7) ||
    inCorner(QR_SIZE - 7, 0)
  );
};

const isCenterGap = (r, c) => r >= 9 && r <= 15 && c >= 9 && c <= 15;

const generateQrModules = () => {
  const modules = [];
  for (let r = 0; r < QR_SIZE; r += 1) {
    for (let c = 0; c < QR_SIZE; c += 1) {
      if (isFinderModule(r, c) || isCenterGap(r, c)) continue;
      // Deterministic clean QR-like pattern
      const hash = ((r + 3) * 31 + (c + 7) * 17 + r * c * 13) % 29;
      if (hash < 14) {
        modules.push({ x: c, y: r });
      }
    }
  }
  return modules;
};

const FinderPattern = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x="0" y="0" width="7" height="7" rx="1.2" fill="#111827" />
    <rect x="1" y="1" width="5" height="5" rx="0.8" fill="#ffffff" />
    <rect x="2" y="2" width="3" height="3" rx="0.5" fill="#111827" />
  </g>
);

FinderPattern.propTypes = {
  x: PropTypes.number.isRequired,
  y: PropTypes.number.isRequired,
};

const AdminLogin = () => {
  useSEO({
    title: "Admin Login | Raushan Mehta",
    description: "Admin authentication portal.",
    path: "/admin/login",
    robots: "noindex, nofollow",
  });

  const { login, isAuthenticated, loading: authLoading } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const qrModules = useMemo(() => generateQrModules(), []);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/admin", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    setSubmitting(true);
    try {
      if (forgotMode) {
        const res = await adminForgotPasswordAPI(email.trim());
        toast.success(res?.data?.message || "Password reset email sent!");
        setForgotMode(false);
      } else {
        if (!password) {
          toast.error("Please enter your password");
          setSubmitting(false);
          return;
        }
        await login(email.trim(), password);
        toast.success("Logged in successfully!");
        navigate("/admin", { replace: true });
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          forgotMode ? "Failed to send reset link" : "Invalid email or password"
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white text-[#1c1e21]">
      {/* LEFT PANEL: Full-bleed image + QR-style card with favicon */}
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

        <div className="relative z-10 flex flex-col items-center text-center px-8">
          <p className="text-white text-[17px] font-medium tracking-tight mb-5 drop-shadow">
            Admin Portfolio Portal
          </p>

          <div className="relative bg-white p-4 rounded-2xl shadow-2xl w-[224px] h-[224px] flex items-center justify-center">
            <svg
              viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
              className="w-full h-full"
              aria-hidden="true"
            >
              <FinderPattern x={0} y={0} />
              <FinderPattern x={QR_SIZE - 7} y={0} />
              <FinderPattern x={0} y={QR_SIZE - 7} />
              {qrModules.map((mod) => (
                <rect
                  key={`${mod.x}-${mod.y}`}
                  x={mod.x}
                  y={mod.y}
                  width="0.92"
                  height="0.92"
                  rx="0.22"
                  fill="#111827"
                />
              ))}
            </svg>

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-12 w-12 rounded-full bg-white p-1 shadow-md flex items-center justify-center">
                <img
                  src="/favicon-icon.svg"
                  alt="Raushan Mehta"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>

          <p className="text-white/90 text-[13px] max-w-[230px] leading-snug mt-5 drop-shadow">
            Securely sign in to manage your projects, articles, and portfolio.
          </p>
          <p className="text-white text-[22px] font-bold tracking-[0.12em] mt-2 drop-shadow-md">
            RM-ADM-PORT
          </p>
        </div>
      </div>

      {/* RIGHT PANEL: Clean white login form */}
      <div className="flex flex-col items-center justify-center min-h-screen px-6 sm:px-10 py-10 bg-white">
        <div className="w-full max-w-[400px] flex flex-col items-center">
          {/* Favicon icon replacing Facebook logo */}
          <img
            src="/favicon-icon.svg"
            alt="Raushan Mehta"
            className="h-14 w-14 mb-5 object-contain"
          />

          <h1 className="text-[19px] font-semibold text-[#1c1e21] text-center mb-6">
            {forgotMode ? "Reset your password" : "Log into Admin Panel"}
          </h1>

          <form onSubmit={handleSubmit} className="w-full space-y-3.5">
            <div>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                autoComplete="email"
                required
                className="h-[56px] w-full rounded-[14px] border border-[#ccd0d5] bg-white px-4 text-[15px] text-[#1c1e21] placeholder:text-[#65676b] outline-none transition focus:border-[#0866FF] focus:ring-2 focus:ring-[#0866FF]/20"
              />
            </div>

            {!forgotMode && (
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete="current-password"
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
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 h-[46px] w-full rounded-full bg-[#0866FF] hover:bg-[#075CE5] active:scale-[0.99] text-white text-[15px] font-semibold transition flex items-center justify-center gap-2 disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  {forgotMode ? "Sending..." : "Logging in..."}
                </>
              ) : forgotMode ? (
                "Send reset link"
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setForgotMode((prev) => !prev)}
            className="mt-5 text-[14px] font-medium text-[#1c1e21] hover:underline transition"
          >
            {forgotMode ? "Back to log in" : "Forgot password?"}
          </button>

          <Link
            to="/"
            className="mt-8 text-[14px] font-medium text-[#1c1e21] hover:text-[#0866FF] transition"
          >
            Return to portfolio website
          </Link>

          <div className="mt-12 flex items-center gap-2 text-[#65676b]">
            <img
              src="/favicon-icon.svg"
              alt=""
              className="h-4 w-4 object-contain opacity-85"
            />
            <span className="text-[13px] font-medium tracking-tight">
              Raushan Mehta
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
