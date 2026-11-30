/** Renders a Legal Page body (Sanity portable text: normal/h2/h3, bullets, strong/em, links)
 *  to HTML with no dependencies. Everything is escaped; only http, https and mailto links survive. */

interface Span {
  _type?: string;
  text?: string;
  marks?: string[];
}
interface Block {
  _type?: string;
  style?: string;
  listItem?: string;
  children?: Span[];
  markDefs?: { _key: string; _type: string; href?: string }[];
}

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const safeHref = (href?: string) =>
  href && /^(https?:|mailto:)/i.test(href) ? href : null;

function inline(block: Block): string {
  const defs = new Map((block.markDefs ?? []).map((d) => [d._key, d]));
  return (block.children ?? [])
    .map((span) => {
      let html = esc(span.text ?? "");
      for (const mark of span.marks ?? []) {
        if (mark === "strong") html = `<strong>${html}</strong>`;
        else if (mark === "em") html = `<em>${html}</em>`;
        else {
          const href = safeHref(defs.get(mark)?.href);
          if (href)
            html = `<a href="${esc(href)}"${href.startsWith("http") ? ' rel="noopener noreferrer"' : ""}>${html}</a>`;
        }
      }
      return html;
    })
    .join("");
}

export function renderLegalBody(blocks?: unknown[] | null): string {
  const out: string[] = [];
  let inList = false;
  for (const b of (blocks ?? []) as Block[]) {
    if (b?._type !== "block") continue;
    const isBullet = b.listItem === "bullet";
    if (inList && !isBullet) (out.push("</ul>"), (inList = false));
    if (isBullet) {
      if (!inList) (out.push("<ul>"), (inList = true));
      out.push(`<li>${inline(b)}</li>`);
      continue;
    }
    const tag = b.style === "h2" ? "h2" : b.style === "h3" ? "h3" : "p";
    out.push(`<${tag}>${inline(b)}</${tag}>`);
  }
  if (inList) out.push("</ul>");
  return out.join("\n");
}
