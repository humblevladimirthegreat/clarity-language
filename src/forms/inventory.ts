/**
 * The spelling inventory the engines run on, and the lookups that name a closed form by its set and job
 * ([grammar tables § Inventories](../../docs/meta/grammar-tables.md#inventories)): the form of a set's job, the job of
 * a set's form, and a set's members by job, each throwing on a miss. Engine code asks these for a form and holds no
 * spelling of its own. An inventory rides on the classify tables (`ClassifyTables.inventory`), so each engine runs on
 * the one it is given; the default inventory is built when first asked, never at import. The site bundles the parser,
 * which reads this, so this module uses no Node API.
 */
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { FORM_TABLES, formsByJob } from "./tables.js";

/** A set's spelling by job: `closed.turn` → `{ command: "yol", … }`. */
export type SetForms = Readonly<Record<string, string>>;

/**
 * A spelling inventory: every spelling set's spelling by job, the data sets (`closed.*`, `overlay.*`) and the form
 * tables (`parser.*`, `form.*`), each table's references already resolved. `name` says which it is in a message.
 */
export type FormInventory = { readonly name: string; readonly sets: Readonly<Record<string, SetForms>> };

let defaultInventory: FormInventory | undefined;

/** The default inventory: the data files' spellings (`DATA_FORMS`) and every form table, built once, when first asked. */
export function defaultFormInventory(): FormInventory {
  if (defaultInventory) return defaultInventory;
  const sets: Record<string, SetForms> = { ...DATA_FORMS };
  for (const table of FORM_TABLES) sets[table.name] = formsByJob(table);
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
export function formOfJob(inventory: FormInventory, set: string, job: string): string {
  const forms = membersByJob(inventory, set);
  const form = Object.hasOwn(forms, job) ? forms[job] : undefined;
  if (form === undefined) throw new Error(`inventory ${inventory.name}: ${set} has no job ${job}`);
  return form;
}

/** The forms of a list of a set's jobs, in the list's order; throws on an unknown set or job. */
export function formsOfJobs(inventory: FormInventory, set: string, jobs: readonly string[]): string[] {
  return jobs.map((job) => formOfJob(inventory, set, job));
}

const JOB_BY_FORM = new WeakMap<FormInventory, Map<string, ReadonlyMap<string, string>>>();

/** A set's job by form, built once per inventory and set. */
function jobsByForm(inventory: FormInventory, set: string): ReadonlyMap<string, string> {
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
export function jobOfFormIn(inventory: FormInventory, set: string, form: string): string | undefined {
  return jobsByForm(inventory, set).get(form);
}

/** The job of a set's form; throws on an unknown set, or a form that is no member of it. */
export function jobOfForm(inventory: FormInventory, set: string, form: string): string {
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

/**
 * The inventory with a set's members moved: each form that is a key of `moves` takes its value as its spelling.
 * Throws on a key that is no member of the set.
 */
export function movedFormInventory(inventory: FormInventory, set: string, moves: ReadonlyMap<string, string>, name: string): FormInventory {
  const forms = membersByJob(inventory, set);
  const known = new Set(Object.values(forms));
  for (const from of moves.keys()) if (!known.has(from)) throw new Error(`inventory ${inventory.name}: ${from} is no member of ${set}`);
  const moved = Object.fromEntries(Object.entries(forms).map(([job, form]) => [job, moves.get(form) ?? form]));
  return { name, sets: { ...inventory.sets, [set]: moved } };
}
