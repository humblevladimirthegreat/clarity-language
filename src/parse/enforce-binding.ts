/** Binding checks on what resolve bound: tags, pointers and resumes. */
import type { ClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { parseHookCompoundCite } from "./hook-compounds.js";
import { rolePronounRoots, isGenericPronoun } from "./resolve.js";
import { enforceWordRow } from "./enforce-rows.js";
import { enforceBindRow } from "./enforce-bind-rows.js";
import type { AnaphorBind, LexWord } from "./types.js";

/**
 * What resolve bound each pronoun, tag and pointer to: an unbound or misbound one has no reading. In a cite (`cite`), an
 * unbound topic pronoun is the quoted speaker's unshown topic (quote-contents.md#topic-quotes).
 */
export function enforceBindings(anaphors: AnaphorBind[], tables: ClassifyTables, cite = false): void {
  for (const bind of anaphors) {
    if (bind.kind === "pointer") enforcePointer(bind, tables);
    enforceBindRow("tagBoundRebind", bind);
    if (bind.antecedent) continue;
    enforceBindRow("tagBoundExpired", bind);
    enforceBindRow("numberResumeUnbound", bind);
    enforceBindRow("tagNameHeld", bind);
    enforceBindRow("tagPairMixed", bind);
    enforceBindRow("tagUnbound", bind);
    // In a cite an unbound topic pronoun is the quoted speaker's topic: the row runs only outside one.
    if (!cite) enforceBindRow("topicUnbound", bind);
    if (bind.kind === "landmark") throw new ConstructionError("hookedJoinUnbound", bind.pronoun.raw);
    // A lexicon stem's -r is the one you both already know: the row runs only on another stem.
    if (!isLexiconStemResume(bind.pronoun, tables)) enforceBindRow("resumeUnbound", bind);
  }
}

/**
 * Role pointers (pronouns.md#role-pointers): nouns only, never their own slot, never unbound; the new-one and share
 * endings have their own limits.
 */
export function enforcePointer(bind: AnaphorBind, tables: ClassifyTables): void {
  const word = bind.pronoun;
  // The letters a pointer fills: the row `pointerSlot` (pronouns/pointers.ts).
  enforceWordRow("pointerSlot", word, tables, bind);
  enforceWordRow("reserved.pointerShareSelf", word, tables, bind);
  // `-x` on a share `-m`: the row `reserved.pointerSharePlural`, its pointer chosen here.
  enforceWordRow("reserved.pointerSharePlural", word, tables, bind);
  enforceWordRow("reserved.pointerNewUnsaid", word, tables, bind);
  enforceBindRow("pointerOwnSlot", bind);
  if (bind.pointerVowel === "a" && bind.part === "g") throw new ConstructionError("pointerOtherState", word.raw);
  if (bind.pointerVowel === "a" && bind.part === "w") throw new ConstructionError("pointerOtherExtent", word.raw);
  enforceBindRow("pointerUnbound", bind);
  if (word.ending === "l" && bind.antecedent?.family.kind === "content") {
    const special = bind.antecedent.family.roots.some((root) => rolePronounRoots().has(root)) || isGenericPronoun(bind.antecedent);
    if (special) throw new ConstructionError("pointerNewSpecial", word.raw);
  }
}

/**
 * With no antecedent, **-r** on a lexicon stem is the one you both already know: a published root,
 * a listed compound, or a hook compound on a published root (`vowogalar`). Any other stem needs an
 * earlier word with that whole stem, so the readings never compete.
 */
function isLexiconStemResume(word: LexWord, tables: ClassifyTables): boolean {
  if (word.family.kind !== "content") return true;
  const stem = word.family.roots.join("");
  if (tables.published.has(stem) || tables.compounds.has(stem)) return true;
  return ["l", "m"].some((ending) => {
    const parts = parseHookCompoundCite(stem + ending);
    return Boolean(parts && tables.published.has(parts.leftRoot) && parts.stem === stem + ending);
  });
}
