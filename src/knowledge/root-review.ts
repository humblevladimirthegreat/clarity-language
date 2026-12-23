/**
 * The review of a pack's roots against the core pack's (docs/meta/knowledge-store.md#shared-roots). Two packs that use
 * different roots for one idea do not find each other's entries, so each root a pack gives rules for is one the core
 * pack has rules for too, one a bridging rule leads from, or one the core says nothing about. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import type { ClassifyTables } from "../parse/classify.js";
import { rootOf } from "../realize/words.js";
import { rootIndex } from "./index-roots.js";
import type { Pack } from "./pack.js";

/** `core`: the core declares the root. `bridge`: only the core rules in `by` use it. `own`: no core rule does, so a person checks that the core has no other root for the idea. */
export type RootReview = { sense: string; as: "core" | "own" } | { sense: string; as: "bridge"; by: string[] };

/** Each root `pack` declares, by its concrete sense, in the declaration's order. */
export function reviewRoots(pack: Pack, core: Pack, tables: ClassifyTables): RootReview[] {
  const { roots } = rootIndex(core, tables);
  return pack.declaration.roots.map((sense) => {
    if (core.declaration.roots.includes(sense)) return { sense, as: "core" };
    const root = rootOf({ sense }, tables);
    invariant(root !== undefined, `loadPack takes no declared root without a published one: ${sense}`);
    const turns = roots.get(root);
    return turns ? { sense, as: "bridge", by: core.entries.filter((e) => turns.has(e.turn)).map((e) => e.id) } : { sense, as: "own" };
  });
}
