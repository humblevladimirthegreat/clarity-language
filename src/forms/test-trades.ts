/**
 * For the tests that commit a trade to the tree (ending-trade.test.ts, vowel-trade.test.ts, hook-compound-trade.test.ts):
 * what the commands after such a trade write, made in memory. A test trades the form table first and calls this before it
 * loads any module that reads one, so the inventory is loaded here only once the tables are traded.
 */
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { GRAMMAR_SETS } from "../grammar/sets.generated.js";

/** The moves of a trade's parts, each spelling the trade moves to its new one: the vowels of the series, the word endings. */
type PartTrade = { readonly vowels?: Readonly<Record<string, string>>; readonly endings?: Readonly<Record<string, string>> };

/**
 * Commits the rest of a trade of a hook's parts: each closed hook takes its column's vowels and its ending
 * (hooks.md#extra-noun), as `npm run retie-docs -- --forms` respells `data/closed-words.csv`, and each spelling set of
 * `GRAMMAR_SETS` its members' new spellings, as `npm run grammar-sets -- --write` writes them.
 */
export async function commitPartTrade({ vowels = {}, endings = {} }: PartTrade): Promise<void> {
  for (const set of ["closed.discourseHook", "closed.pointBackHook"] as const) {
    const forms = DATA_FORMS[set] as unknown as Record<string, string>;
    for (const [job, form] of Object.entries(forms)) {
      const parts = /^([aeou]+)([lmnr])$/.exec(form);
      if (!parts) throw new Error(`${set}.${job}: ${form} is no vowels and an ending`);
      forms[job] = (vowels[parts[1]!] ?? parts[1]!) + (endings[parts[2]!] ?? parts[2]!);
    }
  }
  const inventories = await import("./inventory.js");
  const inventory = inventories.defaultFormInventory(); // default inventory: the trade is committed, so the default is the traded one
  for (const [set, entry] of Object.entries(GRAMMAR_SETS)) {
    if (!Object.hasOwn(inventory.sets, set)) continue;
    const members = entry.members as unknown as string[];
    members.splice(0, members.length, ...[...new Set<string>(Object.values(inventories.membersByJob(inventory, set)))].sort());
  }
}
