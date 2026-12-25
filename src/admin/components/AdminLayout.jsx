import { useEffect, useState } from "react";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard,
  CalendarSearch,
  CircleCheckBig,
  AppWindowMac,
  ChevronRight,
  PenIcon,
  Layers,
  ShieldCheck,
  History,
  Cpu,
  LogOut,
  Mail,
  Moon,
  Sun,
  User,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { useAdminAuth } from "../adminAuthStore";
import { adminGetMessagesAPI } from "../admin.api";
import { useSEO } from "@/hooks/useSEO";
import Loader from "@/components/loader/Loader";

const MENU_GROUPS = [
  {
    group: "Operations",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
      { label: "Projects", icon: CalendarSearch, path: "/admin/projects" },
      { label: "Article Post", icon: PenIcon, path: "/admin/articles" },
      { label: "Messages", icon: Mail, path: "/admin/messages" },
    ],
  },
  {
    group: "Intel Assets",
    items: [
      { label: "Skill", icon: CircleCheckBig, path: "/admin/skills" },
      { label: "Timeline", icon: History, path: "/admin/timeline" },
      { label: "Application", icon: AppWindowMac, path: "/admin/applications" },
    ],
  },
  {
    group: "Security",
    items: [
      {
        label: "Setting",
        icon: ShieldCheck,
        links: [
          { name: "Profile", path: "/admin/settings/profile" },
          { name: "Profile Update", path: "/admin/settings/profile/update" },
          { name: "Password Update", path: "/admin/settings/password/update" },
        ],
      },
    ],
  },
];

const AdminLayout = () => {
  useSEO({
    title: "Admin Dashboard | Raushan Mehta",
    description: "Private portfolio administration dashboard.",
    path: "/admin",
    robots: "noindex, nofollow",
  });
  const { user, isAuthenticated, loading, logout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({ Setting: true });
  const [unreadCount, setUnreadCount] = useState(0);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("admin-theme") || "light"
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
  }, [theme]);

  // Restore public portfolio theme when leaving /admin
  useEffect(() => {
    return () => {
      const publicTheme =
        localStorage.getItem("theme") ||
        localStorage.getItem("vite-ui-theme") ||
        "dark";
      const root = document.documentElement;
      root.classList.remove("dark", "light");
      root.classList.add(publicTheme === "light" ? "light" : "dark");
    };
  }, []);

  const toggleGroup = (label) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    let isMounted = true;
    adminGetMessagesAPI()
      .then((res) => {
        if (!isMounted) return;
        const msgs = res?.data?.messages || [];
        setUnreadCount(msgs.filter((m) => !m.isRead).length);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, location.pathname]);

  useEffect(() => {
    setSidebarOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname, location.search]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("admin-theme", next);
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0F172A]">
        <Loader />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const isActive = (path) => {
    const [base, query] = path.split("?");
    if (query) {
      return location.pathname === base && location.search === `?${query}`;
    }
    if (base === "/admin") {
      return location.pathname === "/admin" || location.pathname === "/admin/";
    }
    return location.pathname.startsWith(base);
  };

  const breadcrumbs = (() => {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length <= 1) return ["Admin", "Dashboard"];
    return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1));
  })();

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0F172A] border-r border-slate-200/70 dark:border-white/5">
      {/* HEADER */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100 dark:border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-5 rotate-12 dark:text-white pointer-events-none">
          <Cpu size={72} />
        </div>
        <Link to="/admin" className="relative z-10 flex flex-col">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
            SDE
          </span>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-widest uppercase mt-0.5">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* NAV */}
      <nav className="flex-1 overflow-y-auto no-scrollbar py-6 px-4 space-y-8">
        {MENU_GROUPS.map((group) => (
          <div key={group.group} className="space-y-2">
            <div className="px-4 mb-3 text-[12px] font-medium uppercase text-slate-400 dark:text-slate-500 flex items-center gap-2">
              <Layers size={10} className="text-blue-500" />
              {group.group}
            </div>
            <div className="space-y-1">
              {group.items.map(({ label, icon: Icon, path, links }) => {
                // Direct 1-click link when item has no sub-menu
                if (!links) {
                  const active = isActive(path);
                  return (
                    <Link
                      key={label}
                      to={path}
                      className={`w-full group flex items-center gap-3 px-4 py-3 rounded-sm hover:bg-slate-50 dark:hover:bg-white/5 transition-all ${
                        active ? "bg-blue-600/10 dark:bg-white/5" : ""
                      }`}
                    >
                      <span
                        className={`h-8 w-8 rounded-sm flex items-center justify-center transition-all ${
                          active
                            ? "bg-blue-600 text-white shadow-lg"
                            : "bg-slate-50 dark:bg-white/5 text-slate-400 dark:text-slate-500 group-hover:text-blue-500"
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <span
                        className={`flex-1 text-left text-[13px] font-medium tracking-tight transition-colors ${
                          active
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
                        }`}
                      >
                        {label}
                      </span>
                      {label === "Messages" && unreadCount > 0 && (
                        <span className="h-5 min-w-5 px-1.5 bg-blue-600 text-white text-[9px] font-medium rounded-sm flex items-center justify-center">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  );
                }

                const groupActive = links.some((l) => isActive(l.path));
                const isOpen = openGroups[label] ?? groupActive;
                return (
                  <div key={label}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleGroup(label)}
                      className={`w-full group flex items-center gap-3 px-4 py-3 rounded-sm hover:bg-slate-50 dark:hover:bg-white/5 transition-all ${
                        groupActive ? "bg-blue-600/10 dark:bg-white/5" : ""
                      }`}
                    >
                      <span
                        className={`h-8 w-8 rounded-sm flex items-center justify-center transition-all ${
                          groupActive
                            ? "bg-blue-600 text-white shadow-lg"
                            : "bg-slate-50 dark:bg-white/5 text-slate-400 dark:text-slate-500 group-hover:text-blue-500"
                        }`}
                      >
                        <Icon size={17} />
                      </span>
                      <span
                        className={`flex-1 text-left text-[13px] font-medium tracking-tight transition-colors ${
                          groupActive
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
                        }`}
                      >
                        {label}
                      </span>
                      <ChevronRight
                        size={15}
                        className={`text-slate-300 dark:text-slate-700 transition-transform duration-300 ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="ml-10 pl-4 border-l-2 border-slate-100 dark:border-white/5 space-y-1 mt-1 pb-2">
                          {links.map((link) => {
                            const active = isActive(link.path);
                            return (
                              <Link
                                key={link.path}
                                to={link.path}
                                tabIndex={isOpen ? 0 : -1}
                                className={`block px-3 py-2 text-[11px] font-medium tracking-widest transition-all duration-200 rounded-sm ${
                                  active
                                    ? "text-blue-600 dark:text-blue-400 bg-blue-600/10 dark:bg-blue-500/10"
                                    : "text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5"
                                }`}
                              >
                                {link.name}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* FOOTER */}
      <div className="px-5 py-4 border-t border-slate-100 dark:border-white/5">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
        >
          <span className="flex items-center gap-2.5">
            <LogOut size={15} /> Terminate Session
          </span>
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50/50 dark:bg-[#0B1120] text-slate-900 dark:text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-full">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-40 h-20 shrink-0 border-b border-slate-200/60 dark:border-white/5 bg-white/80 dark:bg-[#0F172A]/80 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden h-10 w-10 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-white/5 hover:bg-blue-600/10 text-slate-600 dark:text-slate-300 transition"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400">
              {breadcrumbs.map((crumb, idx) => (
                <div key={crumb} className="flex items-center gap-2">
                  <span
                    className={
                      idx === breadcrumbs.length - 1
                        ? "text-blue-600 dark:text-blue-400 font-semibold"
                        : ""
                    }
                  >
                    {crumb}
                  </span>
                  {idx < breadcrumbs.length - 1 && <ChevronRight size={12} />}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="h-9 w-9 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition"
              >
                <div className="relative">
                  <img
                    src={user?.avatar?.url || "/favicon-icon.svg"}
                    alt={user?.fullName || "Admin"}
                    className="h-9 w-9 rounded-xl object-cover ring-2 ring-blue-500/30 bg-slate-200 dark:bg-slate-800"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0F172A]" />
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-[11px] font-semibold leading-none text-slate-900 dark:text-white uppercase">
                    {user?.fullName || "Admin User"}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1 leading-none">
                    Administrator
                  </p>
                </div>
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-60 z-20 rounded-sm border border-slate-100 dark:border-white/10 bg-white dark:bg-[#1E293B] shadow-2xl p-2">
                    <Link
                      to="/admin/settings/profile"
                      className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-600/10 hover:text-blue-600 dark:hover:text-blue-400 transition"
                    >
                      <User size={15} /> Profile
                    </Link>
                    <Link
                      to="/admin/settings/profile/update"
                      className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-600/10 hover:text-blue-600 dark:hover:text-blue-400 transition"
                    >
                      <Settings size={15} /> Profile Update
                    </Link>
                    <Link
                      to="/admin/settings/password/update"
                      className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-600/10 hover:text-blue-600 dark:hover:text-blue-400 transition"
                    >
                      <ShieldCheck size={15} /> Password Update
                    </Link>
                    <div className="my-1 border-t border-slate-100 dark:border-white/10" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto">
          <Outlet context={{ setUnreadCount }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
