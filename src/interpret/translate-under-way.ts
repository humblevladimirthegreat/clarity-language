/**
 * Row 102 (predication.md#in-progress): a root that names an event, on `/ɡ/`, says that the noun is in the middle of
 * that event as the one doing it, so whoever is walking walks: `zazozon gowurol.` answers `zazozon vowurol?` and clashes
 * with `zazozon vowurol vul.`. It goes one way: *walks* leaves open whether the walk is under way.
 *
 * Each pooled claim whose one predicate is such a word gets a fact `underway(Q, A)`, A the act of the same root with the
 * same doer and details, and the row's rules read the pairs. So the act follows wherever Q holds, from a member of a
 * list or a set, or from an outcome, too, and not from a claim under a denial, a holder, a say word or an ability, whose
 * term is another. Which senses name an event is the lexicon's `event` column (procedures/lexicon.md#event-senses). A
 * verb recast on `/ɡ/` is row 83's.
 */
import type { PublishedRow } from "../lexicon-search.js";
import { invariant } from "../assert.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import { splitAtom } from "./atom-text.js";
import { throughAntecedent } from "./steps.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { name } from "./translate-helpers.js";
import { senseOf } from "./sense.js";
import { rootName } from "./translate-numeric.js";
import { gradedPredicate } from "./translate-recast.js";
import { lapses } from "./translate-phase.js";
import { ruleText, rowRules } from "./translate-rows.js";
import type { Translator } from "./translate.js";
import type { Claim, Term } from "./types.js";
import { isPlural } from "./value.js";

type Thing = Extract<Term, { kind: "thing" }>;

/**
 * Whether the sense a word's ending picks names an event: the everyday one on `-l`, the abstract one on `-m`. A resume
 * (`gowuror`) takes the sense of the word before it, and where it reaches no word, each sense its root has must.
 */
function namesEvent(thing: Thing, published: ReadonlyMap<string, PublishedRow>): boolean {
  const { head, named, root, values } = thing;
  if (named || head.overlay || isPlural(thing) || head.family.kind !== "content" || values?.["built"]) return false;
  const row = published.get(root);
  if (!row?.event || row.event === "none") return false;
  const sense = senseOf(head);
  if (sense === ENDING.concrete) return row.event !== "abstract";
  if (sense === ENDING.abstract) return row.event !== "concrete";
  return head.ending === ENDING.resume && (row.event === "both" || (row.event === "concrete" && !row.abstract));
}

/** The act a verbless claim says is under way, *Azozon walks* of *Azozon is walking*; undefined for any other claim. */
function actUnderWay(claim: Claim, published: ReadonlyMap<string, PublishedRow>): Claim | undefined {
  const { subject, ...others } = claim.roles;
  if (!subject || Object.values(others).some(Boolean) || claim.clauses || gradedPredicate(claim)) return undefined;
  const word = throughAntecedent(claim.predicate[0]!);
  if (word.kind !== "thing" || word.recast || !namesEvent(word, published)) return undefined;
  return { ...claim, predicate: [], verb: { ...word, frames: [], details: [] } };
}

/**
 * The term of the act of `text`, the claim's own term: `owuro(z(azozo))` of `isa(azozo,owuro)`, the details of a `be(..)`
 * kept. {@link actUnderWay} lets through a doer and one kind only, so `Translator.claim` writes them first, in that order.
 */
function actTerm(text: string): string {
  const { name: functor, args } = splitAtom(text);
  const [doer, state, ...details] = args;
  const plain = functor === "isa";
  const kind = plain ? state : state && splitAtom(state).args[0];
  invariant(doer && kind, `translate-under-way: a verbless claim's term with no doer or no kind: ${text}`);
  const rest = [plain ? `${memberText("form.roleLetter", ROLE.subject)}(${doer})` : doer, ...details].join(",");
  return name(kind) === kind ? `${kind}(${rest})` : `act(${kind},${rest})`;
}

export const UNDER_WAY_TITLE = "Under way (row 102): whoever is in the middle of an event does it.";

/**
 * Row 102's section: the rules (where the log says *no longer*, those that leave out a claim that has lapsed) and one `underway(Q, A)` fact per claim of an event under way, each act pooled, so a
 * question or a denial meets it as it meets a stated act. Empty when no claim is one, or with no lexicon to say so.
 */
export function underWaySection(tr: Translator): string[] {
  const published = tr.options.lexicon?.published;
  if (!published) return [];
  const facts: string[] = [];
  for (const [text, source] of [...tr.terms]) {
    // A kind's term may be a noun's too, so each claim of it is an event.
    const act = [source, ...(source.also ?? [])].map((s) => actUnderWay(s.claim, published)).reduce((first, next) => next && first);
    const reading = act && tr.byId.get(source.reading);
    if (!reading) continue;
    const term = actTerm(text);
    const verb = act.verb?.kind === "thing" ? act.verb : undefined;
    const said = verb && rootName(verb.head, verb.root);
    if (verb && said && !tr.verbs.has(said)) tr.verbs.set(said, verb);
    poolClaim(tr, reading, term, act, 1);
    facts.push(`underway(${text},${term}).`);
  }
  return facts.length ? [...rowRules(102, lapses(tr) ? "lapse" : "rule").map(ruleText), ...facts] : [];
}
