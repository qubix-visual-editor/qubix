const ALLOWED_TAGS = new Set([
  "P",
  "H1",
  "H2",
  "H3",
  "BR",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "A",
  "SPAN",
  "UL",
  "OL",
  "LI",
  "TABLE",
  "THEAD",
  "TBODY",
  "TFOOT",
  "TR",
  "TH",
  "TD",
  "CAPTION",
]);
/** Drop entirely (do not unwrap text). */
const VOID_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "LINK",
  "META",
  "BASE",
  "FORM",
  "INPUT",
  "BUTTON",
  "TEXTAREA",
  "SELECT",
]);
const SAFE_HREF = /^(https?:|mailto:|modal:\/\/|action:\/\/)/i;
/** Safe TipTap Color values only (hex / rgb / rgba). */
const SAFE_COLOR =
  /^(#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/i;

function isSafeHref(href: string): boolean {
  const trimmed = href.trim();

  if (!trimmed) {
    return false;
  }

  const lower = trimmed.toLowerCase();

  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return false;
  }

  return SAFE_HREF.test(trimmed);
}

function extractSafeColor(style: string | null): string | null {
  if (!style) {
    return null;
  }

  for (const declaration of style.split(";")) {
    const colon = declaration.indexOf(":");

    if (colon < 0) {
      continue;
    }

    const property = declaration.slice(0, colon).trim().toLowerCase();

    if (property !== "color") {
      continue;
    }

    const value = declaration.slice(colon + 1).trim();

    if (SAFE_COLOR.test(value)) {
      return value;
    }
  }

  return null;
}

function sanitizeChildren(source: ParentNode, doc: Document): DocumentFragment {
  const out = doc.createDocumentFragment();

  for (const child of Array.from(source.childNodes)) {
    const cleaned = sanitizeNode(child, doc);

    if (cleaned) {
      out.appendChild(cleaned);
    }
  }

  return out;
}

function sanitizeNode(node: Node, doc: Document): Node | null {
  if (node.nodeType === 3) {
    return doc.createTextNode(node.textContent ?? "");
  }

  if (node.nodeType !== 1) {
    return null;
  }

  const el = node as Element;
  const tag = el.tagName;

  if (VOID_TAGS.has(tag)) {
    return null;
  }

  if (!ALLOWED_TAGS.has(tag)) {
    return sanitizeChildren(el, doc);
  }

  if (tag === "BR") {
    return doc.createElement("br");
  }

  if (tag === "A") {
    const href = el.getAttribute("href");

    if (!href || !isSafeHref(href)) {
      return sanitizeChildren(el, doc);
    }

    const out = doc.createElement("a");

    out.setAttribute("href", href.trim());

    const target = el.getAttribute("target");

    if (target === "_blank") {
      out.setAttribute("target", "_blank");
      out.setAttribute("rel", "noopener noreferrer");
    } else if (target === "_self") {
      out.setAttribute("target", "_self");
    }

    out.appendChild(sanitizeChildren(el, doc));

    return out;
  }

  if (tag === "SPAN") {
    const color = extractSafeColor(el.getAttribute("style"));

    if (!color) {
      return sanitizeChildren(el, doc);
    }

    const out = doc.createElement("span");

    out.setAttribute("style", `color: ${color}`);
    out.appendChild(sanitizeChildren(el, doc));

    return out;
  }

  const out = doc.createElement(tag.toLowerCase());

  if (tag === "TH" || tag === "TD") {
    for (const attr of ["colspan", "rowspan"] as const) {
      const value = el.getAttribute(attr);

      if (value && /^\d+$/.test(value)) {
        out.setAttribute(attr, value);
      }
    }
  }

  out.appendChild(sanitizeChildren(el, doc));

  return out;
}

/**
 * Strips anything outside the rich-text allowlist (headings, marks, links, lists, tables, color spans).
 * Keep in lockstep with TipTap schema in `richTextExtensions`.
 */
export function sanitizeRichTextHtml(html: string, parser?: DOMParser): string {
  if (!html) {
    return "";
  }

  const doc = (parser ?? new DOMParser()).parseFromString(
    `<div id="root">${html}</div>`,
    "text/html",
  );
  const root = doc.getElementById("root");

  if (!root) {
    return "";
  }

  const wrapper = doc.createElement("div");

  for (const child of Array.from(root.childNodes)) {
    const cleaned = sanitizeNode(child, doc);

    if (cleaned) {
      wrapper.appendChild(cleaned);
    }
  }

  return wrapper.innerHTML;
}
