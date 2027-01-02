/**
 * Writing spans whose words the meaning view keeps as text (spans.md#writing, spans-as-words.md): a literal term in a
 * role (`d@[onuren alazun]`, `d<kimchi>`), and the span label every span word's gloss starts with, from the marks the
 * reader copies into its `values` (`bracket`, `marks`, `close`, `payload`).
 */
import type { Pos } from "../parse/types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { glossToAgeben, seriesGlossIndex, writtenGloss } from "../parse/gloss-inverse.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { termEntry } from "./entries.js";
import { claimGloss } from "./claim.js";
import { isSpellMiss } from "./gaps.js";
import { citeGloss } from "./terms-quote.js";
import { noRule, ownFrames } from "./terms.js";
import type { Ending } from "./words.js";
import { frontText, frontLeaf, LEFT_BOUND, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

/** A span's package label by its bracket (spans.md#writing): `[…]` a cite, `<…>` opaque writing, `(…)` an aside. */
const SPAN_TYPE: Record<string, string> = { "[": "CITE", "<": "OPAQUE", "(": "ASIDE" };

/** The values a span word carries that its label writes; the role letter and ending are the word's own. */
const SPAN_KEYS = new Set(["bracket", "marks", "close", "payload", "pos", "ending"]);

/**
 * A span's label and close (glosses.md#round-trip): `NAME.` for a proper span (`@`, spans.md#exact-approximate-proper),
 * the package by its bracket, `.instance` for `^@`, `.about` for the approximate `~`; the editorial close (`#`,
 * span-nesting.md) after the bracket. A value it does not know is a gap.
 */
export function spanLabel(values: Readonly<Record<string, string>>): { label: string; close: string } {
  for (const key of Object.keys(values)) if (!SPAN_KEYS.has(key)) throw noRule(`a span with ${key}`);
  const type = SPAN_TYPE[values["bracket"] ?? ""];
  if (!type) throw noRule(`a span in ${values["bracket"] ?? "no"} brackets`);
  const marks = values["marks"] ?? "";
  if (/[^~^@]/.test(marks) || (marks.includes("^") && !marks.includes("@"))) throw noRule(`a span marked ${marks}`);
  const label = `${marks.includes("@") ? "NAME." : ""}${type}${marks.includes("^") ? ".instance" : ""}${marks.includes("~") ? ".about" : ""}`;
  return { label, close: values["close"] ?? "" };
}

/**
 * The words of a span the view keeps as text: opaque writing quoted (`OPAQUE["kimchi"]`), a proper cite as its name
 * words (`NAME.CITE[Onuren | Alazun]`, spans.md#exact-approximate-proper), any other cite quoted (`CITE["odoze"]`).
 */
export function payloadGloss(pos: LeafFront, values: Readonly<Record<string, string>>, tables?: ClassifyTables): string {
  const payload = values["payload"];
  if (payload === undefined) throw noRule("a span whose words the view does not hold");
  const { label, close } = spanLabel(values);
  const words = payload.split(/\s+/).filter(Boolean);
  const named = label.startsWith("NAME.CITE") && words.every((word) => /^[a-z]+$/.test(word));
  const capital = (word: string): string => (tables ? nameLabel(word, tables) : `${word.charAt(0).toUpperCase()}${word.slice(1)}`);
  // A plain cite of name citations (spans-as-words.md: `glegon d[onuren]`, `CITE[Onuren]`; `glegon d[onuren alazun]`,
  // `CITE[Onuren | Alazun]`, as terms-quote.ts `fragmentGloss` writes them) is those names, the gloss its words read
  // as, an approximate one (`~`) too; any other plain cite is quoted.
  const citedNames = !named && label.startsWith("CITE") && tables !== undefined && words.length > 0 && words.every((word) => /^[a-z]+$/.test(word) && spellsAs(capital(word), word, tables));
  const inner = named || citedNames ? words.map(capital).join(" | ") : `"${payload}"`;
  return frontLeaf(pos, `${label}[${inner}]${close}`);
}

/**
 * The name a written word glosses as (`onuren` → `Onuren`): the gloss the tables read it as when that is a name, so a
 * word whose ending the inventory spells otherwise is labelled by its code (`onurel` → `Onuren` when the inventory
 * writes the name ending `l`); else the word capitalized.
 */
export function nameLabel(word: string, tables: ClassifyTables): string {
  const gloss = writtenGloss(word, tables);
  return gloss && /^[A-Z][a-z]*$/.test(gloss) ? gloss : `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
}

/** Whether `gloss` spells as `word` alone. */
export function spellsAs(gloss: string, word: string, tables: ClassifyTables): boolean {
  try {
    return glossToAgeben(gloss, tables, seriesGlossIndex(tables)) === word;
  } catch (error) {
    // A name no form spells is quoted instead; any other throw is a bug.
    if (!isSpellMiss(error)) throw error;
    return false;
  }
}

/**
 * A literal term in a role (spans.md#writing): its span under the role letter, after a name-mention adjective
 * (spans-as-words.md: `glegon d[onuren]`, `[gl-NAME.MENTION | d-CITE[Onuren]]`), the one word a literal takes on it.
 * A mention's cite whose words the view reads as their own text (`content`, spans-as-words.md#mention:
 * `glegol z[zazozon vozuyel] gamezem.`) is written from those readings, as a quote's are (terms-quote.ts
 * `citeGloss`: `z-CITE[z-Azozon | v-sing]`); one with no `content` keeps its payload.
 */
export function literalRoleWord(term: Extract<MeaningTerm, { kind: "literal" }>, pos: ClaimRole, _ending: Ending | undefined, tables: ClassifyTables): string {
  const details = ("details" in term ? (term.details as readonly MeaningDetail[] | undefined) : undefined) ?? [];
  const [mention, ...more] = details;
  if (more.length || (mention && !isMention(mention))) throw noRule("a literal with a word on it");
  const values: Record<string, string> = { ...(term.values ?? {}), payload: term.payload };
  const under = values["pos"] as Pos | undefined;
  if (under !== undefined && under !== pos) throw noRule(`a literal under /${frontText(under)}/ in a /${frontText(pos)}/ role`);
  const span = term.content?.length ? citeGloss(pos, term.content, (reading) => claimGloss(reading, tables), values) : payloadGloss(pos, values, tables);
  return mention ? `[${frontLeaf(LEFT_BOUND, mention.values["gloss"]!)} | ${span}]` : span;
}

/** A name-mention adjective (spans-as-words.md), which the view keeps as its gloss. */
const isMention = (detail: MeaningDetail): boolean =>
  detail.key === "lexReading:mention" && detail.kind === "adjective" && detail.values["gloss"] !== undefined && Object.keys(detail.values).every((key) => key === "gloss" || key === "ending") && !detail.details?.length && !detail.frames?.length;

export const LITERAL_TERMS = termEntry(["literal"], literalRoleWord);

/**
 * A loan word as the verb (spans.md#pos: `zalazun dazozon v<google>.`): a thing whose stem is
 * the span's spelling and whose one frame is the span, written as the span on `/v/` (`v-OPAQUE["google"]`). Anything
 * else on it is not a loan verb.
 */
export function spanVerb(term: Extract<MeaningTerm, { kind: "thing" }>, tables: ClassifyTables): string | undefined {
  const [frame, ...rest] = ownFrames(term.frames);
  if (frame?.key !== "unit:writingSpan" || frame.values["pos"] !== ROLE.verb || rest.length || term.details.length) return undefined;
  const plain = Object.entries(term.values).every(([key, value]) => key === "ending" && value === ENDING.concrete);
  if (!plain || (frame.values["ending"] ?? ENDING.concrete) !== ENDING.concrete) throw noRule("a loan verb with a word on it");
  return payloadGloss(ROLE.verb, frame.values, tables);
}
