/** The one told who is to do what an instruction says (stand-in-vowels.md#stand-in). */
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { LexWord } from "../parse/types.js";
import type { Claim, Reading, ReadingId, Term } from "./types.js";

/** `dorl` / `dorm`, or `durl` / `durm`: a stand-in in the direct object's place that says what someone is to do, or not to do. */
const instructs = (word: LexWord): boolean =>
  word.pos === ROLE.object &&
  word.family.kind === "joinMarker" &&
  (word.family.series === SERIES.rankMore || word.family.series === SERIES.not) &&
  (word.ending === ENDING.standInLocked || word.ending === ENDING.standInOpen);

/**
 * The one told, as a pointer to them (`zwuber`) names them: the outer sentence's plain `/b/`, the list where several are
 * told, and the one noun a join on it closes (`balazun bul`, *not Alazun*). A sentence or quoted words are no one.
 */
export function told(claim: Claim): Term | undefined {
  const to = claim.roles.extraNoun;
  if (!to || to.kind === "clause" || to.kind === "quote") return undefined;
  return to.kind === "list" && to.members.length === 1 ? to.members[0] : to;
}

/** The claims a sentence makes: its own, or each member's of a clause join. */
function claimsOf(reading: Reading): Claim[] {
  const { clauses } = reading.claim;
  if (clauses?.kind !== "list") return [reading.claim];
  return clauses.members.flatMap((member) => (member.kind === "clause" ? claimsOf(member.reading) : []));
}

/**
 * "When a stand-in gives the person told an instruction, you may leave out the inner `/z/`, and the one who is to do it is
 * then the one told, never the listener and never the outer `/z/`" (stand-in-vowels.md#stand-in). It gives one when it is
 * `dorl` / `dorm`, or `durl` / `durm` *not to*; it fills the outer `/d/`; and the outer sentence has one plain `/b/`. Each
 * claim of its content with no subject, a next sentence's too (`dorl. vehohel.`), then gets `told`, a pointer to that
 * `/b/` on the stand-in's word, which the normal pass makes the subject. Everywhere else the subject stays unsaid. Run
 * once every reading is read, over all of them (`allReadings`).
 */
export function toldSubjects(readings: readonly Reading[]): void {
  const byId = new Map<ReadingId, Reading>(readings.map((reading) => [reading.id, reading]));
  for (const { claim, links } of readings) {
    const antecedent = told(claim);
    if (!antecedent) continue;
    for (const link of links) {
      const word = link.words[0];
      const content = link.kind === "standIn" && link.to ? byId.get(link.to) : undefined;
      if (!word || !content || !instructs(word)) continue;
      for (const inner of claimsOf(content)) if (!inner.roles.subject) inner.told = { kind: "pronoun", word, antecedent, values: { ending: ENDING.resume } };
    }
  }
}
