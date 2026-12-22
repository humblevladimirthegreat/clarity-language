/**
 * A form table's members as the word grammar writes them (docs/meta/grammar-tables.md#word-grammar): their spellings in
 * an inventory, longest first, and the value each alternative returns. The generated blocks (word-blocks.ts) and the
 * generated shape rules (word-shape-rules.ts) both write a set's members with these, so the two write them alike.
 */
import { type FormInventory, membersByJob, formOfJob, codeOfJob, codeText } from "../forms/inventory.js";

/** What a generated alternative returns for its member: its letters as the tree spells it, whatever the inventory writes (`codeText`), or its job. */
export type Returns = "text" | "job";

/** The jobs of a table, in its order, or those named. */
export function jobsOf(inventory: FormInventory, table: string, jobs?: readonly string[]): readonly string[] {
  return jobs ?? Object.keys(membersByJob(inventory, table));
}

/** The value a member's alternative returns. */
export function returned(table: string, job: string, returns: Returns): string {
  return returns === "job" ? job : codeText(codeOfJob(table, job));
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
