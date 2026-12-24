import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Mail,
  Lock,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { useAdminAuth } from "../adminAuthStore";
import { adminForgotPasswordAPI } from "../admin.api";
import { useSEO } from "@/hooks/useSEO";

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
        toast.success("Welcome back to Admin Dashboard!");
        navigate("/admin", { replace: true });
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          (forgotMode ? "Failed to send reset link" : "Invalid email or password")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2 bg-[#F8FAFC] dark:bg-[#0F172A]">
      {/* LEFT: LOGIN FORM */}
      <div className="min-h-screen flex items-center justify-center py-12 px-6 lg:px-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md space-y-8 relative z-10">
          <div className="text-center space-y-4">
            <div className="mx-auto h-16 w-16 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl flex items-center justify-center font-bold text-2xl shadow-2xl shadow-blue-600/20">
              RM
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 text-blue-600 dark:text-blue-400 font-bold uppercase tracking-[0.2em] text-[10px]">
                <ShieldCheck size={14} /> High Security
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white tracking-tight leading-none">
                {forgotMode ? "Reset " : "Authorize "}
                <span className="text-blue-600 dark:text-blue-400">
                  {forgotMode ? "Password" : "Identity"}
                </span>
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                {forgotMode
                  ? "Enter your admin email to receive a reset link."
                  : "Synchronize with your portfolio command center."}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white dark:bg-[#1E293B]/60 backdrop-blur-xl p-8 rounded-2xl border border-slate-200/70 dark:border-white/5 shadow-2xl shadow-slate-200/50 dark:shadow-none space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="admin-email"
                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>
            </div>

            {!forgotMode && (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label
                    htmlFor="admin-password"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:opacity-80"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full h-12 pl-11 pr-11 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-slate-900 dark:bg-blue-600 hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-xl shadow-blue-600/20 transition disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {forgotMode ? "Sending..." : "Verifying..."}
                </>
              ) : (
                <>
                  {forgotMode ? "Send Reset Link" : "Login to Dashboard"}
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <div className="pt-2 flex items-center justify-between text-xs">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
              >
                <ArrowLeft size={14} /> Back to Portfolio
              </Link>
              {forgotMode && (
                <button
                  type="button"
                  onClick={() => setForgotMode(false)}
                  className="text-blue-600 dark:text-blue-400 font-medium"
                >
                  Back to Login
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* RIGHT: BRAND PANEL */}
      <div className="hidden lg:flex relative overflow-hidden bg-slate-900 items-end p-14">
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0F172A] via-blue-950/70 to-indigo-900/40" />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-20 left-10 h-64 w-64 rounded-full bg-purple-500/15 blur-3xl" />

        <div className="relative z-10 w-full max-w-lg bg-white/5 backdrop-blur-md p-8 rounded-2xl border border-white/10 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center">
              <Sparkles size={20} />
            </div>
            <h3 className="text-xl font-semibold text-white tracking-tight">
              The Dashboard of the Future
            </h3>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">
            Manage your projects, articles, skills, timeline, toolbox, and inbox
            from one unified command center — synced instantly with your live
            portfolio cache.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
