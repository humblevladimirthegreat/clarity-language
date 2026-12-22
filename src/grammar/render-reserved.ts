// The generated entries of `docs/meta/unassigned-reserved.md` (`npm run unassigned-rows`): from the reservation rows
// (a rejection row, word rule or rule exception with status `open` or `closed`), one block per family and page section,
// each row one bullet in the page's own style: its status, the decision link (closed) or note (open), its advice,
// the rejected spellings (its `reject` witnesses), what the parser does with them, and the row id.
//
// Pure: the files and the page come in as arguments (scripts/unassigned-rows.ts reads them). A family is a grammar
// file by name (`src/grammar/hinge.ts` → `hinge`), or its folder for a file in a family folder
// (`src/grammar/hooks/ranges.ts` → `hooks`); rows are grouped by family and site (the cite's anchor, else the row's
// `site`, else the decision's, else `(no cite)`), never by the file's page. PLACEMENT puts each group under a page
// heading.
//
// Format (render-reserved.test.ts shows it):
//   <!-- generated:unassigned-rows FAMILY -->
//   - **closed ([D-58](design-decisions.md)):** Spellings: `zolamalrawal vayebel.`; parser: no word. Row `numeric.rootFirst`.
//   - **open:** NOTE Spellings: `aor zazozon vowurol.`, …; parser: `hookDiscourseStack`. Row `reserved.discourseStackedR`.
//   - **open:** NOTE No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness. Row `…`.  (a row with `noSpelling`)
//   - **open:** NOTE ADVICE Spellings: …                                    (a row with `advice`: after the note,
//                                                                            or after the decision link)
//   <!-- /generated -->
// A block sits right after its section's `Source:` line (else right after the heading); `--write` removes every
// block and puts them back there, so writing twice gives the same page.
import { decisionAnchor, rowSite } from "./expand.js";
import { NO_CITE, slotString } from "./render.js";
import type { ConstructionRow, GrammarFile, Reject, RuleException, WordRule } from "./types.js";

export const RESERVED_START = "<!-- generated:unassigned-rows";
export const RESERVED_END = "<!-- /generated -->";

/** The page the entries are written into. */
export const RESERVED_PAGE = "unassigned-reserved.md";

/**
 * Where a group of rows goes: `family|site` → the page heading's text (without `## ` and `{#id}`). A site is the
 * row's first cite anchor, else its `site`, else its decision's anchor (`design-decisions.md#D-56` for a D-id), else
 * `(no cite)`.
 * `family|*` places every group of the family no other key places.
 */
export const PLACEMENT: Readonly<Record<string, string>> = {
  "joins|(no cite)": "Restrictors (`/h/` / `/w/`)",
  "knowing|knowing.md#may": "Turn words (`/y/`)",
  "numbers|*": "Numbers — free forms",
  "comparatives|comparative-arity.md#place-on-a-scale": "Numbers — free forms",
  "comparatives|*": "Joins",
  "relations|relations.md#likeness": "Hosted relations",
  "relations|relations.md#like-nothing-else": "Hosted relations",
  "relations|same-role-words.md#before-and-after": "Role-letter structure",
  "relations|same-role-words.md#same-role-words": "Role-letter structure",
  "knowing|knowing.md#when-unsure": "Closed-root endings",
  "knowing|dated-channel.md#counting-from-now": "Hosted relations",
  "knowing|residue-and-former.md#former-climate": "Hosted relations",
  "knowing|evidentiality.md#hand-depth": "Numbers — free forms",
  "knowing|evidentiality.md#evidentiality": "Pronouns and plurality",
  "knowing|evidentiality.md#carry-forward": "Turn words (`/y/`)",
  "knowing|permission-consent.md#say-words": "Say words",
  "knowing|permission-consent.md#permission": "Say words",
  "knowing|permission-consent.md#consent": "Say words",
  "residue|already-still-yet.md#stage-of-change": "Role-letter structure",
  "endings|proper-names.md#name-instance--ln": "Name instances (`-ln`)",
  "clause|clause.md#extra-nouns": "Role-letter structure",
  "clause|clause.md#role-letters": "Role-letter structure",
  "clause|clause.md#adjective-detail-w": "Role-letter structure",
  "clause|left-bound-adjectives.md#left-bound-adjectives": "Role-letter structure",
  "speech|speech-moves.md#turn-y": "Turn words (`/y/`)",
  "speech|speech-moves.md#vocative": "Turn words (`/y/`)",
  "speech|speech-moves.md#interjections-reactions": "Turn words (`/y/`)",
  "speech|speech-moves.md#speech-act-statement-question-command": "Turn words (`/y/`)",
  "speech|speech-moves.md#act-word-order": "Turn words (`/y/`)",
  "speech|firm-soft.md#firm-or-soft-act": "Turn words (`/y/`)",
  "speech|firm-soft.md#act-for-now": "Turn words (`/y/`)",
  "speech|more-turn-words.md#doubled-act": "Turn words (`/y/`)",
  "speech|more-turn-words.md#stacked-acts": "Turn words (`/y/`)",
  "speech|more-turn-words.md#describe-turn-word": "Turn words (`/y/`)",
  "speech|tone-marks.md#showing-your-tone": "Vowel series and tone marks",
  "dependents|dependents.md#hinges": "Stand-ins and dependents",
  "dependents|dependents.md#so-that": "Stand-ins and dependents",
  "dependents|stand-in-vowels.md#stand-in": "Stand-ins and dependents",
  "dependents|stand-in-vowels.md#stand-in-back": "Stand-ins and dependents",
  "dependents|stand-in-roles.md#speech-act-verbs": "Stand-ins and dependents",
  "dependents|sentence-linkers.md#sentence-linkers": "Sentence linkers (`/x/`)",
  "dependents|sentence-linkers.md#continue-x-overview": "Sentence linkers (`/x/`)",
  "compounds|conversation-length.md#conversation-length": "Role compounds",
  "pronouns|pronouns.md#role-pointers": "Role pointers",
  "pronouns|pronouns.md#a-new-one": "Role pointers",
  "pronouns|pronouns.md#share": "Role pointers",
  "pronouns|tag-pronouns.md#naming-with-a-tag": "Tag pronouns",
  "pronouns|tag-pronouns.md#tag-pairs": "Tag pronouns",
  "pronouns|resume-sense.md#resuming-in-a-different-role": "Pronouns and plurality",
  "plurality|plurality.md#associative": "Pronouns and plurality",
  "plurality|collectives.md#vocatives-y": "Pronouns and plurality",
  "plurality|collectives.md#associate-set-resolution": "Pronouns and plurality",
  "joins|joins.md#unspecified-member-r-phrase": "Joins",
  "joins|joins.md#clause-joins": "Joins",
  "joins|clause-sequence.md#clause-sequence": "Joins",
  "joins|join-limits.md#allowed-joins-by-pos": "Joins",
  "joins|universals-domains.md#kind-reference": "Joins",
  "joins|universals-domains.md#bound-tags": "Tag pronouns",
  "joins|verb-and-stance-joins.md#vp-clause-forms": "Joins",
  "hooks|(no cite)": "Hooks — in-clause",
  "hooks|discourse-hooks.md#stacked-discourse": "Hooks — in-clause",
  "hooks|discourse-hooks.md#discourse": "Hooks — in-clause",
  "hooks|hooks.md#including-am-al": "Hooks — in-clause",
  "hooks|hooks.md#since": "Hooks — in-clause",
  "hooks|hooks.md#extra-noun": "Hooks — in-clause",
  "hooks|in-clause-hooks.md#hook-resume": "Hooks — in-clause",
  "hooks|hooked-joins.md#hooked-joins-endings": "Hooks — in-clause",
  "hooks|ranges.md#ranges": "Hooks — in-clause",
  "hooks|ranges.md#number-ranges": "Hooks — in-clause",
  "hooks|design-decisions.md#D-84": "Hooks — in-clause",
  "hooks|design-decisions.md#D-22": "Hooks — in-clause",
  "hooks|design-decisions.md#D-49": "Hooks — in-clause",
  "hooks|hook-compounds.md#hook-compounds": "Hook compounds",
  "hooks|hook-compounds.md#hook-prefixes": "Hook prefixes",
  "hooks|hooked-joins.md#hooked-joins": "Hooked joins",
  "hooks|hooked-joins.md#hooked-joins-hooks": "Hooked joins",
  "hooks|hooked-joins.md#hooked-joins-point-back": "Hooked joins",
  "hooks|hooked-joins.md#hooked-joins-time": "Hooked joins",
  "hooks|hooked-joins.md#hooked-joins-clause": "Hooked joins",
  "knowing|design-decisions.md#pointers-in-a-seam": "Role pointers",
  "knowing|design-decisions.md#D-56": "Tag pronouns",
  "knowing|design-decisions.md#D-68": "Pronouns and plurality",
  "knowing|(no cite)": "Holder seams",
  "numeric-prefixes|design-decisions.md#hooked-joins": "Hooked joins",
  "numeric-prefixes|*": "Numbers — numeric prefixes",
  "predication|predication.md#property-is-adj": "Identity (`IDENTITY`)",
  "predication|predication.md#identity": "Identity (`IDENTITY`)",
  "predication|predication.md#existence": "Role-letter structure",
  "predication|label-reach.md#identity-endings": "Hosted relations",
  "predication|label-seams.md#reach-vowels": "Label reach",
  "predication|label-seams.md#reach-role": "Role compounds",
  "questions|questions.md#fill-ask": "Role-letter structure",
  "questions|questions.md#polar-particle": "Turn words (`/y/`)",
  "questions|polar-inventory.md#check-backs": "Turn words (`/y/`)",
  "questions|topic.md#topic": "Turn words (`/y/`)",
  "fill-ask|fill-ask-jobs.md#short-replies": "Role-letter structure",
  "fill-ask|fill-ask-jobs.md#whose": "Role-letter structure",
  "dependents|sentence-linkers.md#past-a-period": "Role-letter structure",
  "spans|spans.md#pos": "Spans",
  "spans|span-nesting.md#close-forms-complete-editorial-close-all": "Spans",
  "spans|spans.md#y-spans": "Turn words (`/y/`)",
  "spans|scope-islands.md#scope-islands": "Role-letter structure",
  "causation|because-and-iff.md#choosing-a-hinge": "Stand-ins and dependents",
  "sakes|sakes.md#word-shape": "Values and sakes",
  "sakes|ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake": "Values and sakes",
  "sakes|bars.md#bars": "Comparison bars",
  "restrictors|list-structure.md#respectively": "Restrictors (`/h/` / `/w/`)",
  "restrictors|more-occasions.md#unspecified-member-r": "Restrictors (`/h/` / `/w/`)",
  "restrictors|more-occasions.md#more-occasions": "Restrictors (`/h/` / `/w/`)",
  "roles|*": "Role compounds",
  "roles|role-parts.md#content-of-the-event": "Role letter + `w` + vowel + consonant",
  "intention|intention.md#plan": "Role-letter structure",
  "intention|want-and-decide.md#whose-intention": "Role-letter structure",
  "intention|can-and-cant.md#ability": "Role compounds",
  "intention|can-and-cant.md#ability-fallback": "Role compounds",
  "intention|can-and-cant.md#can-t-xe-xo-xu": "Vowel series and tone marks",
  "feelings|*": "Values and sakes",
  "topic|topic.md#topic-pronoun": "Pronouns and plurality",
};

/** One reservation row as the page shows it. */
export type ReservedEntry = {
  family: string;
  id: string;
  kind: "construction" | "wordRule" | "exception";
  status: "open" | "closed";
  site: string;
  note?: string;
  decision?: string;
  /** What to write instead, shown after the note or the decision link. */
  advice?: string;
  spellings: string[];
  /** What the parser does with the spellings: a rejection id each, or `no word`. */
  parser: string[];
  noSpelling?: true;
  /** A rule exception's slot, as render.ts writes it (an exception has no witnesses). */
  slot?: string;
};

/**
 * A grammar file's family: the folder's name for a file in a family folder (`src/grammar/hooks/ranges.ts` → `hooks`),
 * else its file name without the folder and `.ts` (`src/grammar/hinge.ts` → `hinge`).
 */
export const familyOf = (file: GrammarFile): string => /^src\/grammar\/([^/]+)\//.exec(file.file)?.[1] ?? file.file.replace(/^.*\//, "").replace(/\.ts$/, "");

const textOf = (r: Reject): string => (typeof r === "string" ? r : r.text);

/** The parser's outcome per witness, deduplicated in order: the witness's own id, else the row's, else `no word`. */
function parserOf(row: { rejection?: string | undefined; noWord?: true | undefined; reject?: Reject[] }): string[] {
  const own = row.noWord || !row.rejection ? "no word" : `\`${row.rejection}\``;
  const out = (row.reject ?? []).map((r) => (typeof r === "string" ? own : `\`${r.rejection}\``));
  if (out.length === 0) out.push(own);
  return [...new Set(out)];
}

const siteOf = (row: { cite?: ConstructionRow["cite"]; decision?: string | undefined; site?: string | undefined }): string => {
  const site = rowSite(row);
  if (!site) return NO_CITE;
  return site;
};

function entryOf(family: string, kind: ReservedEntry["kind"], row: ConstructionRow | WordRule): ReservedEntry {
  const rejection: string | undefined = row.rejection;
  const entry: ReservedEntry = {
    family,
    id: row.id,
    kind,
    status: row.status as "open" | "closed",
    site: siteOf(row),
    spellings: row.reject.map(textOf),
    parser: parserOf({ rejection, noWord: row.noWord, reject: row.reject }),
  };
  if (row.note) entry.note = row.note;
  if (row.decision) entry.decision = row.decision;
  if (row.advice) entry.advice = row.advice;
  if (row.noSpelling) entry.noSpelling = true;
  return entry;
}

function exceptionOf(family: string, rule: WordRule, e: RuleException): ReservedEntry {
  const entry: ReservedEntry = {
    family,
    id: e.id,
    kind: "exception",
    status: e.status,
    site: siteOf({ cite: rule.cite, decision: e.status === "closed" ? e.decision : undefined }),
    spellings: [],
    parser: [e.noWord || !rule.rejection ? "no word" : `\`${rule.rejection}\``],
    slot: slotString(e.slot),
  };
  if (e.status === "open") entry.note = e.note;
  else entry.decision = e.decision;
  if (e.noSpelling) entry.noSpelling = true;
  return entry;
}

const reserved = (status: string | undefined): boolean => status === "open" || status === "closed";

/** Every reservation row of the files, in file order: word rules (each followed by its exceptions), then construction rows. */
export function reservedEntries(files: readonly GrammarFile[]): ReservedEntry[] {
  const out: ReservedEntry[] = [];
  for (const file of files) {
    const family = familyOf(file);
    for (const rule of file.wordRules ?? []) {
      if (reserved(rule.status)) out.push(entryOf(family, "wordRule", rule));
      for (const e of rule.exceptions ?? []) out.push(exceptionOf(family, rule, e));
    }
    for (const row of file.constructions ?? []) if (reserved(row.status)) out.push(entryOf(family, "construction", row));
  }
  return out;
}

/** The heading a row goes under, or undefined when PLACEMENT has no key for its group. */
export function headingOf(entry: ReservedEntry, placement: Readonly<Record<string, string>> = PLACEMENT): string | undefined {
  return placement[`${entry.family}|${entry.site}`] ?? placement[`${entry.family}|*`];
}

/** `[D-58](design-decisions.md)`, or `[pointers in a seam](design-decisions.md#pointers-in-a-seam)` for a named section. */
export function decisionLink(decision: string): string {
  if (/^D-\d+$/.test(decision)) return `[${decision}](design-decisions.md)`;
  const anchor = decisionAnchor(decision);
  const id = anchor.slice(anchor.indexOf("#") + 1);
  const page = anchor.slice(0, anchor.indexOf("#"));
  return `[${id.replace(/-/g, " ")}](${page}#${id})`;
}

/** One bullet. */
export function entryLine(e: ReservedEntry): string {
  const head = e.status === "closed" ? `**closed (${e.decision ? decisionLink(e.decision) : "no decision"}):**` : "**open:**";
  const parts = [`- ${head}`];
  const sentence = (text: string): string => (/[.!?]$/.test(text) ? text : `${text}.`);
  if (e.note) parts.push(sentence(e.note));
  if (e.advice) parts.push(sentence(e.advice));
  if (e.slot) parts.push(`Slot \`${e.slot}\`.`);
  if (e.noSpelling) parts.push("No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness.");
  else if (e.spellings.length) parts.push(`Spellings: ${e.spellings.map((s) => `\`${s}\``).join(", ")}; parser: ${e.parser.join(", ")}.`);
  else parts.push(`Parser: ${e.parser.join(", ")}.`);
  parts.push(`Row \`${e.id}\`.`);
  return parts.join(" ");
}

/** One family's block under one heading. */
export function blockLines(family: string, entries: readonly ReservedEntry[]): string[] {
  return [`${RESERVED_START} ${family} -->`, ...entries.map(entryLine), RESERVED_END];
}

export type ReservedBlock = { heading: string; family: string; entries: ReservedEntry[]; lines: string[] };

/** The blocks by heading (in first-entry order) and family (in file order), and the rows no PLACEMENT key places. */
export function reservedBlocks(files: readonly GrammarFile[], placement: Readonly<Record<string, string>> = PLACEMENT): { blocks: ReservedBlock[]; unplaced: ReservedEntry[] } {
  const groups = new Map<string, ReservedBlock>();
  const unplaced: ReservedEntry[] = [];
  for (const e of reservedEntries(files)) {
    const heading = headingOf(e, placement);
    if (!heading) {
      unplaced.push(e);
      continue;
    }
    const k = `${heading}\0${e.family}`;
    let b = groups.get(k);
    if (!b) groups.set(k, (b = { heading, family: e.family, entries: [], lines: [] }));
    b.entries.push(e);
  }
  const blocks = [...groups.values()];
  for (const b of blocks) b.lines = blockLines(b.family, b.entries);
  return { blocks, unplaced };
}

// ---------------------------------------------------------------- the page

/** A `## ` heading's text without the `{#id}`. */
const headingText = (line: string): string => line.replace(/^##\s+/, "").replace(/\s*\{#[^}]*\}\s*$/, "").trim();

/** The page with every generated block removed (the blank line after each block too). */
export function stripBlocks(markdown: string): string {
  const lines = markdown.split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i]!.startsWith(RESERVED_START)) {
      out.push(lines[i]!);
      continue;
    }
    while (i < lines.length && lines[i] !== RESERVED_END) i++;
    if (lines[i + 1] === "") i++;
  }
  return out.join("\n");
}

/**
 * The page with the blocks written in: each right after its heading's `Source:` paragraph (else after the heading),
 * the blocks of one heading in the given order, each followed by a blank line. Throws on a heading not on the page.
 */
export function writeBlocks(markdown: string, blocks: readonly ReservedBlock[]): string {
  const lines = stripBlocks(markdown).split("\n");
  const byHeading = new Map<string, ReservedBlock[]>();
  for (const b of blocks) byHeading.set(b.heading, [...(byHeading.get(b.heading) ?? []), b]);
  const found = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    out.push(lines[i]!);
    if (!/^## /.test(lines[i]!)) continue;
    const here = byHeading.get(headingText(lines[i]!));
    if (!here) continue;
    found.add(headingText(lines[i]!));
    // The heading, its blank line, and a `Source:` paragraph with the blank line after it.
    if (lines[i + 1] === "") out.push(lines[++i]!);
    if (lines[i + 1]?.startsWith("Source:")) {
      while (i + 1 < lines.length && lines[i + 1] !== "") out.push(lines[++i]!);
      if (lines[i + 1] === "") out.push(lines[++i]!);
    }
    for (const b of here) out.push(...b.lines, "");
  }
  const missing = [...byHeading.keys()].filter((h) => !found.has(h));
  if (missing.length) throw new Error(`no heading on ${RESERVED_PAGE}: ${missing.map((h) => `## ${h}`).join(", ")}`);
  return out.join("\n");
}

// ---------------------------------------------------------------- taken

export type Taken = { family: string; id: string; status: string; witness: string; parser: string };

/**
 * The rows whose `reject` witnesses spell FORM: the whole witness, or one of its words (trailing punctuation
 * dropped). Every row with a reject witness counts, a reservation row or not, so an allowed rejection row names the
 * spelling too.
 */
export function takenBy(files: readonly GrammarFile[], form: string): Taken[] {
  const want = form.trim().replace(/[.!?]$/, "");
  const out: Taken[] = [];
  const look = (family: string, row: ConstructionRow | WordRule) => {
    const rejection: string | undefined = row.rejection;
    for (const r of row.reject) {
      const text = textOf(r);
      const words = text.replace(/[.!?]$/, "").split(/\s+/);
      if (text.replace(/[.!?]$/, "") !== want && !words.includes(want)) continue;
      const parser = typeof r === "string" ? (row.noWord || !rejection ? "no word" : rejection) : r.rejection;
      out.push({ family, id: row.id, status: row.status ?? "(no status)", witness: text, parser });
    }
  };
  for (const file of files) {
    for (const rule of file.wordRules ?? []) look(familyOf(file), rule);
    for (const row of file.constructions ?? []) look(familyOf(file), row);
  }
  return out;
}
