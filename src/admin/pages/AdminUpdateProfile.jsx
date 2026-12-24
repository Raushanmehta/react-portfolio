import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  User,
  Globe,
  Linkedin,
  Github,
  Facebook,
  Instagram,
  FileText,
  ChevronRight,
  PenTool,
  Sparkles,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { useAdminAuth } from "../adminAuthStore";
import { adminUpdateProfileAPI } from "../admin.api";
import { getErrorMessage, sanitizeOptionalUrl } from "../admin.utils";

const AdminUpdateProfile = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAdminAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [portfolioURL, setPortfolioURL] = useState("");
  const [linkedInURL, setLinkedInURL] = useState("");
  const [githubURL, setGithubURL] = useState("");
  const [leetcodeURL, setLeetcodeURL] = useState("");
  const [instagramURL, setInstagramURL] = useState("");
  const [facebookURL, setFacebookURL] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [resume, setResume] = useState(null);
  const [resumePreview, setResumePreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
    setAboutMe(user.aboutMe || "");
    setPortfolioURL(sanitizeOptionalUrl(user.portfolioURL));
    setLinkedInURL(sanitizeOptionalUrl(user.linkedInURL));
    setGithubURL(sanitizeOptionalUrl(user.githubURL));
    setLeetcodeURL(sanitizeOptionalUrl(user.leetcodeURL));
    setInstagramURL(sanitizeOptionalUrl(user.instagramURL));
    setFacebookURL(sanitizeOptionalUrl(user.facebookURL));
    setAvatarPreview(user.avatar?.url || "");
    setResumePreview(user.resume?.url || "");
  }, [user]);

  const avatarHandler = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setAvatarPreview(reader.result);
      setAvatar(file);
    };
  };

  const resumeHandler = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setResumePreview(reader.result);
      setResume(file);
    };
  };

  const handleUpdateProfile = async () => {
    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("aboutMe", aboutMe);
    formData.append("portfolioURL", portfolioURL);
    formData.append("linkedInURL", linkedInURL);
    formData.append("githubURL", githubURL);
    formData.append("instagramURL", instagramURL);
    formData.append("leetcodeURL", leetcodeURL);
    formData.append("facebookURL", facebookURL);
    if (avatar instanceof File) formData.append("avatar", avatar);
    if (resume instanceof File) formData.append("resume", resume);

    setLoading(true);
    try {
      const res = await adminUpdateProfileAPI(formData);
      if (res?.data?.user) setUser(res.data.user);
      setAvatar(null);
      setResume(null);
      toast.success(res?.data?.message || "Profile Updated!");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update profile"));
    } finally {
      setLoading(false);
    }
  };

  const fieldCls =
    "w-full bg-slate-50/50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-[0.75rem] px-4 py-3 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all";

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] pb-24">
      {/* HEADER SECTION */}
      <div className="bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-white/5 px-6 lg:px-10 py-8 mb-8">
        <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              Identity Recalibration <PenTool className="text-blue-600 dark:text-blue-400" size={24} />
            </h1>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
              <span>Archives</span> <ChevronRight size={12} /> <span>Account</span>{" "}
              <ChevronRight size={12} /> <span className="text-blue-600 dark:text-blue-400">Recalibration</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/settings/profile")}
            className="h-11 rounded-[0.75rem] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 font-bold text-[10px] uppercase tracking-widest px-6 hover:bg-slate-50 dark:hover:bg-white/5 transition-all w-max"
          >
            Return To Hub
          </button>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          {/* LEFT: CORE IDENTITY FORM */}
          <div className="xl:col-span-8 space-y-8">
            <div className="bg-white dark:bg-[#1E293B] p-8 rounded-2xl border border-slate-200 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-white/5 pb-4">
                <div className="h-8 w-8 bg-blue-600/10 text-blue-600 dark:text-blue-400 rounded-md flex items-center justify-center">
                  <User size={18} />
                </div>
                <h2 className="font-bold uppercase tracking-widest text-[11px] text-slate-400">
                  Core Identity Synthesis
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    Full Legal Name
                  </label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={fieldCls}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    Channel Communication (Email)
                  </label>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={fieldCls}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    Secure Line (Phone)
                  </label>
                  <input
                    type="text"
                    placeholder="+91-0000000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={fieldCls}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    System Biography
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Define your professional identity..."
                    value={aboutMe}
                    onChange={(e) => setAboutMe(e.target.value)}
                    className="w-full bg-slate-50/50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl p-4 text-sm font-medium text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* NETWORK CONNECTIVITY */}
            <div className="bg-white dark:bg-[#1E293B] p-8 rounded-2xl border border-slate-200 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-white/5 pb-4">
                <div className="h-8 w-8 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-md flex items-center justify-center">
                  <Globe size={18} />
                </div>
                <h2 className="font-bold uppercase tracking-widest text-[11px] text-slate-400">
                  Network Connectivity Configuration
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    GitHub Repository
                  </label>
                  <div className="relative">
                    <Github size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="https://github.com/..."
                      value={githubURL}
                      onChange={(e) => setGithubURL(e.target.value)}
                      className={`${fieldCls} pl-9`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    LinkedIn Network
                  </label>
                  <div className="relative">
                    <Linkedin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="https://linkedin.com/..."
                      value={linkedInURL}
                      onChange={(e) => setLinkedInURL(e.target.value)}
                      className={`${fieldCls} pl-9`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    Operational Portfolio
                  </label>
                  <div className="relative">
                    <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="https://portfolio.com"
                      value={portfolioURL}
                      onChange={(e) => setPortfolioURL(e.target.value)}
                      className={`${fieldCls} pl-9`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    System Leetcode
                  </label>
                  <input
                    type="text"
                    placeholder="https://leetcode.com/..."
                    value={leetcodeURL}
                    onChange={(e) => setLeetcodeURL(e.target.value)}
                    className={fieldCls}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    Instagram Node
                  </label>
                  <div className="relative">
                    <Instagram size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="https://instagram.com/..."
                      value={instagramURL}
                      onChange={(e) => setInstagramURL(e.target.value)}
                      className={`${fieldCls} pl-9`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                    Facebook Node
                  </label>
                  <div className="relative">
                    <Facebook size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="https://facebook.com/..."
                      value={facebookURL}
                      onChange={(e) => setFacebookURL(e.target.value)}
                      className={`${fieldCls} pl-9`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: ASSET MANAGEMENT & ACTIONS */}
          <div className="xl:col-span-4 space-y-8">
            <div className="xl:sticky xl:top-24 space-y-8">
              {/* AVATAR REGISTRY */}
              <div className="rounded-2xl shadow-2xl dark:shadow-none bg-white dark:bg-[#1E293B] shadow-slate-200/50 overflow-hidden p-2 border border-slate-200 dark:border-white/5 group">
                <div className="bg-slate-50/50 dark:bg-white/5 rounded-2xl p-8 border-2 border-dashed border-slate-200 dark:border-white/10 hover:border-blue-500 transition-all flex flex-col items-center justify-center min-h-[250px]">
                  <label className="w-full flex flex-col items-center cursor-pointer">
                    <input type="file" accept="image/*" onChange={avatarHandler} className="hidden" />
                    <div className="relative mb-6">
                      <div className="h-28 w-28 rounded-2xl p-1 bg-gradient-to-tr from-blue-600 to-indigo-400 shadow-xl overflow-hidden group-hover:scale-105 transition-transform duration-500">
                        <img
                          src={avatarPreview || "/favicon-icon.svg"}
                          alt="avatar"
                          className="h-full w-full object-cover rounded-2xl ring-4 ring-white dark:ring-white/10"
                        />
                      </div>
                      <div className="absolute -bottom-2 -right-2 h-8 w-8 bg-blue-600 text-white rounded-[0.75rem] flex items-center justify-center shadow-lg border-2 border-white dark:border-[#1E293B]">
                        <ImageIcon size={14} />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] font-bold text-slate-900 dark:text-white uppercase tracking-widest">
                        Update Identity Image
                      </p>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tighter mt-1">
                        PNG, JPG Registry
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* RESUME ASSET REGISTRY */}
              <div className="rounded-2xl shadow-2xl dark:shadow-none bg-white dark:bg-[#1E293B] shadow-slate-200/50 overflow-hidden p-2 border border-slate-200 dark:border-white/5 group">
                <div className="bg-slate-50/50 dark:bg-white/5 rounded-2xl p-8 border-2 border-dashed border-slate-200 dark:border-white/10 hover:border-blue-500 transition-all flex flex-col items-center justify-center min-h-[150px]">
                  <label className="w-full flex flex-col items-center cursor-pointer">
                    <input type="file" accept="image/*,.pdf" onChange={resumeHandler} className="hidden" />
                    <div className="h-12 w-12 bg-white dark:bg-white/10 shadow-md dark:shadow-none rounded-[0.75rem] flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-all duration-500 mb-4">
                      <FileText size={24} />
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] font-bold text-slate-900 dark:text-white uppercase tracking-widest">
                        {resumePreview ? "Resume Asset Linked" : "Structural Resume Asset"}
                      </p>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tighter mt-1">
                        Execute PDF/Image Synthesis
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* ACTION HUB */}
              <div className="bg-[#0F172A] p-8 rounded-2xl shadow-2xl space-y-8 ring-1 ring-white/10">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                  <Sparkles className="text-blue-400" size={18} />
                  <h2 className="font-bold uppercase tracking-widest text-[11px] text-white/40">
                    Transmission Engine
                  </h2>
                </div>

                <div className="space-y-4">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleUpdateProfile}
                    className="w-full h-16 bg-blue-600 hover:bg-white hover:text-black text-white font-bold uppercase tracking-[0.2em] text-xs rounded-2xl shadow-xl shadow-blue-600/20 transition-all inline-flex items-center justify-center gap-3 disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" /> Synchronizing Identity
                      </>
                    ) : (
                      <>
                        Commit Changes <PenTool size={16} />
                      </>
                    )}
                  </button>
                  <p className="text-center text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                    Committing changes will broadcast
                    <br />
                    across all identity nodes globally.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUpdateProfile;
