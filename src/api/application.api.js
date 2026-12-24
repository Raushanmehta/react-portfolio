import { cachedGet } from "./cache";

export const APPLICATION_ENDPOINT = "/softwareapplication/getall";

export const getAllApplications = (options) => {
  return cachedGet(APPLICATION_ENDPOINT, {
    ttl: 15 * 60 * 1000,
    ...options,
  });
};
