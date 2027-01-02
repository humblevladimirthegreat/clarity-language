/**
 * What a word right before an adjective (`wawum guzemel`, *still sleepy*) does to what the adjective says, one entry of
 * {@link WORDS} for each kind of word (docs/meta/solver.md#words-on-an-adjective). The solver's `unrowed`, `detail` and
 * `namedAdjectives` (translate.ts) and `detailMatch` (match.ts) read a word here and name no kind, so a new kind is an
 * entry. A word with no entry leaves its sentence out of the program.
 *
 * The degree words, *almost*, *sort of* and an error bound are details of the adjective and no frame. They grade a
 * restrictor or a hinge too, and `hedgeOf` (value.ts) names the ones that take something back; only a likeness
 * (`wewem gelazem blohahal`, *about as big as a house*), which stands on an adjective alone, is read here.
 */
import { isMemberJob } from "../forms/set-jobs.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import { ENDING, ROLE, VOWEL } from "../grammar/jobs.generated.js";
import type { PhaseName, Wrap } from "./translate-types.js";
import type { Detail, Frame } from "./types.js";

/** What is left of the plain adjective beside the word: it holds too, it is not so, or nobody says. */
type Plain = "holds" | "denied" | "open";

/**
 * Where an adjective stands in its sentence: on a role's noun or name, as the one thing a sentence with no verb says
 * of someone, or as one of several things it says.
 */
export type Seat = "noun" | "said" | "listed";

/**
 * In which sentences a word is read at one {@link Seat}: in every sentence, a condition or a denial too; only in one
 * written by itself; or only in a plain statement or question, since a denial would take the word with the adjective.
 */
type Reach = "every" | "itself" | "plain";

/** One kind of word. */
type Entry = {
  /** The word's term: what stands around the adjective's own, `still("guzemel")`, or `beside` for a word kept as a mark of the sentence (translate-marks.ts). Undefined for a word the solver does not read. */
  term: (f: Frame) => Wrap | "beside" | undefined;
  plain: (f: Frame) => Plain;
  /** The seats it is read at, each with its {@link Reach}. */
  at: Readonly<Partial<Record<Seat, Reach>>>;
  /** What tells two words of the kind apart: a question's has to be the statement's. */
  name: (f: Frame) => string | undefined;
  /** Whether the ending grades the word on the settled-to-passing scale: an end is asked for by its ending, and the middle `-m`, the best guess of whoever is not sure (knowing.md#when-unsure), is not. */
  graded?: true;
  /** Whether the claim's own wrap may state the word, so that `match()` leaves it to the wrap. */
  wrapped?: true;
};

/** A word on an adjective as the solver reads it. */
export type AdjectiveWord = { frame: Frame; term: Wrap | "beside"; plain: Plain; at: Entry["at"]; graded: boolean };

/** The first part of a frame's gloss (`no-longer.for-now` is *no longer*). */
const glossOf = (f: Frame): string => (f.values["gloss"] ?? "").split(".")[0]!;

/** A stage's term name by its word's gloss. */
const STAGES: Readonly<Record<string, PhaseName>> = { already: "already", still: "still", "no-longer": "nolonger", "not-yet": "notyet" };

/** The stage a phase word names (already-still-yet.md#stage-of-change), or undefined for a gloss no row reads. */
export const stageOf = (f: Frame): PhaseName | undefined => STAGES[glossOf(f)];

/** Whether a stage says the claim or adjective under it is not so now: *no longer* and *not yet*. */
export const lapsed = (stage: PhaseName | undefined): boolean => stage === "nolonger" || stage === "notyet";

/** The four ability vowels. */
const ABILITIES: ReadonlySet<string> = new Set([VOWEL.open, VOWEL.back, VOWEL.front, VOWEL.close]);

/** The ability vowel of a frame (can-and-cant.md#ability), or undefined for any other vowel. */
export function abilityVowel(f: Frame): VowelJob | undefined {
  const vowel = f.values["stanceVowel"];
  return isMemberJob("form.vowelSeries", vowel) && ABILITIES.has(vowel) ? vowel : undefined;
}

/** The values a plain sake word carries: its sake, its stance vowel and its ending, with no feeling tail (`horizon`, `locus`). */
const SAKE_VALUES: ReadonlySet<string> = new Set(["root", "pos", "stanceVowel", "ending"]);

/** Whether a sake word has no feeling tail. */
export const plainSake = (f: Frame): boolean => Object.keys(f.values).every((k) => SAKE_VALUES.has(k)) && !!f.values["root"] && !!f.values["stanceVowel"] && !!f.values["ending"];

/** Whether a frame is a plain sake word on `/w/`, with no frame or detail of its own. */
export const sakeBefore = (f: Frame): boolean =>
  f.key === "lexReading:sake" && f.values["pos"] === ROLE.nextDescriber && plainSake(f) && !f.content?.length && !f.hosted && !f.inner?.length && !f.details?.length;

/** Whether a word brings nothing of its own, a landmark or a sentence. */
const bare = (f: Frame): boolean => !f.hosted && !f.inner?.length && !f.content?.length;

/** Each kind of word, by the key of its frame. */
const WORDS: Readonly<Record<string, Entry>> = {
  // Row 61: what can or can't be so does not say the adjective. The vowel is built into the word (`guzemexam`), or on
  // `oda` before it (`wodaxam guzemel`), which the normal reading makes one frame. As the one thing a sentence says it
  // is the sentence's own *can* (`predicateAbility`).
  "xFamily:ability": {
    term: (f) => {
      const vowel = abilityVowel(f);
      return vowel && bare(f) ? { kind: "ability", vowel } : undefined;
    },
    plain: () => "open",
    at: { noun: "every", said: "itself" },
    name: (f) => f.values["stanceVowel"],
    wrapped: true,
  },
  // Row 72: what is already or still so is so, and what is no longer or not yet so is not.
  "overlay:phasal:nextDescriber": {
    term: (f) => {
      const name = stageOf(f);
      return name && bare(f) ? { kind: "phase", name } : undefined;
    },
    plain: (f) => (lapsed(stageOf(f)) ? "denied" : "holds"),
    at: { noun: "every", listed: "every" },
    name: glossOf,
    graded: true,
  },
  // Row 100: a sake word says how the property stands toward the sake (for-a-sake.md#attachment-sites), as a mark.
  "lexReading:sake": { term: (f) => (sakeBefore(f) ? "beside" : undefined), plain: () => "holds", at: { noun: "plain", said: "plain" }, name: () => undefined },
};

/** The word before an adjective, when it is the adjective's one frame and the solver reads it; undefined for any other detail. */
export function adjectiveWord(d: Detail): AdjectiveWord | undefined {
  const frame = d.key === "slot:adj" && d.frames?.length === 1 ? d.frames[0]! : undefined;
  const entry = frame && WORDS[frame.key];
  const term = entry?.term(frame!);
  return entry && term ? { frame: frame!, term, plain: entry.plain(frame!), at: entry.at, graded: !!entry.graded } : undefined;
}

/** The words of each kind on an adjective, read or not. */
const wordsOn = (d: Detail): Map<Entry, Frame> => new Map((d.frames ?? []).flatMap((f): [Entry, Frame][] => (WORDS[f.key] ? [[WORDS[f.key]!, f]] : [])));

/** An adjective graded by `wewem`: it names the scale and claims only the match (relations.md#likeness). */
const likened = (d: Detail): boolean => d.key === "slot:adj" && !!d.details?.some((x) => x.key === "slot:likeness");

/**
 * Whether a stated adjective says what an asked one asks, by the words before the two: a word asked for is the word
 * stated, and a plain adjective fits one with a word only where it holds beside it. `inWrap` is whether the claim's
 * wrap states either's word. A word kept as a mark is asked for by the mark.
 */
export function wordsFit(asked: Detail, stated: Detail, inWrap: boolean): boolean {
  if (likened(stated) && !likened(asked)) return false;
  const [query, target] = [wordsOn(asked), wordsOn(stated)];
  return [...new Set([...query.keys(), ...target.keys()])].every((kind) => {
    const [q, t] = [query.get(kind), target.get(kind)];
    if (kind.wrapped && inWrap) return true;
    if (!q) return kind.plain(t!) === "holds";
    if (kind.term(q) === "beside") return true;
    if (!t || kind.name(q) !== kind.name(t)) return false;
    const ending = q.values["ending"];
    return !kind.graded || ending === ENDING.abstract || ending === t.values["ending"];
  });
}
