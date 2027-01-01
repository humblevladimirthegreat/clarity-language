/**
 * The spelling inventory the engines run on, and the lookups that name a closed form by its set and job
 * ([grammar tables § Inventories](../../docs/meta/form-tables.md#inventories)): the form of a set's job, the job of
 * a set's form, and a set's members by job, each throwing on a miss. Engine code asks these for a form and holds no
 * spelling of its own. An inventory rides on the classify tables (`ClassifyTables.inventory`), so each engine runs on
 * the one it is given; the default inventory is built when first asked, never at import. The site bundles the parser,
 * which reads this, so this module uses no Node API.
 */
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import type { FormMember, FormTable } from "../grammar/claim-types.js";
import { asCodeText, asSetForms, asSpelling, codeNamed, namedBy, type Code, type CodeText, type SetCodes, type SetForms, type Spelling } from "./spelling.js";
import { FORM_TABLES, formsByJob, partForm, roleLetterOf } from "./tables.js";

export type { SetForms } from "./spelling.js";

/**
 * A spelling inventory: every spelling set's spelling by job, the data sets (`closed.*`, `overlay.*`) and the form
 * tables (`parser.*`, `form.*`), each table's references already resolved. `name` says which it is in a message.
 */
export type FormInventory = { readonly name: string; readonly sets: Readonly<Record<string, SetForms>> };

let defaultInventory: FormInventory | undefined;

/** The default inventory: the data files' spellings (`DATA_FORMS`) and every form table, built once, when first asked. */
export function defaultFormInventory(): FormInventory {
  if (defaultInventory) return defaultInventory;
  const sets: Record<string, SetForms> = {};
  for (const [set, forms] of Object.entries(DATA_FORMS)) sets[set] = asSetForms(forms);
  for (const table of FORM_TABLES) sets[table.name] = asSetForms(formsByJob(table));
  defaultInventory = { name: "default", sets };
  return defaultInventory;
}

/** A set's spellings by job, in the set's order; throws on a set the inventory does not hold. */
export function membersByJob(inventory: FormInventory, set: string): SetForms {
  const forms = Object.hasOwn(inventory.sets, set) ? inventory.sets[set] : undefined;
  if (!forms) throw new Error(`inventory ${inventory.name}: no spelling set ${set}`);
  return forms;
}

/** The form a set's job is spelled as; throws on an unknown set or job. */
export function formOfJob(inventory: FormInventory, set: string, job: string): Spelling {
  const forms = membersByJob(inventory, set);
  const form = Object.hasOwn(forms, job) ? forms[job] : undefined;
  if (form === undefined) throw new Error(`inventory ${inventory.name}: ${set} has no job ${job}`);
  return form;
}

/** The forms of a list of a set's jobs, in the list's order; throws on an unknown set or job. */
export function formsOfJobs(inventory: FormInventory, set: string, jobs: readonly string[]): Spelling[] {
  return jobs.map((job) => formOfJob(inventory, set, job));
}

const JOB_BY_FORM = new WeakMap<FormInventory, Map<string, ReadonlyMap<Spelling, string>>>();

/** A set's job by form, built once per inventory and set. */
function jobsByForm(inventory: FormInventory, set: string): ReadonlyMap<Spelling, string> {
  let bySet = JOB_BY_FORM.get(inventory);
  if (!bySet) JOB_BY_FORM.set(inventory, (bySet = new Map()));
  let jobs = bySet.get(set);
  if (!jobs) {
    jobs = new Map(Object.entries(membersByJob(inventory, set)).map(([job, form]) => [form, job]));
    bySet.set(set, jobs);
  }
  return jobs;
}

/** The job of a set's form, or undefined when the form is no member of the set; throws on an unknown set. */
export function jobOfFormIn(inventory: FormInventory, set: string, form: Spelling): string | undefined {
  return jobsByForm(inventory, set).get(form);
}

/** The job of a set's form; throws on an unknown set, or a form that is no member of it. */
export function jobOfForm(inventory: FormInventory, set: string, form: Spelling): string {
  const job = jobOfFormIn(inventory, set, form);
  if (job === undefined) throw new Error(`inventory ${inventory.name}: ${form} is no member of ${set}`);
  return job;
}

/**
 * A value derived from an inventory, built once per inventory when first asked: what a module-level constant built
 * from the default spellings becomes, so that no module computes one at import and two inventories never share one.
 */
export function perInventory<T>(build: (inventory: FormInventory) => T): (inventory: FormInventory) => T {
  const built = new WeakMap<FormInventory, T>();
  return (inventory) => {
    if (built.has(inventory)) return built.get(inventory)!;
    const value = build(inventory);
    built.set(inventory, value);
    return value;
  };
}

/** Whether a set has codes: the default inventory holds it. */
export function holdsCodes(set: string): boolean {
  return Object.hasOwn(defaultFormInventory().sets, set);
}

const CODES_BY_JOB = new Map<string, SetCodes>();

/**
 * A set's codes by job, in the set's order; throws on a set the default inventory does not hold. A member that names
 * another set's (`same`) has that member's code, so a stand-in's vowel is the code of its join series member; one that is a
 * part of it (`part`), and one made of parts, has a code of its own.
 */
export function codesByJob(set: string): SetCodes {
  let codes = CODES_BY_JOB.get(set);
  if (!codes) {
    const inventory = defaultFormInventory();
    codes = Object.fromEntries(
      Object.keys(membersByJob(inventory, set)).map((job) => {
        const root = spellingRoot(inventory, set, job);
        return [job, root.start ? codeNamed(set, job) : codeNamed(root.set, root.job)];
      }),
    );
    CODES_BY_JOB.set(set, codes);
  }
  return codes;
}

const CODES_IN = new Map<string, ReadonlySet<Code>>();

/** A set's codes, in the set's order (`codesIn("parser.TIME_JOINS")`); throws on an unknown set. */
export function codesIn(set: string): ReadonlySet<Code> {
  let codes = CODES_IN.get(set);
  if (!codes) CODES_IN.set(set, (codes = new Set(Object.values(codesByJob(set)))));
  return codes;
}

/** The code of a set's job; throws on an unknown set or job. */
export function codeOfJob(set: string, job: string): Code {
  const codes = codesByJob(set);
  if (!Object.hasOwn(codes, job)) throw new Error(`${set} has no job ${job}`);
  return codes[job]!;
}

const JOBS_BY_CODE = new Map<string, ReadonlyMap<Code, string>>();

/** The job a set's code names, or undefined when the set has no such code; throws on an unknown set. */
export function jobOfCodeIn(set: string, code: Code): string | undefined {
  let jobs = JOBS_BY_CODE.get(set);
  if (!jobs) JOBS_BY_CODE.set(set, (jobs = new Map(Object.entries(codesByJob(set)).map(([job, its]) => [its, job]))));
  return jobs.get(code);
}

/** The default inventory's spelling of a code: for tables built on that inventory. */
export function defaultSpelling(code: Code): Spelling {
  const { set, job } = namedBy(code);
  return formOfJob(defaultFormInventory(), set, job);
}

/** A code's letters as the tree spells them, as text to print or key by ({@link CodeText}); the inventory in use moves none. */
export function codeText(code: Code): CodeText {
  return asCodeText(defaultSpelling(code));
}

/**
 * The job of the member of `set` that the tree spells `text`, or undefined when it has none; throws on an unknown set.
 * For letters the tree's own data or a reading holds (a CSV's role letter, a row's literal, a `codeText`), never for a
 * word's, which its inventory spells (`jobOfFormIn`).
 */
export function jobOfText(set: string, text: string): string | undefined {
  return jobOfFormIn(defaultFormInventory(), set, asSpelling(text));
}

/**
 * A `sense` or `rootEnding` member as `inventory` holds it, to be looked up there: its stem as written, then its ending
 * and any plural mark, which such a word moves with (`inventoryMovedBy`, moved-inventory.ts).
 */
export function heldSpelling(stem: string, ending: Code | undefined, inventory: FormInventory, plural = false): Spelling {
  const spelled = (code: Code): Spelling => {
    const { set, job } = namedBy(code);
    return formOfJob(inventory, set, job);
  };
  return asSpelling(`${stem}${ending === undefined ? "" : spelled(ending)}${plural ? formOfJob(inventory, "form.pluralMark", "plural") : ""}`);
}

const TABLE_BY_NAME: ReadonlyMap<string, FormTable> = new Map(FORM_TABLES.map((table) => [table.name, table]));

/** A `SET.JOB` reference as its set and job. */
const refParts = (ref: string): [string, string] => [ref.slice(0, ref.lastIndexOf(".")), ref.slice(ref.lastIndexOf(".") + 1)];

/** Whether a member's spelling is a letter of the alphabet, named by its job there. */
const namesLetter = (member: FormMember): boolean => "same" in member && refParts(member.same)[0] === "form.letter";

/**
 * Where a set's job takes its spelling from: the member it names (`same`) followed until a written form or a data set's
 * member, with the role letter a member that is the root and the ending of a closed word (`part`) leaves off it
 * (`start`), in `inventory`; the job itself, with none left off, when it is no reference. A reference to a letter (`form.letter`) is no root's: the alphabet spells the
 * roots, which no inventory moves, so a member that is one letter (the *open* vowel of the vowel series, the compound
 * seam) holds that spelling as its own.
 */
export type SpellingRoot = { set: string; job: string; start: string };

/** The spelling root of a set's job in `inventory` ({@link SpellingRoot}). */
export function spellingRoot(inventory: FormInventory, set: string, job: string): SpellingRoot {
  const member = TABLE_BY_NAME.get(set)?.members.find((m) => m.job === job);
  if (!member || !("same" in member) || namesLetter(member)) return { set, job, start: "" };
  if (member.part === undefined) return spellingRoot(inventory, ...refParts(member.same));
  const [closed, closedJob] = refParts(member.same);
  return { set: closed, job: closedJob, start: roleLetterOf(formOfJob(inventory, closed, closedJob), membersByJob(inventory, "form.roleLetter")).form };
}

/**
 * The inventory with a set's members moved: each form that is a key of `moves` takes its value as its spelling. A
 * member that names another set's member (`same`) moves its spelling root instead (`spellingRoot`, the role
 * letter left off it kept), so every set that names the same spelling moves with it; every form table member that names a
 * moved one, whole or in part (`part`), or is made of it (`parts`) takes the new spelling, since each table is resolved
 * again against the moved sets. A member made of parts that `moves` moves itself takes its own new spelling, and keeps it
 * through a later move of a part.
 * `also` moves other sets' members in the same pass, by set, before any table is resolved again, so a table that names a
 * closed word less its letter (`parser.LINKER_ENGLISH`) finds a moved letter on it. The data files' words made of a moved
 * part are not moved here: a trade moves them with `inventoryMovedBy` (moved-inventory.ts), which calls this.
 * Throws on a key that is no member of its set.
 */
export function movedFormInventory(
  inventory: FormInventory,
  set: string,
  moves: ReadonlyMap<Spelling, Spelling>,
  name: string,
  also: ReadonlyMap<string, ReadonlyMap<Spelling, Spelling>> = new Map(),
): FormInventory {
  // Each moved member's spelling root, with its new spelling, by the root's set.
  const movedJobs = new Map<string, Map<string, Spelling>>();
  for (const [movedSet, setMoves] of [[set, moves] as const, ...also]) {
    const forms = membersByJob(inventory, movedSet);
    const known = new Set(Object.values(forms));
    for (const from of setMoves.keys()) if (!known.has(from)) throw new Error(`inventory ${inventory.name}: ${from} is no member of ${movedSet}`);
    for (const [job, form] of Object.entries(forms)) {
      const to = setMoves.get(form);
      if (to === undefined) continue;
      const root = spellingRoot(inventory, movedSet, job);
      if (!movedJobs.has(root.set)) movedJobs.set(root.set, new Map());
      movedJobs.get(root.set)!.set(root.job, asSpelling(`${root.start}${to}`));
    }
  }
  const sets: Record<string, SetForms> = { ...inventory.sets };
  for (const [rootSet, jobs] of movedJobs) sets[rootSet] = { ...membersByJob(inventory, rootSet), ...Object.fromEntries(jobs) };
  const tableNames = new Set<string>(FORM_TABLES.map((table) => table.name));
  const data: Record<string, SetForms> = {};
  for (const [key, value] of Object.entries(sets)) if (!tableNames.has(key)) data[key] = value;
  // A table member written out takes the inventory's spelling of its job, so a move made earlier stays; a reference
  // stays a reference, unless it is a moved root and its spelling moves with it, or names a letter or parts an earlier
  // move took it off. Only the tables the inventory holds are resolved again.
  const spelled = (ref: string): string => formOfJob(inventory, ...refParts(ref));
  const offReference = (set: string, member: FormMember): boolean =>
    "parts" in member
      ? formOfJob(inventory, set, member.job) !== member.parts.map((part) => partForm(member, part, spelled)).join("")
      : "same" in member && namesLetter(member) && formOfJob(inventory, set, member.job) !== spelled(member.same);
  const held = FORM_TABLES.filter((table) => Object.hasOwn(sets, table.name));
  const tables = new Map(
    held.map((table): [string, FormTable] => {
      const members = table.members.map((member): FormMember => {
        const form = formOfJob({ name, sets }, table.name, member.job);
        if ("form" in member || movedJobs.get(table.name)?.has(member.job) || offReference(table.name, member)) return { job: member.job, form };
        return member;
      });
      return [table.name, { name: table.name, members }];
    }),
  );
  for (const table of tables.values()) sets[table.name] = asSetForms(formsByJob(table, data, tables));
  return { name, sets };
}
