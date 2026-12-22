/**
 * Which verb of a joined verb list a word belongs to (verb-and-stance-joins.md#vp-clause-forms), decided once after the
 * clause is built. The grammar reads a verb list's later items itself; this pass places the rest:
 *
 * - The first item starts at the subject: the `/d/`, `/b/`, `/h/` and hook words between the subject and the first verb
 *   are the first verb's. With no subject, the item reaches back to the start of the clause. Words before the subject
 *   cover every verb, so with the subject after the list nothing before it moves.
 * - The `/d/`, `/b/` and `/h/` words right after the list's last join are SHARED: every verb's.
 *
 * A `/th/` stance word or intention adverb is never an item word, wherever it sits: one among an item's words, first or
 * later, leaves the item for the clause, just before the verb list, so it covers the whole claim. Only a list of two or
 * more verbs has items to tell apart.
 */
import { isClauseAdverb, type ClassifyTables } from "./classify.js";
import { isGenitiveHookWord } from "./hook-jobs.js";
import { markStanceJoins } from "./stance-joins.js";
import { classifyToTokenType, HPlain } from "./tokens.js";
import type { Clause, IslandUnit, LexWord, NpLevel, Unit, VpCoord } from "./types.js";
import { ROLE } from "./role-jobs.js";

function isNp(unit: Unit | undefined, level: NpLevel): boolean {
  return unit?.kind === "np" && unit.coord.level === level;
}

function isGenitiveHook(unit: Unit | undefined, tables: ClassifyTables): boolean {
  return unit?.kind === "hook" && isGenitiveHookWord(unit.word, tables.inventory);
}

function verbCount(coord: VpCoord): number {
  return coord.parts.reduce((n, part) => n + part.items.length, 0);
}

/** A verb list with items to tell apart: two or more verbs under a join. */
export function isVerbJoin(unit: Unit | undefined): unit is Extract<Unit, { kind: "vp" }> {
  return unit?.kind === "vp" && unit.coord.parts.some((part) => part.join) && verbCount(unit.coord) > 1;
}

/** Can this unit be one of the first item's words? */
function itemWord(units: Unit[], index: number): boolean {
  const unit = units[index]!;
  if (isNp(unit, ROLE.object) || isNp(unit, ROLE.extraNoun) || unit.kind === ROLE.adverb) return true;
  // A lone hook opening the clause is glue to prior talk, not an item word (hooks.md#discourse-hooks).
  if (unit.kind === "hook") return index > 0 || isNp(units[index + 1], ROLE.extraNoun);
  return false;
}

/** A `/th/` stance word or an intention adverb: on the whole claim wherever it sits (can-and-cant.md#intention-adverbs). */
function onClaim(unit: Unit): boolean {
  return unit.kind === ROLE.adverb && (unit.unit.word.pos === ROLE.stance || isClauseAdverb(unit.unit.word));
}

/** A plain `/h/` adverb: not a claim word. */
function plainAdverb(unit: Unit): boolean {
  return unit.kind === ROLE.adverb && !onClaim(unit);
}

function firstItem(units: Unit[], at: number, tables: ClassifyTables): Unit[] {
  if (units.slice(at + 1).some((unit) => isNp(unit, ROLE.subject))) return units;
  let start = at;
  while (start > 0 && itemWord(units, start - 1)) start -= 1;
  // The genitive hook + `/b/` right after a noun is that noun's (social-ties.md#genitive): it stays with the subject. A
  // claim word at the edge of the run is no item word either, so it stays outside the bracket.
  for (;;) {
    if (start < at && isGenitiveHook(units[start], tables)) start += isNp(units[start + 1], ROLE.extraNoun) ? 2 : 1;
    else if (start < at && onClaim(units[start]!)) start += 1;
    else break;
  }
  if (start === at) return units;
  const vp = units[at] as Extract<Unit, { kind: "vp" }>;
  const first = vp.coord.parts[0]!;
  const verb = first.items[0] as LexWord;
  // A claim word inside the run stays on the clause, before the list, like one at its edge.
  const run = units.slice(start, at);
  const moved = run.filter((unit) => !onClaim(unit));
  const kept = run.filter(onClaim);
  if (moved.length === 0) return units;
  const own = first.itemUnits?.find((e) => e.verb === verb);
  if (own) own.units.unshift(...moved);
  else first.itemUnits = [{ verb, units: moved }, ...(first.itemUnits ?? [])];
  return [...units.slice(0, start), ...kept, vp, ...units.slice(at + 1)];
}

/**
 * The claim words the grammar read into a later item leave it (see the module comment): they stand on the clause, in
 * text order, just before the verb list. An item left with no words is no item.
 */
function liftClaimWords(units: Unit[]): Unit[] {
  const out: Unit[] = [];
  for (const unit of units) {
    if (unit.kind === "vp") {
      for (const part of unit.coord.parts) {
        if (!part.itemUnits) continue;
        for (const item of part.itemUnits) {
          out.push(...item.units.filter(onClaim));
          item.units = item.units.filter((u) => !onClaim(u));
        }
        part.itemUnits = part.itemUnits.filter((item) => item.units.length > 0);
        if (part.itemUnits.length === 0) delete part.itemUnits;
      }
    }
    out.push(unit);
  }
  return out;
}

function sharedAfter(units: Unit[], at: number, tables: ClassifyTables): Unit[] {
  let end = at + 1;
  while (end < units.length) {
    const unit = units[end]!;
    if (isNp(unit, ROLE.object) || isNp(unit, ROLE.extraNoun) || plainAdverb(unit)) end += 1;
    // The genitive hook + `/b/` after a shared noun describes that noun.
    else if (end > at + 1 && isGenitiveHook(unit, tables) && isNp(units[end + 1], ROLE.extraNoun)) end += 2;
    else break;
  }
  if (end === at + 1) return units;
  const vp = units[at] as Extract<Unit, { kind: "vp" }>;
  const last = vp.coord.parts.at(-1)!;
  last.sharedUnits = [...(last.sharedUnits ?? []), ...units.slice(at + 1, end)];
  return [...units.slice(0, at + 1), ...units.slice(end)];
}

/**
 * A plain `/h/` adverb right after a verb list's last `/v/` join is SHARED on that join: it covers every verb
 * (verb-and-stance-joins.md#vp-clause-forms). The grammar reads it as an ordinary phrase after the list.
 */
function joinAdverb(units: Unit[], at: number, tables: ClassifyTables): Unit[] {
  const vp = units[at];
  const next = units[at + 1];
  if (vp?.kind !== "vp" || next?.kind !== ROLE.adverb || classifyToTokenType(next.unit.word, tables.inventory) !== HPlain) return units;
  const last = vp.coord.parts.at(-1)!;
  if (!last.join) return units;
  last.shared = [...last.shared, next.unit];
  return [...units.slice(0, at + 1), ...units.slice(at + 2)];
}

/** Place each verb list's words in a unit list (see the module comment). */
export function scopeVerbItems(units: Unit[], tables: ClassifyTables): Unit[] {
  let out = units;
  for (let at = 0; at < out.length; at++) {
    out = joinAdverb(out, at, tables);
    if (!isVerbJoin(out[at])) continue;
    out = sharedAfter(out, at, tables);
    const before = out.length;
    out = firstItem(out, at, tables);
    at -= before - out.length;
  }
  return out;
}

/** {@link scopeVerbItems} over a clause and the sentence its stand-in opens. */
export function scopeClause(clause: Clause, tables: ClassifyTables): Clause {
  // The stance join node is read off the flat list, once the claim words are out of the items and before any other
  // word moves into one.
  const flat = liftClaimWords(clause.units);
  markStanceJoins(flat);
  const units = scopeVerbItems(flat, tables);
  if (clause.dependent) scopeClause(clause.dependent.clause, tables);
  clause.units = units;
  return clause;
}

/** {@link scopeVerbItems} over an island's units. */
export function scopeIsland(island: IslandUnit, tables: ClassifyTables): IslandUnit {
  const flat = liftClaimWords(island.units);
  markStanceJoins(flat);
  island.units = scopeVerbItems(flat, tables);
  return island;
}

/** Is this `/b/` phrase a recipient: not the landmark of a hook right before it? */
function isRecipient(units: Unit[], index: number): boolean {
  return isNp(units[index], ROLE.extraNoun) && units[index - 1]?.kind !== "hook";
}

/**
 * A verb with its own object takes no shared one, and a verb with its own recipient no shared recipient
 * (verb-and-stance-joins.md#vp-clause-forms): the noun's slot or recipient that would take two. `undefined` when none.
 */
export function doubledVerbSlot(units: Unit[]): { slot: Extract<NpLevel, "object" | "extraNoun">; vp: VpCoord } | undefined {
  for (const unit of units) {
    if (!isVerbJoin(unit)) continue;
    const items = unit.coord.parts.flatMap((part) => (part.itemUnits ?? []).map((e) => e.units));
    const shared = [units, ...unit.coord.parts.map((part) => part.sharedUnits ?? [])];
    const has = (lists: Unit[][], slot: Extract<NpLevel, "object" | "extraNoun">) =>
      lists.some((list) => list.some((_, i) => (slot === ROLE.object ? isNp(list[i], ROLE.object) : isRecipient(list, i))));
    for (const slot of [ROLE.object, ROLE.extraNoun] as const) if (has(items, slot) && has(shared, slot)) return { slot, vp: unit.coord };
  }
  return undefined;
}
