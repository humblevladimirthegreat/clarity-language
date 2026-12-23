/**
 * What a root shares with the closed forms' letters, as the gloss index asks it (gloss-inverse.ts): a root is letters,
 * so whether it begins or ends like a closed form is read here, inside the boundary (grammar-tables.md#code-table), and
 * the index gets an answer, never a form. Uses no Node API, since the site bundles the glosser.
 */
import { invariant } from "../assert.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { stemParts } from "./series-parts.js";
import { type MemberJob, memberJobs, memberText } from "./set-jobs.js";
import { partsOfMember } from "./tables.js";
import type { SenseEnding } from "../parse/types.js";
import { codesByJob, codeText, defaultFormInventory, type FormInventory, formOfJob } from "./inventory.js";

type ClosedLetters = { whole: ReadonlySet<string>; begins: ReadonlySet<string>; degreeRoots: ReadonlySet<string> };

let letters: ClosedLetters | undefined;

/** The closed forms' letters as the tree spells them: each of three letters or more, each start of one of three letters or more, and the degree words' roots. */
function closedLetters(): ClosedLetters {
  if (letters) return letters;
  const whole = new Set<string>();
  const begins = new Set<string>();
  // default inventory: a code's text is the tree's own spelling, whatever inventory a word is read with
  for (const set of Object.keys(defaultFormInventory().sets)) {
    for (const code of Object.values(codesByJob(set))) {
      const form = codeText(code);
      if (form.length < 3) continue;
      whole.add(form);
      for (let end = 3; end <= form.length; end++) begins.add(form.slice(0, end));
    }
  }
  const degreeRoots = new Set(memberJobs("parser.DEGREE_WORDS").map(degreeRoot));
  return (letters = { whole, begins, degreeRoots });
}

/** A degree word's root: the one part of it that no spelling set owns (`'ohala'` of `wohalal`). */
function degreeRoot(job: MemberJob<"parser.DEGREE_WORDS">): string {
  const part = partsOfMember("parser.DEGREE_WORDS", job)?.find((its) => "literal" in its);
  invariant(part, () => `parser.DEGREE_WORDS.${job} states no root among its parts`);
  return part.literal;
}

/**
 * Whether a root's letters begin a closed form or an overlay's sense form (`abe` of `abel`), start with one, or are a
 * degree word's root (`ohala` of `wohalal`), as the tree spells them: its forms can then gloss as that form.
 */
export function namesClosedForm(root: string): boolean {
  const { whole, begins, degreeRoots } = closedLetters();
  if (degreeRoots.has(root) || begins.has(root)) return true;
  for (let end = 3; end < root.length; end++) if (whole.has(root.slice(0, end))) return true;
  return false;
}

/** The stem a resume of a pronoun is written on: the pronoun as `inventory` spells it, less its ending and plural `-x` (`zawanx … dawar`). */
export function pronounStem(job: string, inventory: FormInventory): string {
  const form = formOfJob(inventory, "closed.pronoun", job);
  // default inventory: a set holds the ending as the tree spells it
  const parts = stemParts(form, defaultFormInventory());
  invariant(parts, () => `closed.pronoun.${job} (${form}) is no stem and one-letter ending`);
  return parts.stem;
}

/** A dictionary text on an ending as the tree writes it (`owurolu` on **-l**): what a listed hook compound's row holds. */
export function onEnding(stem: string, ending: SenseEnding | typeof ENDING.named): string {
  return `${stem}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`;
}
