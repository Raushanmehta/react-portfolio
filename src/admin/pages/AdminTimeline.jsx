import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Edit3,
  Trash2,
  Briefcase,
  GraduationCap,
  Loader2,
  Calendar,
} from "lucide-react";
import {
  adminAddTimelineAPI,
  adminDeleteTimelineAPI,
  adminGetTimelinesAPI,
  adminUpdateTimelineAPI,
} from "../admin.api";
import { getCachedData } from "@/api/cache";
import { TIMELINES_ENDPOINT } from "@/api/timeline.api";
import { AdminModal, ConfirmDeleteModal } from "../components/AdminModal";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  ADMIN_CARD_CLS,
  ADMIN_INPUT_CLS as inputCls,
  ADMIN_PRIMARY_BTN_CLS,
  ADMIN_TEXTAREA_CLS,
  getErrorMessage,
} from "../admin.utils";
import Loader from "@/components/loader/Loader";

const EMPTY_FORM = {
  type: "Experience",
  title: "",
  position: "",
  marks: "",
  location: "",
  from: "",
  to: "",
  technologies: "",
  responsibilities: "",
  description: "",
};

const AdminTimeline = () => {
  const initialTimelines = getCachedData(TIMELINES_ENDPOINT)?.data?.timelines;
  const [timelines, setTimelines] = useState(() => initialTimelines || []);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(!initialTimelines);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    adminGetTimelinesAPI()
      .then((res) => setTimelines(res?.data?.timelines || []))
      .catch(() => toast.error("Failed to fetch timeline"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (activeTab === "all") return timelines;
    return timelines.filter((t) => t.type?.toLowerCase() === activeTab);
  }, [timelines, activeTab]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      type: activeTab === "education" ? "Education" : "Experience",
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      type: item.type || "Experience",
      title: item.title || "",
      position: item.position || "",
      marks: item.marks || "",
      location: item.location || "",
      from: item.timeline?.from || "",
      to: item.timeline?.to || "",
      technologies: item.technologies || "",
      responsibilities: item.responsibilities || "",
      description: item.description || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const res = await adminUpdateTimelineAPI(editing._id, form);
        const updated = res?.data?.timeline;
        setTimelines((prev) =>
          prev.map((t) => (t._id === editing._id ? updated || t : t))
        );
        toast.success("Timeline updated!");
      } else {
        const res = await adminAddTimelineAPI(form);
        const created = res?.data?.timeline;
        if (created) setTimelines((prev) => [created, ...prev]);
        toast.success("Timeline entry added!");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save timeline"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteTimelineAPI(deleteTarget._id);
      setTimelines((prev) => prev.filter((t) => t._id !== deleteTarget._id));
      toast.success("Timeline deleted!");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete timeline"));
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
        title="Timeline"
        subtitle={`Manage experience & education milestones (${timelines.length} total)`}
        action={
          <button
            type="button"
            onClick={openAdd}
            className={ADMIN_PRIMARY_BTN_CLS}
          >
            <Plus size={16} /> Add Milestone
          </button>
        }
      />

      <div className="inline-flex rounded-xl bg-white dark:bg-[#1E293B] p-1 ring-1 ring-slate-200/70 dark:ring-white/5">
        {["all", "experience", "education"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
              activeTab === tab
                ? "bg-blue-600 text-white"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((item) => {
          const isEdu = item.type?.toLowerCase() === "education";
          return (
            <div
              key={item._id}
              className={`${ADMIN_CARD_CLS} p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                    isEdu
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-blue-500/10 text-blue-500"
                  }`}
                >
                  {isEdu ? <GraduationCap size={22} /> : <Briefcase size={22} />}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-base">{item.title}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isEdu
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    {item.position}
                    {item.marks ? ` • ${item.marks}` : ""}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar size={12} />
                    {item.timeline?.from} — {item.timeline?.to || "Present"}
                    {item.location ? ` • ${item.location}` : ""}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 max-w-3xl leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-blue-500 transition"
                >
                  <Edit3 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-center py-12 text-sm text-slate-400">
            No timeline entries found.
          </p>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? "Update Milestone" : "Add Milestone"}
        onClose={() => !saving && setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Type *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputCls}
              >
                <option value="Experience">Experience</option>
                <option value="Education">Education</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Company / Institution *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Role / Degree *</label>
              <input
                required
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Marks / CGPA</label>
              <input
                value={form.marks}
                onChange={(e) => setForm({ ...form, marks: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">From *</label>
              <input
                required
                placeholder="e.g. Jan 2024"
                value={form.from}
                onChange={(e) => setForm({ ...form, from: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">To</label>
              <input
                placeholder="e.g. Present"
                value={form.to}
                onChange={(e) => setForm({ ...form, to: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Technologies</label>
              <input
                value={form.technologies}
                onChange={(e) =>
                  setForm({ ...form, technologies: e.target.value })
                }
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Description *</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className={ADMIN_TEXTAREA_CLS}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Responsibilities</label>
            <textarea
              rows={2}
              value={form.responsibilities}
              onChange={(e) =>
                setForm({ ...form, responsibilities: e.target.value })
              }
              className={ADMIN_TEXTAREA_CLS}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/10">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              {editing ? "Update" : "Add Milestone"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Milestone"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default AdminTimeline;
