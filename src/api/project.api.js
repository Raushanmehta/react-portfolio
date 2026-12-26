import { cachedGet, getCachedData } from "./cache";

export const PROJECTS_ENDPOINT = "/project/getall";
export const getProjectEndpoint = (id) => `/project/get/${id}`;

export const getAllProjects = (options) => {
  return cachedGet(PROJECTS_ENDPOINT, {
    ttl: 10 * 60 * 1000,
    ...options,
  });
};

export const getProject = async (id, options) => {
  try {
    const res = await cachedGet(getProjectEndpoint(id), {
      ttl: 10 * 60 * 1000,
      ...options,
    });
    if (res?.data?.project) {
      return res;
    }
  } catch {
    // Fallback to cached/live project list below if /project/get/:id fails
  }

  // Try cached list first for instant load
  const cachedList = getCachedData(PROJECTS_ENDPOINT)?.data?.projects;
  const cachedMatch = cachedList?.find((p) => String(p._id) === String(id));
  if (cachedMatch) {
    return { data: { success: true, project: cachedMatch }, fromCache: true };
  }

  // Otherwise fetch full project list and match by ID
  const listRes = await getAllProjects(options);
  const project = listRes?.data?.projects?.find(
    (p) => String(p._id) === String(id)
  );
  if (!project) {
    const err = new Error("Project not found");
    err.response = { status: 404, data: { message: "Project not found" } };
    throw err;
  }

  return { data: { success: true, project } };
};
