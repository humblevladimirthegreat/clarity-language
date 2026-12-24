// The templates that write an agent summary's sentence from a row's structured fields (grammar-tables.md#rows): an
// `agentText` entry `{ anchor, template }` names one, and the row's own fields fill it, spelled through the form tables
// and the inventory. A template throws on a field it has no words for (`templateProblem` says which) and never says less
// than the field holds. No sentence here depends on a row's `summary`, `message` or another string written by hand.
//
// Pure, with no Node API: the caller gives the inventory.
import { invariant } from "../assert.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { memberSpelling } from "../forms/set-jobs.js";
import { HOSTED_KINDS, JOB_KINDS } from "./hosted-kinds.js";
import { roleSpellings, slotForms, type Inventory } from "./render.js";
import type { SayTemplate } from "./summary-text.js";
import type { ConstructionRow, Ending, GrammarFile, HostedJob, Slot, TemplateKind } from "./types.js";

type Fields = Pick<ConstructionRow, "slots" | "slotsList" | "seats" | "endings" | "hosted" | "count">;
/** What a template reads: the row's fields, the file's English for parser set members, and the inventory. */
export type TemplateInput = { row: Fields; file: Pick<GrammarFile, "memberEnglish">; inventory: Inventory };

const list = (items: readonly string[], word: "or" | "and"): string => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${word} ${items.at(-1)}`);

/** An ending as a summary writes it, with its fragment tag. */
const endingText = (e: Ending): string => `\`-${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", e, defaultFormInventory())}\`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.${e}}`; // default inventory: the page's spelling, which retie respells
const letterText = (role: NonNullable<Slot["roles"]>[number]): string => `\`/${roleSpellings([role])[0]}/\``;

/** The slot fields a template can put into words; any other is a condition it would leave unsaid. */
const NAMED_FIELDS = new Set(["roles", "set", "root"]);

/** The slots that name words of the inventory, or why they cannot be named. */
function wordSlots(row: Fields): Slot[] | string {
  if (!row.slots?.length) return "`slots`: the row names no word";
  for (const slot of row.slots) {
    if (!slot.set) return "a `set` on each slot";
    const extra = Object.keys(slot).find((k) => !NAMED_FIELDS.has(k));
    if (extra) return `words for the slot field \`${extra}\``;
  }
  return row.slots;
}

function words({ row, file, inventory }: TemplateInput): { form: string; english: string }[] {
  const slots = wordSlots(row);
  invariant(typeof slots !== "string", `a template needs ${slots as string}`);
  const seen = new Map<string, string>();
  for (const slot of slots)
    for (const { entries } of slotForms(slot, inventory, file.memberEnglish ?? [])) for (const e of entries) if (!seen.has(e.form)) seen.set(e.form, e.english);
  invariant(seen.size > 0, "a template's slots name no word of the inventory");
  return [...seen].map(([form, english]) => ({ form, english }));
}

/** The kinds of `/b/` no job of the word takes, in the words the rejection message uses, the kinds of thing as *a noun or a name*. */
function refusedKinds(jobs: readonly HostedJob[]): string[] {
  const taken = new Set(jobs.flatMap((j): readonly string[] => JOB_KINDS[j].kinds));
  const when = (["offset", "date"] as const).filter((k) => !taken.has(k)).map((k) => HOSTED_KINDS[k].english);
  return taken.has("thing") ? when : [HOSTED_KINDS.noun.english, HOSTED_KINDS.name.english, ...when];
}

/** Each template: the field it lacks on a row (`needs`), and the sentence it writes. */
const TEMPLATES: Record<TemplateKind, { needs: (row: Fields) => string | undefined; says: (input: TemplateInput) => string }> = {
  /** What a `/b/` right after the word may be. */
  hosted: {
    needs: (row) => {
      if (!row.hosted) return "`hosted`";
      if (row.hosted.some((h) => typeof h !== "string")) return "one list of jobs: its words differ in their jobs (`when`)";
      const slots = wordSlots(row);
      return typeof slots === "string" ? slots : undefined;
    },
    says: (input) => {
      const jobs = input.row.hosted as HostedJob[];
      const after = list(words(input).map((w) => `\`${w.form}\``), "or");
      const refused = refusedKinds(jobs);
      const allowed = jobs.length ? `Only ${list(jobs.map((j) => JOB_KINDS[j].english), "or")}` : "Nothing";
      return `${allowed} goes in \`/b/\` right after ${after}${refused.length ? `: ${list(refused, "or")} there = not a sentence` : ""}.`;
    },
  },
  /** The endings the row's word takes, or those it refuses. */
  endings: {
    needs: (row) => (row.endings?.length || (row.slots?.length === 1 && row.slots[0]!.endings?.length && Object.keys(row.slots[0]!).length === 1) ? undefined : "`endings`, alone on the row or on its one slot"),
    says: ({ row }) => {
      const endings = list((row.endings ?? row.slots![0]!.endings!).map(endingText), "or");
      return row.slotsList === "rejected" ? `Never ends in ${endings}.` : `Ends in ${endings}.`;
    },
  },
  /** The role letters the row's word takes, or those it refuses. */
  letters: {
    needs: (row) => (row.seats?.length || (row.slots?.length === 1 && row.slots[0]!.roles?.length && Object.keys(row.slots[0]!).length === 1) ? undefined : "`seats`, or `roles` alone on its one slot"),
    says: ({ row }) => {
      const letters = list((row.seats ?? row.slots![0]!.roles!).map(letterText), "or");
      return row.slotsList === "rejected" ? `Never goes under ${letters}.` : `Goes under ${letters}.`;
    },
  },
  /** The words of the row's sets, each with its English. */
  members: {
    needs: (row) => {
      const slots = wordSlots(row);
      return typeof slots === "string" ? slots : undefined;
    },
    says: (input) => {
      const named = words(input);
      const bare = named.find((w) => !w.english);
      invariant(!bare, `a \`members\` template needs English for \`${bare?.form}\``);
      return `${named.map((w) => `\`${w.form}\` = *${w.english}*`).join("; ")}.`;
    },
  },
  /** How many of the row's words one scope holds. */
  count: {
    needs: (row) => {
      if (!row.count) return "`count`";
      if (row.count.max !== 1 || row.count.min || row.count.key || row.count.when) return "a count of at most one, with no key and no condition";
      return row.count.slot.roles?.length && Object.keys(row.count.slot).length === 1 ? undefined : "a count of a role letter alone";
    },
    says: ({ row }) => `At most one ${list(row.count!.slot.roles!.map(letterText), "or")} word in a ${row.count!.scope}.`,
  },
};

/** What a template lacks on a row, as the missing field it names, or undefined where the row's fields fill it. */
export const templateProblem = (kind: TemplateKind, row: Fields): string | undefined => TEMPLATES[kind].needs(row);

/** The sentence a template writes from a row; throws where {@link templateProblem} names a missing field. */
export function templateText(kind: TemplateKind, input: TemplateInput): string {
  const lacks = templateProblem(kind, input.row);
  invariant(lacks === undefined, `the \`${kind}\` template needs ${lacks}`);
  return TEMPLATES[kind].says(input);
}

/** The writer of the files' template sentences over an inventory; throws on a file it was not given. */
export const templateSay = (files: readonly GrammarFile[], inventory: Inventory): SayTemplate => {
  const byName = new Map(files.map((f) => [f.file, f]));
  return ({ template, row, file, anchor, owner }) => {
    const held = byName.get(file);
    invariant(held, `${owner} in ${anchor}: no grammar file ${file}`);
    return templateText(template, { row, file: held, inventory });
  };
};
