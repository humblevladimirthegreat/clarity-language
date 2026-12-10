/**
 * Learning order of grammar-page sections (docs/meta/learning-levels.md#learning-order-check).
 *
 * Global order: every Beginner sitting in sidebar order, then Intermediate,
 * then Advanced; within a sitting, heading order. A page with front matter
 * `band:` is that sitting (still honor `## See also`). Doc order comes from
 * the three sidebar groups, flattened, passed in by the caller at run time.
 * Pages off that list are not checked.
 */
import { anchorTags, grammarHeadings } from "./grammar-anchors.js";

export const BANDS = ["beginner", "intermediate", "advanced"] as const;
export type Band = (typeof BANDS)[number];

const FRONT_MATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/** YAML keys from the opening `---` fence, when the page has one. */
export function parseFrontMatter(markdown: string): Record<string, string> {
  const fence = FRONT_MATTER_RE.exec(markdown);
  if (!fence) return {};
  const attrs: Record<string, string> = {};
  for (const line of fence[1]!.split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*)\s*:\s*(.*?)\s*$/.exec(line);
    if (kv) attrs[kv[1]!] = kv[2]!;
  }
  return attrs;
}

/** Front matter `band:` when it is beginner / intermediate / advanced. */
export function pageBand(markdown: string): Band | undefined {
  const value = parseFrontMatter(markdown).band?.toLowerCase();
  return BANDS.find((b) => b === value);
}

/** A heading of a grammar page and its subtree, with its place in the learning order. */
export type Section = {
  /** File name of the page (`clause.md`). */
  page: string;
  /** Heading slug (or `{#custom}` id); `""` for text before the first heading. */
  slug: string;
  title: string;
  /** Heading level (0 for text before the first heading). */
  level: number;
  /** Offset of the heading line in the page. */
  offset: number;
  /** End of the heading's subtree: the next heading at the same or a higher level. */
  end: number;
  /** The page's front matter `band:`, else the band of the named H2 it sits under; undefined outside every band. */
  band?: Band | undefined;
  /** In a `## See also` section: not checked. */
  ignored?: boolean;
  /** Index in the global learning order; undefined outside every band or off the reading order. */
  position?: number;
};

export type PageSections = {
  page: string;
  sections: Section[];
  /** Anchor id (heading slug or `<a id>`) → section it lands in. */
  anchors: Map<string, Section>;
};

/**
 * Split a grammar page into heading sections, with bands and anchors. A
 * `## See also` section is `ignored`: it lists links, and is not part of any band.
 * Front matter `band:` marks every other section; otherwise only a named H2 does.
 */
export function pageSections(page: string, markdown: string): PageSections {
  const fileBand = pageBand(markdown);
  const sections: Section[] = [
    { page, slug: "", title: "", level: 0, offset: 0, end: markdown.length, ...(fileBand ? { band: fileBand } : {}) },
  ];
  const anchors = new Map<string, Section>();
  let band: Band | undefined = fileBand;
  let ignored = false;
  for (const h of grammarHeadings(markdown)) {
    if (h.level <= 2) {
      ignored = h.level === 2 && h.title.toLowerCase() === "see also";
      if (fileBand) {
        band = ignored ? undefined : fileBand;
      } else {
        const named = BANDS.find((b) => h.title.toLowerCase() === b);
        band = ignored || h.level === 1 ? undefined : (named ?? band);
      }
    }
    for (const open of sections) {
      if (open.end === markdown.length && (open.level === 0 || open.level >= h.level)) open.end = h.offset;
    }
    const section: Section = { page, slug: h.id, title: h.title, level: h.level, offset: h.offset, end: markdown.length, band };
    if (ignored || sections.some((s) => s.ignored && withinSection(s, section))) section.ignored = true;
    sections.push(section);
    anchors.set(section.slug, section);
  }
  for (const a of anchorTags(markdown)) {
    if (!anchors.has(a.id)) anchors.set(a.id, sectionAt(sections, a.offset));
  }
  return { page, sections, anchors };
}

/** The section containing `offset` (sections sorted by offset). */
export function sectionAt(sections: readonly Section[], offset: number): Section {
  let found = sections[0]!;
  for (const s of sections) {
    if (s.offset > offset) break;
    found = s;
  }
  return found;
}

export type LearningOrder = {
  pages: Map<string, PageSections>;
  /** Pages in sidebar order. */
  readingOrder: readonly string[];
  /** Banded sections in learning order. */
  ordered: Section[];
};

/**
 * Number every banded section. `readingOrder` is the list of pages (`clause.md`,
 * …) in sidebar order (orientation, then each group with its review last);
 * sections of pages off that list get no position.
 */
export function learningOrder(readingOrder: readonly string[], pages: Map<string, PageSections>): LearningOrder {
  const ordered: Section[] = [];
  for (const band of BANDS) {
    for (const page of readingOrder) {
      for (const s of pages.get(page)?.sections ?? []) if (s.band === band) ordered.push(s);
    }
  }
  ordered.forEach((s, i) => (s.position = i));
  return { pages, readingOrder, ordered };
}

/** Sidebar link (`/`, `/clause`) → page file name (`index.md`, `clause.md`). */
export function sidebarPage(link: string): string {
  const path = link.split(/[?#]/, 1)[0]!.replace(/^\//, "").replace(/\.(?:md|html)$/, "");
  return `${path || "index"}.md`;
}

/** Resolve `page.md#id` to its section, or undefined. */
export function resolveAnchor(order: LearningOrder, anchor: string): Section | undefined {
  const [page, id] = anchor.split("#");
  return order.pages.get(page!)?.anchors.get(id ?? "");
}

/** Whether `inner` lies in `outer`'s heading subtree. */
export function withinSection(outer: Section, inner: Section): boolean {
  return inner.page === outer.page && inner.offset >= outer.offset && inner.offset < outer.end;
}

export function formatSection(s: Section): string {
  return s.slug ? `${s.page}#${s.slug}` : s.page;
}

export type MarkdownLink = { index: number; page: string; anchor: string };

/**
 * Markdown links to a grammar-page anchor (`[x](page.md#id)`, `[x](#id)`,
 * `[x](./page#id)`), outside code. Links with no anchor are not returned.
 */
export function anchorLinks(page: string, markdown: string): MarkdownLink[] {
  const blanked = markdown
    .replace(/^\s*```[\s\S]*?^\s*```/gm, (m) => " ".repeat(m.length))
    .replace(/`[^`\n]*`/g, (m) => " ".repeat(m.length));
  const out: MarkdownLink[] = [];
  for (const m of blanked.matchAll(/\]\(([^)\s]*)#([^)\s]+)\)/g)) {
    const target = m[1]!;
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
    const file = target === "" ? page : target.replace(/^\.\//, "").replace(/^\//, "");
    const leaf = file.includes("/") ? file.split("/").pop()! : file;
    if (!leaf || leaf === "..") continue;
    out.push({ index: m.index!, page: leaf.endsWith(".md") ? leaf : `${leaf.replace(/\.html$/, "")}.md`, anchor: m[2]! });
  }
  return out;
}
