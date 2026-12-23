/** Leaf family: resumes, `←…` ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, endingPart, frontPartsOf, part, W_SEAM, type BuiltWord, codePart, vowelPart } from "../forms/built.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { builtStems } from "./gloss-built.js";
import { nameRoot, partCode, POINTER_BY_LABEL, REACH_BY_LABEL, ROLE_FRONT } from "./gloss-labels.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { unquote } from "./gloss-tree.js";
import { leafEntry } from "./gloss-leaf-entry.js";
import { leafPattern } from "../forms/leaf-front.js";

/** A resume's built words: a role pointer (the last family tried), a role-compound resume, or a resumed root or built stem on **-r**. */
export function resumeLeaf({ core, suffix, index }: Leaf): LeafForms {
  const resume = leafPattern(String.raw`←(.*)`).exec(core);
  if (!resume) return { forms: [] };
  const forms: BuiltWord[] = [];
  const pos = frontPartsOf(resume[1]);
  let body = resume[2]!;
  const front = body.match(ROLE_FRONT);
  // Role pointer: `←episode-agent.same` → `w` + `u` + `z` + `e` + **-r**; `.new` is **-l**, `.part` is **-m**.
  const pointer = front?.[3]!.match(/^\.([a-z]+)(?:\.(new|part))?$/);
  const pointed = pointer ? POINTER_BY_LABEL.get(pointer[1]!) : undefined;
  if (front && pointer && pointed !== undefined) {
    const ending = endingPart(pointer[2] === "new" ? ENDING.concrete : pointer[2] === "part" ? ENDING.abstract : ENDING.resume);
    forms.push(
      built(pos, W_SEAM, vowelPart("reach", REACH_BY_LABEL.get(front[1]!)!), codePart("part", partCode(front[2]!)), vowelPart("pointer", pointed), ending, suffix),
    );
    return { forms, last: true };
  }
  // Role-compound resume: `←episode-agent-write` → `w` + `a` + `z` + resumed stem + **-r**.
  let roleFront: BuiltWord = [];
  if (front?.[3]!.startsWith("-")) {
    roleFront = [W_SEAM, vowelPart("reach", REACH_BY_LABEL.get(front[1]!)!), codePart("part", partCode(front[2]!))];
    body = front[3]!.slice(1);
  }
  // A resume pinned to one sense (resume-sense.md#resume-sense) marks its pin (`d-←dog.pinned`): **-rl** or **-rm**
  // only, and the re-gloss keeps the one whose sense the label names.
  const pinned = body.endsWith(".pinned");
  if (pinned) body = body.slice(0, -".pinned".length);
  const quoted = unquote(body);
  if (pinned) {
    if (roleFront.length) return { forms };
    const stems = [...(quoted !== undefined ? [quoted] : [...(index.roots.get(body) ?? [])]).map((root) => part("root", root)), ...(quoted === undefined ? builtStems(body, index) : [])];
    for (const stem of stems) for (const pin of [ENDING.standInLocked, ENDING.standInOpen]) forms.push(built(pos, stem, endingPart(pin), suffix));
    return { forms };
  }
  const roots = quoted !== undefined ? [quoted] : [...(index.roots.get(body) ?? [])];
  // A resume of **-ln** keeps the instance label (`←Azawan.instance`); the stem is the name's.
  const name = nameRoot(body.replace(/\.instance$/, ""));
  if (name) roots.push(name);
  for (const root of roots) forms.push(built(pos, roleFront, part("root", root), endingPart(ENDING.resume), suffix));
  // A built word's resume: its whole stem on **-r** (`z-←against-x-fight` → `zuoxuvuvur`).
  if (!roleFront.length) for (const stem of builtStems(body, index)) forms.push(built(pos, stem, endingPart(ENDING.resume), suffix));
  return { forms };
}

/** A resume first, so its **-r** comes before another family's reading of the same gloss (`d-←dog-x` → `dodozerx`). */
export const RESUME_LEAVES = leafEntry(10, resumeLeaf);
