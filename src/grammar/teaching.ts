// Teaching witnesses (grammar-tables.md#teaching-witnesses): where a witness stands as an example in a page section,
// the row check that each teaching witness does in a section its row cites, the plain witnesses that already do (what
// `grammar-rows --mark-teaching` marks), and the `allowed` rows with no teaching witness in a quoted sentence's section
// (`grammar-rows --teaching`). Pure: the pages come in through `sectionsOf`.
import { exampleBlocks } from "../lint/free-english.js";
import { stripFormTags } from "../forms/form-tag.js";
import type { PageSections, Section } from "../lint/learning-order.js";
import { MEMBER, citesOf, isTeaching, witnessText } from "./expand.js";
import type { Accept, AnchorCites, ConstructionRow, WordRule } from "./types.js";

/** A page's sections and its Markdown by file name; undefined for no such page. */
export type SectionsOf = (page: string) => (PageSections & { markdown: string }) | undefined;

const collapse = (text: string): string => text.replace(/\s+/g, " ").trim();

/**
 * The examples of a section's Markdown, whitespace collapsed: each example block's Ageben text, as `exampleBlocks`
 * reads it, and each inline code span; every HTML comment (a generated block, an agent summary) is taken out first.
 */
export function sectionExamples(markdown: string): string[] {
  const text = stripFormTags(markdown).replace(/<!--[\s\S]*?-->/g, "");
  const blocks = exampleBlocks(text).map((b) => b.ageben);
  const codes = [...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]!);
  return [...blocks, ...codes].map(collapse);
}

/**
 * Whether a witness stands among the examples: as a run of an example bounded by its ends or by spaces (one sentence
 * of a dialogue block), or as a whole example that leaves out the witness's final period (`zazozon vowurol` in prose).
 */
export function standsIn(witness: string, examples: readonly string[]): boolean {
  const w = collapse(witness);
  if (!w) return false;
  const bare = w.endsWith(".") ? w.slice(0, -1) : undefined;
  return examples.some((e) => {
    if (e === bare) return true;
    for (let i = e.indexOf(w); i >= 0; i = e.indexOf(w, i + 1)) {
      const end = i + w.length;
      if ((i === 0 || e[i - 1] === " ") && (end === e.length || e[end] === " ")) return true;
    }
    return false;
  });
}

/**
 * Each section's examples, by the page object `sectionsOf` returns (whose `markdown` the section offsets index into)
 * and then by the section: one `sectionExamples` call per section, however many cites name it. Built on first ask,
 * and gone with the page object.
 */
const EXAMPLES = new WeakMap<object, Map<Section, readonly string[]>>();

function examplesOf(sections: PageSections & { markdown: string }, section: Section): readonly string[] {
  let bySection = EXAMPLES.get(sections);
  if (!bySection) EXAMPLES.set(sections, (bySection = new Map()));
  let examples = bySection.get(section);
  if (!examples) bySection.set(section, (examples = sectionExamples(sections.markdown.slice(section.offset, section.end))));
  return examples;
}

/** The sections a row's cites name, each by its anchor, with its examples (shared between calls, so read-only); a cite whose page or anchor is missing is left out (the cite check reports it). */
export function citedExamples(cite: AnchorCites | undefined, sectionsOf: SectionsOf): { anchor: string; quote?: string; examples: readonly string[] }[] {
  return citesOf(cite).flatMap((c) => {
    const hash = c.anchor.indexOf("#");
    if (hash < 0) return [];
    const sections = sectionsOf(c.anchor.slice(0, hash));
    const section = sections?.anchors.get(c.anchor.slice(hash + 1));
    if (!sections || !section) return [];
    const examples = examplesOf(sections, section);
    return [{ anchor: c.anchor, ...(c.quote === undefined ? {} : { quote: c.quote }), examples }];
  });
}

/**
 * The row check's findings on a row's teaching witnesses: each one that stands as an example in no section the row
 * cites, a `noTeaching` reason on a row that is not `allowed`, and a reason keyed by an anchor no quoted cite of the row names.
 */
export function teachingProblems(row: WordRule | ConstructionRow, sectionsOf: SectionsOf): string[] {
  if ("noTeaching" in row && row.noTeaching !== undefined) {
    if (row.status !== "allowed") return [`\`noTeaching\` is for an \`allowed\` row, and this row is \`${row.status}\``];
    const quoted = new Set(citesOf(row.cite).filter((c) => c.quote !== undefined).map((c) => c.anchor));
    const stray = Object.keys(row.noTeaching).filter((anchor) => !quoted.has(anchor));
    if (stray.length) return stray.map((anchor) => `\`noTeaching\` gives a reason for ${anchor}, which no quoted cite of the row names`);
  }
  const teaching = row.accept.filter(isTeaching).map(witnessText);
  if (!teaching.length) return [];
  const cited = citedExamples(row.cite, sectionsOf);
  const anchors = cited.map((c) => c.anchor).join(", ") || "none";
  return teaching
    .filter((text) => !cited.some((c) => standsIn(text, c.examples)))
    .map((text) => `\`${text}\` is a teaching witness, but no section the row cites shows it as an example (cites: ${anchors})`);
}

/**
 * The plain accept witnesses of a row, as written (not expanded), that already stand as an example in a section the
 * row cites: what the bulk mark makes teaching. A set row's witness with `{member}` is no text a page shows, so it is left out.
 */
export function markableWitnesses(row: WordRule | ConstructionRow, sectionsOf: SectionsOf): string[] {
  const plain = row.accept.filter((w): w is string => typeof w === "string" && !w.includes(MEMBER));
  if (!plain.length) return [];
  const cited = citedExamples(row.cite, sectionsOf);
  return plain.filter((text) => cited.some((c) => standsIn(text, c.examples)));
}

/** One quoted sentence of an `allowed` row whose section shows none of the row's teaching witnesses. */
export type TeachingGap = { row: string; anchor: string; page: string; quote: string };

/** Each quoted cite of an `allowed` construction row, with no `noTeaching` reason for its anchor, whose section shows no teaching witness of the row (rows expanded, as the check reads them). */
export function teachingGaps(rows: readonly ConstructionRow[], sectionsOf: SectionsOf): TeachingGap[] {
  return rows.flatMap((row) => {
    if (row.status !== "allowed") return [];
    const teaching = row.accept.filter(isTeaching).map(witnessText);
    return citedExamples(row.cite, sectionsOf)
      .filter((c) => c.quote !== undefined && row.noTeaching?.[c.anchor] === undefined && !teaching.some((text) => standsIn(text, c.examples)))
      .map((c) => ({ row: row.id, anchor: c.anchor, page: c.anchor.slice(0, c.anchor.indexOf("#")), quote: c.quote! }));
  });
}

/** A witness list's teaching texts. */
export const teachingTexts = (accept: readonly Accept[]): string[] => accept.filter(isTeaching).map(witnessText);

/** The construction ids a parse of a text uses (`parseWithTables` with `constructions`); undefined when it does not parse. */
export type ConstructionsOf = (text: string) => readonly string[] | undefined;

/**
 * For a written row and its expanded rows (a set row's member rows, else the row alone), one example of each section a
 * gap names whose parse uses the row: its own id or a member row's. What `grammar-rows --adopt-examples` makes teaching
 * witnesses of the row. An example of one word is left out, being a form rather than a sentence.
 */
export function adoptableExamples(row: ConstructionRow, expanded: readonly ConstructionRow[], sectionsOf: SectionsOf, constructionsOf: ConstructionsOf): string[] {
  const gaps = teachingGaps(expanded, sectionsOf);
  const ids = new Set([row.id, ...expanded.map((r) => r.id)]);
  const cited = citedExamples(row.cite, sectionsOf);
  const out = new Set<string>();
  for (const anchor of new Set(gaps.map((g) => g.anchor))) {
    const examples = cited.find((c) => c.anchor === anchor)!.examples;
    const hit = examples.find((e) => /\s/.test(e) && (constructionsOf(e) ?? []).some((id) => ids.has(id)));
    if (hit) out.add(hit);
  }
  return [...out];
}
