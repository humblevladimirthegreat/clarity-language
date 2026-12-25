/**
 * The generated blocks of the word grammar (`src/forms/word.peggy`; docs/meta/grammar-tables.md#word-grammar): each
 * rule or preamble table that lists spellings, written from the form tables of an inventory. A rule's alternatives are
 * its members' spellings in the inventory, longest first, and each returns its member's text, the tree's spelling
 * (`codeText`), so the grammar's actions read the same value under any inventory and `parseWord` (word.ts) finds each
 * member's job by it. One block, between
 * `// generated: shapes` and `// /generated`, holds the rules generated from the shape rows (word-shape-rules.ts); the
 * structural rules around the blocks are hand-written and name no spelling. `npm run grammar-sets` writes the default
 * inventory's blocks into the file; `wordGrammarFor` (word-grammar.ts) fills them for another in memory. The site
 * bundles the parser, so this module uses no Node API.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import { writtenHookForm } from "../parse/written-forms.js";
import { hookSpellingParts } from "./hook-members.js";
import { defaultFormInventory, formOfJob, type FormInventory } from "./inventory.js";
import { membersIn, memberSpelling } from "./set-jobs.js";
import { asSpelling } from "./spelling.js";
import { codeSets, JOINED_HOOK_ENDINGS } from "./word-codes.js";
import { longestFirst, returned } from "./word-members.js";
import { renderShapeRules } from "./word-shape-rules.js";

/** One generated block: a rule of the grammar, or a constant of its preamble, written from an inventory. */
type WordBlock = { readonly name: string; readonly render: (inventory: FormInventory) => string };

/** A rule whose alternatives are a table's members (or the jobs named), longest first, each returning its text. */
function rule(name: string, table: string, jobs?: readonly string[]): WordBlock {
  return {
    name,
    render: (inventory) => {
      const alternatives = longestFirst(inventory, table, jobs).map(
        ({ spelling, job }) => `${JSON.stringify(spelling)} { return ${JSON.stringify(returned(table, job, "text"))}; }`,
      );
      return `${name}\n  = ${alternatives.join("\n  / ")}\n`;
    },
  };
}

const LETTER = "form.letter";
const VOWELS = ["openVowel", "frontVowel", "backVowel", "closeVowel"] as const;
const ONSETS = [
  "glottalFricative", "labialGlide", "alveolarStop", "palatalGlide", "labialStop", "velarStop", "alveolarFricative",
  "labialNasal", "alveolarNasal", "labiodentalFricative", "lateral", "approximant",
] as const;

/** The block of the rules generated from the shape rows. */
const SHAPES = "shapes";

/** Every block of the word grammar, by the name its markers give. */
export const WORD_BLOCKS: readonly WordBlock[] = [
  // The rules generated from the shape rows, each set part written from the inventory.
  { name: SHAPES, render: (inventory) => renderShapeRules(inventory) },
  {
    // The hooks a hook compound may end in, each spelling to its text, longest first: the split tries each in turn.
    name: "EXTRA_NOUN_HOOKS",
    render: (inventory) => {
      const hooks = longestFirst(inventory, "parser.HOOK_EXTRA_NOUN", membersIn("parser.EXTRA_NOUN_HOOKS", "parser.HOOK_EXTRA_NOUN")).map(
        ({ spelling, job }) => `${JSON.stringify(spelling)}: ${JSON.stringify(returned("parser.HOOK_EXTRA_NOUN", job, "text"))}`,
      );
      return `  const EXTRA_NOUN_HOOKS = { ${hooks.join(", ")} };\n`;
    },
  },
  {
    // A hooked join's hook before the seam, each written form to its text, longest first: every hook the hook sets
    // hold whose ending, as the tree or the inventory spells the hook, is one a hooked join's hook takes
    // (JOINED_HOOK_ENDINGS), the seam standing for the concrete one (hooked-joins.md#hooked-joins), so a named hook an
    // inventory spells as the concrete one reads as its text, which no join takes. Two sets that spell one hook alike may
    // give it two texts, while the tree has moved one of the sets only: the first is written, since the word's members
    // are read by its spelling (`readHookMembers`, word.ts). A hook no set holds falls through to the composed rule after
    // the block.
    name: "HookedJoinHook",
    render: (inventory) => {
      const hooks = new Map<string, { spelling: string; text: string }>();
      const concrete = memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete, inventory);
      for (const table of codeSets("hook")) {
        for (const { spelling, job } of longestFirst(inventory, table)) {
          const text = returned(table, job, "text");
          // default inventory: the text is the tree's spelling of the hook
          const endings = [hookSpellingParts(asSpelling(text), defaultFormInventory()).ending, hookSpellingParts(asSpelling(spelling), inventory).ending];
          if (!endings.some((ending) => JOINED_HOOK_ENDINGS.has(ending))) continue;
          const written = writtenHookForm(spelling, concrete);
          const was = hooks.get(written);
          if (was !== undefined && was.spelling !== spelling) throw new Error(`word grammar: the hooks ${was.spelling} and ${spelling} are both written ${written}`);
          if (was === undefined) hooks.set(written, { spelling, text });
        }
      }
      const alternatives = [...hooks].map(([written, { text }], at) => ({ written, text, at }))
        .sort((a, b) => b.written.length - a.written.length || a.at - b.at)
        .map(({ written, text }) => `${JSON.stringify(written)} { return ${JSON.stringify(text)}; }`);
      return `GeneratedHookedJoinHook\n  = ${alternatives.join("\n  / ")}\n`;
    },
  },
  {
    // Each word ending's job by its text, and by its spelling, for the hand-written helpers that read an ending off a
    // last letter (a hook's form, as text; a hook compound's citation, as written): a word's ending is its job
    // (grammar-tables.md#code-table).
    name: "ENDING_JOBS",
    render: (inventory) => {
      const members = longestFirst(inventory, "parser.WORD_ENDING_CONSTRUCTIONS");
      const byText = members.map(({ job }) => `${JSON.stringify(returned("parser.WORD_ENDING_CONSTRUCTIONS", job, "text"))}: ${JSON.stringify(job)}`);
      const bySpelling = members.map(({ spelling, job }) => `${JSON.stringify(spelling)}: ${JSON.stringify(job)}`);
      return `  const ENDING_JOBS = { ${byText.join(", ")} };\n  const ENDING_JOBS_SPELLED = { ${bySpelling.join(", ")} };\n`;
    },
  },
  {
    // Each role's job by its text, for the hand-written test of a body by the word's role (`bodyPosOk`): a word's role is
    // its job (grammar-tables.md#code-table).
    name: "ROLE_JOBS",
    render: (inventory) => {
      const byText = longestFirst(inventory, "form.roleLetter").map(({ job }) => `${JSON.stringify(returned("form.roleLetter", job, "text"))}: ${JSON.stringify(job)}`);
      return `  const ROLE_JOBS = { ${byText.join(", ")} };\n`;
    },
  },
  {
    // The letters a root is made of: its vowels and its onsets.
    name: "ROOT_LETTERS",
    render: (inventory) => {
      const vowels = VOWELS.map((job) => formOfJob(inventory, LETTER, job)).join("");
      const onsets = ONSETS.map((job) => formOfJob(inventory, LETTER, job)).join("");
      return `  const ROOT_VOWELS = ${JSON.stringify(vowels)};\n  const ROOT_CONS = ${JSON.stringify(onsets)};\n`;
    },
  },
  // The letters a hook compound's citation reads (`HookCompoundCite`): the number body's sets are parts of its rows.
  rule("Vowel", LETTER, VOWELS),
  rule("Onset", LETTER, ONSETS),
];

const BLOCK_BY_NAME = new Map(WORD_BLOCKS.map((block) => [block.name, block]));
// A block's open marker: `// generated: forms <Name>`, or `// generated: shapes` for the shape rules.
const OPEN = /^[ \t]*\/\/ generated: (?:forms (\S+)|(shapes))$/;
const CLOSE = /^[ \t]*\/\/ \/generated$/;

/** A generated block's place in the grammar text: its name and the lines between its markers. */
export type BlockSpan = { name: string; open: number; close: number };

/** The generated blocks of a grammar text, by their markers; throws on a marker with no partner or no known block, or a block twice. */
export function blockSpans(text: string): BlockSpan[] {
  const lines = text.split("\n");
  const spans: BlockSpan[] = [];
  let open: { name: string; line: number } | undefined;
  lines.forEach((line, at) => {
    const opened = OPEN.exec(line);
    if (opened) {
      const name = opened[1] ?? opened[2]!;
      if (open) throw new Error(`word grammar: line ${at + 1}: block ${name} opens inside block ${open.name}`);
      if (!BLOCK_BY_NAME.has(name)) throw new Error(`word grammar: line ${at + 1}: no generated block ${name}`);
      open = { name, line: at };
    } else if (CLOSE.test(line)) {
      if (!open) throw new Error(`word grammar: line ${at + 1}: a block's close with no open`);
      spans.push({ name: open.name, open: open.line, close: at });
      open = undefined;
    }
  });
  if (open) throw new Error(`word grammar: block ${open.name} is never closed`);
  const seen = new Set<string>();
  for (const { name } of spans) {
    if (seen.has(name)) throw new Error(`word grammar: block ${name} is written twice`);
    seen.add(name);
  }
  for (const { name } of WORD_BLOCKS) if (!seen.has(name)) throw new Error(`word grammar: block ${name} has no markers`);
  return spans;
}

/** The grammar text with every generated block written from `inventory`; the text outside the blocks is kept. */
export function fillWordGrammar(text: string, inventory: FormInventory): string {
  const lines = text.split("\n");
  const out: string[] = [];
  let from = 0;
  for (const { name, open, close } of blockSpans(text)) {
    out.push(...lines.slice(from, open + 1));
    out.push(...BLOCK_BY_NAME.get(name)!.render(inventory).replace(/\n$/, "").split("\n"));
    from = close;
  }
  out.push(...lines.slice(from));
  return out.join("\n");
}

/** Every generated block written from `inventory`, in `WORD_BLOCKS` order: the part of the word grammar an inventory sets. */
export function wordBlocksText(inventory: FormInventory): string {
  return WORD_BLOCKS.map((block) => block.render(inventory)).join("\n");
}

let defaultBlocksText: string | undefined;

/** True when `inventory` writes every generated block as the default inventory does, so the generated parser reads its words. */
export function spellsWordsAsDefault(inventory: FormInventory): boolean {
  // default inventory: the generated parser is built for the default
  const base = defaultFormInventory();
  if (inventory === base) return true;
  defaultBlocksText ??= wordBlocksText(base);
  return wordBlocksText(inventory) === defaultBlocksText;
}
