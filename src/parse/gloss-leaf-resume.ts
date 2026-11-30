/** Leaf family: resumes, `←…` ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { builtStems } from "./gloss-built.js";
import { nameRoot, PART_BY_LABEL, POINTER_BY_LABEL, REACH_BY_LABEL, ROLE_FRONT } from "./gloss-labels.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { unquote } from "./gloss-tree.js";

/** A resume's forms: a role pointer (the last family tried), a role-compound resume, or a resumed root or built stem on **-r**. */
export function resumeLeaf({ core, suffix, index }: Leaf): LeafForms {
  const resume = core.match(/^((?:th|gl|bl|[zdbvgwhxy])-)?←(.*)$/);
  if (!resume) return { forms: [] };
  const forms: string[] = [];
  const pos = (resume[1] ?? "").replace(/-$/, "");
  let body = resume[2]!;
  const front = body.match(ROLE_FRONT);
  // Role pointer: `←episode-agent.same` → `w` + `u` + `z` + `e` + **-r**; `.new` is **-l**, `.part` is **-m**.
  const pointer = front?.[3]!.match(/^\.([a-z]+)(?:\.(new|part))?$/);
  if (front && pointer && POINTER_BY_LABEL[pointer[1]!] !== undefined) {
    const ending = pointer[2] === "new" ? "l" : pointer[2] === "part" ? "m" : "r";
    forms.push(
      `${pos}w${REACH_BY_LABEL[front[1]!]}${PART_BY_LABEL[front[2]!]}${POINTER_BY_LABEL[pointer[1]!]}${ending}${suffix}`,
    );
    return { forms, last: true };
  }
  // Role-compound resume: `←episode-agent-write` → `w` + `a` + `z` + resumed stem + **-r**.
  let roleFront = "";
  if (front?.[3]!.startsWith("-")) {
    roleFront = `w${REACH_BY_LABEL[front[1]!]}${PART_BY_LABEL[front[2]!]}`;
    body = front[3]!.slice(1);
  }
  // A plural antecedent keeps its `-x` in the label (`d-←dog-x-x` → `dodozerx`, say-people-places.md#reflexive): resume its root, plural.
  const plural = !suffix && !roleFront ? body.match(/^(.+)-x-x$/) : null;
  if (plural) for (const root of index.roots.get(plural[1]!) ?? []) forms.push(`${pos}${root}rx`);
  const quoted = unquote(body);
  const roots = quoted !== undefined ? [quoted] : [...(index.roots.get(body) ?? [])];
  // A resume of **-ln** keeps the instance label (`←Azawan.instance`); the stem is the name's.
  const name = nameRoot(body.replace(/\.instance$/, ""));
  if (name) roots.push(name);
  for (const root of roots) forms.push(`${pos}${roleFront}${root}r${suffix}`);
  // A resume pinned to one sense (resume-sense.md#resume-sense): **-rl** or **-rm**, after plain **-r**, for when the
  // most recent word with that stem has the other sense.
  if (!roleFront && quoted === undefined) {
    for (const root of index.roots.get(body) ?? []) for (const pin of ["l", "m"]) forms.push(`${pos}${root}r${pin}${suffix}`);
  }
  // A built word's resume: its whole stem on **-r** (`z-←against-x-fight` → `zuoxuvuvur`).
  if (!roleFront) for (const stem of builtStems(body, index)) forms.push(`${pos}${stem}r${suffix}`);
  return { forms };
}
