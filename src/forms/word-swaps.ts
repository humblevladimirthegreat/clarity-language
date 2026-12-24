/**
 * A sentence with one word taken away, or a closed word swapped in its place, for the word test (docs/meta/solver.md#word-test): each
 * other member of its set, its role letter kept. A join word changes one part at a time: its series, its ending, or its
 * hook, which is put in, changed or taken out.
 */
import type { SetName } from "../grammar/sets.generated.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { replacePositionCore } from "../find/rewrite.js";
import type { LexWord } from "../parse/types.js";
import { posPrefix, writtenHookForm } from "../parse/written-forms.js";
import { CODE_TABLE } from "./code-table.js";
import { HOOK_MEMBER_SETS } from "./hook-members.js";
import { type FormInventory, membersByJob } from "./inventory.js";
import { firstMemberKey, memberSpelling } from "./set-jobs.js";
import type { Spelling } from "./spelling.js";
import { overlaySetOf } from "./word-codes.js";

/** A set's spellings in the inventory, each once. */
const spellings = (inventory: FormInventory, set: SetName): Spelling[] => [...new Set(Object.values(membersByJob(inventory, set)))];

/** The sets of the code table whose members spell `part` of a word. */
const setsSpelling = (part: "hook" | "word"): SetName[] => CODE_TABLE.filter((row) => row.part === part).map((row) => row.set as SetName);

/** The hooks of every hook set the inventory spells, each once. */
const hookForms = (inventory: FormInventory): Spelling[] => [...new Set(setsSpelling("hook").flatMap((set) => spellings(inventory, set)))];

/** A join word's spellings with one part changed; none for a word its parts do not spell back (a writing mark). */
function joinSwaps(word: LexWord, inventory: FormInventory): string[] {
  if (word.family.kind !== "joinMarker" || word.ending === undefined) return [];
  const { series, hook: members } = word.family;
  const concrete = memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete, inventory);
  const hookKey = members && firstMemberKey(HOOK_MEMBER_SETS, members);
  const own = {
    hook: members && hookKey && writtenHookForm(memberSpelling(HOOK_MEMBER_SETS[hookKey], members[hookKey]!, inventory), concrete),
    series: memberSpelling("parser.JOIN_SERIES", series, inventory) as string,
    ending: memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", word.ending, inventory) as string,
  };
  const written = (parts: { hook?: string | undefined; series: string; ending: string }): string =>
    `${posPrefix(word)}${parts.hook === undefined ? "" : `${parts.hook}x`}${parts.series}${parts.ending}${word.plural ? "x" : ""}`;
  if (written(own) !== word.raw) return [];
  return [
    ...spellings(inventory, "parser.JOIN_SERIES").map((form) => written({ ...own, series: form })),
    ...spellings(inventory, "parser.WORD_ENDING_CONSTRUCTIONS").map((form) => written({ ...own, ending: form })),
    ...hookForms(inventory).map((form) => written({ ...own, hook: writtenHookForm(form, concrete) })),
    written({ ...own, hook: undefined }),
  ];
}

/** The other members of the set a word is a whole member of (an act word, a pronoun, an overlay sense), its front kept; undefined when it is in none. */
function memberSwaps(word: LexWord, inventory: FormInventory): string[] | undefined {
  const act = setsSpelling("word").map((set) => spellings(inventory, set)).find((forms) => forms.some((form) => form === word.raw));
  if (act) return act;
  const set = word.overlay ? overlaySetOf(word.overlay.kind) : word.pronoun === undefined ? undefined : "closed.pronoun";
  if (set === undefined) return undefined;
  const front = posPrefix(word);
  const members: string[] = spellings(inventory, set).map((form) => `${front}${form}`);
  return members.includes(word.raw) ? members : [];
}

/** Every spelling a word is swapped for; none for an open word. */
function wordSwaps(word: LexWord, inventory: FormInventory): string[] {
  const forms: readonly string[] = word.family.kind === "hook" ? hookForms(inventory) : (memberSwaps(word, inventory) ?? joinSwaps(word, inventory));
  return [...new Set(forms)].filter((form) => form !== word.raw);
}

/** A sentence with one word changed: the text, the change, and what was done as a message says it (`zal swapped for zar`). */
export type WordEdit = { text: string; change: "removal" | "swap"; said: string };

/** The sentence with the word at `position` taken away, then with each of its swaps, its punctuation kept; none that is empty or no different. */
export function wordEdits(text: string, { word, position }: { word: LexWord; position: number }, inventory: FormInventory): WordEdit[] {
  const edits = [{ to: "", change: "removal" as const, said: `${word.raw} taken away` }, ...wordSwaps(word, inventory).map((to) => ({ to, change: "swap" as const, said: `${word.raw} swapped for ${to}` }))];
  return edits.flatMap(({ to, change, said }) => {
    const edited = replacePositionCore(text, position, word.raw, to)?.replace(/\s+(?=[.,!?])/g, "").replace(/\s+/g, " ").trim();
    return edited && edited !== text ? [{ text: edited, change, said }] : [];
  });
}
