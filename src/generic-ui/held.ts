/**
 * A set that its words bound by who holds, gave or knows its members (docs/meta/generic-ui.md#held-sets): *every file that
 * notes holds*, `dual gavonal gwedovonal bl<notes>`. The grammar reads the bound as an event with the members in it
 * (universals-domains.md#kind-domains), so it is a claim that a query's yields line may fit. Reads readings only
 * (interpreter.md#reader-rules), and asks no application.
 */
import { ROLE } from "../grammar/jobs.generated.js";
import { isEvery } from "../interpret/host.js";
import { roleEvent } from "../interpret/steps.js";
import type { Claim, Detail, Term } from "../interpret/types.js";
import { holderIn, type Names } from "./narrow.js";

/** The claim that each member is in, as *notes holds O*, its words, and the root of the noun that says the members' kind; `why` is what of the words no query could take. */
export type HeldSet = { text: string; claim: Claim; noun?: string } | { why: string };

const wordOf = (t: Term): string => ("word" in t ? t.word.raw : "head" in t ? t.head.raw : t.kind);
const wordsOf = (d: Detail): string[] => [...d.words.map((w) => w.raw), ...(d.hosted ? [wordOf(d.hosted)] : [])];

/** What bounds an *every* by an event, or undefined for a term with no such bound. An application named as what holds the things is none: it says where to look (narrow.ts). */
export function heldSet(term: Term | undefined, names: Names): HeldSet | undefined {
  if (!isEvery(term)) return undefined;
  const shared = (term.sharedDetails ?? []).filter((d) => holderIn(d, names) === undefined);
  const events = shared.flatMap((d) => {
    const event = roleEvent(d);
    return event?.party ? [{ ...event, party: event.party, detail: d }] : [];
  });
  const [event, second] = events;
  if (!event) return undefined;
  const rest = shared.filter((d) => d !== event.detail);
  const [kind, more] = rest;
  const family = kind?.words.length === 1 && !kind.hosted && !kind.details?.length ? kind.words[0]!.family : undefined;
  const noun = family?.kind === "content" && family.roots.length === 1 && kind?.values["role"] === "kind" ? family.roots[0]! : undefined;
  const lost = second?.detail ?? more ?? (noun === undefined ? kind : undefined);
  if (lost) return { why: `no query takes ${wordsOf(lost).join(" ")} on a set` };
  const { root, word, party } = event;
  const thing = (head: typeof word, of: string): Term => ({ kind: "thing", head, root: of, named: false, values: {}, details: [] });
  return {
    text: [...(term.join ? [term.join.raw] : []), ...shared.flatMap(wordsOf)].join(" "),
    claim: { verb: thing(word, root), roles: { [ROLE.subject]: party, [ROLE.object]: noun === undefined ? term : thing(kind!.words[0]!, noun) }, predicate: [], details: [] },
    ...(noun === undefined ? {} : { noun }),
  };
}
