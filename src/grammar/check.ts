/**
 * The row check of the grammar tables (`npm run grammar-rows -- --check`, scripts/grammar-rows.ts). For each row of a
 * grammar file: every `accept` text parses and every `reject` text fails with the row's rejection id; every `same` and
 * `differ` pair holds (`sameReadings`; `unsettled` is a finding either way); every cite's anchor resolves and its
 * section still holds the quoted sentence; every solver template uses only the placeholders in `PLACEHOLDERS`; a
 * row's status fits its kind (an `open` row has a note, a `closed` row a decision whose anchor is on
 * `design-decisions.md`, a rejection row with a spelling has a rejected witness); a family row's boundary cells are the
 * engine's; a row's positions, scopes, count key and word kinds are in their closed lists, and its `site` is an anchor
 * of its page; a `wordShape` is a word shape whose sets, jobs and named functions exist, and each plain reject of its row has
 * a word that it matches and that no other row's shape matches, and a `noWord` row with no shape has its failing reject words covered by other rows' shapes (check-word-shape.ts); the word grammar's shape rows hold their ids, order and priorities, and two rows of one rule that can match one string state priorities that differ (check-shape-rows.ts); no two word rules share an id or a feature. A set row (`eachMember`) is checked as its member rows (expand.ts). The registry fields (`summary`,
 * `message` and the rest, registry.ts) are checked on the rows as written ({@link checkRegistryFields}), and so are the
 * class fields (`idKey`, `reads.classAnchor`, `reads.classNote`, a form's `note`: {@link checkClassFields}) and the
 * translation table's rows (a `solve` entry's or an every-program rule's `table`: {@link checkTableRows}). The word-kind
 * traits are checked on the files as written, before `expandRows` writes them out ({@link checkTraitRows}).
 * Coverage (`--page`): every construction id, rejection id, classification row and pair row whose anchor is on the
 * page is named by some row. The registries come in as plain lists ({@link CoverageRegistries}), so the check reads no
 * file itself: the script reads the pages and the registries and passes them in.
 */
import { type ClassifyTables, classify } from "../parse/classify.js";
import { withLexiconClosedRoots } from "../closed-roots.js";
import { parseWord } from "../forms/word.js";
import { ENDING } from "./jobs.generated.js";
import { memberSpelling } from "../forms/set-jobs.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { OVERLAY_KINDS } from "../lexicon-search.js";
import { boundaryCell } from "../parse/boundaries.js";
import { allTokens } from "../parse/tokens.js";
import { PROFILES } from "../parse/scope-profiles.js";
import { ConstructionError } from "../parse/enforce.js";
import { parseWithTables } from "../parse/parse-core.js";
import { unknownWordsWith } from "../parse/unknown-words.js";
import { sameReadings } from "../interpret/equal.js";
import { MEMBER_JOBS } from "../interpret/read-rows.js";
import { pageSections, type PageSections, type Section } from "../lint/learning-order.js";
import { GRAMMAR_SOURCES } from "./index.js";
import { pairName, summaryTextProblems } from "./summary-text.js";
import { DECISIONS_PAGE, MEMBER, citesOf, memberKey, decisionAnchor, expandRows, rowSite, sideRefs, solvesOf, witnessText } from "./expand.js";
import { teachingGaps, teachingProblems } from "./teaching.js";
import { effectiveTraits, groundCases, seatOf, shortReplyOfLayer, type Traits } from "./traits.js";
import { REJECTION_IDS } from "./ids.generated.js";
import { OVERLAY_PREFIX, entrySources, messageSources } from "./registry.js";
import { membersOf } from "./sets.generated.js";
import { invariant } from "../assert.js";
import { isDeepStrictEqual } from "node:util";
import { stripFormTags } from "../forms/form-tag.js";
import { ANAPHORS } from "./anaphors.js";
import { isParseRejection, tryParseWord, unlessRejected } from "../parse/try-parse.js";
import {
  ACT_AGREES,
  BIND_KINDS,
  BIND_STATES,
  COUNT_KEYS,
  HEAD_OVER,
  HOSTED_JOBS,
  HOST_SLOTS,
  PLACEHOLDERS,
  POSITIONS,
  SCOPES,
  UNIT_KINDS,
  WORD_KINDS,
  type AnaphorEntry,
  type ConstructionRow,
  type MemberFields,
  type FamilyRow,
  type FrameFamily,
  type GrammarFile,
  type Partner,
  type Preference,
  type Reject,
  type RuleException,
  type Slot,
  type SolverField,
  type SolverRule,
  type TranslationRow,
  type WordRule,
} from "./types.js";
import { BODY_POSITIONS, OPENING_POSITIONS } from "../realize/body-order.js";
import type { GapKind } from "../realize/realize.js";
import { type WordFailure, checkBody, checkShapeFields, checkShapeWitnesses, wordShapeCoverage, wordShapeOk } from "./check-word-shape.js";
import { checkShapeRows } from "./check-shape-rows.js";
import { sharedWitnesses, slotMiss, slotRuleProblems } from "./check-slots.js";
import type { AnaphorKind, ParseResult } from "../parse/types.js";

/** The file of the numeric prefix rows, where a word row's `prefixTwin` is (slotRuleProblems). */
const PREFIX_FILE = "src/grammar/numeric-prefixes.ts";

export type FindingKind = "summary" | "accept" | "teach" | "reject" | "same" | "differ" | "cite" | "placeholder" | "status" | "boundary" | "member" | "field" | "registry";

/** One thing a row claims that does not hold today. */
export type Finding = { file: string; row: string; kind: FindingKind; message: string };

export type CheckResult = { rows: number; findings: Finding[] };

/** What the check reads: the parser tables, and a grammar page's Markdown by file name (undefined: no such page). */
/** `teachingPage`: whether the teaching-witness gate holds a cited page (a grammar page, not an editor note); none when left out, as in a fixture that tests another rule. */
/** `families`: every family row of the grammar, for the checks that read other files' families (`checkTraitCites`); the checked files' own when left out. */
/** `sources`: every grammar file as written, for the owned summary text (summary-text.ts), whose order lists name other files' rows; the checked files when left out. */
export type CheckDeps = { tables: ClassifyTables; readPage: (page: string) => string | undefined; teachingPage?: (page: string) => boolean; families?: readonly FamilyRow[]; sources?: readonly GrammarFile[] };

/** Check every row of the given grammar files. */
export function checkGrammarFiles(files: readonly GrammarFile[], deps: CheckDeps): CheckResult {
  const pages = new Map<string, PageSections & { markdown: string } | undefined>();
  const sectionsOf = (page: string) => {
    if (!pages.has(page)) {
      const markdown = deps.readPage(page);
      pages.set(page, markdown === undefined ? undefined : { ...pageSections(page, markdown), markdown });
    }
    return pages.get(page);
  };
  let rows = 0;
  const findings: Finding[] = [];
  const accepted = acceptedWith(deps.tables);
  const expanded = files.map((file) => expandRows(file.constructions ?? [], MEMBER_JOBS));
  const sources = deps.sources ?? files.map((file) => SOURCES.get(file.file) ?? file);
  const families = deps.families ?? files.flatMap((file) => file.families ?? []);
  // The rows whose shape the matcher can lay over a reject: each row's own, and the others' (checkShapeWitnesses).
  const shapeNames = new Set(files.flatMap((file, i) => [...(file.wordRules ?? []), ...expanded[i]!]).flatMap((r) => (r.wordShape ? [r.id] : [])));
  const shaped = files.flatMap((file, i) => [...(file.wordRules ?? []), ...expanded[i]!]).filter((r) => r.wordShape && wordShapeOk(r.wordShape, shapeNames));
  const uncovered = new Set(wordShapeCoverage(files.flatMap((file, i) => [...(file.wordRules ?? []), ...expanded[i]!]), (word) => wordFailure(word, deps.tables)));
  for (const [i, file] of files.entries()) {
    const add = (row: string, kind: FindingKind, message: string) => findings.push({ file: file.file, row, kind, message });
    const constructions = expanded[i]!;
    const shared = sharedWitnesses(file.constructions ?? []);
    const rowsOf: [string, unknown][] = [
      ...(file.wordRules ?? []).map((r): [string, unknown] => [r.id, r]),
      ...constructions.map((r): [string, unknown] => [r.id, r]),
      // A form's empty `anchor` is the key whose page has no section for it (`FamilyRow.forms`), not a cite.
      ...(file.families ?? []).map((r): [string, unknown] => [`family ${r.family}`, { ...r, forms: r.forms.filter((f) => f.anchor !== "") }]),
      ...(file.everyProgram ?? []).map((r): [string, unknown] => [r.id, r]),
      ...(file.pairExceptions ?? []).map((r): [string, unknown] => [pairName(r), r]),
    ];
    rows += rowsOf.length;
    const decisionProblem = (decision: string) => {
      // A D-id names a row of the decisions table, which has no heading anchor of its own.
      if (/^D-\d+$/.test(decision)) {
        const page = sectionsOf(DECISIONS_PAGE);
        invariant(page, `${DECISIONS_PAGE}: no such page, so ${decision} cannot be checked`);
        const markdown = page.markdown;
        return new RegExp(`^\\| ${decision} \\|`, "m").test(markdown) ? undefined : `${decision}: no such row in the ${DECISIONS_PAGE} table`;
      }
      const anchor = decisionAnchor(decision);
      return anchor.startsWith(`${DECISIONS_PAGE}#`) ? citeProblem({ anchor }, sectionsOf) : `${anchor}: not an anchor of ${DECISIONS_PAGE}`;
    };
    for (const r of file.wordRules ?? []) {
      checkWitnesses(r, r.rejection, deps.tables, accepted, shaped, add);
      for (const message of teachingProblems(r, sectionsOf)) add(r.id, "teach", message);
      checkStatus(r, r.rejection, decisionProblem, add);
      checkSite(r, sectionsOf, add);
      checkShapeFields(r, (message) => add(r.id, "field", message), shapeNames);
      for (const e of r.exceptions ?? []) checkException(r.id, e, decisionProblem, add);
    }
    for (const r of constructions) {
      const slotCheck = (text: string, result: ParseResult) => slotMiss(r, text, result, deps.tables, shared.get(r.id)?.has(text) ?? false);
      checkWitnesses(r, constructionRejection(r), deps.tables, accepted, shaped, add, slotCheck);
      for (const message of teachingProblems(r, sectionsOf)) add(r.id, "teach", message);
      for (const gap of teachingGaps([r], sectionsOf).filter((g) => deps.teachingPage?.(g.page) ?? false)) add(r.id, "teach", `quotes ${gap.anchor} ("${gap.quote.replace(/\s+/g, " ")}"), but that section shows none of the row's teaching witnesses: add one, or a noTeaching reason for that anchor (grammar-tables.md#teaching-witnesses)`);
      checkStatus(r, constructionRejection(r), decisionProblem, add);
      checkSite(r, sectionsOf, add);
      checkShapeFields(r, (message) => add(r.id, "field", message), shapeNames);
      checkFields(r, add);
      for (const [a, b] of r.same ?? []) checkPair(r.id, "same", a, b, deps.tables, add);
      for (const [a, b] of r.differ ?? []) checkPair(r.id, "differ", a, b, deps.tables, add);
      for (const solve of solvesOf(r)) checkSolve(r.id, solve, add);
    }
    // The coverage rule: a `noWord` row with a plain reject and no shape of its own is covered by another row's shape.
    for (const id of uncovered) if (constructions.some((r) => r.id === id) || file.wordRules?.some((r) => r.id === id)) {
      add(id, "reject", "no row's wordShape matches every word of its plain rejects that fails, so the failed-word pass names no row: give this row a wordShape");
    }
    rows += file.wordShapes?.length ?? 0;
    checkShapeRows(file.wordShapes ?? [], (row, message) => add(row, "field", message));
    for (const r of file.everyProgram ?? []) checkRule(r.id, r.rule, add);
    for (const r of file.pairExceptions ?? []) if (Array.isArray(r.rules)) for (const rule of r.rules) checkRule(pairName(r), rule, add);
    for (const f of file.families ?? []) {
      checkBoundaryCells(f, add);
      checkFamilyTraits(f, add);
      checkTraitCites(f, families, add);
    }
    for (const m of file.memberEnglish ?? []) {
      if (!membersOf(m.set).some((member) => memberKey(m.set, member) === m.member)) add(`memberEnglish ${m.set}`, "member", `${m.member} is not a member of ${m.set}`);
    }
    for (const [row, value] of rowsOf) {
      for (const cite of citesIn(value)) {
        const message = citeProblem(cite, sectionsOf);
        if (message) add(row, "cite", message);
      }
    }
    for (const r of [...(file.wordRules ?? []), ...constructions])
      for (const c of citesOf(r.cite)) if (c.quote === undefined && c.noQuote === undefined) add(r.id, "cite", `${c.anchor}: the cite has no quote and no reason: quote what the section shows a learner, or say in \`noQuote\` why nothing there can be quoted`);
  }
  // The slot rules that need no parse (check-slots.ts): a number body states its family, a prefixTwin has the same bodies.
  const slotted = files.flatMap((file, i) => expanded[i]!.map((row) => ({ file: file.file, row })));
  const fileOfRow = new Map(slotted.map(({ file, row }) => [row.id, file]));
  for (const { row, message } of slotRuleProblems(slotted, PREFIX_FILE)) findings.push({ file: fileOfRow.get(row)!, row, kind: "field", message });
  const checked = new Set(files.map((file) => file.file));
  for (const p of summaryTextProblems(sources)) if (checked.has(p.file)) findings.push({ file: p.file, row: p.entry, kind: "summary", message: p.message });
  findings.push(...checkWordRuleKeys(files));
  findings.push(...checkRegistryFields(files, sectionsOf));
  findings.push(...checkClassFields(files, sectionsOf));
  findings.push(...checkTableRows(files));
  // fallback: a file with no GRAMMAR_SOURCES entry (a test's fixture) is its own source.
  findings.push(...checkTraitRows(files.map((file) => SOURCES.get(file.file) ?? file)));
  return { rows, findings };
}

/** No two word rules share an `id` (the parser reads a rule by id, `wordRuleAllows`) or a `feature`, across the files. */
function checkWordRuleKeys(files: readonly GrammarFile[]): Finding[] {
  const findings: Finding[] = [];
  for (const key of ["id", "feature"] as const) {
    const first = new Map<string, string>();
    for (const file of files) {
      for (const r of file.wordRules ?? []) {
        const seen = first.get(r[key]);
        if (seen === undefined) first.set(r[key], file.file);
        else findings.push({ file: file.file, row: r.id, kind: "field", message: `word rule ${key} ${r[key]}: also a word rule of ${seen}` });
      }
    }
  }
  return findings;
}

/**
 * The registry fields of the rows (registry.ts), on the rows as written (a set row once, not as its members): a
 * `reader` or `taughtAt` goes with a `summary` (an `overlay.*` row takes a `reader` alone, and no `summary`, since its
 * summary is its inventory row's), a `messageAt` with a `message`; each anchor names a section; an entry with no
 * `taughtAt` (`messageAt`) has a row that sits somewhere; a `memberEntries` key is a member of the set row's set; and
 * no two rows give one construction id a summary, or one rejection id a message. An `unruledMessages` entry's
 * `messageAt` names a section, and no row carries its id.
 */
function checkRegistryFields(files: readonly GrammarFile[], sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined): Finding[] {
  const findings: Finding[] = [];
  for (const file of files) {
    const add = (row: string, message: string) => findings.push({ file: file.file, row, kind: "registry", message });
    const anchor = (row: string, field: string, at: string | undefined) => {
      const problem = at === undefined ? undefined : citeProblem({ anchor: at }, sectionsOf);
      if (problem) add(row, `${field} ${problem}`);
    };
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
      if (row.messageAt !== undefined && row.message === undefined) add(row.id, "messageAt goes with a message");
      anchor(row.id, "messageAt", row.messageAt);
      if (row.message !== undefined && row.messageAt === undefined && rowSite(row) === undefined) add(row.id, "a message needs messageAt where the row has no cite");
    }
    for (const m of file.unruledMessages ?? []) anchor(m.id, "messageAt", m.messageAt);
    for (const row of file.constructions ?? []) {
      const overlay = row.id.startsWith(OVERLAY_PREFIX);
      if (overlay && row.summary !== undefined) add(row.id, "an overlay row takes no summary: its summary is its inventory row's");
      if (row.reader !== undefined && row.summary === undefined && !overlay) add(row.id, "reader goes with a summary");
      if (row.taughtAt !== undefined && row.summary === undefined) add(row.id, "taughtAt goes with a summary");
      anchor(row.id, "taughtAt", row.taughtAt);
      if (row.summary !== undefined && row.taughtAt === undefined && rowSite(row) === undefined) add(row.id, "a summary needs taughtAt where the row has no cite");
      if (!row.memberEntries) continue;
      const at = (row.slots ?? []).findIndex((slot) => slot.set !== undefined && slot.root === undefined);
      const set = row.eachMember && at >= 0 ? row.slots![at]!.set! : undefined;
      const members = set ? membersOf(set).map((member) => memberKey(set, member)) : [];
      for (const [member, entry] of Object.entries(row.memberEntries)) {
        if (!members.includes(member)) add(row.id, `memberEntries ${member} is no member of the row's set${set ? ` ${set}` : " (it has no eachMember set)"}`);
        anchor(row.id, `memberEntries ${member} taughtAt`, entry?.taughtAt);
        if (entry && entry.taughtAt === undefined && rowSite(row) === undefined) add(row.id, `memberEntries ${member} needs taughtAt where the row has no cite`);
      }
    }
  }
  const twice = <T extends { id: string; file: string }>(sources: T[], what: string, rowOf: (s: T) => string) => {
    const first = new Map<string, T>();
    for (const s of sources) {
      const earlier = first.get(s.id);
      if (!earlier) first.set(s.id, s);
      else findings.push({ file: s.file, row: rowOf(s), kind: "registry", message: `${what} ${s.id} is given twice: ${earlier.file} ${rowOf(earlier)} gives it first` });
    }
  };
  twice(entrySources(files), "the summary of construction id", (s) => s.id);
  twice(messageSources(files), "the message of rejection id", (s) => s.row);
  const carriers = new Map<string, string>();
  for (const file of files) {
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
      for (const id of [row.id, row.rejection]) if (id !== undefined && !carriers.has(id)) carriers.set(id, `${file.file} ${row.id}`);
    }
  }
  for (const file of files) {
    for (const m of file.unruledMessages ?? []) {
      const carrier = carriers.get(m.id);
      if (carrier) findings.push({ file: file.file, row: m.id, kind: "registry", message: `${carrier} carries rejection id ${m.id}: its message goes on that row, not in unruledMessages` });
    }
  }
  return findings;
}

/**
 * The class fields of the rows, on the rows as written (a set row once, not as its members): an `idKey` goes on a row
 * that states no `reads.classKey`, and has `{member}` only on a set row; a `classAnchor` or a `classNote` goes with a
 * `reads.classKey`; a `classAnchor` names a page (`page.md`) or a section of one (`page.md#id`); and no two rows or
 * family forms give one key a note.
 */
function checkClassFields(files: readonly GrammarFile[], sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined): Finding[] {
  const findings: Finding[] = [];
  const notes = new Map<string, string>();
  const note = (file: string, row: string, key: string) => {
    const earlier = notes.get(key);
    if (earlier === undefined) notes.set(key, `${file} ${row}`);
    else findings.push({ file, row, kind: "field", message: `the note of class key ${key} is given twice: ${earlier} gives it first` });
  };
  for (const file of files) {
    const add = (row: string, message: string) => findings.push({ file: file.file, row, kind: "field", message });
    for (const row of file.constructions ?? []) {
      const key = row.reads?.classKey;
      if (row.idKey !== undefined && key !== undefined) add(row.id, "idKey goes on a row that states no reads.classKey, which names the key itself");
      if (row.idKey?.includes(MEMBER) && !row.eachMember) add(row.id, `idKey has ${MEMBER}, but the row is no set row (eachMember)`);
      if (row.reads?.classAnchor !== undefined && key === undefined) add(row.id, "classAnchor goes with a reads.classKey");
      if (row.reads?.classNote !== undefined && key === undefined) add(row.id, "classNote goes with a reads.classKey");
      if (row.reads?.classAnchor !== undefined) {
        const problem = classAnchorProblem(row.reads.classAnchor, sectionsOf);
        if (problem) add(row.id, `classAnchor ${problem}`);
      }
      if (row.reads?.classNote !== undefined && key !== undefined) note(file.file, row.id, key);
    }
    for (const f of file.families ?? []) for (const form of f.forms) if (form.note !== undefined) note(file.file, `family ${f.family}`, form.key);
  }
  return findings;
}

/** The grammar files as written, by path: the rows with their word-kind traits, which `GRAMMAR_FILES` holds written out. */
const SOURCES = new Map(GRAMMAR_SOURCES.map((file) => [file.file, file]));

/**
 * The word-kind traits, on the rows as written (grammar-tables.md#rows): a new word kind states them, so its reserved
 * complement is decided with it. A `word` row whose rejection is raised when its one slot of roles only (or of
 * endings only) names none of the word writes them as `seats` (or `endings`); a reserved row that shares its rejection
 * with a row of its file that states `seats` or `endings` names that row in `complementOf`; a `retired` row is `closed`.
 */
export function checkTraitRows(files: readonly GrammarFile[]): Finding[] {
  const findings: Finding[] = [];
  for (const file of files) {
    const rows = file.constructions ?? [];
    const add = (row: string, message: string) => findings.push({ file: file.file, row, kind: "field", message });
    // A rejection two word kinds share (`spanSlot`, by bracket) names no one twin.
    const named = rows.filter((row) => row.rejection && (row.seats || row.endings));
    const kinds = new Map(named.filter((row) => named.filter((other) => other.rejection === row.rejection).length === 1).map((row) => [row.rejection, row.id]));
    for (const row of rows) {
      const only = row.slots?.length === 1 ? Object.keys(row.slots[0]!) : [];
      if (row.shape === "word" && row.rejection && row.slotsList === "allowed" && only.length === 1 && (only[0] === "roles" || only[0] === "endings")) {
        add(row.id, `the roles or endings a word kind takes are its ${only[0] === "roles" ? "seats" : "endings"}: write \`${only[0] === "roles" ? "seats" : "endings"}\`, not slots`);
      }
      const twin = row.rejection ? kinds.get(row.rejection) : undefined;
      if (twin && twin !== row.id && (row.status === "open" || row.status === "closed")) add(row.id, `a reserved row of the word kind ${twin}: write \`complementOf: "${twin}"\` in place of its rejection`);
      if (row.retired && row.status !== "closed") add(row.id, "a retired root is closed");
    }
    checkSharedRows(rows, add);
  }
  return findings;
}

/** The fields a folded group's member states of its own (`MemberFields`), which its rows may differ in. */
const MEMBER_FIELDS = ["summary", "reader", "taughtAt", "cite", "agentText", "noTeaching", "accept", "reject", "same", "differ"] as const satisfies readonly (keyof MemberFields)[];

/** Whether an object has exactly these keys, each set. */
const keysAre = (value: object, keys: readonly string[]): boolean => {
  const own = Object.keys(value).filter((key) => (value as Record<string, unknown>)[key] !== undefined);
  return own.length === keys.length && keys.every((key) => own.includes(key));
};

/** An overlay row as a folded group would read it: its member, its id's suffix, and the row with its id, the member's root and the member fields left out. */
function overlayMember(row: ConstructionRow): { member: string; suffix: string; set: string; at: number; rest: object } | undefined {
  if (row.members || row.eachMember) return undefined;
  const parts = row.id.split(".");
  if (parts.length !== 3 || parts[0] !== "overlay") return undefined;
  const [, member, suffix] = parts as [string, string, string];
  const at = (row.slots ?? []).findIndex((slot) => slot.set !== undefined && slot.root === member);
  if (at < 0) return undefined;
  const { id: _id, ...fields } = row;
  const rest: Record<string, unknown> = { ...fields, slots: row.slots!.map((slot, i) => (i === at ? { ...slot, root: undefined } : slot)) };
  for (const field of MEMBER_FIELDS) delete rest[field];
  return { member, suffix, set: row.slots![at]!.set!, at, rest };
}

/**
 * The shared tables' traits, on the rows as written (grammar-tables.md#rows): a row a trait would write field for field
 * uses the trait, so it cannot drift from its table. An anaphor kind's reading or rejected unbound row (`ANAPHORS`)
 * states `anaphor`; a partner of an item shared after a list join states `sharedAfter`; a partner (or an `except`
 * entry) whose amount is its own slot (partner) states `offset`; two or more overlay rows next to each other that
 * differ only in their member fold into one row with `members`, whose keys are members of its slot's set, two or more.
 * A row that differs from what the trait writes (a `fence` reach, a rejection with no bind, a lone overlay row) is none.
 */
function checkSharedRows(rows: readonly ConstructionRow[], add: (row: string, message: string) => void): void {
  for (const row of rows) {
    if (!row.anaphor) {
      const classKey = row.reads?.classKey;
      const kind = classKey?.startsWith("anaphor:") ? classKey.slice("anaphor:".length) : undefined;
      if (kind !== undefined && Object.hasOwn(ANAPHORS, kind)) {
        const entry: AnaphorEntry = ANAPHORS[kind as AnaphorKind];
        const side = entry.unbound === "open" && row.dependsOn === "none" ? "unbound" : row.dependsOn === entry.dependsOn ? "bound" : undefined;
        if (side) add(row.id, `the fields of an anaphor row, kind ${kind} and side ${side}, are its kind's (ANAPHORS): write \`anaphor: { kind: "${kind}", side: "${side}" }\`, not its classKey${side === "unbound" || entry.dependsOn ? " and dependsOn" : ""}`);
      }
      const bound = row.bind?.kind;
      // A kind that is in no list is checkBind's finding.
      if (bound !== undefined && Object.hasOwn(ANAPHORS, bound) && row.rejection === row.id && (ANAPHORS[bound] as AnaphorEntry).unbound === "rejected" && isDeepStrictEqual(row.bind, { kind: bound, state: "unbound" }))
        add(row.id, `a rejected unbound ${bound} anaphor's rejection and bind are its kind's (ANAPHORS): write \`anaphor: { kind: "${bound}", side: "unbound" }\`, not its rejection and bind`);
    }
    const partner = row.partner;
    if (!row.sharedAfter && partner && isDeepStrictEqual(row.at, ["afterListJoin"]) && keysAre(partner, ["side", "need", "adjacent", "slot"])) {
      const { slot } = partner;
      if (partner.side === "before" && partner.need === "required" && partner.adjacent === true && slot.set !== undefined && keysAre(slot, slot.root === undefined ? ["set"] : ["set", "root"]))
        add(row.id, `an item shared after a list join: write \`sharedAfter: { series: "${slot.set}"${slot.root === undefined ? "" : `, root: "${slot.root}"`} }\`, not its partner and at`);
    }
    if (partner && !partner.offset && partner.amount && isDeepStrictEqual(partner.amount, partner.slot)) add(row.id, "a partner whose amount is its slot is an offset: write `offset: true`, not its amount");
    (partner?.except ?? []).forEach((pair, i) => {
      if (!pair.offset && pair.amount && isDeepStrictEqual(pair.amount, pair.partner)) add(row.id, `except entry ${i + 1}'s amount is its partner, an offset: write \`offset: true\`, not its amount`);
    });
    if (row.members) {
      const slot = (row.slots ?? []).find((s) => s.set !== undefined && s.root === undefined);
      const keys = Object.keys(row.members);
      if (keys.length < 2) add(row.id, "a folded group names two or more members: write a lone member's row as written, not `members`");
      if (slot?.set) {
        const set = slot.set;
        const members = membersOf(set).map((member) => memberKey(set, member));
        for (const key of keys) if (!members.includes(key)) add(row.id, `members key ${key} is no member of ${slot.set}`);
      }
    }
  }
  // Overlay rows next to each other that differ only in their member.
  for (let i = 0; i < rows.length; ) {
    const first = overlayMember(rows[i]!);
    let end = i + 1;
    if (first) {
      const seen = new Set([first.member]);
      for (; end < rows.length; end++) {
        const next = overlayMember(rows[end]!);
        if (!next || seen.has(next.member) || next.suffix !== first.suffix || next.set !== first.set || next.at !== first.at || !isDeepStrictEqual(next.rest, first.rest)) break;
        seen.add(next.member);
      }
      if (end - i >= 2) {
        const ids = rows.slice(i, end).map((row) => row.id);
        add(rows[i]!.id, `${ids.join(", ")} differ only in their member: fold them in one row with \`memberId: "overlay.{member}.${first.suffix}"\` and \`members\``);
      }
    }
    i = end;
  }
}

/**
 * The translation table's rows, on the rows as written (a set row once, not as its members): a row number is a whole
 * number from 1, and no two entries give one number, but every-program rules, which may share one when they give it
 * the same cells (row 3, the two clash rules).
 */
export function checkTableRows(files: readonly GrammarFile[]): Finding[] {
  const findings: Finding[] = [];
  const given = new Map<number, { file: string; row: string; everyProgram: boolean; table: TranslationRow }>();
  const give = (file: string, row: string, everyProgram: boolean, table: TranslationRow) => {
    const add = (message: string) => findings.push({ file, row, kind: "field", message });
    if (!Number.isInteger(table.row) || table.row < 1) return add(`table row ${table.row} is not a whole number from 1`);
    const earlier = given.get(table.row);
    if (!earlier) return void given.set(table.row, { file, row, everyProgram, table });
    if (!earlier.everyProgram || !everyProgram) return add(`table row ${table.row} is given twice: ${earlier.file} ${earlier.row} gives it first`);
    const cells = (["title", "keys", "anchors", "program"] as const).filter((cell) => earlier.table[cell] !== table[cell]);
    if (cells.length) add(`table row ${table.row}: ${cells.join(", ")} differ from ${earlier.file} ${earlier.row}, which gives the row too`);
  };
  for (const file of files) {
    for (const row of file.constructions ?? []) for (const solve of solvesOf(row)) if (solve.table) give(file.file, row.id, false, solve.table);
    for (const rule of file.everyProgram ?? []) if (rule.table) give(file.file, rule.id, true, rule.table);
  }
  return findings;
}

/** What is wrong with a class anchor: a page alone (`page.md`) must exist, and `page.md#id` must name a section of it. */
function classAnchorProblem(anchor: string, sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined): string | undefined {
  if (anchor.includes("#") || !anchor.endsWith(".md")) return citeProblem({ anchor }, sectionsOf);
  return sectionsOf(anchor) ? undefined : `${anchor}: no page ${anchor}`;
}

/** Every rejection id the row registry gives (ids.generated.ts). */
const REJECTION_ID_SET: ReadonlySet<string> = new Set(REJECTION_IDS);

/**
 * The rejection id a construction row's plain-string rejects must fail with: its `rejection`, else its `id` when that
 * is a rejection id. Undefined: any parse error passes (a row with no rejection id of its own).
 */
function constructionRejection(row: ConstructionRow): string | undefined {
  return row.rejection ?? (REJECTION_ID_SET.has(row.id) ? row.id : undefined);
}

type Add = (row: string, kind: FindingKind, message: string) => void;

/**
 * A row's status against its kind. A rejection row (`rejection` given) may be `open` (with a `note`) or `closed`
 * (with a `decision` whose anchor resolves); either needs a rejected witness unless it has `noSpelling`, and then it
 * has no witness at all. A row that is not `open` or `closed` needs a cite and takes none of the three fields.
 */
function checkStatus(row: WordRule | ConstructionRow, rejection: string | undefined, decisionProblem: (decision: string) => string | undefined, add: Add): void {
  const status = row.status;
  if (status !== "open" && status !== "closed") {
    if (citesOf(row.cite).length === 0) add(row.id, "cite", `a row with status ${status ?? "(none)"} needs a cite`);
    for (const field of ["note", "decision", "noSpelling", "advice", "site"] as const) if (row[field] !== undefined) add(row.id, "status", `${field} goes on an open or closed row, not status ${status ?? "(none)"}`);
    return;
  }
  if (!rejection && !row.noWord) add(row.id, "status", `status ${status} is for a rejection row, and this row has no rejection id or noWord`);
  if (status === "open" && !row.note) add(row.id, "status", "an open row needs a note");
  if (status === "closed") {
    if (!row.decision) add(row.id, "status", "a closed row needs a decision");
    else {
      const problem = decisionProblem(row.decision);
      if (problem) add(row.id, "status", `decision ${problem}`);
    }
  }
  if (status === "open" && row.decision) add(row.id, "status", "an open row has no decision; a row with one is closed");
  if (row.noSpelling) {
    if (row.accept.length || row.reject.length) add(row.id, "status", "a row with noSpelling has no witness");
  } else if (row.reject.length === 0) add(row.id, "reject", `a rejection row with status ${status} needs a rejected witness, or noSpelling`);
}

/** A row's `site` is an anchor of the page it names (checked like a cite with no quote). */
function checkSite(row: WordRule | ConstructionRow, sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined, add: Add): void {
  if (row.site === undefined) return;
  const problem = citeProblem({ anchor: row.site }, sectionsOf);
  if (problem) add(row.id, "field", `site ${problem}`);
}

/**
 * A construction row's fields against their closed lists: each `at`, `notAt` and `atOnly` position is in `POSITIONS`,
 * each scope in `SCOPES`, a count's key in `COUNT_KEYS` (and the count gives a `min`, a `max` or both, `min` no
 * higher than `max`, and a `when` slot that names something), a slot's kind and notKind in `WORD_KINDS`, its unit in `UNIT_KINDS`. `at` goes on a `placement` or
 * `partner` row; `notAt` on a row that runs anywhere; an `atOnly` key is one of the row's `at`, and its `when` a test on
 * the word or unit next to the row's word (adjacent), or on any later unit (after it, not adjacent), required or
 * forbidden, since an optional one always holds (the parser reads it before the word at a sited position, after it at a
 * unit position, and after an opening hook: enforce-rows.ts); its `skip` names a slot or more. `slotsList` is on
 * every `word` row with a rejection, slots and no predicate, and on no other row. A `prefer` is as `checkPrefer` says;
 * `reads.named: false` goes on a row with a slot that may end in `-n` or `-ln`.
 */
function checkFields(row: ConstructionRow, add: Add): void {
  const field = (message: string) => add(row.id, "field", message);
  const inList = (list: readonly string[], name: string, what: string, value: string) => {
    if (!list.includes(value)) field(`${what} ${value} is not in ${name}`);
  };
  const positioned = row.at !== undefined || row.notAt !== undefined || row.atOnly !== undefined;
  if (positioned && row.shape !== "placement" && row.shape !== "partner") field(`at, notAt and atOnly go on a placement or partner row, not shape ${row.shape}`);
  if (row.at?.length === 0) field("at names no position; omit it for anywhere");
  for (const p of row.at ?? []) inList(POSITIONS, "POSITIONS", "at", p);
  for (const p of row.notAt ?? []) {
    inList(POSITIONS, "POSITIONS", "notAt", p);
    if (p === "anywhere") field("notAt names a position, not anywhere");
  }
  if (row.notAt && row.at && !row.at.includes("anywhere")) field("notAt goes on a row that runs anywhere (no at, or at with anywhere)");
  for (const [p, only] of Object.entries(row.atOnly ?? {})) {
    inList(POSITIONS, "POSITIONS", "atOnly", p);
    if (!(row.at ?? ["anywhere"]).includes(p as (typeof POSITIONS)[number])) field(`atOnly ${p} is not one of the row's at`);
    if (only?.when) {
      checkPartner(only.when, `atOnly ${p} when`, inList, field);
      if ((!only.when.adjacent && only.when.side !== "after") || only.when.need === "optional") {
        field(`atOnly ${p} when is an adjacent partner or one on a later unit, required or forbidden`);
      }
    }
    if (only?.skip) {
      if (only.skip.length === 0) field(`atOnly ${p} skip names no slot; omit it`);
      for (const slot of only.skip) checkSlot(slot, `atOnly ${p} skip`, inList, field);
    }
  }
  if (row.partner) checkPartner(row.partner, "partner", inList, field);
  checkHosted(row, inList, field);
  if (row.count) {
    inList(SCOPES, "SCOPES", "count scope", row.count.scope);
    if (row.count.key !== undefined) inList(COUNT_KEYS, "COUNT_KEYS", "count key", row.count.key);
    checkSlot(row.count.slot, "count slot", inList, field);
    if (row.count.when !== undefined) {
      if (!Object.keys(row.count.when).length) field("count when is {}, which every unit picks out: omit it");
      checkSlot(row.count.when, "count when", inList, field);
    }
    const { min, max } = row.count;
    if (min === undefined && max === undefined) field("count bounds nothing: give it a min, a max or both");
    if (min !== undefined && max !== undefined && min > max) field(`count min ${min} is above its max ${max}`);
  }
  for (const slot of row.slots ?? []) checkSlot(slot, "slot", inList, field);
  if (row.bind) checkBind(row, inList, field);
  if (row.onFailure) checkFailure(row, field);
  if (row.whenAct) checkAct(row, inList, field);
  const listed = row.shape === "word" && row.rejection !== undefined && (row.slots?.length ?? 0) > 0 && row.predicate === undefined;
  if (listed && row.slotsList === undefined) field("a word row with a rejection, slots and no predicate says how its slots read: slotsList allowed or rejected");
  if (!listed && row.slotsList !== undefined) field("slotsList goes only on a word row with a rejection, slots and no predicate");
  if (row.prefer) checkPrefer(row.prefer, field);
  if (row.reads?.named === false && !(row.slots ?? []).some((s) => !s.endings || s.endings.some((e) => e === ENDING.named || e === ENDING.nameInstance))) {
    // default inventory: the tree's spelling, as the message shows it
    const inventory = defaultFormInventory();
    field(`reads named false goes on a row with a slot that may end in -${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named, inventory)} or -${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.nameInstance, inventory)}`);
  }
}

/** The realizer's gap kinds (`GapKind`, realize.ts), each once. */
const GAP_KINDS: Record<GapKind, true> = { noRule: true, missingValue: true, noSpell: true, noParse: true };

/**
 * A row's `prefer`: a `preferSlot` is a body or opening position of the realizer's clause order (body-order.ts) or one
 * of `HOST_SLOTS`; a `gap` has a kind in `GapKind` and a `why` of one sentence.
 */
function checkPrefer(prefer: Preference, field: (message: string) => void): void {
  const slot = prefer.preferSlot;
  if (slot !== undefined && !Object.hasOwn(BODY_POSITIONS, slot) && !Object.hasOwn(OPENING_POSITIONS, slot) && !(HOST_SLOTS as readonly string[]).includes(slot)) {
    field(`prefer preferSlot ${slot} is no BODY_POSITIONS or OPENING_POSITIONS key (body-order.ts) and not in HOST_SLOTS`);
  }
  if (prefer.gap) {
    if (!Object.hasOwn(GAP_KINDS, prefer.gap.kind)) field(`prefer gap kind ${prefer.gap.kind} is not a GapKind`);
    const why = prefer.gap.why.trim();
    if (!why || /[.!?;]\s+\S/.test(why) || why.includes("\n")) field("prefer gap why is one sentence");
  }
}

type InList = (list: readonly string[], name: string, what: string, value: string) => void;

/** The binding states resolve gives one kind only: a bound or expired tag, and a self pointer on its own slot. */
const BIND_STATE_KIND: Partial<Record<(typeof BIND_STATES)[number], (typeof BIND_KINDS)[number]>> = {
  rebind: "tag",
  expired: "tag",
  ownSlot: "pointer",
  pinnedName: "content",
};

/**
 * A row's `bind` against its lists, on a `reach` or `predicate` row (a `word` row's slots read as `slotsList` says),
 * with a state of the kind resolve gives it on, and no predicate beside it: the reader reads the condition, not code.
 */
function checkBind(row: ConstructionRow, inList: InList, field: (message: string) => void): void {
  const bind = row.bind!;
  inList(BIND_KINDS, "BIND_KINDS", "bind kind", bind.kind);
  if (bind.state !== undefined) {
    inList(BIND_STATES, "BIND_STATES", "bind state", bind.state);
    const only = BIND_STATE_KIND[bind.state];
    if (only !== undefined && only !== bind.kind) field(`bind state ${bind.state} is a ${only} binding's, not a ${bind.kind} binding's`);
  }
  if (row.shape !== "binding" && row.shape !== "predicate") field(`bind goes on a binding or predicate row, not shape ${row.shape}`);
  if (row.predicate !== undefined) field("bind goes on a row with no predicate: the reader reads the condition, not the code");
  if (!row.rejection) field("bind goes on a row with a rejection: the reader raises it");
}

/**
 * A row's `whenAct`: it names something, its slots read a word (an act word is no unit), and `agree` is in its list.
 */
function checkAct(row: ConstructionRow, inList: InList, field: (message: string) => void): void {
  const { act, notAct, inner, agree } = row.whenAct!;
  if (act === undefined && notAct === undefined && inner === undefined && agree === undefined) field("whenAct names no act, notAct, inner or agree");
  for (const [name, slot] of [["act", act], ["notAct", notAct], ["inner", inner]] as const) {
    if (!slot) continue;
    checkSlot(slot, `whenAct ${name}`, inList, field);
    if (slot.unit !== undefined || slot.hosts !== undefined) field(`whenAct ${name} reads an act word, not a unit: no unit or hosts`);
  }
  if (agree !== undefined) inList(ACT_AGREES, "ACT_AGREES", "whenAct agree", agree);
}

/** The roles whose words host a `/b/` with a job of its own (`ConstructionRow.hosted`). */
const HOSTED_ROLES: readonly string[] = ["stance", "adverb"];

/**
 * A row's `hosted` jobs against their list, each named once, on a `/th/` or `/h/` row only; and the row of each `/th/` or
 * `/h/` overlay word states them, so no such word leaves open what its `/b/` may hold.
 */
function checkHosted(row: ConstructionRow, inList: InList, field: (message: string) => void): void {
  const roles = (row.slots ?? []).flatMap((slot) => slot.roles ?? []);
  if (row.hosted === undefined) {
    if (row.status === "allowed" && row.shape === "word" && row.id.startsWith(OVERLAY_PREFIX) && roles.some((role) => HOSTED_ROLES.includes(role))) {
      field("a /th/ or /h/ overlay row states the jobs of its /b/ (hosted), [] for none");
    }
    return;
  }
  if (row.slots && !roles.some((role) => HOSTED_ROLES.includes(role))) field("hosted goes on a row of /th/ or /h/ words");
  const byKind = row.hosted.some((entry) => typeof entry !== "string");
  if (byKind && row.hosted.some((entry) => typeof entry === "string")) field("hosted lists jobs, or jobs by kind of word, not both");
  const jobLists = byKind ? row.hosted.flatMap((entry) => (typeof entry === "string" ? [] : [entry.jobs])) : [row.hosted as string[]];
  for (const jobs of jobLists) {
    for (const job of jobs) inList(HOSTED_JOBS, "HOSTED_JOBS", "hosted job", job);
    if (new Set(jobs).size < jobs.length) field("hosted names a job twice");
  }
  if (!row.slots && !byKind) field("hosted on a row with no slots names its words by when");
  for (const entry of row.hosted) if (typeof entry !== "string") checkSlot(entry.when, "hosted when", inList, field);
}

/** The token names a failed parse's pattern may give: every token type of the lexer and the context pass (tokens.ts). */
const TOKEN_NAMES: readonly string[] = allTokens.map((token) => token.name);

/**
 * A row's `onFailure` against the token names, on a row with a rejection and no predicate: the pattern names the
 * failed token, the tokens before it, or the brace depth, and the depth stands alone, since it reads the whole stream.
 */
function checkFailure(row: ConstructionRow, field: (message: string) => void): void {
  const { at, before, depth } = row.onFailure!;
  const names = (what: string, list: readonly string[] | undefined) => {
    if (list?.length === 0) field(`onFailure ${what} names no token; omit it`);
    for (const name of list ?? []) if (!TOKEN_NAMES.includes(name)) field(`onFailure ${what} token ${name} is not a token type (tokens.ts)`);
  };
  if (at === undefined && before === undefined && depth === undefined) field("onFailure names no token, run or depth");
  if (depth !== undefined && (at !== undefined || before !== undefined)) field("onFailure depth reads the whole stream: no at or before beside it");
  if (depth !== undefined && depth !== "below" && depth !== "open") field(`onFailure depth ${depth} is not below or open`);
  names("at", at);
  if (before?.length === 0) field("onFailure before names no token; omit it");
  (before ?? []).forEach((token, i) => names(`before ${i + 1}`, token.tokens));
  if (!row.rejection) field("onFailure goes on a row with a rejection: the reader raises it");
  if (row.predicate !== undefined) field("onFailure goes on a row with no predicate: the reader reads the pattern, not the code");
}

/**
 * A partner's fields against their lists, and the two the parser reads in one place only, a row's own partner (not an
 * `atOnly` condition): `skipSide` on a both-sides partner with `skip` (enforceSidesRow), `except` on an adjacent
 * partner after the word, required or forbidden, with no scope (enforceAfterRow).
 */
function checkPartner(p: Partner, what: string, inList: InList, field: (message: string) => void): void {
  if (p.scope !== undefined) inList(SCOPES, "SCOPES", `${what} scope`, p.scope);
  checkSlot(p.slot, `${what} slot`, inList, field);
  const own = what === "partner";
  if (p.skipSide !== undefined && (!own || p.side !== "both" || !p.skip?.length)) field(`${what} skipSide goes on a row's both-sides partner with skip`);
  if (p.except !== undefined) {
    if (!own || p.side !== "after" || !p.adjacent || p.need === "optional" || p.scope !== undefined) {
      field(`${what} except goes on a row's adjacent partner after the word, required or forbidden, with no scope`);
    }
    if (p.except.length === 0) field(`${what} except names no pair; omit it`);
    for (const pair of p.except) {
      checkSlot(pair.host, `${what} except host`, inList, field);
      checkSlot(pair.partner, `${what} except partner`, inList, field);
      if (pair.amount) checkSlot(pair.amount, `${what} except amount`, inList, field);
      if (pair.amountOn) {
        if (!pair.amount && !pair.offset) field(`${what} except amountOn goes on a pair with an amount or an offset`);
        checkSlot(pair.amountOn, `${what} except amountOn`, inList, field);
      }
    }
  }
  // The amount after a hosted `/b/` is read on the word after the host only.
  if (p.amount !== undefined && (!own || p.side !== "after" || !p.adjacent || p.need === "optional" || p.scope !== undefined)) {
    field(`${what} amount goes on a row's adjacent partner after the word, required or forbidden, with no scope`);
  }
  if (p.amount) checkSlot(p.amount, `${what} amount`, inList, field);
  if (p.unlessHosted && (!own || p.side !== "after" || !p.adjacent || p.need !== "forbidden" || p.scope !== undefined)) {
    field(`${what} unlessHosted goes on a row's adjacent partner after the word, forbidden, with no scope`);
  }
  // The `/b/` an amount follows is read only where the amount is.
  if (p.amountOn !== undefined) {
    if (!p.amount && !p.offset) field(`${what} amountOn goes on a partner with an amount or an offset`);
    if (!own || p.side !== "after" || !p.adjacent || p.need === "optional" || p.scope !== undefined) {
      field(`${what} amountOn goes on a row's adjacent partner after the word, required or forbidden, with no scope`);
    }
    checkSlot(p.amountOn, `${what} amountOn`, inList, field);
  }
}

function checkSlot(slot: Slot, what: string, inList: InList, field: (message: string) => void): void {
  if (slot.kind !== undefined) inList(WORD_KINDS, "WORD_KINDS", `${what} kind`, slot.kind);
  for (const kind of slot.notKind ?? []) inList(WORD_KINDS, "WORD_KINDS", `${what} notKind`, kind);
  if (slot.notKind?.length === 0) field(`${what} notKind names no kind; omit it`);
  for (const unit of slot.unit ?? []) inList(UNIT_KINDS, "UNIT_KINDS", `${what} unit`, unit);
  if (slot.unit?.length === 0) field(`${what} unit names no kind; omit it`);
  if (slot.hosts !== undefined && !slot.unit?.every((unit) => unit === "predicate" || unit === "adverb")) field(`${what} hosts is read on a predicate or adverb unit: name it in unit`);
  if (slot.roots?.length === 0) field(`${what} roots names no root; omit it`);
  if (slot.roots !== undefined && slot.root !== undefined) field(`${what} names both root and roots; give the one root in roots, or roots alone`);
  if (slot.bracket?.length === 0) field(`${what} bracket names no bracket; omit it`);
  if (slot.bl && slot.notBl) field(`${what} names both bl and notBl; no word is both`);
  if (Array.isArray(slot.stanceVowel) && slot.stanceVowel.length === 0) field(`${what} stanceVowel names no vowel; omit it`);
  if (typeof slot.stanceVowel === "number" && !(Number.isInteger(slot.stanceVowel) && slot.stanceVowel >= 0 && slot.stanceVowel <= 2)) {
    field(`${what} stanceVowel count ${slot.stanceVowel} is not 0, 1 or 2`);
  }
  if (slot.leftRoots?.length === 0) field(`${what} leftRoots names no root; omit it`);
  if (slot.rightRoots?.length === 0) field(`${what} rightRoots names no root; omit it`);
  if (slot.pointerVowel?.length === 0) field(`${what} pointerVowel names no vowel; omit it`);
  if (slot.part?.length === 0) field(`${what} part names no part; omit it`);
  if (slot.tagVowels !== undefined && slot.tagVowels !== 1 && slot.tagVowels !== 2) field(`${what} tagVowels ${slot.tagVowels} is not 1 or 2`);
  if (slot.kind !== undefined && slot.notKind?.includes(slot.kind)) field(`${what} kind ${slot.kind} is also in its notKind`);
  if (slot.body) checkBody(slot.body, `${what} body`, field);
  for (const name of ["reading", "answer", "overlayKind", "holderKind", "family"] as const) {
    if (slot[name]?.length === 0) field(`${what} ${name} names nothing; omit it`);
  }
  for (const kind of [...(slot.overlayKind ?? []), ...(slot.holderKind ?? [])]) inList(OVERLAY_KINDS, "OVERLAY_KINDS", `${what} overlay kind`, kind);
  if (slot.notSet !== undefined && slot.notSet === slot.set) field(`${what} names ${slot.set} in both set and notSet; no word is both`);
}

function checkException(rule: string, e: RuleException, decisionProblem: (decision: string) => string | undefined, add: Add): void {
  const row = `${rule} exception ${e.id}`;
  if (e.status === "open" && !e.note) add(row, "status", "an open exception needs a note");
  if (e.status === "closed") {
    const problem = e.decision ? decisionProblem(e.decision) : "is missing";
    if (problem) add(row, "status", `decision ${problem}`);
  }
}

/** A family row's boundary cells against the engine's table (boundaries.ts): the verdict and the way through agree. */
function checkBoundaryCells(f: FamilyRow, add: Add): void {
  for (const cell of f.boundaryCells ?? []) {
    const today = boundaryCell(cell.nested, f.boundaryColumn);
    const stated = cell.verdict === "passes" ? `passes (${cell.via})` : "blocks";
    const engine = today.verdict === "passes" ? `passes (${today.via})` : today.verdict;
    if (stated !== engine) add(`family ${f.family}`, "boundary", `${f.boundaryColumn} into ${cell.nested}: the row says ${stated}, the boundary table ${engine}`);
  }
}

/**
 * The cites beside a family row's traits each cite a field the traits derive (traits.ts `deriveFamilyRow`): `layerCite`
 * a remark, `ownerCite` a body word that stays yours, a member's `caseCites` one case its `groundCases` give, `carryCite`
 * and `carrySlot` the carried frame of `layer: ground` with `carry: frame`. A derived field with no cite fails where the
 * profiles load; this fails a cite with no derived field, and a `shortReply` override that its layer already gives.
 */
function checkTraitCites(f: FamilyRow, families: readonly FamilyRow[], add: Add): void {
  if (!f.traits) return;
  const row = `family ${f.family}`;
  if (f.layerCite && f.traits.layer !== "remark") add(row, "field", `layerCite cites a remark, but traits.layer is ${f.traits.layer}`);
  if (f.ownerCite && !(f.traits.owner === "speaker" && seatOf(f.traits) === "body")) add(row, "field", `ownerCite cites a body word that stays yours, but traits.owner is ${f.traits.owner} and traits.reach ${f.traits.reach}`);
  for (const m of f.members ?? []) {
    const derived = new Set(groundCases(f, m, families).map((c) => c.with));
    for (const other of Object.keys(m.caseCites ?? {})) {
      if (!derived.has(other as FrameFamily)) add(`${row} member ${m.id}`, "field", `caseCites cites a case with ${other}, which its traits derive no case with`);
    }
    for (const c of m.cases ?? []) if (derived.has(c.with)) add(`${row} member ${m.id}`, "field", `cases states a case with ${c.with}, which its traits derive; cite it in caseCites instead`);
  }
  const carried = (t: Partial<Traits>): boolean => t.layer === "ground" && t.carry === "frame";
  const carries = carried(f.traits) || (f.members ?? []).some((m) => carried(effectiveTraits(f, m)));
  if (f.carryCite && !carries) add(row, "field", "carryCite cites a carried frame, but neither the family nor a member has layer ground with carry frame");
  if (f.carryCite && f.carrySlot) add(row, "field", "carrySlot cites the slot it names, so carryCite cites nothing");
  if (f.carrySlot && !carries) add(row, "field", "carrySlot names the slot of a carried frame, but neither the family nor a member has layer ground with carry frame");
  if (f.shortReply && f.shortReply.value === shortReplyOfLayer(f.traits.layer)) add(row, "field", `shortReply states ${f.shortReply.value}, which traits.layer ${f.traits.layer} gives; drop it`);
}

/** A family row states its scope traits (traits.ts): the four every family has, reach, order, layer and owner. */
function checkFamilyTraits(f: FamilyRow, add: Add): void {
  const where = "see the glossary (clause.md#which-covers-which) and src/grammar/traits.ts";
  if (!f.traits) return add(`family ${f.family}`, "field", `a family row states its traits: reach, order, layer and owner; ${where}`);
  const missing = (["reach", "order", "layer", "owner"] as const).filter((t) => f.traits![t] === undefined);
  if (missing.length) add(`family ${f.family}`, "field", `traits lacks ${missing.join(", ")}; ${where}`);
}

export type StatusItem ={ id: string; status: "open" | "closed" | "ruled" | "noStatus" | "noRow" };

/**
 * Each rejection id with the status some row gives it: `open` or `closed` from a word rule or a construction row
 * that enforces it; `ruled` when a cited row states it as a taught rule (a construction row with status `allowed`,
 * a word rule with no status), so it is no spelling waiting for a reading; `noStatus` when rows name it but none
 * gives a status; `noRow` when no row enforces it. A status outranks `ruled`, and `ruled` outranks `noStatus`.
 */
export function rejectionStatuses(files: readonly GrammarFile[], rejectionIds: readonly string[]): StatusItem[] {
  const rank = { noStatus: 0, ruled: 1, open: 2, closed: 2 } as const;
  const found = new Map<string, keyof typeof rank>();
  const note = (id: string | undefined, given: keyof typeof rank) => {
    if (!id) return;
    const had = found.get(id);
    if (had === undefined || rank[given] > rank[had] || rank[given] === 2) found.set(id, given);
  };
  const statusOf = (row: WordRule | ConstructionRow, ruledStatus: string | undefined): keyof typeof rank => {
    if (row.status === "open" || row.status === "closed") return row.status;
    return row.status === ruledStatus && citesOf(row.cite).length > 0 ? "ruled" : "noStatus";
  };
  for (const file of files) {
    for (const r of file.wordRules ?? []) note(r.rejection, statusOf(r, undefined));
    for (const r of expandRows(file.constructions ?? [])) note(constructionRejection(r), statusOf(r, "allowed"));
  }
  return rejectionIds.map((id) => ({ id, status: found.get(id) ?? "noRow" }));
}

/**
 * Whether the engine accepts a text: it parses, and every word in it is in the lexicon. A text that parses only with a
 * word the lexicon lacks (an unlisted compound) is not accepted, as `parse.mjs --check-lexicon` reports it; the row
 * check counts such a reject witness as rejected, as the prose check does (src/lint/grammar-absolutes.ts).
 */
export function acceptedWith(tables: ClassifyTables): (text: string) => boolean {
  const memo = new Map<string, boolean>();
  return (text) => {
    let ok = memo.get(text);
    if (ok === undefined) {
      ok = unlessRejected(() => unknownWordsWith(parseWithTables(text, tables), tables).length === 0) ?? false;
      memo.set(text, ok);
    }
    return ok;
  };
}

function checkWitnesses(
  row: WordRule | ConstructionRow,
  rejection: string | undefined,
  tables: ClassifyTables,
  accepted: (text: string) => boolean,
  shaped: readonly (WordRule | ConstructionRow)[],
  add: Add,
  slotCheck?: (text: string, result: ParseResult) => string | undefined,
): void {
  // A construction row's `slotCheck` (slotMiss) reads each accept witness's parse with its construction trace.
  for (const text of row.accept.map(witnessText)) {
    const parsed = parseOutcome(text, tables, slotCheck !== undefined);
    if ("error" in parsed) add(row.id, "accept", `\`${text}\` does not parse: ${firstLine(parsed.error)}`);
    else {
      const miss = slotCheck?.(text, parsed.result);
      if (miss) add(row.id, "accept", miss);
    }
  }
  for (const reject of row.reject) {
    const { text, expected } = rejectOf(reject, rejection);
    const error = parseError(text, tables);
    if (!error) {
      if (accepted(text)) add(row.id, "reject", `\`${text}\` parses; it should fail${expected ? ` with ${expected}` : row.noWord ? " as no word" : ""}`);
    }
    else if (!expected && row.noWord && error instanceof ConstructionError) add(row.id, "reject", `\`${text}\` fails with ${error.rejection}, not as no word`);
    else if (expected && !(error instanceof ConstructionError && error.rejection === expected)) {
      const got = error instanceof ConstructionError ? error.rejection : "no rejection id";
      add(row.id, "reject", `\`${text}\` fails with ${got}, not ${expected}: ${firstLine(error)}`);
    }
  }
  if (shaped.includes(row)) checkShapeWitnesses(row, shaped, (message) => add(row.id, "reject", message), (word) => missesLexicon(word, tables));
}

/** How a word fails, as the failed-word pass sees it: in the word grammar, by missing the lexicon, or not at all. Any throw but a rejection is rethrown. */
export function wordFailure(word: string, tables: ClassifyTables): WordFailure | undefined {
  if (!tryParseWord(word)) return "grammar";
  return missesLexicon(word, tables) ? "miss" : undefined;
}

/** Whether a word parses and misses the lexicon (its reading is `unknown`): where a `wordShapeMiss` shape is laid. A rejected word misses nothing; any other throw is rethrown. */
export function missesLexicon(word: string, tables: ClassifyTables): boolean {
  return unlessRejected(() => withLexiconClosedRoots(tables.published, () => classify(parseWord(word, tables.wordParser), tables).reading === "unknown")) ?? false;
}

function rejectOf(reject: Reject, rejection: string | undefined): { text: string; expected: string | undefined } {
  return typeof reject === "string" ? { text: reject, expected: rejection } : { text: reject.text, expected: reject.rejection };
}

/** A text's parse, with its construction trace when `constructions`, or the rejection it fails with; any throw but a parse rejection (a crash) is rethrown, so it never counts as a rejection. */
function parseOutcome(text: string, tables: ClassifyTables, constructions: boolean): { result: ParseResult } | { error: Error } {
  try {
    return { result: parseWithTables(text, tables, constructions ? { constructions: true } : {}) };
  } catch (error) {
    if (isParseRejection(error)) return { error };
    throw error;
  }
}

/** The rejection a text fails with, or undefined when it parses (parseOutcome). */
function parseError(text: string, tables: ClassifyTables): Error | undefined {
  const parsed = parseOutcome(text, tables, false);
  return "error" in parsed ? parsed.error : undefined;
}

const firstLine = (error: unknown) => (error instanceof Error ? error.message : String(error)).split("\n")[0]!;

function checkPair(row: string, kind: "same" | "differ", a: string, b: string, tables: ClassifyTables, add: Add): void {
  const result = sameReadings(a, b, tables);
  const pair = `\`${a}\` / \`${b}\``;
  if (result.error) add(row, kind, `${pair}: ${result.error}`);
  else if (result.verdict === "unsettled") add(row, kind, `${pair}: unsettled (${(result.pairs ?? []).map((p) => p.join(" vs ")).join("; ")})`);
  else if (kind === "same" && result.verdict !== "same") add(row, kind, `${pair}: read differently`);
  else if (kind === "differ" && result.verdict !== "different") add(row, kind, `${pair}: read the same`);
}

// ---------------------------------------------------------------- cites

type Cite = { anchor: string; quote?: string; noQuote?: string };

/** Every cite in a row: any object with a string `anchor` (and a `quote` when the row quotes the page). A row's owned summary text is one with no quote, so its anchor is checked as a cite's is. */
export function citesIn(value: unknown): Cite[] {
  if (Array.isArray(value)) return value.flatMap(citesIn);
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const own: Cite[] = typeof obj["anchor"] === "string" ? [{ anchor: obj["anchor"], ...(typeof obj["quote"] === "string" ? { quote: obj["quote"] } : {}), ...(typeof obj["noQuote"] === "string" ? { noQuote: obj["noQuote"] } : {}) }] : [];
  return [...own, ...Object.entries(obj).flatMap(([k, v]) => (k === "anchor" || k === "quote" ? [] : citesIn(v)))];
}

/**
 * Split a cite's anchor into page and id. Every cite names its page (`page.md#id`): a row's first cite is the page it
 * sits on, so a bare `id` or `#id` has no page (`page` is empty) and the check reports it.
 */
export function splitAnchor(anchor: string): { page: string; id: string } {
  const hash = anchor.indexOf("#");
  if (hash < 0) return { page: "", id: anchor };
  return { page: anchor.slice(0, hash), id: anchor.slice(hash + 1) };
}

/** A quote and a section compared with whitespace and Markdown emphasis (`*`, `_`) removed. */
export function normalizeQuote(text: string): string {
  return stripFormTags(text).replace(/[\s*_]+/g, "");
}

/** A text of each section of a page, built when first asked for: keyed by the page's sections object, then the section. */
function perSection(textOf: (markdown: string) => string): (sections: { markdown: string }, section: Section) => string {
  const texts = new WeakMap<object, Map<Section, string>>();
  return (sections, section) => {
    let bySection = texts.get(sections);
    if (!bySection) texts.set(sections, (bySection = new Map()));
    let text = bySection.get(section);
    if (text === undefined) bySection.set(section, (text = normalizeQuote(textOf(sections.markdown.slice(section.offset, section.end)))));
    return text;
  };
}

/** A section's text as the cite check compares it ({@link normalizeQuote}), normalized once per section. */
export const sectionQuoteText = perSection((markdown) => markdown);

/** A section's text with its agent summary lines left out, as the cite check compares it: what a learner reads there. */
export const learnerText = perSection((markdown) => markdown.split("\n").filter((l) => !l.startsWith("<!-- Agent summary:")).join("\n"));

/**
 * What is wrong with a cite: its anchor names no section, or the section no longer holds its quote. A section runs
 * from its heading, but its agent summary is written for agents, from the rows on a stage page: a quote only the summary
 * holds fails on any page, since a cite points at what a learner reads.
 */
function citeProblem(cite: Cite, sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined): string | undefined {
  const { page, id } = splitAnchor(cite.anchor);
  if (!page) return `${cite.anchor}: names no page; write page.md#${id}`;
  const sections = sectionsOf(page);
  if (!sections) return `${cite.anchor}: no page ${page}`;
  const section = sections.anchors.get(id);
  if (!section) return `${cite.anchor}: no such anchor on ${page}`;
  if (cite.noQuote !== undefined && cite.quote !== undefined) return `${cite.anchor}: a cite with a quote gives a \`noQuote\` reason too: drop one`;
  if (cite.noQuote !== undefined && !cite.noQuote.trim()) return `${cite.anchor}: the \`noQuote\` reason is empty`;
  if (cite.quote === undefined) return undefined;
  if (!sectionQuoteText(sections, section).includes(normalizeQuote(cite.quote))) return `${cite.anchor}: the section no longer holds "${cite.quote}"`;
  if (!learnerText(sections, section).includes(normalizeQuote(cite.quote)))
    return `${cite.anchor}: only the agent summary holds "${cite.quote}", which no learner reads: quote the prose, an example or a table row, or give a \`noQuote\` reason`;
  return undefined;
}

// ---------------------------------------------------------------- placeholders

/**
 * The tokens of a solver template that are shaped like a placeholder and are not in `PLACEHOLDERS`. The rule: a bare
 * capitalized name (`Id`, `Cond`, `P`, `P1`, `Q`, `N`, `G`, `X`) cannot be told from a logic variable, so it stays as
 * written and is not checked. A token of a placeholder's shape is checked against the list with its spaces removed:
 * `T[…]` (one or two brackets), `c(…)`, `o(…)`, `i(…)` (a lone `c`, `o` or `i` before a parenthesis), anything ending
 * in `@to`, and `…` with what follows it.
 */
export function badPlaceholders(template: string): string[] {
  const allowed = new Set<string>(PLACEHOLDERS);
  const shapes = [/(?<![\w@])T\s*\[[^\]]*\](?:\s*\[[^\]]*\])?/g, /(?<![\w@])[coi]\s*\([^()]*\)/g, /[\w\]\)]*@to\b/g, /…\w*/g];
  const bad: string[] = [];
  for (const shape of shapes) {
    for (const m of template.matchAll(shape)) {
      const token = m[0].replace(/\s+/g, "");
      if (!allowed.has(token) && !bad.includes(token)) bad.push(token);
    }
  }
  return bad;
}

function checkRule(row: string, rule: SolverRule, add: Add): void {
  checkTemplates(row, [rule.head, ...rule.body], add);
}

function checkTemplates(row: string, templates: readonly string[], add: Add): void {
  for (const template of templates) {
    for (const token of badPlaceholders(template)) add(row, "placeholder", `\`${token}\` in \`${template}\` is not a placeholder (PLACEHOLDERS)`);
  }
}

/** A row's solver entry: a template's rules, or the rules and heads a kept function writes, each checked as a template. */
function checkSolve(row: string, solve: SolverField, add: Add): void {
  for (const rule of solve.rules ?? []) checkRule(row, rule, add);
  if (!("fn" in solve)) return;
  for (const head of solve.heads ?? []) {
    checkTemplates(row, [head.term, ...(head.body ?? [])], add);
    if (!(HEAD_OVER as readonly string[]).includes(head.over)) add(row, "placeholder", `\`${head.over}\` in the head \`${head.term}\` is not a head count (HEAD_OVER)`);
  }
}

// ---------------------------------------------------------------- coverage

export type CoverageKind = "construction" | "rejection" | "class" | "pair";

/** The registries coverage reads, each entry an id with the anchors it rests on. Pair ids are `a×b`. */
export type CoverageRegistries = Record<CoverageKind, { id: string; anchors: string[] }[]>;

export type CoverageItem = { kind: CoverageKind; id: string; named: boolean };

/** Every registry entry with an anchor on `page`, and whether some row of `files` names it. */
export function coverage(page: string, files: readonly GrammarFile[], registries: CoverageRegistries): CoverageItem[] {
  const named = namedIds(files);
  const out: CoverageItem[] = [];
  for (const kind of ["construction", "rejection", "class", "pair"] as const) {
    const seen = new Set<string>();
    for (const entry of registries[kind]) {
      if (seen.has(entry.id) || !entry.anchors.some((a) => a.split("#")[0] === page)) continue;
      seen.add(entry.id);
      out.push({ kind, id: entry.id, named: named[kind].has(entry.id) });
    }
  }
  return out;
}

const familyOf = (ref: string) => ref.split(".")[0]!;
export const pairId = (a: string, b: string) => [a, b].sort().join("×");

/**
 * The ids rows name. Construction: a word rule's or construction row's `id`. Rejection: a row's `rejection`, a
 * construction row's `id`, a reject's own `rejection`. Class: a row's `reads.classKey`, a family row's form keys.
 * Pair (families sorted): a pair exception's two families, a member case's family and `with`, a family's `composesWith`,
 * and a family's `textCites`: each `with` family, or with no `with` every family outside `except` (itself included),
 * since text order is the rule the scope stage applies to those pairs.
 */
export function namedIds(files: readonly GrammarFile[]): Record<CoverageKind, Set<string>> {
  const named: Record<CoverageKind, Set<string>> = { construction: new Set(), rejection: new Set(), class: new Set(), pair: new Set() };
  const families = files.flatMap((file) => file.families ?? []);
  const rejects = (list: Reject[]) => {
    for (const r of list) if (typeof r !== "string") named.rejection.add(r.rejection);
  };
  for (const file of files) {
    for (const r of file.wordRules ?? []) {
      named.construction.add(r.id);
      if (r.rejection) named.rejection.add(r.rejection);
      rejects(r.reject);
    }
    // A set row names its own id and each member row's.
    for (const r of [...(file.constructions ?? []).filter((row) => row.eachMember), ...expandRows(file.constructions ?? [])]) {
      named.construction.add(r.id);
      named.rejection.add(r.id);
      if (r.rejection) named.rejection.add(r.rejection);
      if (r.reads?.classKey) named.class.add(r.reads.classKey);
      rejects(r.reject);
    }
    for (const f of file.families ?? []) {
      for (const form of f.forms) named.class.add(form.key);
      for (const m of f.members ?? []) for (const c of [...(m.cases ?? []), ...groundCases(f, m, families)]) named.pair.add(pairId(f.family, c.with));
      for (const other of f.composesWith ?? []) named.pair.add(pairId(f.family, familyOf(other)));
      for (const t of f.textCites ?? []) {
        const others = t.with ?? PROFILES.map((p) => p.family).filter((family) => !t.except?.includes(family));
        for (const other of others) named.pair.add(pairId(f.family, other));
      }
    }
    for (const p of file.pairExceptions ?? []) for (const over of sideRefs(p.over)) for (const under of sideRefs(p.under)) named.pair.add(pairId(familyOf(over), familyOf(under)));
  }
  return named;
}
