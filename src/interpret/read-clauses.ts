/** Clause lists: how a clause join groups its clauses, and the denial `xun` puts on its next clause (joins.md#clause-joins, clause-sequence.md#clause-sequence). */

import type { LexWord } from "../parse/types.js";
import { frameOf, wordValues, type Here } from "./read-context.js";
import type { Reading, Term } from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";

/** `xun` (*and then not*, clause-sequence.md#clause-sequence): a clause join on the `u` series with the `n` ending. */
export function isThenNot(join: LexWord | undefined): join is LexWord {
  return join?.family.kind === "joinMarker" && join.family.series === SERIES.not && join.ending === ENDING.named;
}

/**
 * A clause list's values. `A xun B` says what `A xan B vul` says (clause-sequence.md#clause-sequence), so `xun` reads
 * as the sequence `xan` (`series` `a`) and denies its next clause's verb ({@link denyThenNot}).
 */
export function clauseListValues(join: LexWord): Record<string, string> {
  return isThenNot(join) ? { ...wordValues(join), series: SERIES.and, ending: ENDING.named } : wordValues(join);
}

/** A `u` clause join that starts a sentence: `xun`, or `xul` / `xum`, each of which denies its own clause (sentence-linkers.md#sentence-linkers). */
export function isDenyingLinker(join: LexWord | undefined): join is LexWord {
  return join?.family.kind === "joinMarker" && join.pos === ROLE.joiner && join.family.series === SERIES.not;
}

/**
 * The clause after `xun` denied, as `vul` after its verb would deny it, or `gul` after its one `/ɡ/` word when it has no
 * verb (joins.md#negation-u): a list with the values of `vul` (`series` `u`, `ending` `l`; `m` for the open `xum`) and the
 * `joinSeries:not` frame. The denial is the clause list's `xun` read on its next clause, so it has no join word of its
 * own: `xun` keeps one place, the clause list's join (interpreter.md#reader-rules), and the denial compares as the word
 * its values spell ({@link impliedDenial}). A clause with neither gets an empty denial on its verb.
 * At the start of a sentence (`linker`) the word says the denial itself (sentence-linkers.md#sentence-linkers), so its
 * frame carries `values.from` = `linker`: the linker word writes it, and no `vul` does. There the sentence's act covers
 * the denial, as it covers one that `vul` writes.
 */
export function denyThenNot(reading: Reading, join: LexWord, here: Here, linker = false): void {
  const values = { series: SERIES.not, ending: join.ending === ENDING.abstract ? ENDING.abstract : ENDING.concrete };
  const { claim } = reading;
  const adjective = !claim.verb && claim.predicate.length === 1;
  const members = adjective ? [...claim.predicate] : claim.verb ? [claim.verb] : [];
  const frame = { ...frameOf("joinSeries:not", join, here), words: [], values: { ...values, ...(linker ? { from: "linker" } : {}) } };
  const denied: Term = { kind: "list", members, shared: [], values, parts: [{ members, values: { ...values } }], frames: [frame] };
  if (adjective) claim.predicate = [denied];
  else claim.verb = denied;
  const act = linker && reading.frames.find((f) => f.key === "edge:force");
  if (act) reading.order.push({ over: act, under: frame, kind: "rule", anchors: ["joins.md#negation-u"] });
}

/**
 * The word a denial with no join word of its own spells (the one `xun` puts on its next clause, {@link denyThenNot}, or
 * a reply's own *no*, `underNo` of read-reply.ts): `vul`, or `gul` when the denied member is a `/ɡ/` word and `blul` when it
 * is a place's landmark, as that denial would read. Undefined for any other list.
 */
export function impliedDenial(list: Extract<Term, { kind: "list" }>): string | undefined {
  const { values } = list;
  if (list.join || list.parts.some((p) => p.join) || values["series"] !== SERIES.not || values["ending"] !== ENDING.concrete) return undefined;
  if (!list.frames?.some((f) => f.key === "joinSeries:not" && f.words.length === 0)) return undefined;
  const first = list.members[0];
  const pos = first?.kind === "thing" ? first.head.pos : undefined;
  if (pos === ROLE.extraNoun) return `${memberText("form.roleLetter", pos)}${memberText("form.wordMark", "hosted")}ul`;
  return `${memberText("form.roleLetter", pos === ROLE.adjective ? pos : ROLE.verb)}ul`;
}

/**
 * A clause list grouped as the tree's joins group it (joins.md#clause-joins): a clause join stands between its
 * clauses, repeating the same join word keeps the list flat, and switching to a different one closes everything
 * before it as one group, so `A xel B xal C` is *(A or B) and C*. Each part is one member and the join after it.
 */
export function clauseGroups(first: Term, links: { join: LexWord; member?: Term | undefined }[]): Term {
  type Group = { join: LexWord; parts: { members: Term[]; join?: LexWord }[] };
  const close = (group: Group): Term => {
    const members = group.parts.flatMap((p) => p.members);
    return { kind: "list", join: group.join, members, shared: [], values: clauseListValues(group.join), parts: group.parts };
  };
  let group: Group | undefined;
  let last: Term = first;
  for (const { join, member } of links) {
    if (group && group.join.raw !== join.raw) {
      group.parts.push({ members: [last] });
      last = close(group);
      group = undefined;
    }
    group ??= { join, parts: [] };
    group.parts.push({ members: [last], join });
    if (member) last = member;
  }
  if (!group) return first;
  group.parts.push({ members: [last] });
  return close(group);
}
