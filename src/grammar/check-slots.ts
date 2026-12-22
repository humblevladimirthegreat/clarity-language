/**
 * The slot half of the row check (check.ts): every accept witness of an allowed row with slots holds a word, or a
 * unit, that one of the row's slots picks out, as the parser's slot readers read them (slot-match.ts). A slot that
 * names a construction group (`parser.*_CONSTRUCTIONS`, construction-sets.ts) names construction ids, not spellings:
 * the witness parse's construction trace holds the id of the member (the slot's `root`, or any member), and the
 * slot's other fields hold on one word. The `act` kind, which no parser site reads in a slot, is a word in the turn's
 * act position (`force`, `leadForce`). A witness a set row gives every member alike (written with no `{member}`) is
 * read against the set row's slots, any member. Also the slot rules no parse is needed for: a slot that states a number
 * `body` states its `family`, and a word row's numeric-prefix twin (`prefixTwin`) has the same bodies.
 */
import { type WordSlot, visitResult } from "../parse/ast-walk.js";
import type { ClassifyTables } from "../parse/classify.js";
import { CONSTRUCTION_ID_PREFIXES } from "../parse/construction-sets.js";
import type { HookJob } from "../parse/hook-jobs.js";
import { checkSlot, readsSet, slotMatches, unitMatches } from "../parse/slot-match.js";
import type { LexWord, ParseResult, Unit } from "../parse/types.js";
import { MEMBER, expandRows, memberKey, witnessText } from "./expand.js";
import { type SetName, membersOf } from "./sets.generated.js";
import type { ConstructionRow, Slot } from "./types.js";

/** What a witness parse holds for a slot to pick out: its words (join words too), its act words, each hook's job, its units and its construction trace. */
export type Witness = { words: LexWord[]; acts: LexWord[]; jobs: Map<LexWord, HookJob>; units: Unit[]; constructions: ReadonlySet<string> };

/** The word positions of a turn's act words (`yol` in `yol vowurol.`), as `actWord` reads them (series.ts). */
const ACT_SLOTS: readonly WordSlot[] = ["force", "leadForce"];

/** A parse, parsed with the construction trace (`{ constructions: true }`), as the slot check reads it. */
export function witnessOf(result: ParseResult): Witness {
  const words: LexWord[] = [];
  const acts: LexWord[] = [];
  const units: Unit[] = [];
  const jobs = new Map<LexWord, HookJob>();
  visitResult(result, {
    word: (word, slot) => {
      words.push(word);
      if (ACT_SLOTS.includes(slot)) acts.push(word);
    },
    join: (word) => void words.push(word),
    enter: (node) => {
      // A left-edge hook is discourse glue (enforce-structure.ts), with no unit of its own.
      if (node.kind === "utterance") for (const hook of [node.utterance.left.hook, ...(node.utterance.left.moreHooks ?? [])]) if (hook) jobs.set(hook, "discourse");
      if (node.kind === "clause") units.push(...node.clause.units);
      if (node.kind === "island") units.push(...node.island.units);
    },
  });
  for (const unit of units) if (unit.kind === "hook" && unit.job !== undefined) jobs.set(unit.word, unit.job);
  return { words, acts, jobs, units, constructions: new Set(result.constructions ?? []) };
}

/**
 * The id prefix of a construction group a set names (`number` for `parser.NUMBER_FEATURE_CONSTRUCTIONS`), or none for
 * a set the slot readers read on a word (`parser.STAND_IN_CONSTRUCTIONS`, a stand-in's vowel) or a set of spellings.
 */
function constructionPrefix(set: SetName): string | undefined {
  const group = set.startsWith("parser.") && !readsSet(set) ? set.slice("parser.".length) : undefined;
  return group !== undefined && Object.hasOwn(CONSTRUCTION_ID_PREFIXES, group) ? CONSTRUCTION_ID_PREFIXES[group as keyof typeof CONSTRUCTION_ID_PREFIXES] : undefined;
}

/** Whether a slot picks out something in the witness: a construction group through the trace, a unit field on a unit, else a word. */
export function slotPicks(row: string, slot: Slot, witness: Witness, tables: ClassifyTables): boolean {
  const prefix = slot.set === undefined ? undefined : constructionPrefix(slot.set);
  if (prefix !== undefined) {
    const { set, root, ...rest } = slot;
    // A group's ids name each member by its key (`memberKey`: `rangeMember.towardThere` for `oer`), as a member row's root does.
    const ids = (root !== undefined ? [root] : membersOf(set!).map((member) => memberKey(set!, member))).map((key) => `${prefix}.${key}`);
    if (!ids.some((id) => witness.constructions.has(id))) return false;
    return Object.keys(rest).length === 0 || slotPicks(row, rest, witness, tables);
  }
  if (slot.kind === "act") {
    const { kind, ...rest } = slot;
    return witness.acts.some((word) => slotPicks(row, rest, { ...witness, words: [word] }, tables));
  }
  // A slot the slot readers cannot read is an error that names the row, never a miss (code-layout.md#fail-loudly).
  checkSlot(row, slot);
  if (slot.unit || slot.hosts !== undefined) return witness.units.some((unit) => unitMatches(slot, unit, tables));
  return witness.words.some((word) => slotMatches(slot, word, witness.jobs.get(word), undefined, tables));
}

/**
 * A member row's slot as its set row states it: the member `root` (the member's key, `memberKey`) dropped, so any member
 * of the set is picked out.
 */
const anyMember = (slot: Slot): Slot => {
  const set = slot.set;
  if (set === undefined || slot.root === undefined || !membersOf(set).some((member) => memberKey(set, member) === slot.root)) return slot;
  const { root, ...rest } = slot;
  return rest;
};

/**
 * The accept texts each member row shares with its set row (written there with no `{member}`), by member row id. A
 * row written out under a member row's id stands in place of the generated one (expand.ts), so it has none.
 */
export function sharedWitnesses(rows: readonly ConstructionRow[]): Map<string, ReadonlySet<string>> {
  const written = new Set(rows.filter((row) => !row.eachMember).map((row) => row.id));
  const shared = new Map<string, ReadonlySet<string>>();
  for (const row of rows.filter((row) => row.eachMember)) {
    const texts = new Set(row.accept.map(witnessText).filter((text) => !text.includes(MEMBER)));
    if (texts.size) for (const member of expandRows([row])) if (!written.has(member.id)) shared.set(member.id, texts);
  }
  return shared;
}

/**
 * The slot check on one accept witness of an allowed row with slots and no `rejection`: undefined when one of its
 * slots picks out something in it, else what is wrong. Such a row names a construction, which each of its accept
 * witnesses shows. A row with a `rejection` is a rule: its slots name the word the rule constrains, and its accept
 * witnesses include near misses, forms the rule lets through, which need hold no such word (`hookDiscourseStack`'s
 * slots name hooks with no reading at the front of a sentence). `shared` is a witness the row shares with its set row
 * (`sharedWitnesses`).
 */
export function slotMiss(row: ConstructionRow, text: string, result: ParseResult, tables: ClassifyTables, shared = false): string | undefined {
  if (row.status !== "allowed" || !row.slots?.length || row.rejection !== undefined) return undefined;
  const witness = witnessOf(result);
  if (row.slots.some((slot) => slotPicks(row.id, shared ? anyMember(slot) : slot, witness, tables))) return undefined;
  return `\`${text}\` holds no word that one of the row's slots picks out: restate the slots as the parser reads them, or give a witness that uses the row (grammar-tables.md#settling)`;
}

/** A number body as a key: its fields in order, so two bodies that say the same compare equal. */
const bodyKey = (body: NonNullable<Slot["body"]>): string => JSON.stringify(Object.fromEntries(Object.entries(body).sort(([a], [b]) => a.localeCompare(b))));

/** The bodies a row's own slots state, as keys in order. */
const bodiesOf = (row: ConstructionRow): string => [...new Set((row.slots ?? []).flatMap((slot) => (slot.body ? [bodyKey(slot.body)] : [])))].sort().join(" | ");

/**
 * The fields of a row that hold no slot: its solver entries (whose rules have a `body` of their own), reading, realizer
 * preference and cites, and its word template, whose `body` position is a part of the word (`NUM` before `x`), not a word.
 */
const NO_SLOTS = new Set(["solve", "reads", "prefer", "cite", "accept", "reject", "same", "differ", "wordShape"]);

/** Every slot of a row that states a number body: its own slots, a partner's, a placement's and a count's. */
function bodySlots(value: unknown, out: Slot[] = []): Slot[] {
  if (Array.isArray(value)) for (const item of value) bodySlots(item, out);
  else if (value && typeof value === "object") {
    const body = (value as { body?: unknown }).body;
    // A template position with a `body` of its own (`{ name: "NUM", body }`) is a part of a word in a `word` scope, not a slot.
    if (body && typeof body === "object" && !Array.isArray(body) && !("name" in value)) out.push(value as Slot);
    for (const [key, field] of Object.entries(value)) if (!NO_SLOTS.has(key)) bodySlots(field, out);
  }
  return out;
}

/**
 * The slot rules of the rows that need no parse. A slot that states a number `body` states its `family`, since a body
 * alone picks out a number word and a numeric prefix alike. A row's `prefixTwin` is a row of `prefixFile`
 * (numeric-prefixes.ts) whose slots state the same bodies as its own. `rows` are every expanded construction row, with
 * each one's file.
 */
export function slotRuleProblems(rows: readonly { file: string; row: ConstructionRow }[], prefixFile: string): { row: string; message: string }[] {
  const problems: { row: string; message: string }[] = [];
  const byId = new Map(rows.map((entry) => [entry.row.id, entry]));
  for (const { row } of rows) {
    if (bodySlots(row).some((slot) => !slot.family)) problems.push({ row: row.id, message: "a slot states a number body and no family: say which family it picks out (`family: [\"number\"]` for a number word, `[\"x\"]` for a numeric prefix), since a body alone picks out both" });
    if (row.prefixTwin === undefined) continue;
    const twin = byId.get(row.prefixTwin);
    if (!twin || twin.file !== prefixFile) {
      problems.push({ row: row.id, message: `prefixTwin ${row.prefixTwin} is no row of ${prefixFile}` });
      continue;
    }
    const [own, its] = [bodiesOf(row), bodiesOf(twin.row)];
    if (!own || own !== its) problems.push({ row: row.id, message: `its slots' bodies (${own || "none"}) are not those of its prefixTwin ${row.prefixTwin} (${its || "none"})` });
  }
  return problems;
}
