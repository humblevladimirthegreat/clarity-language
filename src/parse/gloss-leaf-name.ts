/** Leaf family: names ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { nameRoot } from "./gloss-labels.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";

/** A name on **-n**; `Azawan.instance` is **-ln**, one thing the name applies to (proper-names.md#name-instance--ln). */
export function nameLeaf({ core, suffix }: Leaf): LeafForms {
  const named = core.match(/^((?:th|gl|[zdbvgwhxy])-)?([A-Z].*?)(\.instance)?$/);
  const root = named ? nameRoot(named[2]!) : undefined;
  if (!named || !root) return { forms: [] };
  return {
    forms: [`${(named[1] ?? "").replace(/-$/, "")}${root}${named[3] ? "ln" : "n"}${suffix}`],
  };
}
