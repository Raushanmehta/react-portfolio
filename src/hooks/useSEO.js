import { useEffect } from "react";

const SITE_URL = "https://raushanmehta.in";
const DEFAULT_TITLE = "Raushan Mehta | Full Stack Engineer | Software Engineer";
const DEFAULT_DESCRIPTION =
  "Raushan Mehta is a Full Stack Engineer and Software Engineer specializing in React.js, Next.js, Node.js, Express.js, Java, Spring Boot, REST APIs, MySQL, PostgreSQL, MongoDB, and scalable web application development.";
const DEFAULT_IMAGE = `${SITE_URL}/favicon-icon.svg`;
const DEFAULT_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

const upsertMeta = (selector, attr, key, content) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const upsertCanonical = (url) => {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
};

const upsertJsonLd = (data) => {
  const existing = document.head.querySelector(
    'script[type="application/ld+json"][data-seo-dynamic="true"]'
  );
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing || document.createElement("script");
  script.type = "application/ld+json";
  script.setAttribute("data-seo-dynamic", "true");
  script.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(script);
  }
};

/**
 * Dynamic per-page SEO manager for React SPA routes.
 * Updates title, meta description, robots, canonical URL, Open Graph, Twitter Card,
 * and optional route-specific JSON-LD structured data.
 */
export function useSEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_IMAGE,
  type = "website",
  robots = DEFAULT_ROBOTS,
  jsonLd = null,
} = {}) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${SITE_URL}${cleanPath}`;
    const safeDesc = description || DEFAULT_DESCRIPTION;
    const safeImage = image || DEFAULT_IMAGE;

    document.title = title;

    upsertMeta('meta[name="title"]', "name", "title", title);
    upsertMeta('meta[name="description"]', "name", "description", safeDesc);
    upsertMeta('meta[name="robots"]', "name", "robots", robots);
    upsertMeta('meta[name="googlebot"]', "name", "googlebot", robots);
    upsertCanonical(canonicalUrl);

    // Open Graph
    upsertMeta('meta[property="og:type"]', "property", "og:type", type);
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      safeDesc
    );
    upsertMeta('meta[property="og:image"]', "property", "og:image", safeImage);

    // Twitter / X
    upsertMeta('meta[name="twitter:url"]', "name", "twitter:url", canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    upsertMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      safeDesc
    );
    upsertMeta(
      'meta[name="twitter:image"]',
      "name",
      "twitter:image",
      safeImage
    );

    upsertJsonLd(jsonLdString ? JSON.parse(jsonLdString) : null);

    return () => {
      upsertJsonLd(null);
    };
  }, [title, description, path, image, type, robots, jsonLdString]);
}

export { SITE_URL };
