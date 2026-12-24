const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "hr",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "sub",
  "sup",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "div",
  "span",
]);

const DROP_WITH_CONTENT = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
  "link",
  "meta",
  "base",
  "noscript",
  "template",
]);

const ALLOWED_ATTRS = new Set([
  "href",
  "src",
  "alt",
  "title",
  "target",
  "rel",
  "class",
  "colspan",
  "rowspan",
  "loading",
  "decoding",
]);

/**
 * Validates that a URL uses a safe scheme (http, https, mailto, or relative path).
 * Blocks javascript:, vbscript:, data:, and other dangerous URI schemes.
 */
export const safeUrl = (rawUrl, fallback = "#") => {
  if (typeof rawUrl !== "string") return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;

  // Allow relative URLs and in-page anchors
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../") ||
    trimmed.startsWith("#")
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed, "https://example.com");
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:"
    ) {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
};

/**
 * Strict allowlist HTML sanitizer using DOMParser to mitigate Stored XSS
 * when rendering HTML article content via dangerouslySetInnerHTML.
 */
export const sanitizeHtml = (dirtyHtml) => {
  if (typeof dirtyHtml !== "string" || !dirtyHtml) return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return "";
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(dirtyHtml, "text/html");

  const sanitizeNode = (node) => {
    const children = Array.from(node.childNodes);

    for (const child of children) {
      if (child.nodeType === 8) {
        // Remove HTML comments
        child.remove();
        continue;
      }

      if (child.nodeType !== 1) continue; // Keep text nodes

      const tag = child.tagName.toLowerCase();

      if (DROP_WITH_CONTENT.has(tag)) {
        child.remove();
        continue;
      }

      if (!ALLOWED_TAGS.has(tag)) {
        // Unwrap disallowed tag but keep sanitized children
        sanitizeNode(child);
        const parent = child.parentNode;
        while (child.firstChild) {
          parent.insertBefore(child.firstChild, child);
        }
        child.remove();
        continue;
      }

      // Clean attributes
      const attrs = Array.from(child.attributes);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (name.startsWith("on") || !ALLOWED_ATTRS.has(name)) {
          child.removeAttribute(attr.name);
          continue;
        }
        if (name === "href" || name === "src") {
          const cleaned = safeUrl(attr.value, "");
          if (!cleaned) {
            child.removeAttribute(attr.name);
          } else {
            child.setAttribute(attr.name, cleaned);
          }
        }
      }

      if (tag === "a" && child.getAttribute("target") === "_blank") {
        child.setAttribute("rel", "noopener noreferrer");
      }

      if (tag === "img") {
        child.setAttribute("loading", "lazy");
        child.setAttribute("decoding", "async");
      }

      sanitizeNode(child);
    }
  };

  sanitizeNode(doc.body);
  return doc.body.innerHTML;
};
