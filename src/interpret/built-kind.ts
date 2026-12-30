/**
 * What a built word says beside its root (`builtValues`, read-context.ts): a label's reach (`gonumuthal`, *an angry
 * type*), a role word's part and reach (`zwuzeduyol`, *someone who teaches*), a hook prefix (`guoxuvuvul`, *against
 * fighting*), or the anchor a side is measured from (`gewuhothazozon`). Each makes a kind of its own, never its bare
 * root: the solver writes it so (`builtKind`, translate-numeric.ts), and the matcher relates two of them by what the
 * pages say (`builtFits`). A numeric prefix has its own list of the bodies that keep the kind (numeric-kind.ts).
 */
import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import type { Pos } from "../parse/types.js";
import { hookFits } from "./looser.js";
import { prefixFits } from "./numeric-kind.js";

/** The values of a term or a detail, as `builtValues` writes them. */
export type BuiltValues = Record<string, string> | undefined;

/** The values that tell apart two words built the same way on one root, but for a label's reach and a role word's ability. */
export const BUILT_PARTS = ["part", "reach", "hook", "stemHook", "anchor", "landmark"] as const;

/** A label's reach (label-seams.md#reach-vowels): the vowel after its `th` seam. */
export const labelReach = (values: BuiltValues): string | undefined => (values?.["built"] === "scope" ? values["stanceVowel"] : undefined);

/**
 * The ability vowel inside a role word that names someone (`zwuzeduyoxal`, *someone who can teach*). On `/ɡ/` the
 * claim's own wrap states it (row 61).
 */
export const roleAbility = (values: BuiltValues, pos: Pos | undefined): string | undefined => (values?.["built"] === "role" && pos !== ROLE.adjective ? values["stanceVowel"] : undefined);

/** The reaches that take the label from scenes it holds in. */
const SCENES: ReadonlySet<string> = new Set([VOWEL.back, VOWEL.front, VOWEL.close]);

/**
 * Whether a label with this reach also says the plain label (label-seams.md#reach-vowels: "a label on `/ɡ/` is still *is
 * ADJ*, and a verb is still the verb"): one scene, one relationship and a practiced role do. A type does on a verb alone
 * ("the type is someone who does that act"), since elsewhere it "can still have exceptions". No pair of vowels does (*becoming*,
 * *the situation*), and no noun: `zodozethul` is something acting as a dog.
 */
const saysPlain = (reach: string, pos: Pos | undefined): boolean =>
  pos === ROLE.verb ? reach === VOWEL.open || SCENES.has(reach) : (pos === ROLE.adjective || pos === ROLE.adverb) && SCENES.has(reach);

/**
 * Whether a role word's reach also says the one asked: a practice, or a role toward one person, takes acts, and "one act is
 * enough" for `u`, which "says nothing about how often" (role-parts.md#reach).
 */
const oneActIsEnough = (asked: string | undefined, stated: string | undefined): boolean => asked === stated || (asked === VOWEL.close && (stated === VOWEL.back || stated === VOWEL.front));

/** The plain verb a verb with a reach also says (`vowurothul` says `vowurol`), or undefined for any other verb. */
export function plainVerb<T extends { values?: Record<string, string> }>(verb: T): T | undefined {
  if (!labelReach(verb.values) || !builtFits(undefined, verb.values, ROLE.verb)) return undefined;
  const { built: _built, stanceVowel: _reach, ...values } = verb.values!;
  return { ...verb, values };
}

/** Whether a word on `pos` built one way fits one built another way on the same root: it says as much, or more. */
export function builtFits(query: BuiltValues, target: BuiltValues, pos: Pos | undefined): boolean {
  if (!prefixFits(query, target)) return false;
  const [asked, stated] = [labelReach(query), labelReach(target)];
  if (asked !== stated && (asked || !saysPlain(stated!, pos))) return false;
  if (roleAbility(query, pos) !== roleAbility(target, pos)) return false;
  const role = query?.["built"] === "role" && target?.["built"] === "role";
  return BUILT_PARTS.every((k) => query?.[k] === target?.[k] || ((k === "hook" || k === "stemHook") && hookFits(query?.[k], target?.[k])) || (role && k === "reach" && oneActIsEnough(query?.[k], target?.[k])));
}
