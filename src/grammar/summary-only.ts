// What only an agent summary backs (grammar-tables.md#owned-text): everything in a grammar file that cites a page
// (`holders`), the test for a quote no learner reads (`summaryOnly`), and the report of `grammar-rows --summary-only`,
// each row-section pair whose every quote into the section lies in its summary, with what the section offers in its
// place (`summaryOnlyPairs`): a prose sentence or a table row that holds one of the row's forms, or an example that is
// one of the row's witnesses. A report, never a failure. Pure, with no Node API.
import { invariant } from "../assert.js";
import { proseSentences } from "../lint/grammar-absolutes.js";
import type { PageSections, Section } from "../lint/learning-order.js";
import { citesIn, learnerText, normalizeQuote, sectionQuoteText, splitAnchor } from "./check.js";
import { citesOf, expandRows, MEMBER, witnessText, writeTraitRows } from "./expand.js";
import { slotForms, type Inventory } from "./render.js";
import { pairName } from "./summary-text.js";
import { sectionExamples, standsIn, type SectionsOf } from "./teaching.js";
import type { ConstructionRow, GrammarFile, WordRule } from "./types.js";

/**
 * Something in a grammar file that cites a page, by the name `summary-text.ts` gives an owner. `row`: a word rule, a
 * construction row or a folded group's member, whose cites back a sentence. `source`, the row as written, whose cites a
 * member (`within`) adds to. `ownsText`: false for a rule of every program, which has no `agentText`. `at` is its place
 * in the file ({@link holderAt}), since two holders may share a name (a set row and a member written out under its id).
 */
export type Holder = { file: string; owner: string; at: string; value: object; row: boolean; ownsText: boolean; source?: ConstructionRow; within?: string; family?: string };

/** A holder's place in its file: its list, its index there, and its key in a folded group's `members`. */
export const holderAt = (list: string, index: number, member?: string): string => `${list}[${index}]${member === undefined ? "" : `.${member}`}`;

/** Everything in a file that cites a page, in file order. */
export function holders(f: GrammarFile): Holder[] {
  return [
    ...(f.wordRules ?? []).map((r, i) => ({ file: f.file, owner: r.id, at: holderAt("wordRules", i), value: r, row: true, ownsText: true })),
    ...(f.constructions ?? []).flatMap((source, i): Holder[] => {
      const { members, ...own } = source;
      return [
        { file: f.file, owner: source.id, at: holderAt("constructions", i), value: own, row: true, ownsText: true, source },
        ...Object.entries(members ?? {}).map(([key, value]) => ({ file: f.file, owner: (source.memberId ?? source.id).split(MEMBER).join(key), at: holderAt("constructions", i, key), value, row: true, ownsText: true, source, within: source.id })),
      ];
    }),
    ...(f.families ?? []).map((r, i) => ({ file: f.file, owner: `family ${r.family}`, at: holderAt("families", i), value: r, row: false, ownsText: true, family: r.family })),
    ...(f.pairExceptions ?? []).map((r, i) => ({ file: f.file, owner: pairName(r), at: holderAt("pairExceptions", i), value: r, row: false, ownsText: true })),
    ...(f.everyProgram ?? []).map((r, i) => ({ file: f.file, owner: `every ${r.id}`, at: holderAt("everyProgram", i), value: r, row: false, ownsText: false })),
  ];
}

/** Whether a section holds a quote only in an agent summary, where no learner reads it. */
export function summaryOnly(sections: { markdown: string }, section: Section, quote: string): boolean {
  const q = normalizeQuote(quote);
  return sectionQuoteText(sections, section).includes(q) && !learnerText(sections, section).includes(q);
}

/** A row-section pair whose every quote into the section is summary-only, and what the section offers instead. */
export type SummaryOnlyPair = {
  file: string;
  owner: string;
  anchor: string;
  quotes: string[];
  /** The forms looked for: those the row's slots name, else, where no prose sentence or table row holds one, the code spans of its quotes (`fromQuotes`): a slot may name a kind of root (`percent`), which no page writes. */
  forms: string[];
  fromQuotes: boolean;
  prose: string[];
  examples: string[];
  table: string[];
};

const LETTER = /[\p{L}\p{N}]/u;
const codeSpans = (text: string): string[] => [...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]!);

/** Whether a text's inline code holds a form, with no letter or digit against either end of it. */
export function holdsForm(text: string, form: string): boolean {
  return codeSpans(text).some((span) => {
    for (let i = span.indexOf(form); i >= 0; i = span.indexOf(form, i + 1)) {
      const [before, after] = [span[i - 1], span[i + form.length]];
      if (!(before && LETTER.test(before) && LETTER.test(form[0]!)) && !(after && LETTER.test(after) && LETTER.test(form.at(-1)!))) return true;
    }
    return false;
  });
}

/** A section's table rows, comments and the lines between header and body left out. */
function tableRows(markdown: string): string[] {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && !/^[|\s:-]+$/.test(l));
}

/** The summary-only pairs of the files, on the pages `sectionsOf` knows. */
export function summaryOnlyPairs(files: readonly GrammarFile[], inventory: Inventory, sectionsOf: SectionsOf): SummaryOnlyPair[] {
  const sentencesOf = new Map<object, { start: number; text: string }[]>();
  const proseOf = (page: PageSections & { markdown: string }) => {
    const held = sentencesOf.get(page) ?? proseSentences(page.markdown);
    sentencesOf.set(page, held);
    return held;
  };
  return files.flatMap((f) => {
    // The word-kind traits written out over the whole file, since a complement row reads its twin: in place, one row for
    // each row, or one for each member of a folded group.
    const written = writeTraitRows(f.constructions ?? []);
    let at = 0;
    const writtenOf = new Map((f.constructions ?? []).map((r) => [r, written.slice(at, (at += r.members ? Object.keys(r.members).length : 1))]));
    invariant(at === written.length, `${f.file}: ${written.length} rows written out, ${at} expected`);
    return holders(f).flatMap((holder): SummaryOnlyPair[] => {
      const own = citesIn(holder.value).filter((c) => c.quote !== undefined);
      const anchors = new Set(own.map((c) => c.anchor));
      // A member's cites follow its row's, so its row's quotes into the same section count for it too.
      const quoted = [...own, ...(holder.within === undefined ? [] : citesOf(holder.source?.cite)).filter((c) => c.quote !== undefined && anchors.has(c.anchor))];
      // The rows as the check runs them: a set row's witnesses and forms are its members'.
      let expanded: readonly (ConstructionRow | WordRule)[] | undefined;
      const rows = () => {
        if (expanded) return expanded;
        if (!holder.source) return (expanded = holder.row ? [holder.value as WordRule] : []);
        const all = expandRows(writtenOf.get(holder.source)!);
        return (expanded = holder.within === undefined ? all : all.filter((r) => r.id === holder.owner));
      };
      return [...Map.groupBy(quoted, (c) => c.anchor)].flatMap(([anchor, cites]): SummaryOnlyPair[] => {
        const { page, id } = splitAnchor(anchor);
        const sections = sectionsOf(page);
        const section = sections?.anchors.get(id);
        // A cite with no such page or section is the cite check's to report.
        if (!sections || !section || !cites.every((c) => summaryOnly(sections, section, c.quote!))) return [];
        const quotes = cites.map((c) => c.quote!);
        const slots = rows().flatMap((r) => ("slots" in r ? (r.slots ?? []) : []));
        const named = [...new Set(slots.flatMap((s) => slotForms(s, inventory, f.memberEnglish ?? []).flatMap((x) => x.entries.map((e) => e.form))))];
        const markdown = sections.markdown.slice(section.offset, section.end);
        const rowsOfTable = tableRows(markdown);
        const sentences = proseOf(sections).filter((s) => section.offset <= s.start && s.start < section.end).map((s) => s.text.replace(/\s+/g, " "));
        const holding = (forms: readonly string[]) => {
          const holds = (text: string) => forms.some((form) => holdsForm(text, form));
          return { forms: [...forms], prose: sentences.filter(holds), table: rowsOfTable.filter(holds) };
        };
        const byName = holding(named);
        const fromQuotes = !byName.prose.length && !byName.table.length;
        const found = fromQuotes ? holding([...new Set(quotes.flatMap(codeSpans))]) : byName;
        const shown = sectionExamples(markdown);
        return [
          {
            file: f.file,
            owner: holder.owner,
            anchor,
            quotes,
            fromQuotes,
            ...found,
            examples: [...new Set(rows().flatMap((r) => r.accept.map(witnessText)))].filter((w) => standsIn(w, shown)),
          },
        ];
      });
    });
  });
}

/** What a pair's section offers first, in the order a rehomed cite takes them: prose, an example, a table row, or nothing. */
export const offers = (p: SummaryOnlyPair): "prose" | "example" | "table" | "nothing" => (p.prose.length ? "prose" : p.examples.length ? "example" : p.table.length ? "table" : "nothing");
