import api from "@/api/axios";
import { invalidateCache } from "@/api/cache";
import { PROFILE_ENDPOINT } from "@/api/user.api";
import { PROJECTS_ENDPOINT, getProjectEndpoint } from "@/api/project.api";
import { SKILLS_ENDPOINT } from "@/api/skill.api";
import { TIMELINES_ENDPOINT } from "@/api/timeline.api";
import { ARTICLES_ENDPOINT, getArticleEndpoint } from "@/api/article.api";
import { APPLICATION_ENDPOINT } from "@/api/application.api";

const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

// ================= AUTH =================
export const adminLoginAPI = (email, password) =>
  api.post("/user/login", { email, password });

export const adminLogoutAPI = () => api.get("/user/logout");

export const adminGetMeAPI = () => api.get("/user/me");

export const adminForgotPasswordAPI = (email) =>
  api.post("/user/password/forgot", { email });

export const adminUpdateProfileAPI = async (formData) => {
  const res = await api.put("/user/update/me", formData, MULTIPART);
  invalidateCache(PROFILE_ENDPOINT);
  return res;
};

export const adminUpdatePasswordAPI = (payload) =>
  api.put("/user/update/password", payload);

// ================= PROJECTS =================
export const adminGetProjectsAPI = () => api.get(PROJECTS_ENDPOINT);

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
export const adminGetSkillsAPI = () => api.get(SKILLS_ENDPOINT);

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
export const adminGetTimelinesAPI = () => api.get(TIMELINES_ENDPOINT);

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
export const adminGetArticlesAPI = () => api.get(ARTICLES_ENDPOINT);

export const adminGetArticleBySlugAPI = (slug) =>
  api.get(getArticleEndpoint(slug));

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
export const adminGetApplicationsAPI = () => api.get(APPLICATION_ENDPOINT);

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

// ================= MESSAGES =================
export const adminGetMessagesAPI = () => api.get("/message/getall");

export const adminMarkMessageReadAPI = (id) =>
  api.patch(`/message/read/${id}`);

export const adminDeleteMessageAPI = (id) =>
  api.delete(`/message/delete/${id}`);
