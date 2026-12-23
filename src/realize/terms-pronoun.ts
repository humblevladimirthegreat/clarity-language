/**
 * Pronouns as role terms (pronouns.md): the `TERM_REALIZERS` entry for the `pronoun` kind, with its head word's
 * helpers: the generic and topic pronouns, tag pronouns, resumes, role pointers and role compounds.
 */
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { CLOSED, HOUSE_CAST } from "../closed-roots.js";
import type { ClassifyTables } from "../parse/classify.js";
import { builtLeaf, ROLE_PART } from "./built.js";
import { Unrealized } from "./gaps.js";
import { termEntry } from "./entries.js";
import type { MeaningTerm } from "./meaning.js";
import { resumedNumberLabel } from "./numbers.js";
import { tagLabel } from "./tags.js";
import { pronounWordLeaf, SPECIAL_JOB } from "./terms-special.js";
import { unit, withPlural, adjectives, noRule, thingLeaf, leafOf, stemLabel } from "./terms.js";
import type { Ending } from "./words.js";
import { standInLeaf } from "./terms-stand-in.js";
import { degreeLabel, POINTER_VOWEL, REACH_VOWEL } from "../parse/morph-gloss-tables.js";
import { frontLeaf, leafLabel, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

/** A pronoun term: its head word, then its adjectives. */
function pronounRoleWord(term: Extract<MeaningTerm, { kind: "pronoun" }>, pos: ClaimRole, ending: Ending | undefined, tables: ClassifyTables): string {
  return unit([withPlural(pronounLeaf(term, pos, ending, tables), term.values), ...adjectives(term.details, tables)]);
}

export const PRONOUN_TERMS = termEntry(["pronoun"], pronounRoleWord);

type Thing = Extract<MeaningTerm, { kind: "thing" }>;

type Resumable = Thing | { kind: keyof typeof SPECIAL_JOB };

/** The one a `-r` pronoun names, through a chain of plain `-r` resumes and pointers, when it is a thing or a special. */
function referent(term: MeaningTerm): Resumable | undefined {
  if (term.kind === "thing" || term.kind === "speaker" || term.kind === "listener" || term.kind === "we") return term as Resumable;
  const plain = term.kind === "pronoun" && term.values?.["ending"] === ENDING.resume && !term.values["sense"] && term.bind !== "role" && term.bind !== "tag";
  return plain && term.antecedent ? referent(term.antecedent) : undefined;
}

/** A role compound's participant part on -r, as the glosser labels it (roles.md#role-compounds). */
const POINTER_PART: Record<string, string> = { [ROLE.subject]: "agent", [ROLE.object]: "patient", [ROLE.extraNoun]: "recipient" };

/** A label of `table`, by the job a view's value holds; undefined for a value the table has no label for. */
const labelIn = (table: Readonly<Record<string, string>>, value: string | undefined): string | undefined => table[value ?? ""];

/**
 * A role pointer on **-r** (`zwuzer`, *the latest doer*): its reach (role-parts.md#reach: `zwozer`, *in their practiced
 * role*), its part and how far back, as the reader records them.
 */
function pointerLeaf(values: Record<string, string>, pos: LeafFront): string {
  const part = ROLE_PART[values["part"] ?? ""];
  const back = labelIn(POINTER_VOWEL, values["pointer"]);
  const reach = labelIn(REACH_VOWEL, values["reach"]);
  if (!part || !back || !reach) throw new Unrealized("missingValue", "a role pointer with no part, pointer vowel or reach vowel in the view");
  return frontLeaf(pos, `←${reach}-${part}.${back}`);
}

/**
 * A role compound on **-r** (roles.md#role-compounds: `zwuzeduyor`, *the one teaching*): the party its part names, in
 * the capacity its reach vowel says, of the event it resumes, which is the verb it names.
 */
function roleResumeLeaf(term: Extract<MeaningTerm, { kind: "pronoun" }>, values: Record<string, string>, pos: LeafFront, tables: ClassifyTables): string {
  const part = POINTER_PART[values["part"] ?? ""];
  const reach = labelIn(REACH_VOWEL, values["reach"]);
  if (!part || !reach) throw new Unrealized("missingValue", "a role compound with no part or reach vowel in the view");
  if (values["ending"] !== ENDING.resume) throw noRule(`a role compound on -${values["ending"] ?? "?"}`);
  const event = term.antecedent;
  if (event?.kind !== "thing" || event.named || event.details.length || event.frames?.length) throw noRule("a role compound after an event that is not a plain verb");
  const verb = thingLeaf(event, ROLE.verb, ENDING.concrete, tables);
  return frontLeaf(pos, `←${reach}-${part}-${leafLabel(verb)}`);
}

/** A resume pinned to one sense marks its pin after the label (resume-sense.md#resume-sense). */
const pinMark = (values: Record<string, string>): string => (values["sense"] ? ".pinned" : "");

/**
 * A pronoun's head word under `pos`: the generic (pronouns.md#generic-pronoun) and the topic pronoun
 * (topic.md#topic-pronoun) by their roots on **-n**; a bound `-r` pronoun, resume or role pointer, as the resume of
 * the thing it names (pronouns.md#resume-r); a new one on **-l** as the noun it copies, written out on `ending`
 * (pronouns.md#a-new-one).
 */
export function pronounLeaf(term: Extract<MeaningTerm, { kind: "pronoun" }>, pos: LeafFront, ending: Ending | undefined, tables: ClassifyTables): string {
  if (term.sort === "generic") return pronounWordLeaf(pos, "generic", tables);
  if (term.sort === "topic") return pronounWordLeaf(pos, "topic", tables);
  const values = term.values ?? {};
  // A tag pronoun is its tag vowels and ending (tag-pronouns.md#naming-with-a-tag); reading it binds it again.
  if (values["tag"]) return frontLeaf(pos, tagLabel(values));
  // A `-r` that reaches nothing earlier, the one you both already know (pronouns.md#resume-r), by its own root: a
  // house name's by the name (glosses.md#house-cast: `z-←Azozon`), else the root's concrete sense; a pinned one in
  // the sense it pins, with the pin marked (resume-sense.md#resume-sense: `zodozerm` → `z-←loyalty.pinned`).
  if (!term.antecedent && values["ending"] === ENDING.resume && values["root"]) {
    // A built word's by its front and its whole stem (hook-compounds.md#hook-prefixes: `zuoxuvuvur` →
    // `z-←against-x-fight`), as the reader records them (`built`, `root`); so is an unbound role compound's
    // (roles.md#role-compounds: `zwuzoguyor` → `z-←episode-agent-construct`).
    const built = values["built"];
    if (built) {
      const stem = stemLabel(values["stemHook"] ? [`${values["root"]}${values["stemHook"]}`] : values["root"].split("x"), values["stemHook"] ? "hookCompound" : built, pos, ENDING.concrete, tables);
      return frontLeaf(pos, `←${leafLabel(builtLeaf(values, pos, stem))}${pinMark(values)}`);
    }
    const house = !values["sense"] && HOUSE_CAST.some((name) => CLOSED[name] === values["root"]);
    const known = leafOf(pos, values["root"], house ? ENDING.named : values["sense"] === ENDING.abstract ? ENDING.abstract : ENDING.concrete, tables);
    return frontLeaf(pos, `←${leafLabel(known)}${pinMark(values)}`);
  }
  // A role pointer on **-m** is a share, the part of the one it points to (pronouns.md#share: `dwuzem`, *what the
  // latest doer did*), glossed as the pointer and `.part`.
  if (term.share && values["ending"] === ENDING.abstract && term.bind === "pointer") return `${pointerLeaf(values, pos)}.part`;
  // A stand-in word whose clause the turn writes elsewhere (joins.md: `thahum blarl. zogozer guzemel.`).
  const standIn = term.antecedent ? undefined : standInLeaf(values, pos, tables);
  if (standIn) return standIn;
  if (!term.antecedent) throw noRule("a pronoun with no antecedent");
  if (term.bind === "role") return roleResumeLeaf(term, values, pos, tables);
  // A name's `-x` bound to a group already named (collectives.md#associate-set-resolution) is the name itself; its
  // `-x` is the caller's (`withPlural`).
  if (term.bind === "group") {
    if (!values["root"]) throw new Unrealized("missingValue", "a name bound to a group with no root in the view");
    return leafOf(pos, values["root"], ENDING.named, tables);
  }
  // A resume pinned to one sense (resume-sense.md#resume-sense: `dodozerl`, `dodozerm`) is the antecedent's root in
  // the sense it pins, with the pin marked (`d-←dog.pinned`, `d-←loyalty.pinned`).
  if (values["sense"]) {
    const pinnedThing = referent(term.antecedent);
    if (pinnedThing?.kind !== "thing" || pinnedThing.named) throw noRule("a pinned resume of a term with no sense to pin");
    const sensed = thingLeaf(pinnedThing, pos, values["sense"] === ENDING.abstract ? ENDING.abstract : ENDING.concrete, tables);
    return frontLeaf(pos, `←${leafLabel(sensed)}${pinMark(values)}`);
  }
  if (values["ending"] === ENDING.concrete) {
    const copied = term.antecedent;
    // A role pointer on **-l** after a literal span (spans-as-words.md#span-noun: `dwudel`) is a new one of what the
    // pointer names, glossed as the pointer and `.new`, since the span has no noun to copy; so is one after a name
    // (pronouns.md#a-new-one: `zwuzel`, *a new thing that name applies to*), which has no noun to copy either, and a new
    // one of a part the pointer names of its event (role-parts.md#content-of-the-event: `dwuhel`), which is no noun either.
    const nounless = copied.kind === "literal" || (copied.kind === "thing" && copied.named) || values["names"] === "part";
    if (nounless && term.bind === "pointer") return `${pointerLeaf(values, pos)}.new`;
    if (copied.kind !== "thing" || copied.named) throw noRule(`a new one after a ${copied.kind === "thing" ? "name" : `${copied.kind} term`}`);
    return thingLeaf(copied, pos, ending, tables);
  }
  if (values["ending"] !== ENDING.resume) throw noRule(`a pronoun on -${values["ending"] ?? "?"}`);
  // A role pointer on -r is written as the pointer, from its part, pointer vowel and reach (pronouns.md#role-pointers,
  // role-parts.md#reach), since a resume of the one it names would lose its reach, and a `u` pointer names the unsaid
  // part of an event, which no resume names (pronouns.md#whoever-it-was).
  if (term.bind === "pointer") return pointerLeaf(values, pos);
  // A number resumed on -r glosses as `←` and the number's label (number-markers.md#number-endings). It parses only
  // after the number it resumes, so it spells only in a line that holds that number.
  if (term.antecedent.kind === "number") return frontLeaf(pos, `←${resumedNumberLabel(term.antecedent)}`);
  // A resume of a degree word (say-people-places.md: `delazer` after `welazem`, *that degree*) is `←` and the degree's
  // label, by the job the reader records (`degree`), not the root that spells it.
  if (values["degree"]) return frontLeaf(pos, `←${degreeLabel(values["degree"])}`);
  const thing = referent(term.antecedent);
  if (!thing) throw noRule(`a resume of a ${term.antecedent.kind} term`);
  // A resume glosses as `←` and the label of the word it resumes (glosses.md#round-trip).
  const named =
    thing.kind === "thing" ? thingLeaf(thing, pos, thing.named ? undefined : ENDING.concrete, tables) : pronounWordLeaf(pos, SPECIAL_JOB[thing.kind], tables);
  return frontLeaf(pos, `←${leafLabel(named)}`);
}
