import { cachedGet } from "./cache";

export const TIMELINES_ENDPOINT = "/timeline/getall";

export const getAllTimelines = (options) => {
  return cachedGet(TIMELINES_ENDPOINT, {
    ttl: 15 * 60 * 1000,
    ...options,
  });
};
