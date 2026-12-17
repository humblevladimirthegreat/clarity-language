/** Binding checks on what resolve bound: tags, pointers and resumes. */
import type { ClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { rolePronounRoots, isGenericPronoun } from "./resolve.js";
import { enforceWordRow } from "./enforce-rows.js";
import { enforceBindRow } from "./enforce-bind-rows.js";
import type { AnaphorBind } from "./types.js";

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
    enforceBindRow("tagUnbound", bind);
    // In a cite an unbound topic pronoun is the quoted speaker's topic: the row runs only outside one.
    if (!cite) enforceBindRow("topicUnbound", bind);
    if (bind.kind === "landmark") throw new ConstructionError("hookedJoinUnbound", bind.pronoun.raw);
    enforceBindRow("asOfResumeUnbound", bind);
    // A pin (`-rl` / `-rm`) after a name of its stem, with no word of its sense: a name has no sense to pin.
    enforceBindRow("resumeSenseName", bind);
    // A content -r with no earlier match, a name's included, is the one you both already know (pronouns.md#resume-r).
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
  // No `a` pointer on `g` or `w`: the rows `pointerOtherState` and `pointerOtherExtent` (roles/parts.ts).
  enforceWordRow("pointerOtherState", word, tables, bind);
  enforceWordRow("pointerOtherExtent", word, tables, bind);
  enforceBindRow("pointerUnbound", bind);
  if (word.ending === "l" && bind.antecedent?.family.kind === "content") {
    const special = bind.antecedent.family.roots.some((root) => rolePronounRoots().has(root)) || isGenericPronoun(bind.antecedent);
    if (special) throw new ConstructionError("pointerNewSpecial", word.raw);
  }
}

