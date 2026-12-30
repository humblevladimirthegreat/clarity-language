/**
 * Pinned analyzer behavior (cases.tsv): one line per behavior, English, the slot word, and an
 * expectation. Expectations name senses, sections and closed words, never root spellings, so a
 * retie never breaks them. analyze.test.ts runs the file; a worklist fix adds a line.
 *
 *   link:<page.md#id>   some suggestion links this section
 *   not:<page.md#id>    no suggestion links this section
 *   first:<kind>        the first suggestion is of this kind, tier, or detector id
 *   has:<kind>          some suggestion is of this kind, tier, or detector id
 *   sense:<sense>       a root with this English sense is suggested
 *   form:<word>         this closed word (a number word, a pronoun) is spelled
 *   shape:<form>        a grammar row's whole form, as the prompt shows it (`om + /b/`): closed words and notation only
 *   reach:<seam>:<sense> a label-reach job spells its seam (`{form.wordMark.reachSeam+form.vowelSeries.openBack}`) on a root with this sense
 *   sake:<role>-<stance><ending> a sake row spells a word of this shape (`g-thar`, `w-thur`; `none` for no word)
 *   no-gap              the word gets a suggestion, or is skipped as clause grammar
 *   block:<word>        the prompt's closed-forms section spells this closed word (empty slot)
 *   no-block            the prompt has no closed-forms section (empty slot)
 *
 * An empty slot names the sentence's clause detectors (tense, question); the block kinds read the
 * whole sentence's prompt instead.
 *
 * A closed form of three letters or fewer, or a piece of one, is named by its members in braces, as a page's fragment
 * tag names it (`{form.roleLetter.verb+parser.JOIN_SERIES.not+parser.WORD_ENDING_CONSTRUCTIONS.concrete}` = `vul`):
 * the closed-form retie moves only the longer words of a cell that is not Ageben throughout (src/forms/retie-source.ts).
 */
import { tagParts } from "../forms/form-tag.js";
import { formOf } from "../forms/tables.js";
import { splitSenses } from "./lexicon.js";
import { reachSeam, suggestionLinks, type Analysis, type HelperData, type Suggestion } from "./analyze.js";
import { closedFormLines } from "./llm-prompt.js";

export type Case = { line: number; english: string; slot: string; expect: string; why: string };

export const CASE_KINDS = ["link", "not", "first", "has", "sense", "form", "shape", "reach", "sake", "no-gap", "block", "no-block"] as const;

/** An expectation with each `{…}` spelled as the tree spells its members. */
const spelled = (expect: string): string =>
  expect.replace(/\{([^}]+)\}/g, (_, tag: string) => tagParts(tag).map((part) => ("literal" in part ? part.literal : formOf(part.ref))).join(""));

/** Lines of cases.tsv: a header, `#` comments, and `english \t slot \t expect \t why` rows. */
export function parseCases(tsv: string): Case[] {
  const out: Case[] = [];
  tsv.split("\n").forEach((text, k) => {
    if (!text.trim() || text.startsWith("#") || k === 0) return;
    const [english = "", slot = "", expect = "", why = ""] = text.split("\t");
    out.push({ line: k + 1, english, slot, expect: spelled(expect), why });
  });
  return out;
}

/** What a suggestion is, for `first:` and `has:`: its kind, its tier, and a detector's id. */
function kindsOf(s: Suggestion): string[] {
  return [s.kind, s.tier, ...(s.kind === "detector" ? [s.id] : [])];
}

/** The English senses a suggestion's roots carry. */
function sensesOf(s: Suggestion): string[] {
  const cells =
    s.kind === "lexicon"
      ? [s.sense, s.senses?.concrete, s.senses?.abstract]
      : s.kind === "role"
        ? [s.sense]
        : s.kind === "live"
          ? s.parts.map((p) => p.sense)
          : s.kind === "class"
            ? [s.animal?.sense, s.qualifier?.sense]
            : [];
  return cells.flatMap((c) => (c ? splitSenses(c) : []));
}

/** Every Ageben word a suggestion spells. */
function wordsOf(s: Suggestion): string[] {
  const texts =
    s.kind === "lexicon"
      ? [s.word, ...(s.sideWords ?? []).map((w) => w.word)]
      : s.kind === "class"
        ? [s.phrase]
        : s.kind === "job" || s.kind === "entry"
          ? [s.form, s.phrase]
          : [s.form];
  return texts.flatMap((t) => (t ? t.split(/\s+\/\s+|\s+/) : []));
}

/** Why the case fails, or undefined when it holds. The block kinds need `data`. */
export function checkCase(analysis: Analysis, c: Case, data?: HelperData): string | undefined {
  const [kind, ...rest] = c.expect.split(":");
  const value = rest.join(":");
  if (!(CASE_KINDS as readonly string[]).includes(kind!)) return `unknown expectation ${c.expect}`;
  if (kind === "block" || kind === "no-block") {
    if (!data) return `${kind} needs the helper data`;
    const lines = closedFormLines([{ english: c.english, analysis }], data);
    if (kind === "no-block") return lines.length ? `shows ${lines.filter((l) => l.startsWith("### ")).join(", ")}` : undefined;
    const words = new Set(lines.flatMap((l) => [...l.matchAll(/`([^`]+)`/g)].flatMap((m) => m[1]!.split(/\s+/))));
    return words.has(value) ? undefined : `tables: ${lines.filter((l) => l.startsWith("### ")).join(", ") || "none"}`;
  }
  let suggestions: Suggestion[];
  if (!c.slot) suggestions = analysis.clauses.flatMap((cl) => cl.detectors);
  else {
    const slot = analysis.clauses.flatMap((cl) => cl.slots).find((s) => s.text.toLowerCase() === c.slot.toLowerCase());
    if (!slot) return `no slot *${c.slot}* (slots: ${analysis.clauses.flatMap((cl) => cl.slots.map((s) => s.text)).join(", ")})`;
    if (kind === "no-gap") return slot.skipped || slot.suggestions.length ? undefined : "no suggestion";
    suggestions = slot.suggestions;
  }
  const shown = () => suggestions.map((s) => kindsOf(s).join("/")).join(", ") || "none";
  switch (kind) {
    case "link":
      return suggestions.some((s) => suggestionLinks(s).includes(value)) ? undefined : `links ${[...new Set(suggestions.flatMap(suggestionLinks))].join(", ") || "nothing"}`;
    case "not":
      return suggestions.some((s) => suggestionLinks(s).includes(value)) ? "links it" : undefined;
    case "first":
      return suggestions[0] && kindsOf(suggestions[0]).includes(value) ? undefined : `suggestions: ${shown()}`;
    case "has":
      return suggestions.some((s) => kindsOf(s).includes(value)) ? undefined : `suggestions: ${shown()}`;
    case "sense":
      return suggestions.some((s) => sensesOf(s).includes(value.toLowerCase())) ? undefined : `senses: ${[...new Set(suggestions.flatMap(sensesOf))].join(", ") || "none"}`;
    case "form":
      return suggestions.some((s) => wordsOf(s).includes(value)) ? undefined : `spells ${[...new Set(suggestions.flatMap(wordsOf))].join(" ") || "nothing"}`;
    case "shape": {
      const forms = suggestions.flatMap((s) => (s.kind === "job" || s.kind === "entry" ? [s.form] : []));
      return forms.includes(value) ? undefined : `forms: ${forms.join(" | ") || "none"}`;
    }
    case "sake": {
      const spelled = suggestions.flatMap((s) => (s.kind === "job" || s.kind === "entry") && s.link === "sakes.md#sake-inventory" && s.phrase ? [s.phrase] : []);
      if (value === "none") return spelled.length ? `spells ${spelled.join(" ")}` : undefined;
      const [role = "", tail = ""] = value.split("-");
      return spelled.some((w) => w.startsWith(role) && w.split(" ")[0]!.endsWith(tail)) ? undefined : `spells ${spelled.join(" ") || "nothing"}`;
    }
    case "reach": {
      const [seam, sense = ""] = value.split(":");
      const seamed = suggestions.filter((s) => reachSeam(s) === seam);
      if (!seamed.length) return `no ${seam} job: ${shown()}`;
      const roots = analysis.clauses.flatMap((cl) => cl.slots).flatMap((sl) => sl.suggestions).filter((s) => sensesOf(s).includes(sense.toLowerCase()));
      const spelled = seamed.flatMap((s) => (s.kind === "job" || s.kind === "entry") && s.phrase ? [s.phrase] : []);
      const hit = spelled.some((word) => roots.some((r) => r.kind === "lexicon" ? word.includes(`${r.form}${seam}`) : r.kind === "role" && word.includes(`${r.root}${seam}`)));
      return hit ? undefined : `spells ${spelled.join(" ") || "nothing"} (roots for *${sense}*: ${roots.length})`;
    }
    default:
      return "no-gap needs a slot";
  }
}
