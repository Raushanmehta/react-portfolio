import { cachedGet } from "./cache";

export const ARTICLES_ENDPOINT = "/articles/getall";
export const getArticleEndpoint = (slug) => `/articles/${slug}`;

export const getAllArticles = (options) => {
  return cachedGet(ARTICLES_ENDPOINT, {
    ttl: 10 * 60 * 1000,
    ...options,
  });
};

export const getArticleBySlug = (slug, options) => {
  return cachedGet(getArticleEndpoint(slug), {
    ttl: 10 * 60 * 1000,
    ...options,
  });
};
