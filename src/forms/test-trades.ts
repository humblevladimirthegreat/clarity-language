/**
 * For the tests that commit a trade to the tree (ending-trade.test.ts, vowel-trade.test.ts, series-trade.test.ts,
 * closed-trade.test.ts, hook-compound-trade.test.ts): what the commands after such a trade write, made in memory. A test
 * trades the form table first and calls this before it loads any module that reads one, so the inventory is loaded here
 * only once the tables are traded.
 */
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { GRAMMAR_SETS } from "../grammar/sets.generated.js";

/** The moves of a trade's parts, each spelling the trade moves to its new one: the vowels of the hooks, the join series, the word endings. */
type PartTrade = {
  readonly vowels?: Readonly<Record<string, string>>;
  readonly series?: Readonly<Record<string, string>>;
  readonly endings?: Readonly<Record<string, string>>;
};

/** The closed sets whose words are a hook. */
const HOOK_SETS: ReadonlySet<string> = new Set(["closed.discourseHook", "closed.pointBackHook"]);

/**
 * Commits the rest of a trade of parts, as `npm run retie-docs -- --forms` respells `data/closed-words.csv` and
 * `data/lexicon-overlays.csv` and `npm run grammar-sets -- --write` writes the sets: each closed word and overlay sense
 * form takes its ending's new spelling, one that is vowels and an ending, after a role letter or none, its vowels' too
 * (a hook's from `vowels`, a join series' from `series`), and each spelling set of `GRAMMAR_SETS` its members' new
 * spellings. Gives lexicon-overlays.csv respelled so ({@link overlaysAsCommitted}).
 */
export async function commitPartTrade({ vowels = {}, series = {}, endings = {} }: PartTrade): Promise<(csv: string) => string> {
  for (const [set, byJob] of Object.entries(DATA_FORMS)) {
    const forms = byJob as unknown as Record<string, string>;
    const stems = HOOK_SETS.has(set) ? vowels : series;
    for (const [job, form] of Object.entries(forms)) {
      const parts = /^(.*[aeou])([lmnr])(x?)$/.exec(form); // form: a test trades the letters the tree starts with, before any table is read
      if (!parts) throw new Error(`${set}.${job}: ${form} is no stem and ending`);
      const [, front, bare] = /^(th|[bdghvwxyz])?([aeou]+)$/.exec(parts[1]!) ?? [];
      const stem = bare === undefined ? parts[1]! : `${front ?? ""}${stems[bare] ?? bare}`;
      forms[job] = `${stem}${endings[parts[2]!] ?? parts[2]!}${parts[3]!}`;
    }
  }
  const inventories = await import("./inventory.js");
  const lists = await import("./job-lists.js");
  const inventory = inventories.defaultFormInventory(); // default inventory: the trade is committed, so the default is the traded one
  for (const [set, entry] of Object.entries(GRAMMAR_SETS)) {
    const listed = lists.isJobList(set) ? lists.listGroups(set) : undefined;
    if (!listed && !Object.hasOwn(inventory.sets, set)) continue;
    const spelled: string[] = listed ? listed.flatMap((group) => inventories.formsOfJobs(inventory, group.set, group.jobs)) : Object.values(inventories.membersByJob(inventory, set));
    const members = entry.members as unknown as string[];
    members.splice(0, members.length, ...[...new Set<string>(spelled)].sort());
  }
  return overlaysAsCommitted;
}

/** lexicon-overlays.csv with each row's sense form (its first column) spelled as `DATA_FORMS` spells its job (its last), once a trade is made there. */
export function overlaysAsCommitted(csv: string): string {
  const sets: Readonly<Record<string, Readonly<Record<string, string>>>> = DATA_FORMS;
  const [header, ...rows] = csv.split("\n");
  if (!header?.startsWith("sense_form,pos,emoji,kind,") || !header.trimEnd().endsWith(",job")) throw new Error(`lexicon-overlays.csv has the columns ${header}`);
  const spelled = rows.map((line) => {
    if (line.trim() === "") return line;
    const kind = line.split(",")[3]!.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
    const job = line.slice(line.lastIndexOf(",") + 1).trim();
    const form = sets[`overlay.${kind}`]?.[job];
    if (form === undefined) throw new Error(`lexicon-overlays.csv: overlay.${kind} has no job ${job}: ${line}`);
    return `${form}${line.slice(line.indexOf(","))}`;
  });
  return [header, ...spelled].join("\n");
}
