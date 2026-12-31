/**
 * The translation reference: every table of the cheat sheets and the recipe pages with its Ageben written as morph
 * gloss, and every lexicon root by its English senses. A model that writes the gloss needs nothing else to name a
 * word, and the gloss speller (spell.ts) spells what it writes, so no Ageben spelling is in it and a respelling never
 * changes it. Built from the docs and the lexicon alone: a form a page or a sheet gains is in the reference with no
 * edit here (docs/meta/procedures/english-helper.md#reference).
 *
 * Node-free: load.ts reads the pages and hands their text in.
 */
import { stripFormTags } from "../forms/form-tag.js";
import { memberText } from "../forms/set-jobs.js";
import { parseWholeWord } from "../forms/word-reads.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { BANDS, type Band } from "../lint/bands.js";
import { classify, type ClassifyTables } from "../parse/classify.js";
import type { HookJob } from "../parse/hook-jobs.js";
import { GlossLabelError } from "../parse/morph-gloss-tables.js";
import { morphGlossFor, morphGlossLine } from "../parse/morph-gloss.js";
import { unlessRejected } from "../parse/try-parse.js";
import { frontLeaf, leafLabel, splitLeaf } from "../forms/leaf-front.js";
import { plainCell, siteLink, stageBand, tableCells } from "./paradigms.js";
import { stem } from "./stem.js";

/** One table row as prompt text: its forms as glosses in backticks, its English, the stems a lookup finds it by, and its band. */
export type ReferenceRow = { text: string; cues: string[]; band?: Band };
/** One table of a page, under the heading it sits in. */
export type ReferenceTable = { page: string; heading: string; rows: ReferenceRow[] };
export type TranslationReference = {
  /** The cheat sheet tables: every closed word and pattern. */
  closed: ReferenceTable[];
  /** A doc example for each word or shape the closed tables do not show (coverage.ts `moreWords`), in reading order. */
  more: ReferenceRow[];
  /** The recipe tables: an English cue and how to say it. */
  recipes: ReferenceTable[];
  /** One entry per root, then per listed compound, in the CSVs' order. */
  vocabulary: VocabularyEntry[];
};
/** A root or listed compound by its form (never shown), its labels, and its line: its senses, which are those labels, and its search words. */
export type VocabularyEntry = { form: string; labels: string[]; line: string };

/** The gloss of an Ageben span: a sentence, or one word (a lone hook in the sense `job` gives it); undefined for notation. */
export function spanGloss(span: string, tables: ClassifyTables, job: HookJob): string | undefined {
  if (span.includes("…")) return undefined;
  if (!/\s/.test(span)) {
    const word = unlessRejected(() => parseWholeWord(span, tables.wordParser, tables.inventory));
    if (word?.family.kind === "hook") {
      try {
        return morphGlossFor(classify(word, tables), tables, { hookJob: job });
      } catch (error) {
        // A hook with no label in that job (a resume hook before a landmark) has one in the sentence reading below.
        if (!(error instanceof GlossLabelError)) throw error;
      }
    }
  }
  return unlessRejected(() => morphGlossLine(span, tables, { strict: true }));
}

/** The job a table's lone hooks have, by what its row and its heading say: before a landmark, between two phrases, or opening a sentence. */
function hookJobOf(row: string, heading: string): HookJob {
  if (/place hook/i.test(row)) return "extraNoun";
  if (/hook on the clause/i.test(row)) return "clause";
  if (/\/b\/|\bbl-|landmark|extra noun/i.test(row) || /extra noun|place|landmark/i.test(heading)) return "extraNoun";
  if (/between|same-role/i.test(row)) return "clause";
  return "discourse";
}

const ITALIC = /(?<![*\w])\*([^*]+)\*(?![*\w])/g;

/**
 * Every table of a page, its Ageben glossed. A row with no span that glosses teaches no word, so it is left out.
 * `bandOf` gives a linked section's band: a row with no Stage cell takes the highest band it links.
 */
export function referenceTables(page: string, markdown: string, tables: ClassifyTables, bandOf: (link: string) => Band | undefined): ReferenceTable[] {
  const out: ReferenceTable[] = [];
  let heading = "";
  let fence = false;
  const lines = markdown.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]+/g, "")).split("\n");
  for (let k = 0; k < lines.length; k++) {
    const line = lines[k]!;
    if (/^\s*```/.test(line)) fence = !fence;
    if (fence) continue;
    const h = /^#{1,6}\s+(.*?)\s*(?:\{#[^}]+\})?$/.exec(stripFormTags(line));
    if (h) heading = plainCell(h[1]!);
    if (!line.startsWith("|") || !/^\|[\s:|-]+\|$/.test(lines[k + 1] ?? "")) continue;
    const header = tableCells(line);
    const stage = header.findIndex((c) => c.toLowerCase() === "stage");
    const rows: ReferenceRow[] = [];
    for (k += 2; k < lines.length && lines[k]!.startsWith("|"); k++) {
      const cells = tableCells(lines[k]!);
      const kept = cells.filter((_, c) => c !== stage);
      const job = hookJobOf(kept.join(" "), heading);
      let glossed = 0;
      const text = kept
        .map((cell) =>
          unlinked(cell).replace(/`([^`]+)`/g, (span, form: string) => {
            const gloss = spanGloss(form.trim(), tables, job);
            if (gloss === undefined) return span;
            glossed++;
            return `\`${gloss}\``;
          }),
        )
        .map((cell) => proseCell(cell))
        .filter(Boolean)
        .join(" — ");
      if (!glossed) continue;
      const english = kept.flatMap((c) => [...c.replace(/`[^`]*`/g, " ").matchAll(ITALIC)].map((m) => m[1]!)).join(" ");
      const links = [...lines[k]!.matchAll(/\]\(([^)\s]+)\)/g)].flatMap((m) => siteLink(m[1]!) ?? []);
      const linked = links.flatMap((l) => bandOf(l) ?? []);
      const band = stage >= 0 ? stageBand(cells[stage]) : linked.length ? BANDS[Math.max(...linked.map((b) => BANDS.indexOf(b)))] : undefined;
      rows.push({ text, cues: [...new Set(stems(english))], ...(band ? { band } : {}) });
    }
    k--;
    if (rows.length) out.push({ page, heading, rows });
  }
  return out;
}

/** A cell with each link's text in place of the link; the text may hold code spans with brackets of their own. */
const unlinked = (cell: string): string => cell.replace(/\[((?:`[^`]*`|[^\]`])*)\]\([^)\s]*\)/g, "$1");

/** A cell as prompt text: no HTML or bold marks; italics stay, since they mark the English. */
function proseCell(cell: string): string {
  return cell
    .replace(/<[^>]+>/g, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** The stems of an English text's words, in order. */
export function stems(english: string): string[] {
  return (english.toLowerCase().match(/[a-z]+(?:['’][a-z]+)?|\d+/g) ?? []).map(stem);
}

/** A lexicon row, as the vocabulary reads it: a published root or a listed compound's stem, and its search words. */
export type VocabularyRow = { stem: string; aliases?: readonly string[] };

/** The fronts whose label for a root can differ from its noun label (`v-bark` beside `z-dog`). */
const VARYING_FRONTS = [ROLE.verb, ROLE.adjective, ROLE.adverb] as const;

/** Each root as `everyday sense / abstract sense [labels only one front has] (search words)`, in the rows' order. */
export function vocabularyEntries(rows: readonly VocabularyRow[], tables: ClassifyTables): VocabularyEntry[] {
  const label = (front: (typeof VARYING_FRONTS)[number] | typeof ROLE.subject, root: string, ending: typeof ENDING.concrete | typeof ENDING.abstract) => {
    const gloss = unlessRejected(() => morphGlossLine(`${memberText("form.roleLetter", front)}${root}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`, tables, { strict: true }));
    return gloss === undefined ? undefined : splitLeaf(gloss).label;
  };
  return rows.map(({ stem: root, aliases }) => {
    const sides = ([ENDING.concrete, ENDING.abstract] as const).map((ending) => ({ ending, noun: label(ROLE.subject, root, ending) }));
    const only = sides.flatMap(({ ending, noun }) =>
      VARYING_FRONTS.flatMap((front) => {
        const own = label(front, root, ending);
        // A capital label is a stance or mood overlay, which the closed tables teach.
        return own && own !== noun && !/[A-Z]/.test(own) ? [frontLeaf(front, own)] : [];
      }),
    );
    const senses = sides.flatMap((s) => s.noun ?? []);
    const line = `${senses.join(" / ")}${only.length ? ` [${only.join(", ")}]` : ""}${aliases?.length ? ` (${aliases.join(", ")})` : ""}`;
    return { form: root, labels: [...senses, ...only.map(leafLabel)], line };
  });
}
