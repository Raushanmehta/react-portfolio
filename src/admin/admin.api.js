import api from "@/api/axios";
import { cachedGet, invalidateCache } from "@/api/cache";
import { PROFILE_ENDPOINT } from "@/api/user.api";
import { PROJECTS_ENDPOINT, getProjectEndpoint } from "@/api/project.api";
import { SKILLS_ENDPOINT } from "@/api/skill.api";
import { TIMELINES_ENDPOINT } from "@/api/timeline.api";
import { ARTICLES_ENDPOINT, getArticleEndpoint } from "@/api/article.api";
import { APPLICATION_ENDPOINT } from "@/api/application.api";

export const MESSAGES_ENDPOINT = "/message/getall";
export const VISITS_STATS_ENDPOINT = "/visits/stats";
const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

// ================= AUTH =================
export const adminLoginAPI = (email, password) =>
  api.post("/user/login", { email, password });

export const adminLogoutAPI = async () => {
  try {
    return await api.get("/user/logout");
  } finally {
    invalidateCache(MESSAGES_ENDPOINT);
    invalidateCache(VISITS_STATS_ENDPOINT);
  }
};

export const adminGetMeAPI = () => api.get("/user/me");

export const adminForgotPasswordAPI = (email) =>
  api.post("/user/password/forgot", { email });

export const adminResetPasswordAPI = (token, password, confirmPassword) =>
  api.put(`/user/password/reset/${token}`, { password, confirmPassword });

export const adminUpdateProfileAPI = async (formData) => {
  const res = await api.put("/user/update/me", formData, MULTIPART);
  invalidateCache(PROFILE_ENDPOINT);
  return res;
};

export const adminUpdatePasswordAPI = (payload) =>
  api.put("/user/update/password", payload);

// ================= PROJECTS =================
export const adminGetProjectsAPI = (options) =>
  cachedGet(PROJECTS_ENDPOINT, options);

export const adminAddProjectAPI = async (formData) => {
  const res = await api.post("/project/add", formData, MULTIPART);
  invalidateCache(PROJECTS_ENDPOINT);
  return res;
};

export const adminUpdateProjectAPI = async (id, formData) => {
  const res = await api.put(`/project/update/${id}`, formData, MULTIPART);
  invalidateCache(PROJECTS_ENDPOINT);
  invalidateCache(getProjectEndpoint(id));
  return res;
};

export const adminDeleteProjectAPI = async (id) => {
  const res = await api.delete(`/project/delete/${id}`);
  invalidateCache(PROJECTS_ENDPOINT);
  invalidateCache(getProjectEndpoint(id));
  return res;
};

// ================= SKILLS =================
export const adminGetSkillsAPI = (options) =>
  cachedGet(SKILLS_ENDPOINT, options);

export const adminAddSkillAPI = async (formData) => {
  const res = await api.post("/skill/add", formData, MULTIPART);
  invalidateCache(SKILLS_ENDPOINT);
  return res;
};

export const adminUpdateSkillAPI = async (id, formData) => {
  const res = await api.put(`/skill/update/${id}`, formData, MULTIPART);
  invalidateCache(SKILLS_ENDPOINT);
  return res;
};

export const adminDeleteSkillAPI = async (id) => {
  const res = await api.delete(`/skill/delete/${id}`);
  invalidateCache(SKILLS_ENDPOINT);
  return res;
};

// ================= TIMELINES =================
export const adminGetTimelinesAPI = (options) =>
  cachedGet(TIMELINES_ENDPOINT, options);

export const adminAddTimelineAPI = async (payload) => {
  const res = await api.post("/timeline/add", payload);
  invalidateCache(TIMELINES_ENDPOINT);
  return res;
};

export const adminUpdateTimelineAPI = async (id, payload) => {
  const res = await api.put(`/timeline/${id}`, payload);
  invalidateCache(TIMELINES_ENDPOINT);
  return res;
};

export const adminDeleteTimelineAPI = async (id) => {
  const res = await api.delete(`/timeline/delete/${id}`);
  invalidateCache(TIMELINES_ENDPOINT);
  return res;
};

// ================= ARTICLES =================
export const adminGetArticlesAPI = (options) =>
  cachedGet(ARTICLES_ENDPOINT, options);

export const adminGetArticleBySlugAPI = (slug, options) =>
  cachedGet(getArticleEndpoint(slug), options);

export const adminAddArticleAPI = async (formData) => {
  const res = await api.post("/articles/create", formData, MULTIPART);
  invalidateCache(ARTICLES_ENDPOINT);
  return res;
};

export const adminUpdateArticleAPI = async (id, slug, formData) => {
  const res = await api.put(`/articles/${id}`, formData, MULTIPART);
  invalidateCache(ARTICLES_ENDPOINT);
  if (slug) invalidateCache(getArticleEndpoint(slug));
  const newSlug = res?.data?.article?.slug;
  if (newSlug) invalidateCache(getArticleEndpoint(newSlug));
  return res;
};

export const adminDeleteArticleAPI = async (id, slug) => {
  const res = await api.delete(`/articles/${id}`);
  invalidateCache(ARTICLES_ENDPOINT);
  if (slug) invalidateCache(getArticleEndpoint(slug));
  return res;
};

// ================= APPLICATIONS =================
export const adminGetApplicationsAPI = (options) =>
  cachedGet(APPLICATION_ENDPOINT, options);

export const adminAddApplicationAPI = async (formData) => {
  const res = await api.post("/softwareapplication/add", formData, MULTIPART);
  invalidateCache(APPLICATION_ENDPOINT);
  return res;
};

export const adminDeleteApplicationAPI = async (id) => {
  const res = await api.delete(`/softwareapplication/delete/${id}`);
  invalidateCache(APPLICATION_ENDPOINT);
  return res;
};

// ================= SITE VISITS (RAM-only cache; cleared on logout) =================
export const adminGetVisitStatsAPI = (options) =>
  cachedGet(VISITS_STATS_ENDPOINT, {
    ttl: 60 * 1000,
    maxAge: 5 * 60 * 1000,
    persist: false,
    ...options,
  });

// ================= MESSAGES (RAM-only cache for privacy; cleared on logout) =================
export const adminGetMessagesAPI = (options) =>
  cachedGet(MESSAGES_ENDPOINT, {
    ttl: 2 * 60 * 1000,
    maxAge: 10 * 60 * 1000,
    persist: false,
    ...options,
  });

export const adminMarkMessageReadAPI = async (id) => {
  const res = await api.patch(`/message/read/${id}`);
  invalidateCache(MESSAGES_ENDPOINT);
  return res;
};

export const adminDeleteMessageAPI = async (id) => {
  const res = await api.delete(`/message/delete/${id}`);
  invalidateCache(MESSAGES_ENDPOINT);
  return res;
};
