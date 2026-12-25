import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Edit3, Trash2, Upload, Loader2 } from "lucide-react";
import {
  adminAddSkillAPI,
  adminDeleteSkillAPI,
  adminGetSkillsAPI,
  adminUpdateSkillAPI,
} from "../admin.api";
import { getCachedData } from "@/api/cache";
import { SKILLS_ENDPOINT } from "@/api/skill.api";
import { AdminModal, ConfirmDeleteModal } from "../components/AdminModal";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  ADMIN_CARD_CLS,
  ADMIN_INPUT_CLS as inputCls,
  ADMIN_PRIMARY_BTN_CLS,
  getErrorMessage,
} from "../admin.utils";
import Loader from "@/components/loader/Loader";

const AdminSkills = () => {
  const initialSkills = getCachedData(SKILLS_ENDPOINT)?.data?.skills;
  const [skills, setSkills] = useState(() => initialSkills || []);
  const [loading, setLoading] = useState(!initialSkills);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState("");
  const [proficiency, setProficiency] = useState(80);
  const [svgFile, setSvgFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    adminGetSkillsAPI()
      .then((res) => setSkills(res?.data?.skills || []))
      .catch(() => toast.error("Failed to fetch skills"))
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setProficiency(80);
    setSvgFile(null);
    setPreview("");
    setModalOpen(true);
  };

  const openEdit = (skill) => {
    setEditing(skill);
    setTitle(skill.title || "");
    setProficiency(Number(skill.proficiency) || 50);
    setSvgFile(null);
    setPreview(skill.svg?.url || "");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing && !svgFile) {
      toast.error("Skill icon / SVG is required");
      return;
    }

    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("proficiency", String(proficiency));
    if (svgFile) fd.append("svg", svgFile);

    setSaving(true);
    try {
      if (editing) {
        const res = await adminUpdateSkillAPI(editing._id, fd);
        const updated = res?.data?.skill;
        setSkills((prev) =>
          prev.map((s) => (s._id === editing._id ? updated || s : s))
        );
        toast.success("Skill updated!");
      } else {
        const res = await adminAddSkillAPI(fd);
        const created = res?.data?.skill;
        if (created) setSkills((prev) => [...prev, created]);
        toast.success("Skill added!");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save skill"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteSkillAPI(deleteTarget._id);
      setSkills((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      toast.success("Skill deleted!");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete skill"));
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
        title="Skills"
        subtitle={`Manage your technical matrix (${skills.length} skills)`}
        action={
          <button
            type="button"
            onClick={openAdd}
            className={ADMIN_PRIMARY_BTN_CLS}
          >
            <Plus size={16} /> Add Skill
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {skills.map((skill) => (
          <div
            key={skill._id}
            className={`${ADMIN_CARD_CLS} p-5 flex flex-col gap-4`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 p-2.5 flex items-center justify-center shrink-0">
                  <img
                    src={skill.svg?.url}
                    alt={skill.title}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm truncate">{skill.title}</h3>
                  <p className="text-xs text-slate-400">{skill.proficiency}%</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(skill)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 transition"
                >
                  <Edit3 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(skill)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                style={{
                  width: `${Math.min(100, Number(skill.proficiency) || 0)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? "Update Skill" : "Add New Skill"}
        onClose={() => !saving && setModalOpen(false)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <label className="flex items-center gap-4 p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-blue-500 transition">
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="h-12 w-12 object-contain rounded-lg bg-slate-100 dark:bg-slate-800 p-1.5"
              />
            ) : (
              <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Upload size={18} />
              </div>
            )}
            <div className="text-xs text-slate-500">
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Upload Icon / SVG {!editing && "*"}
              </p>
              <p>SVG, PNG or WEBP</p>
            </div>
            <input
              type="file"
              accept="image/*,.svg"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setSvgFile(file);
                setPreview(URL.createObjectURL(file));
              }}
              className="hidden"
            />
          </label>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Skill Name *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. React.js"
              className={inputCls}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <label>Proficiency</label>
              <span className="text-blue-500">{proficiency}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              value={proficiency}
              onChange={(e) => setProficiency(Number(e.target.value))}
              className="w-full accent-blue-600"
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
              {editing ? "Update" : "Add Skill"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default AdminSkills;
