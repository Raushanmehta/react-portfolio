import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Upload, Loader2 } from "lucide-react";
import {
  adminAddApplicationAPI,
  adminDeleteApplicationAPI,
  adminGetApplicationsAPI,
} from "../admin.api";
import { getCachedData } from "@/api/cache";
import { APPLICATION_ENDPOINT } from "@/api/application.api";
import { AdminModal, ConfirmDeleteModal } from "../components/AdminModal";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  ADMIN_CARD_CLS,
  ADMIN_INPUT_CLS,
  ADMIN_PRIMARY_BTN_CLS,
  getErrorMessage,
} from "../admin.utils";
import Loader from "@/components/loader/Loader";

const AdminApplications = () => {
  const initialApps = getCachedData(APPLICATION_ENDPOINT)?.data?.softwareApplications;
  const [applications, setApplications] = useState(() => initialApps || []);
  const [loading, setLoading] = useState(!initialApps);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [svgFile, setSvgFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    adminGetApplicationsAPI()
      .then((res) => setApplications(res?.data?.softwareApplications || []))
      .catch(() => toast.error("Failed to fetch applications"))
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => {
    setName("");
    setSvgFile(null);
    setPreview("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!svgFile) {
      toast.error("Application icon / SVG is required");
      return;
    }

    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("svg", svgFile);

    setSaving(true);
    try {
      const res = await adminAddApplicationAPI(fd);
      const created = res?.data?.softwareApplication;
      if (created) setApplications((prev) => [...prev, created]);
      toast.success("Application added!");
      setModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to add application"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteApplicationAPI(deleteTarget._id);
      setApplications((prev) => prev.filter((a) => a._id !== deleteTarget._id));
      toast.success("Application deleted!");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete application"));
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
        title="Applications"
        subtitle={`Tools & software shown in your About section (${applications.length})`}
        action={
          <button
            type="button"
            onClick={openAdd}
            className={ADMIN_PRIMARY_BTN_CLS}
          >
            <Plus size={16} /> Add Application
          </button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
        {applications.map((app) => (
          <div
            key={app._id}
            className={`group relative ${ADMIN_CARD_CLS} p-5 flex flex-col items-center gap-3 hover:shadow-md transition`}
          >
            <button
              type="button"
              onClick={() => setDeleteTarget(app)}
              aria-label={`Delete ${app.name}`}
              className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
            >
              <Trash2 size={14} />
            </button>
            <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-white/5 p-3 flex items-center justify-center">
              <img
                src={app.svg?.url}
                alt={app.name}
                className="h-full w-full object-contain"
              />
            </div>
            <p className="text-xs font-semibold text-center truncate w-full">
              {app.name}
            </p>
          </div>
        ))}
      </div>

      <AdminModal
        open={modalOpen}
        title="Add Application / Tool"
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
                Upload Icon / SVG *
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
            <label className="text-xs font-semibold">Application Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. VS Code, Docker, Figma"
              className={ADMIN_INPUT_CLS}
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
              Add Tool
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Application"
        description={`Are you sure you want to remove "${deleteTarget?.name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default AdminApplications;
