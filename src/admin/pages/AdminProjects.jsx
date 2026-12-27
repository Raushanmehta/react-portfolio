import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Globe,
  Github,
  Loader2,
  Upload,
  Terminal,
} from "lucide-react";
import {
  adminAddProjectAPI,
  adminDeleteProjectAPI,
  adminGetProjectsAPI,
  adminUpdateProjectAPI,
} from "../admin.api";
import { getCachedData } from "@/api/cache";
import { PROJECTS_ENDPOINT } from "@/api/project.api";
import { AdminModal, ConfirmDeleteModal } from "../components/AdminModal";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  ADMIN_CARD_CLS,
  ADMIN_INPUT_CLS,
  ADMIN_PRIMARY_BTN_CLS,
  ADMIN_TEXTAREA_CLS,
  getErrorMessage,
  isProjectDeployed,
  reverseCopy,
} from "../admin.utils";
import Loader from "@/components/loader/Loader";
import { safeUrl } from "@/lib/sanitize";

const EMPTY_FORM = {
  title: "",
  date: "",
  stack: "",
  technologies: "",
  gitRepoLink: "",
  projectLink: "",
  deployed: true,
  description: "",
  challenges: "",
};

const isValidHttpUrl = (raw) => {
  try {
    const parsed = new URL(raw.trim());
    return (
      (parsed.protocol === "http:"|| parsed.protocol === "https:") &&
      parsed.hostname.includes(".")
    );
  } catch {
    return false;
  }
};

const isValidGithubUrl = (raw) => {
  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.toLowerCase();
    return (
      (parsed.protocol === "http:"|| parsed.protocol === "https:") &&
      (host === "github.com"|| host === "www.github.com") &&
      parsed.pathname.length > 1
    );
  } catch {
    return false;
  }
};

const toDateInputValue = (value) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
};

const AdminProjects = () => {
  const initialProjects = getCachedData(PROJECTS_ENDPOINT)?.data?.projects;
  const [projects, setProjects] = useState(() => reverseCopy(initialProjects));
  const [loading, setLoading] = useState(!initialProjects);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = async () => {
    try {
      const res = await adminGetProjectsAPI();
      setProjects(reverseCopy(res?.data?.projects));
    } catch {
      toast.error("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.stack?.toLowerCase().includes(q) ||
        p.technologies?.toLowerCase().includes(q)
    );
  }, [projects, search]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setBannerFile(null);
    setBannerPreview("");
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditing(project);
    setForm({
      title: project.title ||"",
      date: toDateInputValue(project.date),
      stack: project.stack ||"",
      technologies: project.technologies ||"",
      gitRepoLink: project.gitRepoLink ||"",
      projectLink: project.projectLink ||"",
      deployed: isProjectDeployed(project.deployed),
      description: project.description ||"",
      challenges: project.challenges ||"",
    });
    setErrors({});
    setBannerFile(null);
    setBannerPreview(project.projectBanner?.url ||"");
    setModalOpen(true);
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!editing && !bannerFile) {
      nextErrors.banner = "Project banner image is required";
    }
    if (!form.title.trim()) {
      nextErrors.title = "Project title is required";
    }
    if (!form.date.trim()) {
      nextErrors.date = "Please select a valid project date";
    } else if (Number.isNaN(Date.parse(form.date))) {
      nextErrors.date = "Invalid date format";
    }
    if (!form.stack.trim()) {
      nextErrors.stack = "Stack is required";
    }
    if (!form.gitRepoLink.trim()) {
      nextErrors.gitRepoLink = "GitHub URL is required";
    } else if (!isValidGithubUrl(form.gitRepoLink)) {
      nextErrors.gitRepoLink =
        "Enter a valid GitHub link (e.g. https://github.com/username/repo)";
    }
    if (!form.projectLink.trim()) {
      nextErrors.projectLink = "Live project URL is required";
    } else if (!isValidHttpUrl(form.projectLink)) {
      nextErrors.projectLink =
        "Enter a valid URL starting with https:// or http://";
    }
    if (!form.technologies.trim()) {
      nextErrors.technologies = "Technologies are required";
    }
    if (!form.description.trim()) {
      nextErrors.description = "Description is required";
    }
    if (!form.challenges.trim()) {
      nextErrors.challenges = "Challenges & objectives are required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerFile(file);
    setBannerPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    const fd = new FormData();
    Object.entries(form).forEach(([key, val]) => {
      fd.append(
        key,
        key === "deployed" ? String(Boolean(val)) : String(val).trim()
      );
    });
    if (bannerFile) fd.append("projectBanner", bannerFile);

    setSaving(true);
    try {
      if (editing) {
        const res = await adminUpdateProjectAPI(editing._id, fd);
        const updated = res?.data?.project;
        setProjects((prev) =>
          prev.map((p) => (p._id === editing._id ? updated || p : p))
        );
        toast.success("Project updated!");
      } else {
        const res = await adminAddProjectAPI(fd);
        const created = res?.data?.project;
        if (created) setProjects((prev) => [created, ...prev]);
        toast.success("Project added!");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err,"Failed to save project"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteProjectAPI(deleteTarget._id);
      setProjects((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success("Project deleted!");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err,"Failed to delete project"));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="max-w-screen-2xl mx-auto p-6 lg:p-10 space-y-6">
      <AdminPageHeader
        title="Projects"
        subtitle={`Manage your portfolio showcase (${projects.length} total)`}
        action={
          <button
            type="button"
            onClick={openAdd}
            className={ADMIN_PRIMARY_BTN_CLS}
          >
            <Plus size={16} /> Add Project
          </button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects or stack..."
          className={`${ADMIN_INPUT_CLS} pl-10 bg-white dark:bg-[#1E293B]`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((project) => {
          const isLive = isProjectDeployed(project.deployed);
          return (
            <div
              key={project._id}
              className={`${ADMIN_CARD_CLS} overflow-hidden flex flex-col hover: transition`}
            >
              <div className="relative h-44 bg-slate-100 dark:bg-slate-800">
                <img
                  src={project.projectBanner?.url ||"/favicon-icon.svg"}
                  alt={project.title}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md ${
                    isLive
                      ? "bg-emerald-500/90 text-white"
                      : "bg-slate-900/70 text-slate-200"
                  }`}
                >
                  {isLive ? "Live" : <><Terminal size={10} /> Local</>}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col gap-3">
                <div>
                  <h3 className="font-bold text-base line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {project.stack} • {project.date}
                  </p>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 flex-1">
                  {project.description}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-1.5">
                    {project.projectLink && (
                      <a
                        href={safeUrl(project.projectLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white transition"
                        title="Live link"
                      >
                        <Globe size={15} />
                      </a>
                    )}
                    {project.gitRepoLink && (
                      <a
                        href={safeUrl(project.gitRepoLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-blue-500 transition"
                        title="GitHub repo"
                      >
                        <Github size={15} />
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-blue-500 transition"
                      title="Edit project"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition"
                      title="Delete project"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-center py-16 text-sm text-slate-400">
          No projects match your search.
        </p>
      )}

      {/* ADD / EDIT MODAL */}
      <AdminModal
        open={modalOpen}
        title={editing ? "Update Project" : "Add New Project"}
        subtitle="Changes automatically invalidate the portfolio cache."
        onClose={() => !saving && setModalOpen(false)}
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Project Banner {!editing &&"*"}
            </label>
            <label
              className={`flex items-center gap-4 p-3 rounded-xl border border-dashed cursor-pointer hover:border-blue-500 transition ${
                errors.banner
                  ? "border-red-500"
                  : "border-slate-300 dark:border-slate-700"
              }`}
            >
              {bannerPreview ? (
                <img
                  src={bannerPreview}
                  alt="Preview"
                  className="h-16 w-24 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div className="h-16 w-24 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                  <Upload size={20} />
                </div>
              )}
              <div className="text-xs text-slate-500">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Click to upload banner image
                </p>
                <p>PNG, JPG or WEBP recommended</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  handleFileChange(e);
                  if (errors.banner) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.banner;
                      return next;
                    });
                  }
                }}
                className="hidden"
              />
            </label>
            {errors.banner && (
              <p className="text-xs text-red-500">{errors.banner}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                className={`${ADMIN_INPUT_CLS} ${errors.title ?"border-red-500 focus:ring-red-500/30":""}`}
              />
              {errors.title && (
                <p className="text-xs text-red-500">{errors.title}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Date *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => updateField("date", e.target.value)}
                className={`${ADMIN_INPUT_CLS} ${errors.date ?"border-red-500 focus:ring-red-500/30":""}`}
              />
              {errors.date && (
                <p className="text-xs text-red-500">{errors.date}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Stack *</label>
              <input
                required
                placeholder="e.g. MERN, Full Stack"
                value={form.stack}
                onChange={(e) => updateField("stack", e.target.value)}
                className={`${ADMIN_INPUT_CLS} ${errors.stack ?"border-red-500 focus:ring-red-500/30":""}`}
              />
              {errors.stack && (
                <p className="text-xs text-red-500">{errors.stack}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Deployed</label>
              <select
                value={String(form.deployed)}
                onChange={(e) =>
                  updateField("deployed", e.target.value === "true")
                }
                className={ADMIN_INPUT_CLS}
              >
                <option value="true">Yes (Live)</option>
                <option value="false">No (Local)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">GitHub URL *</label>
              <input
                type="url"
                required
                placeholder="https://github.com/username/repo"
                value={form.gitRepoLink}
                onChange={(e) => updateField("gitRepoLink", e.target.value)}
                className={`${ADMIN_INPUT_CLS} ${errors.gitRepoLink ?"border-red-500 focus:ring-red-500/30":""}`}
              />
              {errors.gitRepoLink && (
                <p className="text-xs text-red-500">{errors.gitRepoLink}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Live Project URL *</label>
              <input
                type="url"
                required
                placeholder="https://your-project.vercel.app"
                value={form.projectLink}
                onChange={(e) => updateField("projectLink", e.target.value)}
                className={`${ADMIN_INPUT_CLS} ${errors.projectLink ?"border-red-500 focus:ring-red-500/30":""}`}
              />
              {errors.projectLink && (
                <p className="text-xs text-red-500">{errors.projectLink}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Technologies *</label>
            <input
              required
              placeholder="React, Node.js, MongoDB, Tailwind CSS..."
              value={form.technologies}
              onChange={(e) => updateField("technologies", e.target.value)}
              className={`${ADMIN_INPUT_CLS} ${errors.technologies ?"border-red-500 focus:ring-red-500/30":""}`}
            />
            {errors.technologies && (
              <p className="text-xs text-red-500">{errors.technologies}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Description *</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className={`${ADMIN_TEXTAREA_CLS} ${errors.description ?"border-red-500 focus:ring-red-500/30":""}`}
            />
            {errors.description && (
              <p className="text-xs text-red-500">{errors.description}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Challenges & Objectives *
            </label>
            <textarea
              required
              rows={3}
              value={form.challenges}
              onChange={(e) => updateField("challenges", e.target.value)}
              className={`${ADMIN_TEXTAREA_CLS} ${errors.challenges ?"border-red-500 focus:ring-red-500/30":""}`}
            />
            {errors.challenges && (
              <p className="text-xs text-red-500">{errors.challenges}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/10">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              {editing ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to delete"${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default AdminProjects;
