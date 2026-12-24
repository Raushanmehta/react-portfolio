import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Lock,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  RefreshCw,
  KeyRound,
  Sparkles,
  Loader2,
} from "lucide-react";
import { adminUpdatePasswordAPI } from "../admin.api";

const AdminUpdatePassword = () => {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.error("Please fill all fields");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("Security Synchronization Error: Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      await adminUpdatePasswordAPI({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      toast.success("Security Metrics Synchronized Successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] pb-24">
      {/* HEADER SECTION */}
      <div className="bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-white/5 px-6 lg:px-10 py-8 mb-8">
        <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              Security Control <ShieldCheck className="text-blue-600 dark:text-blue-400" size={24} />
            </h1>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
              <span>Archives</span> <ChevronRight size={12} /> <span>Account</span>{" "}
              <ChevronRight size={12} /> <span className="text-blue-600 dark:text-blue-400">Security Sync</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/settings/profile")}
            className="h-11 rounded-[0.75rem] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 font-bold text-[10px] uppercase tracking-widest px-6 hover:bg-slate-50 dark:hover:bg-white/5 transition-all w-max"
          >
            Return To Hub
          </button>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 flex flex-col items-center pt-10">
        {/* SECURITY CARD */}
        <div className="w-full max-w-xl rounded-2xl shadow-[0_35px_60px_-15px_rgba(0,0,0,0.1)] dark:shadow-none bg-white dark:bg-[#1E293B] overflow-hidden p-2 border border-slate-200 dark:border-white/5">
          <div className="bg-[#0F172A] rounded-2xl p-8 sm:p-10 space-y-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <Lock size={120} className="text-white" />
            </div>

            <div className="text-center space-y-4 relative">
              <div className="flex justify-center">
                <div className="h-20 w-20 bg-blue-600/10 rounded-[1.5rem] flex items-center justify-center text-blue-400 shadow-2xl ring-1 ring-blue-500/20">
                  <KeyRound size={36} />
                </div>
              </div>
              <div className="space-y-1">
                <h2 className="text-3xl font-bold text-white tracking-tight">
                  Security Authorization
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-[280px] mx-auto leading-relaxed">
                  Recalibrate your access credentials to maintain system integrity.
                </p>
              </div>
            </div>

            <div className="space-y-6 pt-4 relative">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 ml-1">
                  Current Authorization Key
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-4 text-white font-bold placeholder:text-slate-600 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 ml-1">
                    New System Passphrase
                  </label>
                  <div className="relative">
                    <ShieldAlert size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New Key"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-4 text-white font-bold placeholder:text-slate-600 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 ml-1">
                    Verify Passphrase
                  </label>
                  <div className="relative">
                    <ShieldCheck size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Verify Key"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-4 text-white font-bold placeholder:text-slate-600 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleUpdatePassword}
                  className="w-full h-16 bg-blue-600 hover:bg-white hover:text-black text-white font-bold uppercase tracking-[0.2em] text-xs rounded-2xl shadow-2xl transition-all inline-flex items-center justify-center gap-3 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Synchronizing Security
                    </>
                  ) : (
                    <>
                      Update Authorization <RefreshCw size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-center gap-2 opacity-30">
              <Sparkles size={12} className="text-white" />
              <p className="text-[9px] font-bold text-white uppercase tracking-[0.5em]">
                Identity Protection Active
              </p>
              <Sparkles size={12} className="text-white" />
            </div>
          </div>
        </div>

        <div className="mt-10 px-10 text-center space-y-2">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-[0.4em] leading-relaxed">
            Security Protocol: AES-256 Integrated.
            <br />
            Multi-Factor Synchronization Active.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminUpdatePassword;
