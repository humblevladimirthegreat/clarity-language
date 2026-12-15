/**
 * Drill coverage: every construction family taught in a band on a page is
 * practiced by that page's same-band translation drill
 * (`### Practice {#<band>-practice}`, or a legacy `### Translation practice`). Either drill
 * direction counts. Parser-built families and data families both count. Page +
 * band pairs marked **skip** in the page's allowlist entry (`checkpoint` front matter,
 * docs/meta/procedures/drill-generation.md#allowlist) are exempt.
 */
import type { AllowlistRow } from "./allowlist.js";
import { PRACTICE_TITLE_RE } from "./practice-sections.js";
import { BANDS, formatSection, withinSection, type Band, type LearningOrder, type Section } from "./learning-order.js";

/** Parser productions name the same lesson at different parse levels: one family. */
export const PARSER_SEGMENTS = new Set(["sentence", "token", "word", "reading", "resolve"]);

export type Family = { home: Section; ids: string[]; parser: boolean };

/**
 * Constructions that share a home section and a first ID segment (`overlay`,
 * `value`, `span`, …), usually the rows of one table. Parser productions are one
 * family per home.
 */
export function constructionFamilies(homes: ReadonlyMap<string, Section | undefined>): Family[] {
  const families = new Map<string, Family>();
  for (const [id, home] of homes) {
    if (!home) continue;
    const segment = id.split(".", 1)[0]!;
    const parser = PARSER_SEGMENTS.has(segment);
    const key = `${formatSection(home)} ${parser ? "parser" : segment}`;
    let family = families.get(key);
    if (!family) families.set(key, (family = { home, ids: [], parser }));
    family.ids.push(id);
  }
  return [...families.values()];
}

/** `page|band` keys of allowlist rows (`loadAllowlist`) with status **skip**. */
export function drillSkips(rows: readonly AllowlistRow[]): Set<string> {
  const skips = new Set<string>();
  for (const row of rows) {
    if (row.status === "skip" && BANDS.includes(row.band)) skips.add(`${row.file}|${row.band}`);
  }
  return skips;
}

/** Drill sections on a page in one band (`Practice` or legacy `Translation practice` headings). */
export function drillSections(sections: readonly Section[], band: Band): Section[] {
  return sections.filter((s) => s.band === band && !s.ignored && PRACTICE_TITLE_RE.test(s.title));
}

/** `page|band` pairs with more than one drill section: each band has one checkpoint. */
export function duplicateDrills(order: LearningOrder): { key: string; drills: Section[] }[] {
  const out: { key: string; drills: Section[] }[] = [];
  for (const ps of order.pages.values()) {
    if (!order.readingOrder.includes(ps.page)) continue;
    for (const band of BANDS) {
      const drills = drillSections(ps.sections, band);
      if (drills.length > 1) out.push({ key: `${ps.page}|${band}`, drills });
    }
  }
  return out;
}

/** One construction an example uses; `line` and `text` locate the example span when known. */
export type ConstructionUse = { id: string; section: Section; line?: number; text?: string | undefined };

/** The uses of each construction ID, each list in input order; built in one pass at each call, never stored. */
export function usesById(uses: readonly ConstructionUse[]): Map<string, ConstructionUse[]> {
  const byId = new Map<string, ConstructionUse[]>();
  for (const u of uses) {
    let list = byId.get(u.id);
    if (!list) byId.set(u.id, (list = []));
    list.push(u);
  }
  return byId;
}

export type DrillCoverage = {
  /** `page|band` pairs that home a family but have no drill section. */
  missing: string[];
  /** Families whose drill sections trace no member. */
  uncovered: { family: Family; drills: Section[] }[];
  covered: number;
};

export function drillCoverage(
  order: LearningOrder,
  families: readonly Family[],
  uses: readonly ConstructionUse[],
  skips: ReadonlySet<string>,
): DrillCoverage {
  const missing = new Set<string>();
  const uncovered: DrillCoverage["uncovered"] = [];
  let covered = 0;
  const byId = usesById(uses);
  for (const family of families) {
    const { home } = family;
    if (!home.band || home.ignored || !order.readingOrder.includes(home.page)) continue;
    const key = `${home.page}|${home.band}`;
    if (skips.has(key)) continue;
    const drills = drillSections(order.pages.get(home.page)?.sections ?? [], home.band);
    if (drills.length === 0) {
      missing.add(key);
      continue;
    }
    const drilled = (u: ConstructionUse) => drills.some((d) => withinSection(d, u.section));
    if (family.ids.some((id) => (byId.get(id) ?? []).some(drilled))) covered += 1;
    else uncovered.push({ family, drills });
  }
  return { missing: [...missing], uncovered, covered };
}
