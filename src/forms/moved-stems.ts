/**
 * What a move of the word endings or the hooks does to the dictionary compounds (`data/lexicon-compounds.csv`): the
 * stems that move with their join, by one rule in a text (`withEndingMoves`, drill-sets.ts) and in the tables the
 * engines read it by (`movedTables`, drill.ts), and the stems that then split another way too.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import { joinText, potentialCompoundSplits, type CompoundRow } from "../lexicon-compounds.js";
import { isTreeRoot, treeCompounds } from "../parse/default-tables.js";
import { isExtraNounHook, parseHookCompoundCite } from "./hook-compounds.js";
import { formOfJob, jobOfForm, membersByJob, type FormInventory } from "./inventory.js";
import { asSpelling } from "./spelling.js";

/** The parts of a compound row that say how its stem reads. */
export type CompoundParts = Pick<CompoundRow, "stem" | "left" | "join" | "right">;

/** The set whose members a compound row's `right` names when it is a hook (`owurolul`: `owuro` + `l` + `ul`). */
export const HOOK_SET = "parser.HOOK_EXTRA_NOUN";

const ENDINGS = "parser.WORD_ENDING_CONSTRUCTIONS";

/**
 * Each dictionary compound's stem whose join `endings` moves, to its new spelling: its join is its left root's own
 * ending (compounds.md#dictionary-compounds), which the row names by its job. A hook compound is left out, since the
 * respeller reads its parts and the tables find its row by its codes, and so is a tail-suffix row, which has no join.
 */
export function stemMoves(endings: ReadonlyMap<string, string> | undefined, from: FormInventory, rows: Iterable<CompoundParts> = treeCompounds()): ReadonlyMap<string, string> {
  const stems = new Map<string, string>();
  if (endings === undefined) return stems;
  for (const { left, join, right } of rows) {
    if (join === "" || isExtraNounHook(asSpelling(right), from)) continue;
    const ending = joinText(join, from);
    const next = endings.get(ending) ?? ending;
    if (next !== ending) stems.set(`${left}${ending}${right}`, `${left}${next}${right}`);
  }
  return stems;
}

/** The compound rows as inventory `to` spells them: each stem `from` spells moved with its join (`stemMoves`). */
export function movedCompoundRows(rows: CompoundRow[], from: FormInventory, to: FormInventory): CompoundRow[] {
  const now = membersByJob(to, ENDINGS);
  const endings = new Map<string, string>(Object.entries(membersByJob(from, ENDINGS)).map(([job, form]) => [form, now[job]!]));
  const stems = stemMoves(endings, from, rows);
  return stems.size === 0 ? rows : rows.map((row) => ({ ...row, stem: stems.get(row.stem) ?? row.stem }));
}

/**
 * How else than by its own parts `inventory` lets a compound's stem split: into two other roots or a root and a hook
 * (`potentialCompoundSplits`), and a tail-suffix row, with the ending of its sense, into a hook compound (`ahuya` + `lo`
 * on **-l** is `ahuya` + `l` + `ol`; lexicon.md#dictionary-compounds).
 */
export function otherSplits(row: CompoundParts, inventory: FormInventory): string[] {
  if (row.join !== "") {
    const others = potentialCompoundSplits(row.stem, isTreeRoot, inventory).filter(({ left, right }) => left !== row.left || right !== row.right);
    return others.map(({ left, join, right }) => `${left} + ${joinText(join, inventory)} + ${right}`);
  }
  return [ENDING.concrete, ENDING.abstract].flatMap((ending) => {
    const cite = row.stem + joinText(ending, inventory);
    const hooked = parseHookCompoundCite(cite, inventory);
    return hooked && isTreeRoot(hooked.leftRoot) ? [`the hook compound ${cite}`] : [];
  });
}

/** A compound stem that a move makes split another way too: as it was and as it is spelled, and its other splits. */
export type StemSplit = { from: string; to: string; splits: string[] };

/** A compound row by its parts as `to` spells them, its hook by the hook's job. */
function movedParts(row: CompoundParts, from: FormInventory, to: FormInventory): CompoundParts {
  if (row.join === "") return row;
  const hook = asSpelling(row.right);
  const right = isExtraNounHook(hook, from) ? formOfJob(to, HOOK_SET, jobOfForm(from, HOOK_SET, hook)) : row.right;
  return { ...row, right, stem: `${row.left}${joinText(row.join, to)}${right}` };
}

/** Each compound stem that splits another way under `to` and did not under `from`: its letters no longer say which word it is. */
export function newSplits(rows: Iterable<CompoundParts>, from: FormInventory, to: FormInventory): StemSplit[] {
  if (from === to) return [];
  return [...rows].flatMap((row) => {
    const after = movedParts(row, from, to);
    const splits = otherSplits(after, to);
    return splits.length === 0 || otherSplits(row, from).length > 0 ? [] : [{ from: row.stem, to: after.stem, splits }];
  });
}

/** A split stem as the dictionary lists it, and as the move spells it when that differs: `ahuloraho as ahunoraho`. */
const splitName = ({ from, to }: StemSplit): string => (from === to ? from : `${from} as ${to}`);

/** The split stems in a few words: `2 stems split two ways (ahuloraho as ahunoraho, urolonona as urononona)`. */
export function splitsText(splits: readonly StemSplit[]): string {
  return `${splits.length} ${splits.length === 1 ? "stem splits" : "stems split"} two ways (${splits.map(splitName).join(", ")})`;
}

/** One split stem's line: `  ahuloraho as ahunoraho also splits as …`. */
export function splitLine(split: StemSplit): string {
  return `  ${splitName(split)} also splits as ${split.splits.join(", ")}`;
}
