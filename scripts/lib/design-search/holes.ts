/**
 * The hole finder (docs/meta/design-search.md#holes): each *open* or *free* cell that a paradigm's rules already
 * predict. Every exponent the cell is built from has a value in the paradigm, and along each dimension a live cell of
 * the paradigm shares every other dimension's value with it. A hole adds no exception and no inventory; it costs the
 * speaker its syllables times the rate a new member of its set would get.
 */
import { RANKED_TERMS, syllables, type RankedTerm } from "./cost.js";
import { keyOf, type Dimension, type FamilyDimensions, type Paradigm } from "./dimensions.js";
import type { Cell, SetSpace } from "./form-space.js";
import { memberRate, type RateTable } from "./frequency.js";

/** One hole: the cell, the paradigm that predicts it, its reading in English, its predicted job, its cost terms and its rate. */
export type Hole = {
  family: string;
  paradigm: string;
  set: string;
  spelling: string;
  position: string;
  state: "open" | "free";
  /** An open cell's reservation row. */
  row?: string;
  /** The dimensions' values in English, in the paradigm's order: `out of, named`. */
  reading: string;
  /** The predicted job, where every value names a job's part (a paradigm read off the jobs). */
  job?: string;
  /** What the hole adds to each ranked term. */
  terms: Record<RankedTerm, number>;
  /** The rate a new member of its set would get: the largest rate of the keys every live member of the set has. */
  rate: number;
};

const round = (n: number): number => Math.round(n * 100) / 100;

/** The value a cell spells along a dimension, if the paradigm gives it one. */
const valueOf = (cell: Cell, d: Dimension) => d.values[keyOf(cell, d.exponents)];

/** The keys every live cell of a set has: the rows that name the set with no root, which a new member would share. */
function setKeys(cells: readonly Cell[]): string[] {
  const live = cells.filter((c) => c.state === "live");
  if (!live.length) return [];
  return (live[0]!.keys ?? []).filter((k) => live.every((c) => c.keys?.includes(k)));
}

/** Whether a live cell of the paradigm differs from `cell` along `d` only. */
function hasNeighbour(cell: Cell, d: Dimension, dims: readonly Dimension[], live: readonly Cell[]): boolean {
  return live.some((n) => {
    const here = keyOf(n, d.exponents);
    if (here === keyOf(cell, d.exponents) || !d.values[here]) return false;
    return dims.every((o) => o === d || keyOf(n, o.exponents) === keyOf(cell, o.exponents));
  });
}

/** The holes of one paradigm over its sets' spaces. A cell whose predicted job its set already spells is no hole. */
export function paradigmHoles(paradigm: Paradigm, spaces: readonly SetSpace[], table: RateTable): Hole[] {
  const own = spaces.filter((s) => paradigm.sets.includes(s.set));
  const live = own.flatMap((s) => s.cells.filter((c) => c.state === "live"));
  const out: Hole[] = [];
  for (const space of own) {
    const jobs = new Set(space.cells.flatMap((c) => (c.job === undefined ? [] : [c.job])));
    const rate = memberRate(table, setKeys(space.cells));
    for (const cell of space.cells) {
      if (cell.state !== "open" && cell.state !== "free") continue;
      const values = paradigm.dimensions.map((d) => valueOf(cell, d));
      if (values.some((v) => v === undefined)) continue;
      if (!paradigm.dimensions.every((d) => hasNeighbour(cell, d, paradigm.dimensions, live))) continue;
      const job = values.every((v) => v!.job !== undefined) ? values.map((v) => v!.job).join("") : undefined;
      if (job !== undefined && jobs.has(job)) continue;
      const terms = Object.fromEntries(RANKED_TERMS.map((t) => [t, 0])) as Record<RankedTerm, number>;
      terms.speaker = round(syllables(cell.spelling) * rate);
      out.push({
        family: paradigm.family,
        paradigm: paradigm.name,
        set: cell.set,
        spelling: cell.spelling,
        position: cell.position,
        state: cell.state,
        ...(cell.row ? { row: cell.row } : {}),
        reading: values.map((v) => v!.english).join(", "),
        ...(job !== undefined ? { job } : {}),
        terms,
        rate,
      });
    }
  }
  return out;
}

/** The holes of some families: each paradigm's, over the family's spaces, in family and paradigm order. */
export function findHoles(families: readonly FamilyDimensions[], spaces: ReadonlyMap<string, readonly SetSpace[]>, table: RateTable): Hole[] {
  return families.flatMap((f) => f.paradigms.flatMap((p) => paradigmHoles(p, spaces.get(f.family) ?? [], table)));
}

/** One hole's line: the cell, its predicted reading and job, what it adds to each ranked term, and the rate it is weighed by. */
export function holeLine(h: Hole): string {
  const terms = RANKED_TERMS.map((t) => `${t} +${h.terms[t]}`).join(", ");
  return `  ${h.spelling} (${h.state}${h.row ? ` ${h.row}` : ""}, ${h.position}): "${h.reading}"${h.job ? ` (${h.job})` : ""}; ${terms}; rate ${h.rate}, its set's`;
}
