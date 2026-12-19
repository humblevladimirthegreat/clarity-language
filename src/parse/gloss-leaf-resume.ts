/** Leaf family: resumes, `←…` ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { builtStems } from "./gloss-built.js";
import { nameRoot, PART_BY_LABEL, POINTER_BY_LABEL, REACH_BY_LABEL, ROLE_FRONT } from "./gloss-labels.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { unquote } from "./gloss-tree.js";
import { leafEntry } from "./gloss-leaf-entry.js";
import { spellCode, spellFront } from "./word-codes.js";

/** A resume's forms: a role pointer (the last family tried), a role-compound resume, or a resumed root or built stem on **-r**. */
export function resumeLeaf({ core, suffix, index }: Leaf): LeafForms {
  const resume = core.match(/^((?:th|gl|bl|[zdbvgwhxy])-)?←(.*)$/);
  if (!resume) return { forms: [] };
  const forms: string[] = [];
  const pos = spellFront((resume[1] ?? "").replace(/-$/, ""), index.inventory);
  let body = resume[2]!;
  const front = body.match(ROLE_FRONT);
  // Role pointer: `←episode-agent.same` → `w` + `u` + `z` + `e` + **-r**; `.new` is **-l**, `.part` is **-m**.
  const pointer = front?.[3]!.match(/^\.([a-z]+)(?:\.(new|part))?$/);
  if (front && pointer && POINTER_BY_LABEL[pointer[1]!] !== undefined) {
    const ending = pointer[2] === "new" ? "l" : pointer[2] === "part" ? "m" : "r";
    forms.push(
      `${pos}w${REACH_BY_LABEL[front[1]!]}${PART_BY_LABEL[front[2]!]}${POINTER_BY_LABEL[pointer[1]!]}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", ending, index.inventory)}${suffix}`,
    );
    return { forms, last: true };
  }
  // Role-compound resume: `←episode-agent-write` → `w` + `a` + `z` + resumed stem + **-r**.
  let roleFront = "";
  if (front?.[3]!.startsWith("-")) {
    roleFront = `w${REACH_BY_LABEL[front[1]!]}${PART_BY_LABEL[front[2]!]}`;
    body = front[3]!.slice(1);
  }
  // A resume pinned to one sense (resume-sense.md#resume-sense) marks its pin (`d-←dog.pinned`): **-rl** or **-rm**
  // only, and the re-gloss keeps the one whose sense the label names.
  const pinned = body.endsWith(".pinned");
  if (pinned) body = body.slice(0, -".pinned".length);
  const quoted = unquote(body);
  if (pinned) {
    if (roleFront) return { forms };
    const stems = [...(quoted !== undefined ? [quoted] : (index.roots.get(body) ?? [])), ...(quoted === undefined ? builtStems(body, index) : [])];
    for (const stem of stems) for (const pin of ["l", "m"]) forms.push(`${pos}${stem}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", `r${pin}`, index.inventory)}${suffix}`);
    return { forms };
  }
  const roots = quoted !== undefined ? [quoted] : [...(index.roots.get(body) ?? [])];
  // A resume of **-ln** keeps the instance label (`←Azawan.instance`); the stem is the name's.
  const name = nameRoot(body.replace(/\.instance$/, ""));
  if (name) roots.push(name);
  for (const root of roots) forms.push(`${pos}${roleFront}${root}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", "r", index.inventory)}${suffix}`);
  // A built word's resume: its whole stem on **-r** (`z-←against-x-fight` → `zuoxuvuvur`).
  if (!roleFront) for (const stem of builtStems(body, index)) forms.push(`${pos}${stem}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", "r", index.inventory)}${suffix}`);
  return { forms };
}

/** A resume first, so its **-r** comes before another family's reading of the same gloss (`d-←dog-x` → `dodozerx`). */
export const RESUME_LEAVES = leafEntry(10, resumeLeaf);
