import { cachedGet } from "./cache";

export const PROJECTS_ENDPOINT = "/project/getall";
export const getProjectEndpoint = (id) => `/project/get/${id}`;

export const getAllProjects = (options) => {
  return cachedGet(PROJECTS_ENDPOINT, {
    ttl: 10 * 60 * 1000,
    ...options,
  });
};

export const getProject = (id, options) => {
  return cachedGet(getProjectEndpoint(id), {
    ttl: 10 * 60 * 1000,
    ...options,
  });
};
