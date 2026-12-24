import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  User,
  Mail,
  Phone,
  ExternalLink,
  Calendar,
  ShieldCheck,
  Sparkles,
  PenTool,
  Layout,
} from "lucide-react";
import { useAdminAuth } from "../adminAuthStore";
import { safeUrl } from "@/lib/sanitize";

const AdminProfile = () => {
  const navigate = useNavigate();
  const { user } = useAdminAuth();
  const [activeTab, setActiveTab] = useState("about");

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] pb-24">
      {/* CINEMATIC HERO SECTION */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden">
        <div className="absolute inset-0 bg-[#0F172A]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.08) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent" />

        <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 h-full flex items-end pb-24 relative">
          <div className="flex items-center gap-2 text-[10px] font-bold text-blue-400 uppercase tracking-[0.4em] mb-4">
            <ShieldCheck size={14} /> Operational Identity Hub
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 -mt-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* LEFT: IDENTITY CARD */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white dark:bg-[#1E293B] p-8 rounded-2xl shadow-2xl dark:shadow-none shadow-slate-200/50 border border-slate-200 dark:border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity dark:text-white pointer-events-none">
                <User size={120} />
              </div>

              <div className="relative flex flex-col items-center text-center space-y-6">
                <div className="relative">
                  <div className="h-32 w-32 rounded-2xl p-1.5 bg-gradient-to-tr from-blue-600 to-indigo-400 shadow-2xl">
                    <img
                      src={user?.avatar?.url || "/favicon-icon.svg"}
                      alt="avatar"
                      className="w-full h-full object-cover rounded-2xl ring-4 ring-white dark:ring-white/10"
                    />
                  </div>
                  <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-emerald-500 text-white rounded-2xl flex items-center justify-center border-4 border-white dark:border-[#1E293B] shadow-lg">
                    <CheckCircle size={20} />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {user?.fullName || "Admin User"}
                  </h3>
                  <div className="flex flex-wrap justify-center gap-2">
                    <span className="bg-blue-600/10 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest">
                      System Operator
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-white/10 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest">
                      Active Session
                    </span>
                  </div>
                </div>

                <div className="w-full pt-6 border-t border-slate-100 dark:border-white/5 space-y-4">
                  <div className="flex items-center gap-4 text-left p-3 hover:bg-slate-50 dark:hover:bg-white/5 rounded-2xl transition-all group/item">
                    <div className="h-10 w-10 bg-blue-600/10 text-blue-600 dark:text-blue-400 rounded-[0.75rem] flex items-center justify-center flex-shrink-0 group-hover/item:bg-blue-600 group-hover/item:text-white transition-all">
                      <Mail size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                        Primary Channel
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {user?.email || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-left p-3 hover:bg-slate-50 dark:hover:bg-white/5 rounded-2xl transition-all group/item">
                    <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-[0.75rem] flex items-center justify-center flex-shrink-0 group-hover/item:bg-indigo-600 group-hover/item:text-white transition-all">
                      <Phone size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                        Secure Line
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {user?.phone || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-3 pt-4 w-full">
                  {user?.githubURL && (
                    <a
                      href={safeUrl(user.githubURL)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl flex items-center justify-center hover:scale-110 shadow-xl transition-all"
                    >
                      <Github size={20} />
                    </a>
                  )}
                  {user?.linkedInURL && (
                    <a
                      href={safeUrl(user.linkedInURL)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 bg-[#0077b5] text-white rounded-2xl flex items-center justify-center hover:scale-110 shadow-xl transition-all"
                    >
                      <Linkedin size={20} />
                    </a>
                  )}
                  {user?.instagramURL && (
                    <a
                      href={safeUrl(user.instagramURL)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 bg-rose-500 text-white rounded-2xl flex items-center justify-center hover:scale-110 shadow-xl transition-all"
                    >
                      <Instagram size={20} />
                    </a>
                  )}
                  {user?.facebookURL && (
                    <a
                      href={safeUrl(user.facebookURL)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 bg-blue-800 text-white rounded-2xl flex items-center justify-center hover:scale-110 shadow-xl transition-all"
                    >
                      <Facebook size={20} />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/admin/settings/profile/update")}
                  className="w-full h-14 bg-slate-900 dark:bg-blue-600 hover:opacity-90 text-white font-bold uppercase tracking-widest text-[10px] rounded-2xl transition-all shadow-xl inline-flex items-center justify-center gap-2"
                >
                  Recalibrate Identity <PenTool size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: INTEL TABS */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white dark:bg-[#1E293B] p-2 rounded-2xl shadow-xl dark:shadow-none shadow-slate-200/50 border border-slate-200 dark:border-white/5 inline-flex flex-wrap gap-2">
              {[
                { key: "about", label: "About System" },
                { key: "resume", label: "Asset Resume" },
                { key: "project", label: "Operational Logs" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`rounded-2xl h-10 px-6 sm:px-8 font-bold uppercase text-[10px] tracking-widest transition-all ${
                    activeTab === t.key
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-slate-600 dark:text-white/80 hover:bg-slate-100 dark:hover:bg-white/5"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === "about" && (
              <div className="bg-white dark:bg-[#1E293B] p-8 sm:p-10 rounded-2xl shadow-2xl dark:shadow-none shadow-slate-200/50 border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3 mb-8 border-b border-slate-100 dark:border-white/5 pb-5">
                  <div className="h-10 w-10 bg-slate-900 dark:bg-blue-600 text-white rounded-[0.75rem] flex items-center justify-center shadow-lg">
                    <Sparkles size={20} />
                  </div>
                  <h2 className="font-bold uppercase tracking-[0.2em] text-[11px] text-slate-400">
                    Identity Synthesis
                  </h2>
                </div>
                <p className="text-lg font-medium text-slate-600 dark:text-slate-300 leading-relaxed first-letter:text-5xl first-letter:font-bold first-letter:text-slate-900 first-letter:dark:text-white first-letter:mr-3 first-letter:float-left">
                  {user?.aboutMe ||
                    "No executive summary provided. System identity currently establishing baseline metrics."}
                </p>
              </div>
            )}

            {activeTab === "resume" && (
              <div className="bg-white dark:bg-[#1E293B] p-8 sm:p-10 rounded-2xl shadow-2xl dark:shadow-none shadow-slate-200/50 border border-slate-200 dark:border-white/5">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8 border-b border-slate-100 dark:border-white/5 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-[0.75rem] flex items-center justify-center">
                      <Layout size={20} />
                    </div>
                    <h2 className="font-bold uppercase tracking-[0.2em] text-[11px] text-slate-400">
                      Structural Asset (Resume)
                    </h2>
                  </div>
                  <a
                    href={safeUrl(user?.resume?.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-6 rounded-[0.75rem] font-bold uppercase text-[10px] tracking-widest text-blue-600 dark:text-blue-400 hover:bg-blue-600/10 inline-flex items-center gap-2 transition"
                  >
                    Export Asset <ExternalLink size={14} />
                  </a>
                </div>
                {user?.resume?.url ? (
                  <a
                    href={safeUrl(user.resume.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative group block overflow-hidden rounded-2xl ring-1 ring-slate-100 dark:ring-white/5 shadow-xl"
                  >
                    <img
                      src={user.resume.url}
                      alt="resume"
                      className="w-full h-auto transition-transform duration-1000 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="bg-white p-4 h-16 w-16 rounded-full flex items-center justify-center text-slate-900 shadow-2xl">
                        <ExternalLink size={24} />
                      </div>
                    </div>
                  </a>
                ) : (
                  <p className="py-12 text-center text-sm text-slate-400">
                    No resume uploaded yet.
                  </p>
                )}
              </div>
            )}

            {activeTab === "project" && (
              <div className="bg-white dark:bg-[#1E293B] p-8 sm:p-10 rounded-2xl shadow-2xl dark:shadow-none shadow-slate-200/50 border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3 mb-8 border-b border-slate-100 dark:border-white/5 pb-5">
                  <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-[0.75rem] flex items-center justify-center">
                    <Calendar size={20} />
                  </div>
                  <h2 className="font-bold uppercase tracking-[0.2em] text-[11px] text-slate-400">
                    Operational Logs
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl group hover:bg-slate-900 dark:hover:bg-blue-600 hover:-translate-y-2 transition-all duration-500">
                    <div className="flex justify-between items-start mb-4">
                      <div className="h-10 w-10 bg-white dark:bg-white/10 shadow-sm rounded-[0.75rem] flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:rotate-12 transition-transform">
                        <Sparkles size={18} />
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                        Active
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-white mb-1 leading-none">
                      Portfolio Synthesis
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 group-hover:text-slate-200">
                      Central command interface for professional assets.
                    </p>
                  </div>
                  <div className="p-6 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl group hover:bg-slate-900 dark:hover:bg-blue-600 hover:-translate-y-2 transition-all duration-500">
                    <div className="flex justify-between items-start mb-4">
                      <div className="h-10 w-10 bg-white dark:bg-white/10 shadow-sm rounded-[0.75rem] flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:rotate-12 transition-transform">
                        <Layout size={18} />
                      </div>
                      <span className="bg-slate-500/10 text-slate-500 group-hover:bg-white/20 group-hover:text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                        Standby
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-white mb-1 leading-none">
                      E-Commerce Core
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 group-hover:text-slate-200">
                      Operational node for digital asset distribution.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
