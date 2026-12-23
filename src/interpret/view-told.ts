/**
 * The access the text states (interpreter-hosts.md#knowledge-views): a narrated telling gives its receiver the content, a
 * REPORTED source said the claim, and a perception verb's doer saw the content. Each entry reaches one reading of a turn,
 * the content, never the whole turn; `view` (view.ts) adds the ones a party has.
 *
 * - **tell**: a verb whose action description's *gives* makes the act's other party perceive its doer (`tell.gives`,
 *   *talking to E makes E hear A*): the role that party sits in is the receiver (`told`, from the teller), the doer the
 *   teller (`said`). The content is a `darl` clause or a quote in a role the description fills with a clause or the
 *   object tag O.
 * - **see**: a verb whose description's *gives* makes the act's doer have done the act on its content (`see.gives`,
 *   *seeing O makes A have seen O*): the doer is the one who sees (`saw`), the content a `darl` clause in a role the
 *   description fills with a clause or the object tag O. A give whose result is another verb (`find.gives-seen`) makes
 *   no seeing shape.
 * - **REPORTED source** (`thebam blazozon`): the source `said` the claim, when `commitment` is `yes` for its `told` owner
 *   and no `view` step comes before that step (a holder's view states only the holder's view).
 *
 * A telling or a seeing counts only when its own reading is `plain` (standing.ts): the content is reached through it,
 * never by `plain` on the content, since a `darl` content's path steps only the telling's frames with a `content` row
 * (a denied, MAY or asked telling), not every frame that keeps the telling from being plain. A quote's `told` step names
 * no party, so a quoted telling's parties come from the telling's roles. Nothing marks belief.
 *
 * Browser-safe: no Node APIs.
 */
import type { ActionRecord } from "./actions.js";
import type { Match } from "./ask.js";
import type { Log, LogEntry } from "./log.js";
import { framePath, readingTree } from "./match.js";
import { commitment, plain, standingOf } from "./standing.js";
import type { Reading, Term } from "./types.js";
import { ROLE, VOWEL } from "../grammar/jobs.generated.js";

/**
 * One reading a party has by what the text states. `from` is who they have it from: the teller for `told`, the party
 * itself for `said`, the turn's speaker for `saw`.
 */
export type TextAccess = { party: string; access: "told" | "said" | "saw"; from: string; turn: number; reading: Reading };

/** A term of a turn as a log speaker key; undefined when it names no one the log knows. */
export type PartyOf = (term: Term, entry: LogEntry) => string | undefined;

/** A verb that gives access, with the role letters of its parties and of the content. */
type Shape = { verb: string; kind: "tell" | "see"; doer: string; receiver?: string; content: string[] };

const tagOf = (term: Term | undefined): string | undefined => (term?.kind === "pronoun" ? term.values?.["tag"] : undefined);
const verbRoot = (reading: Reading): string | undefined => (reading.claim.verb?.kind === "thing" ? reading.claim.verb.root : undefined);

/** The roles a record's calls fill with a clause or the object tag O: where its content sits. */
function contentRoles(record: ActionRecord): string[] {
  const out = new Set<string>();
  for (const role of record.roles) {
    if (!("role" in role.place)) continue;
    if (role.tag === VOWEL.back || role.term.kind === "clause") out.add(role.place.role);
  }
  return [...out];
}

/** The verbs the action descriptions say give access, with their roles. */
export function accessShapes(actions: readonly ActionRecord[]): Shape[] {
  const out: Shape[] = [];
  for (const record of actions) {
    if (!record.verb) continue;
    const content = contentRoles(record);
    for (const give of record.gives) {
      if (verbRoot(give.act) !== record.verb) continue;
      const act = Object.entries(give.act.claim.roles);
      const roleOf = (tag: string | undefined) => (tag === undefined ? undefined : act.find(([, t]) => tagOf(t) === tag)?.[0]);
      const z = roleOf(tagOf(give.result.claim.roles.subject));
      const d = roleOf(tagOf(give.result.claim.roles.object));
      if (z === ROLE.subject && d && content.includes(d) && verbRoot(give.result) === record.verb) {
        out.push({ verb: record.verb, kind: "see", doer: z, content: content.filter((r) => r !== z) });
        continue;
      }
      if (!z || d !== ROLE.subject || z === d) continue;
      out.push({ verb: record.verb, kind: "tell", doer: d, receiver: z, content: content.filter((r) => r !== d && r !== z) });
    }
  }
  return out;
}

/** A reading's plain-ness by the default verdict's test, as a match with no switch. */
export function plainReading(reading: Reading, tree: ReturnType<typeof readingTree>): boolean {
  const path = framePath(reading, tree);
  const match: Match = { reading, binding: { blanks: [], switches: [] }, path, unsettled: path.unsettled, switches: [] };
  return plain(match);
}

/** The readings a content term holds: a `darl` clause's one, a quote's each (a quote only for a telling). */
function contentReadings(term: Term | undefined, kind: Shape["kind"]): Reading[] {
  if (term?.kind === "clause") return [term.reading];
  if (term?.kind === "quote" && kind === "tell") return term.readings;
  return [];
}

/** Every reading of the log a party has by what the text states, in log order. */
export function textAccess(log: Log, actions: readonly ActionRecord[], partyOf: PartyOf): TextAccess[] {
  const shapes = accessShapes(actions);
  const out: TextAccess[] = [];
  log.entries.forEach((entry, turn) => {
    const tree = readingTree(entry.readings);
    for (const reading of tree.keys()) {
      const root = verbRoot(reading);
      for (const shape of shapes.filter((s) => s.verb === root)) {
        const roles = reading.claim.roles as Record<string, Term | undefined>;
        const contents = shape.content.flatMap((r) => contentReadings(roles[r], shape.kind));
        if (!contents.length || !plainReading(reading, tree)) continue;
        const doer = roles[shape.doer] ? partyOf(roles[shape.doer]!, entry) : undefined;
        const receiver = shape.receiver && roles[shape.receiver] ? partyOf(roles[shape.receiver]!, entry) : undefined;
        for (const content of contents) {
          if (shape.kind === "see") {
            if (doer) out.push({ party: doer, access: "saw", from: entry.speaker, turn, reading: content });
            continue;
          }
          if (doer) out.push({ party: doer, access: "said", from: doer, turn, reading: content });
          if (doer && receiver) out.push({ party: receiver, access: "told", from: doer, turn, reading: content });
        }
      }
      const steps = standingOf(framePath(reading, tree));
      steps.forEach((step, i) => {
        if (step.kind !== "owner" || step.owner !== "told" || !step.party || step.reading !== reading) return;
        if (steps.slice(0, i).some((s) => s.kind === "owner" && s.owner === "view")) return;
        if (commitment(steps, { kind: "told", party: step.party }).value !== "yes") return;
        const source = partyOf(step.party, entry);
        if (source) out.push({ party: source, access: "said", from: source, turn, reading });
      });
    }
  });
  return out;
}
