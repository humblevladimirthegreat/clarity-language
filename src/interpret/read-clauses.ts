/** Clause lists: how a clause join groups its clauses, and the denial `xun` puts on its next clause (joins.md#clause-joins, clause-sequence.md#clause-sequence). */

import type { ClassifyTables } from "../parse/classify.js";
import type { LexWord } from "../parse/types.js";
import { frameOf, wordValues, type Here } from "./read-context.js";
import type { Reading, Term } from "./types.js";
import { ENDING } from "../parse/ending-jobs.js";
import { SERIES } from "../parse/series-jobs.js";
import { ROLE } from "../parse/role-jobs.js";

/** `xun` (*and then not*, clause-sequence.md#clause-sequence): a clause join on the `u` series with the `n` ending. */
export function isThenNot(join: LexWord | undefined): join is LexWord {
  return join?.family.kind === "joinMarker" && join.family.series === SERIES.not && join.ending === ENDING.named;
}

/**
 * A clause list's values. `A xun B` says what `A xan B vul` says (clause-sequence.md#clause-sequence), so `xun` reads
 * as the sequence `xan` (`series` `a`) and denies its next clause's verb ({@link denyThenNot}).
 */
export function clauseListValues(join: LexWord, tables: ClassifyTables | undefined): Record<string, string> {
  return isThenNot(join) ? { ...wordValues(join, tables), series: SERIES.and, ending: ENDING.named } : wordValues(join, tables);
}

/**
 * The clause after `xun` with its verb denied, as `vul` after it would deny it: a list with the values of `vul`
 * (`series` `u`, `ending` `l`) and the `joinSeries:not` frame. The denial is the clause list's `xun` read on its
 * next clause, so it has no join word of its own: `xun` keeps one place, the clause list's join (interpreter.md#reader-rules),
 * and the denial compares as the word its values spell ({@link impliedDenial}). A verbless `/ɡ/` member gets an empty
 * denial, as `zalazun gonumuthal vul.` reads.
 * A sentence-initial `xun` (`linker`) says the denial itself (sentence-linkers.md#continue-x), so its frame carries
 * `values.from` = `linker`: the linker word writes it, and no `vul` does.
 */
export function denyThenNot(reading: Reading, join: LexWord, here: Here, linker = false): void {
  const values = { series: SERIES.not, ending: ENDING.concrete };
  const verb = reading.claim.verb;
  const members = verb ? [verb] : [];
  const frame = { ...frameOf("joinSeries:not", join, here), words: [], values: { ...values, ...(linker ? { from: "linker" } : {}) } };
  reading.claim.verb = { kind: "list", members, shared: [], values, parts: [{ members, values: { ...values } }], frames: [frame] };
}

/**
 * The word a denial with no join word of its own spells (the one `xun` puts on its next clause, {@link denyThenNot}):
 * `vul`, or `gul` when the denied member is a `/ɡ/` word, as the denial `vul` or `gul` would read. Undefined for
 * any other list.
 */
export function impliedDenial(list: Extract<Term, { kind: "list" }>): string | undefined {
  const { values } = list;
  if (list.join || list.parts.some((p) => p.join) || values["series"] !== SERIES.not || values["ending"] !== ENDING.concrete) return undefined;
  if (!list.frames?.some((f) => f.key === "joinSeries:not" && f.words.length === 0)) return undefined;
  const first = list.members[0];
  return `${first?.kind === "thing" && first.head.pos === ROLE.adjective ? "g" : "v"}ul`;
}

/**
 * A clause list grouped as the tree's joins group it (joins.md#clause-joins): a clause join stands between its
 * clauses, repeating the same join word keeps the list flat, and switching to a different one closes everything
 * before it as one group, so `A xel B xal C` is *(A or B) and C*. Each part is one member and the join after it.
 */
export function clauseGroups(first: Term, links: { join: LexWord; member?: Term | undefined }[], tables: ClassifyTables | undefined): Term {
  type Group = { join: LexWord; parts: { members: Term[]; join?: LexWord }[] };
  const close = (group: Group): Term => {
    const members = group.parts.flatMap((p) => p.members);
    return { kind: "list", join: group.join, members, shared: [], values: clauseListValues(group.join, tables), parts: group.parts };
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
