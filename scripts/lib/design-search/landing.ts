/**
 * How a searched move lands (docs/meta/design-search.md#dossier): the inventory edit of each moved member's spelling
 * root, and what the closed-form retie (docs/meta/procedures/retie.md#closed-forms) then respells. The map is the one
 * `npm run forms -- --map` writes once the edits are committed, made here from the candidate's inventory in memory, and
 * the count is that retie's own walk under it, so the two cannot part.
 */
import { invariant } from "../../../src/assert.js";
import { formsCorpus } from "../../../src/forms/corpus.js";
import { inventoryMovedBy } from "../../../src/forms/moved-inventory.js";
import { partIndex } from "../../../src/forms/drill-sets.js";
import { formOfJob, spellingRoot, type FormInventory } from "../../../src/forms/inventory.js";
import { formsMap, formTableFiles, readSpellingInventory, type FormsMap } from "../../../src/forms/map.js";
import { FORM_TABLES, partsOfMember } from "../../../src/forms/tables.js";
import { walkForms } from "../retie-forms.ts";
import { formsRetieInputs } from "../retie-inputs.js";
import { candidateMoves, movedMembers } from "./build.js";
import type { Candidate, Design } from "./cost.js";

/** One edit of an inventory file: the spelling root of the members `moves` names, each `<set>.<job>`. */
export type LandingEdit = {
  file: string;
  set: string;
  job: string;
  from: string;
  to: string;
  /** The letter the member is written as (`same: "form.letter.openVowel"`), which a written `form` takes the place of. */
  letter?: string;
  moves: string[];
};

/** What the retie respells once the edits are in: the respellings, the files that hold them, and the lines it leaves for a person. */
export type Respelled = { count: number; files: number; reviews: number };

const CLOSED_WORDS = "data/closed-words.csv";
const OVERLAYS = "data/lexicon-overlays.csv";

/** The file that spells each set's own members. */
function fileOf(set: string, tables: ReadonlyMap<string, string>): string {
  if (set.startsWith("closed.")) return CLOSED_WORDS;
  if (set.startsWith("overlay.")) return OVERLAYS;
  const file = tables.get(set);
  invariant(file, () => `design search: no inventory file spells ${set}`);
  return file;
}

/** The candidate's inventory: every member its trade moves, and every member that moves with one. */
const movedInventory = (candidate: Candidate, base: FormInventory): FormInventory => inventoryMovedBy(base, candidateMoves(candidate, base), `candidate ${candidate.name}`);

/**
 * The edits that land a candidate's trade: the spelling root of each member spelled apart in the base and in the
 * candidate's inventory, once, with the members that take their spelling from it. A member whose own root stays (it is
 * cut by a spelling that moved) needs no edit: the root it is cut by has one. Nor does a form table's member made of
 * parts that moved, while a closed word, which its data file spells whole, has its own.
 */
export function landingEdits(candidate: Candidate, base: FormInventory): LandingEdit[] {
  const after = movedInventory(candidate, base);
  const tables = formTableFiles();
  const edits = new Map<string, LandingEdit>();
  for (const [set, jobs] of Object.entries(movedMembers(base, after))) {
    for (const job of Object.keys(jobs)) {
      const root = spellingRoot(base, set, job);
      const ref = `${root.set}.${root.job}`;
      const [from, to] = [formOfJob(base, root.set, root.job), formOfJob(after, root.set, root.job)];
      if (from === to) continue;
      // A form table's member made of parts is spelled from them, so the parts' edits move it.
      const parts = root.set.startsWith("closed.") ? undefined : partsOfMember(root.set, root.job);
      if (parts?.map((part) => ("literal" in part ? part.literal : formOfJob(after, part.set, part.job))).join("") === to) continue;
      const member = FORM_TABLES.find((table) => table.name === root.set)?.members.find((m) => m.job === root.job);
      const edit = edits.get(ref) ?? { file: fileOf(root.set, tables), set: root.set, job: root.job, from, to, ...(member && "same" in member ? { letter: member.same } : {}), moves: [] };
      edit.moves.push(`${set}.${job}`);
      edits.set(ref, edit);
    }
  }
  return [...edits.values()];
}

/** The forms map of a candidate, as `npm run forms -- --map` writes it from the tree with the candidate's edits in. */
export function landingMap(candidate: Candidate, base: FormInventory): FormsMap {
  const from = readSpellingInventory();
  const to = { sets: movedInventory(candidate, base).sets as Record<string, Record<string, string>>, overlays: from.overlays };
  return formsMap(candidate.name, "", from, to, (parser) => partIndex(formsCorpus().map((item) => item.text), parser));
}

/** What the closed-form retie would respell for a candidate: its walk under the candidate's map, nothing written or printed. */
export async function respelledBy(candidate: Candidate, design: Design): Promise<Respelled> {
  const map = landingMap(candidate, design.inventory);
  if (map.sets.length === 0) return { count: 0, files: 0, reviews: 0 };
  const quiet = (): void => {};
  const walk = await walkForms(map, formsRetieInputs(quiet), { log: quiet, warn: quiet, error: quiet });
  return { count: walk.respellings, files: walk.written.length, reviews: walk.reviews };
}
