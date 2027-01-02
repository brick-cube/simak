import "server-only";

import sanitizeHtml from "sanitize-html";

export function sanitizeArticleContent(content: string): string {
  return sanitizeHtml(content, {
    allowedTags: [
      "p", "br", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "strong", "b", "em", "i", "u", "s",
      "ul", "ol", "li", "a", "img", "hr", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
    ],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height"] },
    allowedSchemesByTag: { img: ["https"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true),
    },
  });
}
