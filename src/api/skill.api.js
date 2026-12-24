import { cachedGet } from "./cache";

export const SKILLS_ENDPOINT = "/skill/getall";

export const getAllSkills = (options) => {
  return cachedGet(SKILLS_ENDPOINT, {
    ttl: 15 * 60 * 1000,
    ...options,
  });
};
