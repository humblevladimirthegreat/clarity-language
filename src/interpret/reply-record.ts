/**
 * The record of a short reply (fill-ask-jobs.md#short-replies), kept beside its reading: what the sentence before said
 * (`parts`) and what the reply said (`said`). Both ways the reader makes a reply's full sentence write it where they place
 * the reply's words: the rebuilt clause (`replyReader`, reply-clause.ts) and the splice (`rebuildReplies`, read-reply.ts).
 * The realizer writes the reply from `said` (`saidPart`, src/realize/replies.ts), and never works it out again.
 */
import { isWord, wordsUnder } from "../parse/scope.js";
import type { LexWord, Pos, Unit } from "../parse/types.js";
import type { Reading, ReadingId } from "./types.js";
import { ROLE } from "../grammar/jobs.generated.js";

/**
 * One unit of a reply and where it went: its words, how they went in, and the words of the sentence before they went into:
 * the blank they `filled`, the unit they `replaced`, or the word or verb list they are `added` to (none for a unit put
 * first in the clause).
 */
export type SaidUnit = { words: LexWord[]; how: "filled" | "replaced" | "added"; into: LexWord[] };

/** What a reply said: its reading as said, before the sentence before is put in, and its units in spoken order. */
export type Said = { reading: Reading; units: SaidUnit[] };

/**
 * A reply's record: the reading of the sentence before, the parts of the reply's reading that sentence's words say, and
 * what the reply said. `no` marks a reply whose own *no* turned that sentence over ({@link OwnNo}).
 */
export type Carried = { from: ReadingId; parts: ReadonlySet<object>; said: Said; no?: OwnNo | undefined };

/**
 * What a reply's own *no* did to the sentence before (`underNo`, read-reply.ts): denied it, with the `denial` it put on the
 * verb, the predicate or the place, or took back the denial that sentence made.
 */
export type OwnNo = { denial?: object | undefined };

const CARRIED = new WeakMap<Reading, Carried>();

/**
 * The record of a reply read as its full sentence, or none for any other reading. Its `parts` are the frames, stance
 * lists, details, links, and role, verb and predicate terms (a list's members too) with no word the reply said.
 */
export function carriedOf(reading: Reading): Carried | undefined {
  return CARRIED.get(reading);
}

/** Gives a reading's normal copy the reading's record (`normalize`, normalize.ts), each part as its copy. */
export function setCarried(reading: Reading, carried: Carried): void {
  CARRIED.set(reading, carried);
}

/** Records a reply's full reading: `own` are the words the reply said, `from` the sentence before, `no` what the reply's own *no* did to it, whose denial is no part that sentence said. */
export function recordReply(reading: Reading, from: ReadingId, own: ReadonlySet<LexWord>, said: Said, no?: OwnNo): void {
  const claimed = [reading.claim.verb, ...Object.values(reading.claim.roles), ...reading.claim.predicate].flatMap((term) => (!term ? [] : term.kind === "list" ? [term, ...term.members] : [term]));
  const parts = [...reading.frames, ...(reading.stanceLists ?? []), ...reading.claim.details, ...claimed, ...reading.links].filter((part) => part !== no?.denial && allCarried(part, own));
  CARRIED.set(reading, { from, parts: new Set<object>(parts), said, ...(no ? { no } : {}) });
}

/** Fields that point into another place (or into the parse) rather than hold a part: never walked when copying a path. */
export const POINTERS = new Set(["source", "antecedent", "event", "links", "order", "unordered", "stanceLists", "bind", "partners", "list", "tagged", "resumed", "shared", "occasions", "values", "unread"]);

/** Whether a part of a reading holds a word, and none of `own`, along its parts (never through a pointer field). */
function allCarried(part: unknown, own: ReadonlySet<LexWord>): boolean {
  let words = 0;
  const seen = new Set<object>();
  const walk = (value: unknown): boolean => {
    if (value === null || typeof value !== "object" || seen.has(value)) return true;
    seen.add(value);
    if (isWord(value)) {
      words++;
      return !own.has(value);
    }
    if (Array.isArray(value)) return value.every(walk);
    return Object.entries(value).every(([key, child]) => POINTERS.has(key) || walk(child));
  };
  return walk(part) && words > 0;
}

const byAt = (a: LexWord, b: LexWord): number => (a.at ?? 0) - (b.at ?? 0);

/** The words under a part of the tree, in spoken order. */
export const spoken = (value: unknown): LexWord[] => [...wordsUnder(value)].sort(byAt);

/** A reply's units by what they fill: a hook with its `bl-` phrase is one group, on the phrase's role. */
export function groupsOf(units: readonly Unit[]): { units: Unit[]; role?: Pos }[] {
  const out: { units: Unit[]; role?: Pos }[] = [];
  for (let i = 0; i < units.length; i++) {
    const unit = units[i]!;
    const next = units[i + 1];
    if (unit.kind === "hook" && next?.kind === "np" && spoken(next)[0]?.bl) {
      out.push({ units: [unit, next], role: next.coord.level });
      i++;
      continue;
    }
    const role = unit.kind === "np" ? unit.coord.level : unit.kind === "vp" ? ROLE.verb : unit.kind === "predicate" || unit.kind === "adjectiveCoord" ? ROLE.adjective : unit.kind === ROLE.adverb ? unit.unit.word.pos : undefined;
    out.push({ units: [unit], ...(role ? { role } : {}) });
  }
  return out;
}

