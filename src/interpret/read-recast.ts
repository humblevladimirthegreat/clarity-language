/**
 * A recast resume (resume-sense.md#resuming-in-a-different-role): the antecedent's whole stem and `-r` under a role
 * letter of another kind. Two recasts read past the word's own stem:
 * - a noun's stem on `/v/` (`zazozon vehohel. zalazun vazozor.`) is "the same action again, now involving that entity":
 *   the action of the sentence that holds the noun, with the noun's referent taking part (row 82);
 * - a verb's stem on `/ɡ/` (`zalazun vowurol. zazozon gowuror.`) is "*is doing so*, in the middle of that same event,
 *   as the one doing it": the predicate's event is the resumed verb's own (row 83).
 * The reader marks the term with what it resumes (`recastOf`), and once every reading is read, the reading whose claim
 * holds that word (`recastEvents`).
 */
import { firstResumed, thing, type Here } from "./read-context.js";
import type { Detail, Reading, Recast, Term } from "./types.js";
import type { LexWord } from "../parse/types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { Pos } from "../parse/types.js";

const NOUN_LETTERS: ReadonlySet<Pos | undefined> = new Set<Pos | undefined>([ROLE.subject, ROLE.object, ROLE.extraNoun]);

/** Mark a verb or predicate term that is a noun recast on `/v/` or a verb recast on `/ɡ/` with what it resumes. */
export function recastOf(term: Term | undefined, here: Here): void {
  const recast = term?.kind === "thing" ? recastBy(term.head, here) : undefined;
  if (recast && term?.kind === "thing") term.recast = recast;
}

/** Mark a `/ɡ/` word the members of a list share (`zalazun zam gowuror`), which is no term of its own, when it is a verb recast. */
export function recastShared(detail: Detail, here: Here): void {
  const recast = detail.key === "slot:adj" && detail.words[0] ? recastBy(detail.words[0], here) : undefined;
  if (recast) detail.recast = recast;
}

/** What a word that resumes a stem of another kind takes again; undefined for any other word. */
function recastBy(word: LexWord, here: Here): Recast | undefined {
  if (word.ending !== ENDING.resume || word.family.kind !== "content" || word.overlay) return undefined;
  const first = firstResumed(word, here.ctx);
  if (!first?.pos) return undefined;
  const kind = word.pos === ROLE.verb && NOUN_LETTERS.has(first.pos) ? "action" : word.pos === ROLE.adjective && first.pos === ROLE.verb ? "underway" : undefined;
  return kind && { kind, of: here.ctx.terms.get(first) ?? thing(first) };
}

/** The words a claim term is read from, as the resolver's binds name them. */
function termWords(term: Term | undefined): LexWord[] {
  if (!term || term.kind === "clause") return [];
  if (term.kind === "thing") return [term.head];
  return term.kind === "list" ? term.members.flatMap(termWords) : [term.word];
}

/** Each recast's event: the reading whose claim holds the word it resumes, as its verb or in a role. Run once every reading is read. */
export function recastEvents(readings: readonly Reading[]): void {
  const home = new Map<LexWord, Reading>();
  for (const reading of readings) {
    for (const word of [reading.claim.verb, ...Object.values(reading.claim.roles)].flatMap(termWords)) if (!home.has(word)) home.set(word, reading);
  }
  for (const reading of readings) {
    const own = [reading.claim.verb, ...reading.claim.predicate].map((t) => (t?.kind === "thing" ? t.recast : undefined));
    const shared = Object.values(reading.claim.roles).flatMap((t) => (t?.kind === "list" ? (t.sharedDetails ?? []) : [])).map((d) => d.recast);
    for (const recast of [...own, ...shared]) {
      if (!recast) continue;
      const word = termWords(recast.of)[0];
      const event = word ? home.get(word) : undefined;
      if (event && event !== reading) recast.event = event;
    }
  }
}
