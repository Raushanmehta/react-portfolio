import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import {
  Mail,
  MailOpen,
  Trash2,
  Search,
  CheckCheck,
  Reply,
} from "lucide-react";
import {
  adminDeleteMessageAPI,
  adminGetMessagesAPI,
  adminMarkMessageReadAPI,
} from "../admin.api";
import { ConfirmDeleteModal } from "../components/AdminModal";
import AdminPageHeader from "../components/AdminPageHeader";
import { ADMIN_CARD_CLS, getErrorMessage, reverseCopy } from "../admin.utils";
import Loader from "@/components/loader/Loader";

const AdminMessages = () => {
  const { setUnreadCount } = useOutletContext() || {};
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const syncUnread = useCallback(
    (list) => {
      setUnreadCount?.(list.filter((m) => !m.isRead).length);
    },
    [setUnreadCount]
  );

  useEffect(() => {
    adminGetMessagesAPI()
      .then((res) => {
        const list = reverseCopy(res?.data?.messages);
        setMessages(list);
        syncUnread(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .catch(() => toast.error("Failed to fetch messages"))
      .finally(() => setLoading(false));
  }, [syncUnread]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      const matchFilter =
        filter === "all" ||
        (filter === "unread" && !m.isRead) ||
        (filter === "read" && m.isRead);
      const matchSearch =
        !q ||
        m.senderName?.toLowerCase().includes(q) ||
        m.subject?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.message?.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
  }, [messages, filter, search]);

  const handleMarkRead = async (msg) => {
    if (!msg || msg.isRead) return;
    try {
      await adminMarkMessageReadAPI(msg._id);
      setMessages((prev) => {
        const next = prev.map((m) =>
          m._id === msg._id ? { ...m, isRead: true } : m
        );
        syncUnread(next);
        return next;
      });
      setSelected((prev) =>
        prev && prev._id === msg._id ? { ...prev, isRead: true } : prev
      );
      toast.success("Marked as read");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to mark message as read"));
    }
  };

  const handleSelect = (msg) => {
    setSelected(msg);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeleteMessageAPI(deleteTarget._id);
      setMessages((prev) => {
        const next = prev.filter((m) => m._id !== deleteTarget._id);
        syncUnread(next);
        if (selected?._id === deleteTarget._id) {
          setSelected(next[0] || null);
        }
        return next;
      });
      toast.success("Message deleted");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete message"));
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
        title="Messages Inbox"
        subtitle={`${messages.filter((m) => !m.isRead).length} unread of ${messages.length} inquiries`}
      />

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, subject, email..."
            className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E293B] text-sm outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
        <div className="inline-flex rounded-xl bg-white dark:bg-[#1E293B] p-1 ring-1 ring-slate-200/70 dark:ring-white/5 w-max">
          {["all", "unread", "read"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                filter === tab
                  ? "bg-blue-600 text-white"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* LIST */}
        <div className={`lg:col-span-2 ${ADMIN_CARD_CLS} overflow-hidden max-h-[65vh] overflow-y-auto no-scrollbar divide-y divide-slate-100 dark:divide-white/5`}>
          {filtered.map((msg) => {
            const isSelected = selected?._id === msg._id;
            return (
              <button
                key={msg._id}
                type="button"
                onClick={() => handleSelect(msg)}
                className={`w-full text-left p-4 transition flex items-start gap-3 ${
                  isSelected
                    ? "bg-blue-600/10"
                    : "hover:bg-slate-50 dark:hover:bg-white/5"
                }`}
              >
                <div
                  className={`mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                    msg.isRead
                      ? "bg-slate-100 dark:bg-white/5 text-slate-400"
                      : "bg-blue-500/15 text-blue-500"
                  }`}
                >
                  {msg.isRead ? <MailOpen size={15} /> : <Mail size={15} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`text-sm truncate ${
                        msg.isRead ? "font-medium" : "font-bold"
                      }`}
                    >
                      {msg.senderName}
                    </p>
                    {!msg.isRead && (
                      <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                    {msg.subject}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {msg.message}
                  </p>
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-12 text-center text-sm text-slate-400">
              No messages found.
            </p>
          )}
        </div>

        {/* DETAIL */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 p-6 flex flex-col min-h-[320px]">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-white/5">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold">{selected.subject}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    From{" "}
                    <span className="font-semibold text-slate-800 dark:text-white">
                      {selected.senderName}
                    </span>{" "}
                    &lt;{selected.email}&gt;
                  </p>
                  {selected.createdAt && (
                    <p className="text-[11px] text-slate-400">
                      {new Date(selected.createdAt).toLocaleString("en-IN")}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!selected.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(selected)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition"
                    >
                      <CheckCheck size={14} /> Mark Read
                    </button>
                  )}
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(
                      selected.subject || ""
                    )}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white transition"
                  >
                    <Reply size={14} /> Reply
                  </a>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="py-6 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed flex-1">
                {selected.message}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
              <MailOpen size={36} className="opacity-40" />
              <p className="text-sm">Select a message to read</p>
            </div>
          )}
        </div>
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Message"
        description={`Delete inquiry from "${deleteTarget?.senderName}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default AdminMessages;
