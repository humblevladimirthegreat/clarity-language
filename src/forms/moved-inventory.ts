/**
 * What moves along with the members a trade moves (docs/meta/grammar-tables.md#forms-drill), by one rule: every member
 * made of a moved part, in every set, is spelled again from its parts. A form table states a member's parts
 * (`partsOfMember`, tables.ts); a closed word's are the parse of its spelling (`closedWordParts`), since its data file
 * spells it whole. A hook is one word whichever set lists it, so a move of one moves it in each hook set. The drill, a
 * design-search candidate's build and the search's cost (docs/meta/design-search.md#candidate) move an inventory by it.
 */
import { invariant } from "../assert.js";
import { hookSpellingParts } from "./hook-members.js";
import { type FormInventory, formOfJob, membersByJob, movedFormInventory, spellingRoot } from "./inventory.js";
import { seriesSpellingParts } from "./series-parts.js";
import { asSpelling, type Spelling } from "./spelling.js";
import { FORM_TABLES, type MemberPart, partAt } from "./tables.js";
import { codeSets } from "./word-codes.js";

/** Moves by set, each spelling to its new one. */
type SetMoves = Map<string, Map<Spelling, Spelling>>;

/** The sets a closed word's parts are members of, with the letters their tables name. */
const PART_HOLDERS: ReadonlySet<string> = new Set(["form.letter", "form.roleLetter", "form.vowelSeries", "parser.JOIN_SERIES", "parser.WORD_ENDING_CONSTRUCTIONS"]);

const TABLE_NAMES: ReadonlySet<string> = new Set(FORM_TABLES.map((table) => table.name));

/** Adds a move of `set` to `all`. */
function put(all: SetMoves, set: string, from: Spelling, to: Spelling): void {
  (all.get(set) ?? all.set(set, new Map()).get(set)!).set(from, to);
}

/**
 * The parts of a closed word (`set`, a data file's) spelled `form` in `inventory`, by its parse: a hook's column and
 * ending; an act, stance or polar word's role letter, join series and ending; any other word's role letter and the rest
 * of it. So a word given another's spelling has that word's parts. Undefined for a word that starts with no role letter
 * (a pronoun) and for an overlay's sense form.
 */
export function closedWordParts(set: string, form: Spelling, inventory: FormInventory): readonly MemberPart[] | undefined {
  if (!set.startsWith("closed.")) return undefined;
  if ((codeSets("hook") as readonly string[]).includes(set)) {
    const { vowels, ending } = hookSpellingParts(form, inventory);
    return [{ set: "form.vowelSeries", job: vowels }, { set: "parser.WORD_ENDING_CONSTRUCTIONS", job: ending }];
  }
  const letter = partAt(form, "start", membersByJob(inventory, "form.roleLetter"));
  if (!letter) return undefined;
  const front: MemberPart = { set: "form.roleLetter", job: letter.job };
  const act = (codeSets("word") as readonly string[]).includes(set) ? seriesSpellingParts(form, inventory) : undefined;
  if (act) return [front, { set: "parser.JOIN_SERIES", job: act.series }, { set: "parser.WORD_ENDING_CONSTRUCTIONS", job: act.ending }];
  return [front, { literal: form.slice(letter.form.length) }];
}

/** The hook sets' members that are the hook spelled `form`: the same column and ending, whichever set lists it. */
function sameHooks(form: Spelling, inventory: FormInventory): string[] {
  const { vowels, ending } = hookSpellingParts(form, inventory);
  return codeSets("hook").filter((set) =>
    Object.hasOwn(inventory.sets, set) &&
    Object.values(membersByJob(inventory, set)).some((other) => {
      const its = hookSpellingParts(other, inventory);
      return its.vowels === vowels && its.ending === ending;
    }));
}

/** Each member the trade names, moved at the member that spells it (`spellingRoot`), and a hook in every set that lists it. */
function namedMoves(inventory: FormInventory, moves: ReadonlyMap<string, ReadonlyMap<string, string>>): SetMoves {
  const out: SetMoves = new Map();
  const hookSets: readonly string[] = codeSets("hook");
  for (const [set, cycle] of moves) {
    const known = new Set<string>(Object.values(membersByJob(inventory, set)));
    for (const from of cycle.keys()) invariant(known.has(from), () => `inventory ${inventory.name}: ${from} is no member of ${set}`);
    for (const [job, form] of Object.entries(membersByJob(inventory, set))) {
      const to = cycle.get(form);
      if (to === undefined) continue;
      const root = spellingRoot(inventory, set, job);
      const [from, next] = [formOfJob(inventory, root.set, root.job), asSpelling(`${root.start}${to}`)];
      for (const holder of hookSets.includes(root.set) ? sameHooks(from, inventory) : [root.set]) put(out, holder, from, next);
    }
  }
  return out;
}

/**
 * The inventory with some sets' members moved, each form of a set's map to its value, and everything made of them: the
 * members named move first (`namedMoves`), then each closed word the trade does not name is spelled again from its parts
 * (`closedWordParts`), and `movedFormInventory` spells the form tables' members from theirs. The sets move in one pass,
 * so two that name one member never move it twice. Throws when a member asked to move does not end up as asked, since
 * another set of the trade moves its spelling elsewhere.
 */
export function inventoryMovedBy(inventory: FormInventory, moves: ReadonlyMap<string, ReadonlyMap<string, string>>, name: string): FormInventory {
  const all = namedMoves(inventory, moves);
  if (all.size === 0) return inventory;
  const move = (from: FormInventory, by: SetMoves): FormInventory => {
    const [first, ...rest] = by;
    return first ? movedFormInventory(from, ...first, name, new Map(rest)) : from;
  };
  // The parts alone first, as the trade spells them: a table that cuts a closed word reads it once the word has moved.
  const parts: FormInventory = { name: inventory.name, sets: Object.fromEntries(Object.entries(inventory.sets).filter(([set]) => PART_HOLDERS.has(set))) };
  const spelled = move(parts, new Map([...all].filter(([set]) => PART_HOLDERS.has(set))));
  for (const [set, forms] of Object.entries(inventory.sets)) {
    if (TABLE_NAMES.has(set)) continue;
    for (const form of Object.values(forms)) {
      if (all.get(set)?.has(form)) continue;
      const to = closedWordParts(set, form, inventory)?.map((part) => ("literal" in part ? part.literal : formOfJob(spelled, part.set, part.job))).join("");
      if (to !== undefined && to !== form) put(all, set, form, asSpelling(to));
    }
  }
  const moved = move(inventory, all);
  for (const [set, cycle] of moves) {
    const after = membersByJob(moved, set);
    for (const [job, form] of Object.entries(membersByJob(inventory, set))) {
      const to = cycle.get(form);
      invariant(to === undefined || after[job] === to, () => `${name}: ${set}.${job} was to move from ${form} to ${to}, but another member of the trade spells it ${after[job]}`);
    }
  }
  return moved;
}
