/**
 * Morph gloss to Ageben for lines kept as text (docs/meta/knowledge-store.md#entries): a name is a `{concrete}` slot
 * (`z-{lion}`), so no line holds a root's spelling. Browser-safe: no Node APIs.
 */
import { GlossSpellError } from "../forms/gloss-assemble.js";
import type { FormInventory } from "../forms/inventory.js";
import { nameLabel } from "../forms/name-labels.js";
import { closed } from "../interpret/reply.js";
import type { ClassifyTables } from "../parse/classify.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { rootOf } from "../realize/words.js";

/** Fill each `{concrete}` slot with the name label, as `inventory` spells it, of the root `root` gives for that sense. */
export const fillNames = (gloss: string, root: (concrete: string) => string, inventory: FormInventory): string =>
  gloss.replace(/\{([a-z-]+)\}/g, (_, concrete: string) => nameLabel(root(concrete), inventory));

/** The Ageben of a gloss with name slots, closed by a period; `why` when no form spells it. */
export function spellGloss(gloss: string, tables: ClassifyTables): { text: string } | { why: string } {
  const unknown: string[] = [];
  const filled = fillNames(gloss, (sense) => {
    const root = rootOf({ sense }, tables);
    if (root === undefined) unknown.push(sense);
    return root ?? sense;
  }, tables.inventory);
  if (unknown.length) return { why: `no one published root has the sense ${unknown.join(", ")}` };
  try {
    return { text: closed(glossToAgeben(filled, tables, bareGlossIndex(tables))) };
  } catch (error) {
    // fallback: a gloss is hand-written input, and the loader reports each one no form spells; any other throw is a bug
    if (!(error instanceof GlossSpellError)) throw error;
    return { why: error.message.split("\n")[0]! };
  }
}
