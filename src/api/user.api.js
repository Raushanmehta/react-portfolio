import { cachedGet } from "./cache";

export const PROFILE_ENDPOINT = "/user/me/portfolio";

export const getMyProfile = (options) => {
  return cachedGet(PROFILE_ENDPOINT, {
    ttl: 10 * 60 * 1000,
    ...options,
  });
};
