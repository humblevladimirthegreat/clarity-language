/**
 * A form table's members as the word grammar writes them (docs/meta/grammar-tables.md#word-grammar): their spellings in
 * an inventory, longest first, and the value each alternative returns. The generated blocks (word-blocks.ts) and the
 * generated shape rules (word-shape-rules.ts) both write a set's members with these, so the two write them alike.
 */
import { type FormInventory, membersByJob, formOfJob, defaultFormInventory } from "../forms/inventory.js";

/** What a generated alternative returns for its member: the job's code (the default spelling), the job, or a value by job. */
export type Returns = "code" | "job" | { readonly codeOf: string } | { readonly byJob: Readonly<Record<string, string>> };

/** The jobs of a table, in its order, or those named. */
export function jobsOf(inventory: FormInventory, table: string, jobs?: readonly string[]): readonly string[] {
  return jobs ?? Object.keys(membersByJob(inventory, table));
}

/** The value a member's alternative returns. */
export function returned(table: string, job: string, returns: Returns): string {
  if (returns === "code") return formOfJob(defaultFormInventory(), table, job);
  if (returns === "job") return job;
  if ("codeOf" in returns) return formOfJob(defaultFormInventory(), returns.codeOf, job);
  const value = Object.hasOwn(returns.byJob, job) ? returns.byJob[job] : undefined;
  if (value === undefined) throw new Error(`word grammar: no value for ${table}.${job}`);
  return value;
}

/** The members `{ spelling, job }` of a table in the inventory, longest spelling first, the table's order kept within a length. */
export function longestFirst(inventory: FormInventory, table: string, jobs?: readonly string[]): { spelling: string; job: string }[] {
  const members = jobsOf(inventory, table, jobs).map((job) => ({ spelling: formOfJob(inventory, table, job), job }));
  const spellings = new Set<string>();
  for (const { spelling, job } of members) {
    if (spellings.has(spelling)) throw new Error(`word grammar: ${table} spells two jobs as ${spelling} (${job})`);
    spellings.add(spelling);
  }
  return members.map((m, at) => ({ ...m, at })).sort((a, b) => b.spelling.length - a.spelling.length || a.at - b.at);
}
