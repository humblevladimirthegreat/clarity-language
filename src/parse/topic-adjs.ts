/** The adjectives right after a topic word, which describe it as they describe any noun (topic.md#topic). */

import type { FormInventory } from "../forms/inventory.js";
import type { ClassifyTables } from "./classify.js";
import { topicEffect } from "./linkers.js";
import { adjectiveCoordAdjs, isLoneGJoin, leadingClaim } from "./sentence-build.js";
import type { BodyClause, Clause, LexWord, Unit, Utterance } from "./types.js";
import { hasVerb, verblessClaim } from "./verbless.js";

/** Whether an `/x/` word, read on its own, sets or returns to a topic. */
export const opensTopic = (word: LexWord, inventory: FormInventory): boolean => ["introduce", "return"].includes(topicEffect(word, inventory));

/** The clause that holds the words right after the topic word: the first of a chain of joined clauses. */
function firstClause(clause: Clause): Clause {
  const [unit] = clause.units;
  return unit?.kind === "clauseCoord" && unit.coord.first ? firstClause(unit.coord.first) : clause;
}

/** How many units from the first on are plain adjectives, or one joined list of them. */
function leadingAdjs(units: readonly Unit[]): number {
  const [first] = units;
  if (first?.kind === "adjectiveCoord") return first.coord.parts[0]!.items.length > 0 ? 1 : 0;
  const end = units.findIndex((unit) => unit.kind !== "predicate" || unit.adj.word.gl || isLoneGJoin(unit.adj));
  return end < 0 ? units.length : end;
}

/**
 * Moves the plain adjectives right after each topic word out of its clause and onto the word (`BodyClause.topicAdjs`):
 * *a plain `/ɡ/` word describes the noun before it* (left-bound-adjectives.md#left-bound-adjectives). The rest must be a
 * sentence without them, with a verb or as a claim of its own. Otherwise the adjective is what the sentence says: of its
 * subject (`xazozon gonumul zodozel.`, *now, about Azozon: the dog is angry*), or of the topic in a short reply
 * (`xalazun wenar gamahum.`, as-of.md#as-of). It reads hook jobs, and returns whether it moved any, since the hook
 * after them is then the clause's first unit.
 */
export function takeTopicAdjs(utterances: readonly Utterance[], tables: ClassifyTables): boolean {
  let moved = false;
  for (const { bodies } of utterances) {
    for (const body of bodies) {
      if (!body.linker || body.joinAfterLinker || !opensTopic(body.linker, tables.inventory)) continue;
      const clause = firstClause(body.clause);
      const count = leadingAdjs(clause.units);
      if (count === 0) continue;
      const rest = clause.units.slice(count);
      // A list's shared `/ɡ/` may name the members' kind (`zual godozel`), which only the resolver tells: no claim here.
      const said = hasVerb(rest) ? { ...clause, units: rest } : leadingClaim({ ...clause, units: rest }, tables);
      if (!hasVerb(rest) && !verblessClaim(said, "kinds")) continue;
      const [first] = clause.units;
      body.topicAdjs =
        first!.kind === "adjectiveCoord"
          ? { adjs: adjectiveCoordAdjs(first!.coord), adjCoord: first!.coord }
          : { adjs: clause.units.slice(0, count).map((unit) => (unit as Extract<Unit, { kind: "predicate" }>).adj) };
      Object.assign(clause, said);
      moved = true;
    }
  }
  return moved;
}

/**
 * Puts the adjectives back at the front of the clause, for an `/x/` word that turns out to be a sentence linker again
 * (`xahor` after `xahom`), which is no noun: only the resolver knows, by what the word goes back to.
 */
export function returnTopicAdjs(body: BodyClause): void {
  if (!body.topicAdjs) return;
  const { adjs, adjCoord } = body.topicAdjs;
  const clause = firstClause(body.clause);
  clause.units = [...(adjCoord ? [{ kind: "adjectiveCoord" as const, coord: adjCoord }] : adjs.map((adj) => ({ kind: "predicate" as const, adj }))), ...clause.units];
  delete clause.predicateAdj;
  delete body.topicAdjs;
}
