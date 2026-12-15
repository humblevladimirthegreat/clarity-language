/**
 * Where constructions are used relative to where they are taught: the anchor-page
 * coverage check and the learning-order check run by `lint:ageben` over the full corpus.
 */
import { constructionRegistry, type ConstructionEntry } from "../grammar/registry.js";
import { lineNumberAt } from "../retie/tokens.js";
import { constructionFamilies, usesById, type ConstructionUse } from "./drill-coverage.js";
import {
  anchorLinks,
  formatSection,
  resolveAnchor,
  sectionAt,
  withinSection,
  type LearningOrder,
  type Section,
} from "./learning-order.js";

type Registry = ReadonlyMap<string, ConstructionEntry>;

/**
 * The registry the learning-order check reads: the static registry plus one `overlay.*`
 * entry per closed overlay row. `lint:ageben` and `parse.mjs --at` both build it here.
 */
export function orderRegistry(overlays: Parameters<typeof constructionRegistry>[0]): Map<string, ConstructionEntry> {
  return constructionRegistry(overlays);
}

/** Each construction's home section (its anchor resolved), `undefined` when the anchor does not resolve. */
export function constructionHomes(order: LearningOrder, registry: Registry): Map<string, Section | undefined> {
  const homes = new Map<string, Section | undefined>();
  for (const [id, entry] of registry) homes.set(id, resolveAnchor(order, entry.anchor));
  return homes;
}

export type CoverageGap = { id: string; anchor: string; summary: string; usedOn: string[] };

/**
 * Check 2 of `parser-strictness.md`: every construction is used by
 * an example on the page its anchor names. Peeled sittings of that parent also
 * count (`extraPages`). One gap per construction that is not.
 */
export function constructionCoverageGaps(
  registry: Registry,
  uses: readonly ConstructionUse[],
  extraPages: ReadonlyMap<string, readonly string[]> = new Map(),
): CoverageGap[] {
  const gaps: CoverageGap[] = [];
  const byId = usesById(uses);
  for (const [id, entry] of registry) {
    const page = entry.anchor.split("#")[0]!;
    const pages = new Set([page, ...(extraPages.get(page) ?? [])]);
    const own = byId.get(id) ?? [];
    if (own.some((u) => pages.has(u.section.page))) continue;
    const usedOn = [...new Set(own.map((u) => u.section.page))];
    gaps.push({ id, anchor: entry.anchor, summary: entry.summary, usedOn });
  }
  return gaps;
}

/** What {@link learningOrderFindings} found: the learning-order check's failures, and forward links to report. */
export type LearningOrderFindings = {
  /** `id  →  anchor` for home anchors that resolve to no heading. */
  unresolved: string[];
  /** `id  →  section` for homes outside every band. */
  unbandedHomes: string[];
  /** Families with no member traced in their home section's subtree. */
  notAtHome: { ids: string[]; home: Section; usedIn: string[] }[];
  /** Uses outside every band, counted per section. */
  unbandedUses: Map<string, number>;
  /** Constructions used in a section before their home, with those sections and each example (page, line, span). */
  forward: Map<string, { home: Section; sections: Set<string>; examples: { page: string; line?: number | undefined; text?: string | undefined }[] }>;
  /** `page:line  from  →  to` for links that point later in the reading order (report only). */
  links: string[];
  /** Everything except `links`: the findings that fail the run. */
  failures: number;
};

/**
 * Learning order: uses that reach past the current section. Fails on a use before
 * its home, a family not taught at home, a home anchor that does not resolve to a
 * banded heading, and a use outside every band. Forward links are report-only
 * (a link is how a page says "covered later").
 *
 * `scope` (page names) checks only those pages: their uses, the homes they hold, and their links,
 * against the whole reading order. `order` must still hold every page's sections. Families not
 * taught at home need every page's uses, so a scoped run leaves them to the full one.
 */
export function learningOrderFindings(
  order: LearningOrder,
  registry: Registry,
  allUses: readonly ConstructionUse[],
  pageMarkdown: ReadonlyMap<string, string>,
  scope?: ReadonlySet<string>,
): LearningOrderFindings {
  const inScope = (page: string) => !scope || scope.has(page);
  // Pages off the sidebar and `## See also` sections are not checked.
  const reading = new Set(order.readingOrder);
  const checked = (s: Section) => reading.has(s.page) && !s.ignored && inScope(s.page);
  const uses = allUses.filter((u) => checked(u.section));
  const byId = usesById(uses);
  const homes = constructionHomes(order, registry);

  const unresolved = [...homes]
    .filter(([id, h]) => !h && inScope(registry.get(id)!.anchor.split("#")[0]!))
    .map(([id]) => `${id}  →  ${registry.get(id)!.anchor}`);
  const unbandedHomes = [...homes]
    .filter(([, h]) => h && h.position === undefined && inScope(h.page))
    .map(([id, h]) => `${id}  →  ${formatSection(h!)}`);

  // Taught at home, per family: a family is the constructions that share a home
  // section and a first ID segment (`overlay`, `value`, `span`, …), usually the
  // rows of one table. A representative example covers the family, so it passes
  // when some span in the home heading's subtree traces any member. Parser
  // productions (`sentence`, `token`, `word`, `reading`, `resolve`) are one
  // family: they name the same lesson at different parse levels.
  const notAtHome: LearningOrderFindings["notAtHome"] = [];
  for (const { home, ids } of scope ? [] : constructionFamilies(homes)) {
    if (ids.some((id) => (byId.get(id) ?? []).some((u) => withinSection(home, u.section)))) continue;
    const usedIn = [...new Set(uses.filter((u) => ids.includes(u.id)).map((u) => formatSection(u.section)))];
    notAtHome.push({ ids, home, usedIn });
  }

  const forward: LearningOrderFindings["forward"] = new Map();
  const unbandedUses = new Map<string, number>();
  for (const u of uses) {
    const home = homes.get(u.id);
    if (!home || home.position === undefined) continue;
    if (u.section.position === undefined) {
      const key = formatSection(u.section);
      unbandedUses.set(key, (unbandedUses.get(key) ?? 0) + 1);
      continue;
    }
    if (home.position <= u.section.position) continue;
    let f = forward.get(u.id);
    if (!f) forward.set(u.id, (f = { home, sections: new Set(), examples: [] }));
    f.sections.add(formatSection(u.section));
    if (!f.examples.some((e) => e.page === u.section.page && e.line === u.line && e.text === u.text)) {
      f.examples.push({ page: u.section.page, line: u.line, text: u.text });
    }
  }

  const links: string[] = [];
  for (const ps of order.pages.values()) {
    if (!order.readingOrder.includes(ps.page) || !inScope(ps.page)) continue;
    const markdown = pageMarkdown.get(ps.page)!;
    for (const link of anchorLinks(ps.page, markdown)) {
      const from = sectionAt(ps.sections, link.index);
      const to = resolveAnchor(order, `${link.page}#${link.anchor}`);
      if (from.ignored || from.position === undefined || to?.position === undefined || to.position <= from.position) continue;
      links.push(`${ps.page}:${lineNumberAt(markdown, link.index)}  ${formatSection(from)}  →  ${formatSection(to)}`);
    }
  }

  const unbandedCount = [...unbandedUses.values()].reduce((n, c) => n + c, 0);
  const failures = forward.size + notAtHome.length + unresolved.length + unbandedHomes.length + unbandedCount;
  return { unresolved, unbandedHomes, notAtHome, unbandedUses, forward, links, failures };
}

/** One page-to-page dependency: `from` uses constructions homed on, or links to, `to`. */
export type PageDep = {
  from: string;
  to: string;
  /** Construction ID → number of uses on `from` whose home is on `to`. */
  constructions: Map<string, number>;
  /** `from:line` for each stage-page link from `from` to `to`. */
  links: string[];
};

/** Links to another page with no `#anchor` (`[x](/joins)`, `[x](joins.md)`), outside code. */
function pageOnlyLinks(markdown: string): { index: number; page: string }[] {
  const blanked = markdown
    .replace(/^\s*```[\s\S]*?^\s*```/gm, (m) => " ".repeat(m.length))
    .replace(/`[^`\n]*`/g, (m) => " ".repeat(m.length));
  const out: { index: number; page: string }[] = [];
  for (const m of blanked.matchAll(/\]\(([^)\s#]+)\)/g)) {
    const target = m[1]!;
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
    const leaf = target.replace(/^\.\//, "").replace(/^\//, "").split("/").pop()!;
    if (!leaf || leaf === "..") continue;
    out.push({ index: m.index!, page: leaf.endsWith(".md") ? leaf : `${leaf.replace(/\.html$/, "")}.md` });
  }
  return out;
}

/**
 * Every page-to-page dependency in the reading order, in either direction: a
 * construction used on one page and homed on another, or a link between two
 * stage pages. `## See also` sections are skipped. Feeds `lint:ageben --deps`,
 * which plans reorders (docs/meta/learning-levels.md#order-inside-a-band).
 */
export function pageDependencies(
  order: LearningOrder,
  registry: Registry,
  allUses: readonly ConstructionUse[],
  pageMarkdown: ReadonlyMap<string, string>,
): PageDep[] {
  const onPath = (page: string) => order.readingOrder.includes(page);
  const homes = constructionHomes(order, registry);
  const deps = new Map<string, PageDep>();
  const dep = (from: string, to: string) => {
    const key = `${from}|${to}`;
    let d = deps.get(key);
    if (!d) deps.set(key, (d = { from, to, constructions: new Map(), links: [] }));
    return d;
  };
  for (const u of allUses) {
    const home = homes.get(u.id);
    if (!home || u.section.ignored || home.page === u.section.page) continue;
    if (!onPath(u.section.page) || !onPath(home.page)) continue;
    const d = dep(u.section.page, home.page);
    d.constructions.set(u.id, (d.constructions.get(u.id) ?? 0) + 1);
  }
  for (const ps of order.pages.values()) {
    if (!onPath(ps.page)) continue;
    const markdown = pageMarkdown.get(ps.page)!;
    const targets = [...anchorLinks(ps.page, markdown), ...pageOnlyLinks(markdown)];
    for (const link of targets) {
      if (link.page === ps.page || !onPath(link.page) || sectionAt(ps.sections, link.index).ignored) continue;
      dep(ps.page, link.page).links.push(`${ps.page}:${lineNumberAt(markdown, link.index)}`);
    }
  }
  return [...deps.values()];
}
