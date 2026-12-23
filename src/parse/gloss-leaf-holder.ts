/** Leaf family: stance words with a holder seam ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { type BuiltWord } from "../forms/built.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { sequenceOf } from "../forms/respell.js";
import { codeCandidates } from "./gloss-leaf.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { frontLeaf, splitLeaf } from "../forms/leaf-front.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberCode } from "../forms/set-jobs.js";

/** The endings a holder's host word takes (holder.md#naming-whose-view-a-sentence-gives). */
const HOST_ENDINGS = [ENDING.concrete, ENDING.abstract, ENDING.resume] as const;

/** Each of `words` as its parts, a line's word read by parse, that opens on `role`'s letter alone. */
export function onRole(words: Iterable<BuiltWord>, role: (typeof ROLE)["stance" | "subject"]): BuiltWord[] {
  return [...words].flatMap((word) => {
    const parts = sequenceOf(word);
    return parts?.[0]?.slot === "pos" && parts[0].code === memberCode("form.roleLetter", role) && parts[1]?.slot !== "bound" ? [parts] : [];
  });
}

/**
 * A stance word with a holder seam (holder.md#naming-a-holder): the channel or MAY word keeps its own **-l**, **-m** or
 * **-r**, and the holder follows as the noun for that person would be written, without its role letter
 * (`th-CLUES-Azozon` → `theyom` + `azozon`, `th-CLUES-←Azozon` → `theyomazozor`, `th-CLUES-person` → `theyomeyel`).
 * The host is one of the index's built words and the holder one of the holder leaf's candidates less its role letter,
 * one sequence, which the word step spells as the two words are (`spellSequence`, respell.ts).
 */
export function holderCandidates(core: string, index: GlossIndex): BuiltWord[] {
  if (splitLeaf(core).front !== ROLE.stance) return [];
  const endings = HOST_ENDINGS.map((ending) => memberCode("parser.WORD_ENDING_CONSTRUCTIONS", ending));
  const parts = core.split("-");
  const out: BuiltWord[] = [];
  for (let k = 2; k < parts.length; k++) {
    const hosts = onRole(index.forms.get(parts.slice(0, k).join("-")) ?? [], ROLE.stance).filter((host) => host.at(-1)!.slot === "ending" && endings.some((one) => host.at(-1)!.code === one));
    if (hosts.length === 0) continue;
    const holders = onRole(codeCandidates(frontLeaf(ROLE.subject, parts.slice(k).join("-")), index, false), ROLE.subject);
    for (const host of hosts) for (const holder of holders) out.push([...host, ...holder.slice(1)]);
  }
  return out;
}

/** The family's leaf entry: tried at order 110 among the leaf families (gloss-leaf.ts). */
export const HOLDER_LEAVES = leafEntry(110, ofCore(holderCandidates));
