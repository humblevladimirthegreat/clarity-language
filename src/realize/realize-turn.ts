/**
 * A turn's readings realized in order, each spelled after the lines realized before it (`RealizeOptions.context`), as
 * the round trip spells them, so a resume or a call that resumes spells (`yazozon. yazozor.`); a reading with a gap adds
 * no line, and the readings after it still get one. For probes that show every reading (`npm run realize -- view`).
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningReading } from "./meaning.js";
import { realize, type Line, type Realized } from "./realize.js";

/** Each reading's realization, with the turn's earlier realized lines as context; with `phrase`, the last has no end mark. */
export function realizeTurn(views: readonly MeaningReading[], tables: ClassifyTables, phrase = false): Realized[] {
  const context: Line[] = [];
  return views.map((view, index) => {
    const out = realize(view, tables, { phrase: phrase && index === views.length - 1, context: [...context] });
    if (!("gap" in out)) context.push(out);
    return out;
  });
}
