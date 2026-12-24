/**
 * A frame's short English name for a tool (*if*, *reported*, *not*, *open list*), from its family and values. The
 * learner term for a family stays in {@link FAMILY_TERMS}; a family's own name falls back on it. Reads frame fields only,
 * never the parse tree. Browser-safe: no Node APIs.
 */
import { WRITTEN_SPAN } from "../parse/morph-gloss-labels.js";
import { ABILITY_STANCE, SAKE_STANCE, SAY_ANSWER } from "../parse/morph-gloss-tables.js";
import type { FormInventory } from "../forms/inventory.js";
import { FAMILY_TERMS } from "./inspect-notes.js";
import type { Frame, FrameFamily } from "./types.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { isMemberJob, type MemberJob } from "../forms/set-jobs.js";
import { isSingleVowel, type SingleVowelJob, type VowelJob } from "../forms/vowel-parts.js";
import { seamVowelOf } from "./translate-helpers.js";

/** Lowercase, with a gloss's `-` and `.` joins as spaces: `only-if` → *only if*. */
const words = (s: string): string => s.toLowerCase().replace(/[-.]+/g, " ").trim();
/** A gloss's head: the part before its grade (`.weak`) and, for an uppercase label, before its grain (`WANT-lasting`). */
const head = (gloss: string): string => {
  const base = gloss.split(".")[0]!;
  return base === base.toUpperCase() || /^plan-/.test(base) ? base.split("-")[0]! : base;
};
const termOf = (family: FrameFamily): string | undefined => FAMILY_TERMS[family]?.term.toLowerCase();

/**
 * Each family's own name, for a frame whose values name nothing finer. Every {@link FrameFamily} has one; where
 * `terminology.md` has a term ({@link FAMILY_TERMS}) it is that term, lowercased.
 */
export const FAMILY_LABELS: Readonly<Record<FrameFamily, string>> = {
  force: "speech act",
  polarity: "not",
  say: termOf("say")!,
  stance: termOf("stance")!,
  holder: termOf("holder")!,
  hinge: termOf("hinge")!,
  intention: termOf("intention")!,
  ability: "ability",
  phase: "phase",
  residue: "residue",
  notional: "notional",
  mirative: "mirative",
  contrary: termOf("contrary")!,
  occasion: termOf("occasion")!,
  sake: "sake",
  attitude: termOf("attitude")!,
  bar: termOf("bar")!,
  quote: termOf("quote")!,
  binder: "binder",
  call: termOf("call")!,
  unknown: "frame",
};

/**
 * An act word's name by its vowel's job, one of the job list `form.forceVowel`: the firm act, the soft act on **-m**, the act held for now
 * on **-r** ([firm-soft.md](../../docs/grammar/beginner/firm-soft.md#firm-or-soft-act), speech-moves.md § For now).
 */
const FORCE_NAME: Readonly<Record<string, { firm: string; soft: string; forNow: string }>> = {
  and: { firm: "statement", soft: "soft-statement", forNow: "provisional-statement" },
  rankMore: { firm: "command", soft: "request", forNow: "command-for-now" },
  orExactlyOne: { firm: "question", soft: "soft-question", forNow: "working-question" },
  not: { firm: "prohibition", soft: "soft-prohibition", forNow: "hold-off" },
};

/** A force frame's act name from its `series` (a series job, which names the act word's vowel) and its `ending`; undefined for a series no act word has. */
function forceName(series: string, ending: string | undefined): string | undefined {
  if (!Object.hasOwn(FORCE_NAME, series)) return undefined;
  const name = FORCE_NAME[series]!;
  return ending === ENDING.abstract ? name.soft : ending === ENDING.resume ? name.forNow : name.firm;
}

/** The endings a standalone stance join is read by. */
const STANCE_JOIN_ENDINGS = [ENDING.concrete, ENDING.abstract, ENDING.resume] as const;
type StanceJoinEnding = (typeof STANCE_JOIN_ENDINGS)[number];

/**
 * A standalone stance join's reading by series and ending, in the words of the table of
 * [verb-and-stance-joins.md § Standalone stance joins](../../docs/grammar/intermediate/verb-and-stance-joins.md#standalone-stance-joins).
 * Every cell is written out; `undefined` is a cell the table marks *question only*, which has no reading as a statement.
 */
const STANCE_JOIN_NAME: Readonly<Record<MemberJob<"parser.JOIN_SERIES">, Readonly<Record<StanceJoinEnding, string | undefined>>>> = {
  [SERIES.and]: { concrete: "at face value", abstract: "I don't think there's more to it", resume: "for reasons I'm not stating" },
  [SERIES.rankMore]: { concrete: "impartially", abstract: "I don't lean either way", resume: "for one main reason, not named" },
  [SERIES.not]: { concrete: "no judgment", abstract: "not weighing in", resume: "not for the reason you'd think" },
  [SERIES.inOrder]: { concrete: "in no particular order", abstract: "not sure where to start", resume: undefined },
  [SERIES.everythingBut]: { concrete: "all things considered", abstract: "all known things considered", resume: undefined },
  [SERIES.rankLess]: { concrete: "no reason to object", abstract: "no objection that I know of", resume: undefined },
  [SERIES.orExactlyOne]: { concrete: "no single reason to pick", abstract: "I'm not sure which reason it is", resume: "for some reason or other" },
  [SERIES.andOr]: { concrete: "take it however you like", abstract: "any framing is fine, I think", resume: undefined },
  [SERIES.equalRank]: { concrete: "equally balanced", abstract: "equally balanced, I think", resume: undefined },
  [SERIES.anythingBut]: { concrete: "anything goes", abstract: "anything goes, I think", resume: undefined },
};

/** A standalone stance join's reading from its frame's `series` and `ending`; undefined for a join the page gives none. */
function stanceJoinName(series: string | undefined, ending: string | undefined): string | undefined {
  const read = STANCE_JOIN_ENDINGS.find((e) => e === ending);
  return read && isMemberJob("parser.JOIN_SERIES", series) ? STANCE_JOIN_NAME[series][read] : undefined;
}

/** The label `table` gives a frame's seam vowel; undefined for a frame with none, or a stack, which no such table names. */
function vowelLabel(table: Readonly<Record<SingleVowelJob, string>>, vowel: VowelJob | undefined): string | undefined {
  return isSingleVowel(vowel) ? table[vowel] : undefined;
}

/** The finer name a family's values give, or undefined for the family's own name; `series` and `ending` are spelled in `inventory`. */
function fromValues(frame: Frame, inventory: FormInventory): string | undefined {
  const v = frame.values;
  switch (frame.family) {
    case "force": {
      if (frame.key === "reading:greeting") return "greeting";
      return v["series"] ? forceName(v["series"], v["ending"]) : undefined;
    }
    case "say":
      return vowelLabel(SAY_ANSWER, seamVowelOf(frame, "answer"));
    case "stance":
      if (v["gloss"]) return head(v["gloss"]);
      if (frame.member === "number") return { "#": "hand number", _: "source number", "+": "likelihood" }[v["marker"] ?? ""] ?? "stance number";
      return stanceJoinName(v["series"], v["ending"]);
    case "polarity":
      return frame.key === "joinSeries:not:standalone" ? stanceJoinName(v["series"], v["ending"]) : undefined;
    case "ability":
      return vowelLabel(ABILITY_STANCE, seamVowelOf(frame, "stanceVowel"))?.split("-")[0];
    case "sake":
      return vowelLabel(SAKE_STANCE, seamVowelOf(frame, "stanceVowel"));
    case "quote":
      return v["bracket"] ? WRITTEN_SPAN[v["bracket"]] : undefined;
    case "attitude":
      return frame.key === "edge:tone" ? v["names"] : frame.key === "edge:interjection" ? "interjection" : undefined;
    case "binder":
      if (frame.key === "slot:newMember") return "new member";
      return v["ending"] === ENDING.abstract ? "open list" : "list";
    case "hinge":
    case "intention":
    case "phase":
    case "residue":
    case "notional":
    case "mirative":
      return v["gloss"] ? head(v["gloss"]) : undefined;
    // fallback: the other families name themselves by FAMILY_LABELS (frameLabel)
    default:
      return undefined;
  }
}

/** A frame's short English name: the one its values give (spelled in `inventory`), else its family's (`FAMILY_LABELS`). Lowercase. */
export function frameLabel(frame: Frame, inventory: FormInventory): string {
  return words(fromValues(frame, inventory) ?? FAMILY_LABELS[frame.family]);
}
