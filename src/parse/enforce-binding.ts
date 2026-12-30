/** Binding checks on what resolve bound: tags, pointers and resumes. */
import { isSoftWe, type ClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { rolePronounRoots, isGenericPronoun } from "./resolve.js";
import { enforceWordRow } from "./enforce-rows.js";
import { withoutPlural, writeInstead } from "../forms/word-reads.js";
import { enforceBindRow } from "./enforce-bind-rows.js";
import { enforceRecastPlace } from "./enforce-recast.js";
import type { AnaphorBind, LexWord } from "./types.js";
import { ENDING } from "../grammar/jobs.generated.js";

/**
 * What resolve bound each pronoun, tag and pointer to: an unbound or misbound one has no reading. In a cite (`cite`), an
 * unbound topic pronoun is the quoted speaker's unshown topic (quote-contents.md#topic-quotes).
 */
export function enforceBindings(anaphors: AnaphorBind[], tables: ClassifyTables, cite = false): void {
  for (const bind of anaphors) {
    if (bind.kind === "pointer") enforcePointer(bind, tables, anaphors);
    enforceBindRow("tagBoundRebind", bind, tables);
    // A place recast on `/h/`: the row `recastPlaceOnH` (pronouns/resume.ts).
    enforceRecastPlace(bind, tables);
    // A resume of a pronoun read as its job's code (`pronounShape`, classify.ts) is a resume of that code, which its own
    // letters do not show where a trade gives two pronouns one stem (`awan`, `awanx`): the row `topicOfTopic` reads it
    // on its antecedent's code root, after binding.
    if (bind.kind === "content" && bind.antecedent) enforceWordRow("topicOfTopic", resumeOnCode(bind.pronoun, bind.antecedent), tables);
    // A linker again (`xahorx` after `xahom`): only the binding shows that the word is no topic, which takes `-x`.
    if (bind.linkerGroup) enforceBindRow("reserved.pluralLinkerAgain", bind, tables, writeInstead(bind.pronoun, [withoutPlural(bind.pronoun)]));
    if (bind.antecedent) continue;
    enforceBindRow("tagBoundExpired", bind, tables);
    enforceBindRow("numberResumeUnbound", bind, tables);
    enforceBindRow("tagUnbound", bind, tables);
    // In a cite an unbound topic pronoun is the quoted speaker's topic: the row runs only outside one.
    if (!cite) enforceBindRow("topicUnbound", bind, tables);
    if (bind.kind === "landmark") throw new ConstructionError("hookedJoinUnbound", bind.pronoun.raw);
    enforceBindRow("asOfResumeUnbound", bind, tables);
    // A pin (`-rl` / `-rm`) after a name of its stem, with no word of its sense: a name has no sense to pin.
    enforceBindRow("resumeSenseName", bind, tables);
    // A content -r with no earlier match, a name's included, is the one you both already know (pronouns.md#resume-r).
  }
}

/** A one-root resume on its one-root antecedent's root, where the two differ (a pronoun read as its code); else itself. */
function resumeOnCode(resume: LexWord, antecedent: LexWord): LexWord {
  const [own, code] = [resume.family, antecedent.family];
  if (own.kind !== "content" || code.kind !== "content" || own.roots.length !== 1 || code.roots.length !== 1) return resume;
  return own.roots[0] === code.roots[0] ? resume : { ...resume, family: { ...own, roots: [code.roots[0]!] } };
}

/**
 * Role pointers (pronouns.md#role-pointers): nouns only, never their own slot, never unbound; the new-one and share
 * endings have their own limits.
 */
export function enforcePointer(bind: AnaphorBind, tables: ClassifyTables, anaphors: readonly AnaphorBind[] = []): void {
  const word = bind.pronoun;
  // The letters a pointer fills: the row `pointerSlot` (pronouns/pointers.ts).
  enforceWordRow("pointerSlot", word, tables, bind);
  enforceWordRow("reserved.pointerShareSelf", word, tables, bind);
  // `-x` on a share `-m`: the row `reserved.pointerSharePlural`, its pointer chosen here.
  enforceWordRow("reserved.pointerSharePlural", word, tables, bind);
  enforceWordRow("reserved.pointerNewUnsaid", word, tables, bind);
  enforceBindRow("pointerOwnSlot", bind, tables);
  // No `a` pointer on `g` or `w`: the rows `pointerOtherState` and `pointerOtherExtent` (roles/parts.ts).
  enforceWordRow("pointerOtherState", word, tables, bind);
  enforceWordRow("pointerOtherExtent", word, tables, bind);
  enforceBindRow("pointerUnbound", bind, tables);
  if (word.ending === ENDING.concrete && namesNoKind(bind, anaphors)) throw new ConstructionError("pointerNewSpecial", word.raw);
}

/** Whether what a pointer reaches, through whatever says it again, is a lone *something* or a role in the talk: neither is a kind to copy. */
function namesNoKind(bind: AnaphorBind, anaphors: readonly AnaphorBind[]): boolean {
  if (!bind.antecedent) return false;
  return bind.unnamed || bindingsBehind(bind.antecedent, anaphors).some((earlier) => earlier.unnamed) || namedBy(bind.antecedent, anaphors).some(namesTalkRole);
}

/**
 * The bindings between a word and the one that first named what it stands for, nearest first. A resume, a pointer, a tag
 * and a topic pronoun stand for what their antecedent does; a new one (`-l`), a share (`-m`), a part that no word fills
 * and a name's associates do not.
 */
function bindingsBehind(word: LexWord, anaphors: readonly AnaphorBind[]): AnaphorBind[] {
  if (word.ending === ENDING.concrete || word.ending === ENDING.abstract) return [];
  const bind = anaphors.find((one) => one.pronoun === word);
  if (!bind?.antecedent || bind.antecedent === word || bind.namesPart || bind.kind === "group") return [];
  return [bind, ...antecedentsOf(bind).flatMap((said) => bindingsBehind(said, anaphors))];
}

/** The word or words that first named what a word stands for ({@link bindingsBehind}): the word itself where it points back to none. */
export function namedBy(word: LexWord, anaphors: readonly AnaphorBind[]): LexWord[] {
  const [bind] = bindingsBehind(word, anaphors);
  return bind ? antecedentsOf(bind).flatMap((said) => namedBy(said, anaphors)) : [word];
}

/** What a binding points at: both of a tag pair's, else its one antecedent. */
const antecedentsOf = (bind: AnaphorBind): LexWord[] => bind.antecedents ?? (bind.antecedent ? [bind.antecedent] : []);

/**
 * Whether a word names a role in the talk and no kind: a special pronoun, soft *we*, or the generic pronoun. A common
 * noun on such a pronoun's root (`duwel` *a microphone*) is a kind like any other.
 */
function namesTalkRole(word: LexWord): boolean {
  if (isGenericPronoun(word) || isSoftWe(word)) return true;
  if (word.family.kind !== "content" || !word.family.roots.some((root) => rolePronounRoots().has(root))) return false;
  return word.ending !== ENDING.concrete && word.ending !== ENDING.abstract;
}

