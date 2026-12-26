import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import {
  Laptop,
  Notebook,
  Mail,
  PenIcon,
  ExternalLink,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Globe,
  Terminal,
  Activity,
  Cpu,
  Calendar,
  Briefcase,
  GraduationCap,
  Trash2,
  Eye,
} from "lucide-react";
import { useAdminAuth } from "../adminAuthStore";
import {
  isProjectDeployed,
  getSkillLevel,
  getErrorMessage,
  reverseCopy,
} from "../admin.utils";
import {
  adminDeleteApplicationAPI,
  adminGetApplicationsAPI,
  adminGetArticlesAPI,
  adminGetMessagesAPI,
  adminGetProjectsAPI,
  adminGetSkillsAPI,
  adminGetTimelinesAPI,
  adminGetVisitStatsAPI,
  MESSAGES_ENDPOINT,
  VISITS_STATS_ENDPOINT,
} from "../admin.api";
import { getCachedData } from "@/api/cache";
import { PROJECTS_ENDPOINT } from "@/api/project.api";
import { SKILLS_ENDPOINT } from "@/api/skill.api";
import { ARTICLES_ENDPOINT } from "@/api/article.api";
import { APPLICATION_ENDPOINT } from "@/api/application.api";
import { TIMELINES_ENDPOINT } from "@/api/timeline.api";
import Loader from "@/components/loader/Loader";
import { ConfirmDeleteModal } from "../components/AdminModal";
import { safeUrl } from "@/lib/sanitize";

const AdminOverview = () => {
  const { user } = useAdminAuth();
  const { setUnreadCount } = useOutletContext() || {};

  const [projects, setProjects] = useState(
    () => getCachedData(PROJECTS_ENDPOINT)?.data?.projects || []
  );
  const [skills, setSkills] = useState(
    () => getCachedData(SKILLS_ENDPOINT)?.data?.skills || []
  );
  const [messages, setMessages] = useState(
    () => getCachedData(MESSAGES_ENDPOINT)?.data?.messages || []
  );
  const [articles, setArticles] = useState(
    () => getCachedData(ARTICLES_ENDPOINT)?.data?.articles || []
  );
  const [applications, setApplications] = useState(
    () => getCachedData(APPLICATION_ENDPOINT)?.data?.softwareApplications || []
  );
  const [timelines, setTimelines] = useState(
    () => getCachedData(TIMELINES_ENDPOINT)?.data?.timelines || []
  );
  const [visitStats, setVisitStats] = useState(() => {
    const cached = getCachedData(VISITS_STATS_ENDPOINT)?.data;
    return { total: cached?.total || 0, today: cached?.today || 0 };
  });
  const [loading, setLoading] = useState(
    () =>
      !(
        getCachedData(PROJECTS_ENDPOINT) &&
        getCachedData(SKILLS_ENDPOINT) &&
        getCachedData(ARTICLES_ENDPOINT)
      )
  );
  const [deleteAppTarget, setDeleteAppTarget] = useState(null);
  const [deletingApp, setDeletingApp] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadAll = async () => {
      try {
        const [projRes, skillRes, msgRes, artRes, appRes, timeRes, visitRes] =
          await Promise.all([
            adminGetProjectsAPI(),
            adminGetSkillsAPI(),
            adminGetMessagesAPI(),
            adminGetArticlesAPI(),
            adminGetApplicationsAPI(),
            adminGetTimelinesAPI(),
            adminGetVisitStatsAPI().catch(() => null),
          ]);

        if (!isMounted) return;
        setProjects(projRes?.data?.projects || []);
        setSkills(skillRes?.data?.skills || []);
        const msgs = msgRes?.data?.messages || [];
        setMessages(msgs);
        setUnreadCount?.(msgs.filter((m) => !m.isRead).length);
        setArticles(artRes?.data?.articles || []);
        setApplications(appRes?.data?.softwareApplications || []);
        setTimelines(timeRes?.data?.timelines || []);
        if (visitRes?.data) {
          setVisitStats({
            total: visitRes.data.total || 0,
            today: visitRes.data.today || 0,
          });
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load dashboard overview");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAll();
    return () => {
      isMounted = false;
    };
  }, [setUnreadCount]);

  const handleDeleteApp = async () => {
    if (!deleteAppTarget) return;
    setDeletingApp(true);
    try {
      await adminDeleteApplicationAPI(deleteAppTarget._id);
      setApplications((prev) =>
        prev.filter((item) => item._id !== deleteAppTarget._id)
      );
      toast.success("Application deleted");
      setDeleteAppTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete application"));
    } finally {
      setDeletingApp(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const deployedCount = projects.filter((p) =>
    isProjectDeployed(p.deployed)
  ).length;
  const localCount = Math.max(0, projects.length - deployedCount);
  const deployedPct =
    projects.length > 0 ? Math.round((deployedCount / projects.length) * 100) : 0;

  const barItems = [
    { label: "Projects", count: projects.length, color: "bg-blue-500" },
    { label: "Skills", count: skills.length, color: "bg-emerald-500" },
    { label: "Articles", count: articles.length, color: "bg-orange-500" },
    { label: "Messages", count: messages.length, color: "bg-purple-500" },
    { label: "Timeline", count: timelines.length, color: "bg-cyan-500" },
  ];
  const maxBar = Math.max(1, ...barItems.map((b) => b.count));

  return (
    <div className="w-full min-h-full pb-14">
      {/* TOP HERO SECTION (matches dashboard/) */}
      <div className="relative bg-[#0F172A] pt-10 pb-32 px-6 lg:px-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-600/15 to-transparent pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-screen-2xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Welcome,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                {user?.fullName?.split(" ")[0] || "Admin"}
              </span>
            </h1>
            <p className="text-slate-400 font-medium max-w-lg text-sm">
              Overseeing your digital journey towards success.
            </p>
          </div>

          <Link
            to={user?.portfolioURL || "/"}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-white hover:bg-slate-100 text-slate-900 font-semibold uppercase tracking-widest text-xs rounded-lg shadow-xl transition hover:scale-[1.03] active:scale-95 w-max"
          >
            Live Portfolio <ExternalLink size={15} />
          </Link>
        </div>
      </div>

      {/* 5 STAT CARDS OVERLAY (exact dashboard/ styling + live Site Visits) */}
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 -mt-24 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {[
            {
              title: "Site Visits",
              value: visitStats.total,
              sub: `+${visitStats.today} today`,
              to: "/admin",
              icon: Eye,
              iconWrap: "bg-cyan-500/10 text-cyan-500 group-hover:bg-cyan-500",
              linkColor: "text-cyan-500",
            },
            {
              title: "Project",
              value: projects.length,
              sub: "Manage Projects",
              to: "/admin/projects",
              icon: Laptop,
              iconWrap: "bg-blue-500/10 text-blue-500 group-hover:bg-blue-500",
              linkColor: "text-blue-500",
            },
            {
              title: "Skills",
              value: skills.length,
              sub: "Manage Skills",
              to: "/admin/skills",
              icon: Notebook,
              iconWrap:
                "bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500",
              linkColor: "text-emerald-500",
            },
            {
              title: "Messages",
              value: messages.length,
              sub:
                unreadCount > 0
                  ? `${unreadCount} unread inquiries`
                  : "Messages Inquiries",
              to: "/admin/messages",
              icon: Mail,
              iconWrap:
                "bg-purple-500/10 text-purple-600 group-hover:bg-purple-600",
              linkColor: "text-purple-500",
            },
            {
              title: "Articles",
              value: articles.length,
              sub: "Manage Articles",
              to: "/admin/articles",
              icon: PenIcon,
              iconWrap:
                "bg-orange-500/10 text-orange-600 group-hover:bg-orange-600",
              linkColor: "text-orange-500",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="bg-white dark:bg-[#1E293B] p-8 rounded-[0.25rem] shadow-2xl shadow-slate-200/50 dark:shadow-none group hover:-translate-y-1 transition-all duration-500 ring-1 ring-slate-100 dark:ring-white/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Icon size={80} className="dark:text-white" />
                </div>
                <div className="flex justify-between items-start mb-6">
                  <p className="font-semibold uppercase tracking-widest text-[10px] text-slate-400">
                    {stat.title}
                  </p>
                  <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center group-hover:text-white transition-all duration-300 shadow-sm ${stat.iconWrap}`}
                  >
                    <Icon size={20} />
                  </div>
                </div>
                <div className="space-y-2 relative z-10">
                  <h2 className="text-5xl font-bold text-slate-900 dark:text-white tracking-tighter">
                    {stat.value}
                  </h2>
                  <Link
                    to={stat.to}
                    className={`inline-flex items-center text-xs font-semibold hover:gap-2 transition-all ${stat.linkColor}`}
                  >
                    {stat.sub} <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-8 mt-16">
        {/* BAR CHART */}
        <div className="bg-white dark:bg-[#1E293B] p-8 rounded-[0.25rem] ring-1 ring-slate-100 dark:ring-white/5 transition-all">
          <div className="flex items-center gap-2.5 mb-2">
            <Sparkles className="text-blue-500" size={18} />
            <h2 className="font-bold uppercase tracking-[0.2em] text-[10px] text-slate-400">
              Analytical Performance
            </h2>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Portfolio Overview
          </h3>
          <p className="text-xs text-slate-400 mb-8">
            Activity across all modules
          </p>

          <div className="grid grid-cols-5 gap-4 items-end h-52 pt-4 px-2 border-b border-slate-100 dark:border-white/10">
            {barItems.map((bar) => {
              const heightPct = Math.max(8, Math.round((bar.count / maxBar) * 100));
              return (
                <div
                  key={bar.label}
                  className="flex flex-col items-center justify-end h-full gap-2 group"
                >
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {bar.count}
                  </span>
                  <div className="w-full max-w-[54px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-700 ${bar.color} group-hover:opacity-90`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-5 gap-4 pt-3 px-2">
            {barItems.map((bar) => (
              <p
                key={bar.label}
                className="text-center text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate"
              >
                {bar.label}
              </p>
            ))}
          </div>
        </div>

        {/* DONUT CHART */}
        <div className="bg-white dark:bg-[#1E293B] p-8 rounded-[0.25rem] ring-1 ring-slate-100 dark:ring-white/5 transition-all flex flex-col">
          <div className="flex items-center gap-2.5 mb-2">
            <Sparkles className="text-purple-500" size={18} />
            <h2 className="font-bold uppercase tracking-[0.2em] text-[10px] text-slate-400">
              Distribution Logic
            </h2>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Project Status
          </h3>
          <p className="text-xs text-slate-400 mb-6">Deployment distribution</p>

          <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-8">
            <div className="relative h-48 w-48 shrink-0">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-700"
                  strokeWidth="4.2"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="4.2"
                  strokeDasharray={`${deployedPct * 0.8796} 87.96`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-900 dark:text-white">
                  {projects.length}
                </span>
                <span className="text-[11px] text-slate-400">Total Projects</span>
              </div>
            </div>

            <div className="space-y-4 w-full max-w-[180px]">
              <div className="flex items-center justify-between p-3 rounded-xl bg-blue-500/10">
                <span className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  Deployed
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {deployedCount}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-white/5">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  Local-Only
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {localCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DATA TABLES SECTION */}
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 space-y-8 mt-10">
        {/* PROJECTS TABLE */}
        <section className="rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-white/5">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                Showcase <Sparkles size={16} className="text-blue-500" />
              </h3>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Active Software Registry
              </p>
            </div>
            <Link
              to="/admin/projects"
              className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-500/10 px-3.5 py-2 rounded-lg hover:bg-blue-500/20 transition"
            >
              Manage All <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-white/5">
                <tr>
                  <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Core Identity
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                    Tech Stack
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                    Deployment
                  </th>
                  <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">
                    Link
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {projects.length > 0 ? (
                  reverseCopy(projects)
                    .slice(0, 5)
                    .map((project) => {
                      const isLive = isProjectDeployed(project.deployed);
                      return (
                        <tr
                          key={project._id}
                          className="hover:bg-blue-500/5 transition"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={project.projectBanner?.url || "/favicon-icon.svg"}
                                alt={project.title}
                                className="h-11 w-14 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                              />
                              <div>
                                <p className="text-sm font-semibold line-clamp-1">
                                  {project.title}
                                </p>
                                <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                                  {project.date || "Project"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
                              {project.stack || "N/A"}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-center">
                            {isLive ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Live
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-white/5 text-slate-500">
                                <Terminal size={10} /> Local
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {project.projectLink ? (
                              <a
                                href={safeUrl(project.projectLink)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white transition"
                              >
                                <Globe size={15} />
                              </a>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-xs text-slate-400"
                    >
                      No projects added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* SKILLS & APPLICATIONS SIDE BY SIDE */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* SKILLS TABLE */}
          <section className="rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-white/5">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  Technical Matrix <Activity size={16} className="text-blue-500" />
                </h3>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Core Proficiency Feed
                </p>
              </div>
              <Link
                to="/admin/skills"
                className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg"
              >
                Manage <ArrowUpRight size={13} />
              </Link>
            </div>
            <div className="max-h-[380px] overflow-y-auto no-scrollbar divide-y divide-slate-100 dark:divide-white/5">
              {skills.length > 0 ? (
                skills.map((skill) => {
                  const level = getSkillLevel(Number(skill.proficiency) || 0);
                  return (
                    <div
                      key={skill._id}
                      className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-blue-500/5 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 p-2 shrink-0 flex items-center justify-center">
                          <img
                            src={skill.svg?.url}
                            alt={skill.title}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {skill.title}
                          </p>
                          <span
                            className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-semibold ${level.className}`}
                          >
                            {level.label}
                          </span>
                        </div>
                      </div>
                      <div className="w-28 shrink-0">
                        <div className="flex justify-between text-[10px] font-semibold text-slate-500 mb-1">
                          <span>Mastery</span>
                          <span>{skill.proficiency}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                            style={{ width: `${Math.min(100, Number(skill.proficiency) || 0)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-12 text-center text-xs text-slate-400">
                  No skills added yet.
                </p>
              )}
            </div>
          </section>

          {/* TOOLBOX TABLE */}
          <section className="rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-white/5">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2">
                  Toolbox <Cpu size={16} className="text-blue-500" />
                </h3>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Software Asset Registry
                </p>
              </div>
              <Link
                to="/admin/applications"
                className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg"
              >
                Manage <ArrowUpRight size={13} />
              </Link>
            </div>
            <div className="max-h-[380px] overflow-y-auto no-scrollbar divide-y divide-slate-100 dark:divide-white/5">
              {applications.length > 0 ? (
                applications.map((app) => (
                  <div
                    key={app._id}
                    className="flex items-center justify-between px-6 py-3.5 hover:bg-blue-500/5 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 p-2 flex items-center justify-center">
                        <img
                          src={app.svg?.url}
                          alt={app.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="text-sm font-semibold">{app.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteAppTarget(app)}
                      aria-label={`Delete ${app.name}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              ) : (
                <p className="py-12 text-center text-xs text-slate-400">
                  No applications added yet.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* TIMELINE TABLE */}
        <section className="rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-white/5">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                Timeline <Calendar size={16} className="text-blue-500" />
              </h3>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Chronological Registry
              </p>
            </div>
            <Link
              to="/admin/timeline"
              className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-500/10 px-3.5 py-2 rounded-lg"
            >
              Manage All <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {timelines.length > 0 ? (
                  timelines.slice(0, 6).map((item) => {
                    const isEdu = item.type?.toLowerCase() === "education";
                    return (
                      <tr key={item._id} className="hover:bg-blue-500/5 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                                isEdu
                                  ? "bg-emerald-500/10 text-emerald-500"
                                  : "bg-blue-500/10 text-blue-500"
                              }`}
                            >
                              {isEdu ? (
                                <GraduationCap size={18} />
                              ) : (
                                <Briefcase size={18} />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-semibold">{item.title}</p>
                              <p className="text-xs text-slate-400">{item.position}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                              isEdu
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {item.timeline?.from} — {item.timeline?.to || "Present"}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={3}
                      className="py-12 text-center text-xs text-slate-400"
                    >
                      No timeline records yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* LUXURY FOOTER (exact dashboard/ footer) */}
      <footer className="mt-20 px-6 lg:px-10 max-w-screen-2xl mx-auto">
        <div className="bg-white dark:bg-[#1E293B]/50 backdrop-blur-md rounded-2xl p-12 ring-1 ring-slate-100 dark:ring-white/5 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-25" />
          <div className="flex flex-col items-center gap-5">
            <img
              src="/favicon-icon.svg"
              alt="Raushan Mehta"
              className="h-14 w-14 rounded-[1.2rem] object-contain shadow-2xl"
            />
            <div className="space-y-1">
              <p className="font-bold tracking-[0.1em] text-sm text-slate-900 dark:text-white">
                Raushan Mehta Portfolio Protocol
              </p>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-[0.4em]">
                © 2026 Architectural Division. All Rights Reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      <ConfirmDeleteModal
        open={Boolean(deleteAppTarget)}
        title="Delete Application"
        description={`Are you sure you want to remove "${deleteAppTarget?.name}" from your toolbox?`}
        loading={deletingApp}
        onCancel={() => setDeleteAppTarget(null)}
        onConfirm={handleDeleteApp}
      />
    </div>
  );
};

export default AdminOverview;
