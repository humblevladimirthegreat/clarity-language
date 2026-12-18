/**
 * A frame's short English name for a tool (*if*, *reported*, *not*, *open list*), from its family and values. The
 * learner term for a family stays in {@link FAMILY_TERMS}; a family's own name falls back on it. Reads frame fields only,
 * never the parse tree. Browser-safe: no Node APIs.
 */
import { WRITTEN_SPAN } from "../parse/morph-gloss-labels.js";
import { codeInventory } from "../parse/word-codes.js";
import { ABILITY_STANCE, joinJobStandalone, SAKE_STANCE, SAY_ANSWER } from "../parse/morph-gloss-tables.js";
import { jobOfFormIn, type FormInventory } from "../forms/inventory.js";
import { FAMILY_TERMS } from "./inspect-notes.js";
import type { Frame, FrameFamily } from "./types.js";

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
 * An act word's name by its vowel's `form.forceVowel` job: the firm act, the soft act on **-m**, the act held for now
 * on **-r** ([firm-soft.md](../../docs/grammar/beginner/firm-soft.md#firm-or-soft-act), speech-moves.md § For now).
 */
const FORCE_NAME: Readonly<Record<string, { firm: string; soft: string; forNow: string }>> = {
  and: { firm: "statement", soft: "soft-statement", forNow: "provisional-statement" },
  rankMore: { firm: "command", soft: "request", forNow: "command-for-now" },
  orExactlyOne: { firm: "question", soft: "soft-question", forNow: "working-question" },
  not: { firm: "prohibition", soft: "soft-prohibition", forNow: "hold-off" },
};

/** A force frame's act name from its `series` and `ending` as spelled in `inventory`; undefined for a series no act word has. */
function forceName(series: string, ending: string | undefined, inventory: FormInventory): string | undefined {
  const job = jobOfFormIn(inventory, "form.forceVowel", series);
  if (job === undefined) return undefined;
  const name = FORCE_NAME[job];
  if (name === undefined) throw new Error(`form.forceVowel job ${job} has no act name`);
  const endingJob = ending === undefined ? undefined : jobOfFormIn(codeInventory(), "parser.WORD_ENDING_CONSTRUCTIONS", ending);
  return endingJob === "abstract" ? name.soft : endingJob === "resume" ? name.forNow : name.firm;
}

/** The finer name a family's values give, or undefined for the family's own name; `series` and `ending` are spelled in `inventory`. */
function fromValues(frame: Frame, inventory: FormInventory): string | undefined {
  const v = frame.values;
  switch (frame.family) {
    case "force": {
      if (frame.key === "reading:greeting") return "greeting";
      return v["series"] ? forceName(v["series"], v["ending"], inventory) : undefined;
    }
    case "say":
      return v["answer"] && SAY_ANSWER[v["answer"]] ? SAY_ANSWER[v["answer"]] : undefined;
    case "stance":
      if (v["gloss"]) return head(v["gloss"]);
      if (frame.member === "number") return { "#": "hand number", _: "source number", "+": "likelihood" }[v["marker"] ?? ""] ?? "stance number";
      return v["series"] ? joinJobStandalone(codeInventory())[v["series"]] : undefined;
    case "ability":
      return v["stanceVowel"] ? ABILITY_STANCE[v["stanceVowel"]]?.split("-")[0] : undefined;
    case "sake":
      return v["stanceVowel"] ? SAKE_STANCE[v["stanceVowel"]] : undefined;
    case "quote":
      return v["bracket"] ? WRITTEN_SPAN[v["bracket"]] : undefined;
    case "attitude":
      return frame.key === "edge:tone" ? v["names"] : frame.key === "edge:interjection" ? "interjection" : undefined;
    case "binder":
      if (frame.key === "slot:newMember") return "new member";
      return v["ending"] === "m" ? "open list" : "list";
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
