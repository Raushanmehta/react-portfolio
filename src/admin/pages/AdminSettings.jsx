import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  User,
  ShieldCheck,
  Upload,
  Loader2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { useAdminAuth } from "../adminAuthStore";
import { adminUpdatePasswordAPI, adminUpdateProfileAPI } from "../admin.api";
import { clearApiCache } from "@/api/cache";

const inputCls =
  "w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40";

const AdminSettings = () => {
  const { user, setUser } = useAdminAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "security" ? "security" : "profile";

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    aboutMe: "",
    portfolioURL: "",
    githubURL: "",
    linkedInURL: "",
    leetcodeURL: "",
    facebookURL: "",
    instagramURL: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
      aboutMe: user.aboutMe || "",
      portfolioURL: user.portfolioURL || "",
      githubURL: user.githubURL || "",
      linkedInURL: user.linkedInURL || "",
      leetcodeURL: user.leetcodeURL || "",
      facebookURL: user.facebookURL || "",
      instagramURL: user.instagramURL || "",
    });
    setAvatarPreview(user.avatar?.url || "");
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (avatarFile) fd.append("avatar", avatarFile);
    if (resumeFile) fd.append("resume", resumeFile);

    setSavingProfile(true);
    try {
      const res = await adminUpdateProfileAPI(fd);
      if (res?.data?.user) setUser(res.data.user);
      setAvatarFile(null);
      setResumeFile(null);
      toast.success("Profile updated & portfolio cache refreshed!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setSavingPw(true);
    try {
      const res = await adminUpdatePasswordAPI(pwForm);
      toast.success(res?.data?.message || "Password updated!");
      setPwForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update password");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Update your portfolio profile, password, and frontend cache.
        </p>
      </div>

      <div className="inline-flex rounded-xl bg-white dark:bg-[#1E293B] p-1 ring-1 ring-slate-200/70 dark:ring-white/5">
        <button
          type="button"
          onClick={() => setSearchParams({ tab: "profile" })}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            tab === "profile"
              ? "bg-blue-600 text-white"
              : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <User size={14} /> Profile
        </button>
        <button
          type="button"
          onClick={() => setSearchParams({ tab: "security" })}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            tab === "security"
              ? "bg-blue-600 text-white"
              : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <ShieldCheck size={14} /> Security & Cache
        </button>
      </div>

      {tab === "profile" ? (
        <form
          onSubmit={handleProfileSave}
          className="rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 p-6 sm:p-8 space-y-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100 dark:border-white/5">
            <img
              src={avatarPreview || "/favicon-icon.svg"}
              alt="Avatar"
              className="h-20 w-20 rounded-2xl object-cover bg-slate-100 dark:bg-slate-800 ring-2 ring-blue-500/20"
            />
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold cursor-pointer hover:border-blue-500 transition">
                <Upload size={14} />
                {avatarFile ? avatarFile.name : "Change Avatar"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setAvatarFile(f);
                    setAvatarPreview(URL.createObjectURL(f));
                  }}
                  className="hidden"
                />
              </label>

              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold cursor-pointer hover:border-blue-500 transition">
                <Upload size={14} />
                {resumeFile ? resumeFile.name : "Update Resume"}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              {user?.resume?.url && (
                <a
                  href={user.resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View Resume <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ["fullName", "Full Name"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["portfolioURL", "Portfolio URL"],
              ["githubURL", "GitHub URL"],
              ["linkedInURL", "LinkedIn URL"],
              ["leetcodeURL", "LeetCode URL"],
              ["facebookURL", "Facebook URL"],
              ["instagramURL", "Instagram URL"],
            ].map(([key, label]) => (
              <div key={key} className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {label}
                </label>
                <input
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className={inputCls}
                />
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              About Me
            </label>
            <textarea
              rows={4}
              value={form.aboutMe}
              onChange={(e) => setForm({ ...form, aboutMe: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/60 text-sm outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 disabled:opacity-60"
            >
              {savingProfile && <Loader2 size={15} className="animate-spin" />}
              Save Profile Changes
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={handlePasswordSave}
            className="rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 p-6 sm:p-8 space-y-4 shadow-sm"
          >
            <h2 className="text-lg font-bold">Update Password</h2>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Current Password</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, currentPassword: e.target.value })
                }
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">New Password</label>
                <input
                  type="password"
                  required
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, newPassword: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={pwForm.confirmNewPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, confirmNewPassword: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingPw}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {savingPw && <Loader2 size={15} className="animate-spin" />}
                Update Password
              </button>
            </div>
          </form>

          <div className="rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h2 className="text-base font-bold">Portfolio Cache</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Admin edits automatically invalidate affected endpoints. Use
                this to clear all cached portfolio API data in this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearApiCache();
                toast.success("All frontend API cache cleared!");
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition shrink-0"
            >
              <RefreshCw size={14} /> Clear All Cache
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSettings;
