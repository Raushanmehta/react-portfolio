import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Loader2,
  Upload,
  ExternalLink,
} from "lucide-react";
import {
  adminAddArticleAPI,
  adminDeleteArticleAPI,
  adminGetArticleBySlugAPI,
  adminGetArticlesAPI,
  adminUpdateArticleAPI,
} from "../admin.api";
import { getCachedData } from "@/api/cache";
import { ARTICLES_ENDPOINT } from "@/api/article.api";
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
  title: "",
  category: "",
  author: "Raushan Mehta",
  status: "published",
  tags: "",
  excerpt: "",
  content: "",
  metaTitle: "",
  metaDescription: "",
};

const AdminArticles = () => {
  const initialArticles = getCachedData(ARTICLES_ENDPOINT)?.data?.articles;
  const [articles, setArticles] = useState(() => initialArticles || []);
  const [loading, setLoading] = useState(!initialArticles);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    adminGetArticlesAPI()
      .then((res) => setArticles(res?.data?.articles || []))
      .catch(() => toast.error("Failed to fetch articles"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      const matchSearch =
        !q ||
        a.title?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q) ||
        a.author?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [articles, search, statusFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFiles([]);
    setModalOpen(true);
  };

  const openEdit = async (article) => {
    setEditing(article);
    setFiles([]);
    setModalOpen(true);
    setLoadingDetail(true);
    try {
      const res = await adminGetArticleBySlugAPI(article.slug);
      const full = res?.data?.article || article;
      setForm({
        title: full.title || "",
        category: full.category || "",
        author: full.author || "Raushan Mehta",
        status: full.status || "draft",
        tags: Array.isArray(full.tags) ? full.tags.join(", ") : full.tags || "",
        excerpt: full.excerpt || "",
        content: full.content || "",
        metaTitle: full.metaTitle || "",
        metaDescription: full.metaDescription || "",
      });
    } catch {
      toast.error("Failed to load article details");
      setModalOpen(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    files.forEach((f) => fd.append("featuredImages", f));

    setSaving(true);
    try {
      if (editing) {
        const res = await adminUpdateArticleAPI(editing._id, editing.slug, fd);
        const updated = res?.data?.article;
        setArticles((prev) =>
          prev.map((a) => (a._id === editing._id ? { ...a, ...updated } : a))
        );
        toast.success("Article updated!");
      } else {
        const res = await adminAddArticleAPI(fd);
        const created = res?.data?.article;
        if (created) setArticles((prev) => [created, ...prev]);
        toast.success("Article created!");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save article"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteArticleAPI(deleteTarget._id, deleteTarget.slug);
      setArticles((prev) => prev.filter((a) => a._id !== deleteTarget._id));
      toast.success("Article deleted!");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete article"));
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
        title="Articles"
        subtitle={`Write, edit, and publish technical articles (${articles.length} total)`}
        action={
          <button
            type="button"
            onClick={openAdd}
            className={ADMIN_PRIMARY_BTN_CLS}
          >
            <Plus size={16} /> Write Article
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, category..."
            className={`${inputCls} pl-10 bg-white dark:bg-[#1E293B]`}
          />
        </div>
        <div className="inline-flex rounded-xl bg-white dark:bg-[#1E293B] p-1 ring-1 ring-slate-200/70 dark:ring-white/5 w-max">
          {["all", "published", "draft"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? "bg-blue-600 text-white"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className={`${ADMIN_CARD_CLS} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-white/5">
              <tr>
                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Article
                </th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Category
                </th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                  Status
                </th>
                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Date
                </th>
                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filtered.map((article) => (
                <tr key={article._id} className="hover:bg-blue-500/5 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          article.featuredImages?.[0]?.url || "/favicon-icon.svg"
                        }
                        alt={article.title}
                        className="h-11 w-14 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold line-clamp-1">
                          {article.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          By {article.author || "Admin"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {article.category}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        article.status === "published"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {article.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-500 whitespace-nowrap">
                    {article.createdAt
                      ? new Date(article.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <a
                        href={`/article/${article.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-blue-500 transition"
                        title="View article"
                      >
                        <ExternalLink size={15} />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEdit(article)}
                        className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-blue-500 transition"
                        title="Edit article"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(article)}
                        className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition"
                        title="Delete article"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-sm text-slate-400"
                  >
                    No articles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        open={modalOpen}
        title={editing ? "Edit Article" : "Create New Article"}
        subtitle="Content supports HTML markup."
        onClose={() => !saving && setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        {loadingDetail ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="animate-spin text-blue-500" size={28} />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Category *</label>
                <input
                  required
                  placeholder="e.g. React, Java, Backend"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Author</label>
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className={inputCls}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">
                  Tags (comma-separated)
                </label>
                <input
                  placeholder="react, mern, performance"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Featured Image(s)</label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:border-blue-500 transition text-xs text-slate-500">
                <Upload size={18} />
                <span>
                  {files.length > 0
                    ? `${files.length} file(s) selected`
                    : editing
                    ? "Upload new image(s) to replace existing"
                    : "Choose cover image(s)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Excerpt *</label>
              <textarea
                required
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className={ADMIN_TEXTAREA_CLS}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Content (HTML) *</label>
              <textarea
                required
                rows={7}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className={`${ADMIN_TEXTAREA_CLS} font-mono`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Meta Title</label>
                <input
                  value={form.metaTitle}
                  onChange={(e) =>
                    setForm({ ...form, metaTitle: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Meta Description</label>
                <input
                  value={form.metaDescription}
                  onChange={(e) =>
                    setForm({ ...form, metaDescription: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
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
                {editing ? "Update Article" : "Publish Article"}
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Article"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default AdminArticles;
