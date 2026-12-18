/**
 * The generated blocks of the word grammar (`src/parse/word.peggy`; docs/meta/grammar-tables.md#word-grammar): each
 * rule or preamble table that lists spellings, written from the form tables of an inventory. A rule's alternatives are
 * its members' spellings in the inventory, longest first, and each returns its job's code, the default spelling, so the
 * grammar's actions and every engine after them read the same value under any inventory. The structural rules around
 * the blocks are hand-written and name no spelling. `npm run grammar-sets` writes the default inventory's blocks into
 * the file; `wordGrammarFor` (word-grammar.ts) fills them for another in memory. The site bundles the parser, so this
 * module uses no Node API.
 */
import { defaultFormInventory, formOfJob, membersByJob, type FormInventory } from "../forms/inventory.js";
import { HOOK_CODE_SETS } from "./word-codes.js";

/** What a generated alternative returns for its member: the job's code (the default spelling), the job, or a value by job. */
type Returns = "code" | "job" | { readonly codeOf: string } | { readonly byJob: Readonly<Record<string, string>> };

/** One generated block: a rule of the grammar, or a constant of its preamble, written from an inventory. */
type WordBlock = { readonly name: string; readonly render: (inventory: FormInventory) => string };

/** The digit each digit syllable's job stands for. */
const DIGIT_BY_JOB: Readonly<Record<string, string>> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9",
};

/** The jobs of a table, in its order, or those named. */
function jobsOf(inventory: FormInventory, table: string, jobs?: readonly string[]): readonly string[] {
  return jobs ?? Object.keys(membersByJob(inventory, table));
}

/** The value a member's alternative returns. */
function returned(table: string, job: string, returns: Returns): string {
  if (returns === "code") return formOfJob(defaultFormInventory(), table, job);
  if (returns === "job") return job;
  if ("codeOf" in returns) return formOfJob(defaultFormInventory(), returns.codeOf, job);
  const value = Object.hasOwn(returns.byJob, job) ? returns.byJob[job] : undefined;
  if (value === undefined) throw new Error(`word grammar: no value for ${table}.${job}`);
  return value;
}

/** The members `{ spelling, job }` of a table in the inventory, longest spelling first, the table's order kept within a length. */
function longestFirst(inventory: FormInventory, table: string, jobs?: readonly string[]): { spelling: string; job: string }[] {
  const members = jobsOf(inventory, table, jobs).map((job) => ({ spelling: formOfJob(inventory, table, job), job }));
  const spellings = new Set<string>();
  for (const { spelling, job } of members) {
    if (spellings.has(spelling)) throw new Error(`word grammar: ${table} spells two jobs as ${spelling} (${job})`);
    spellings.add(spelling);
  }
  return members.map((m, at) => ({ ...m, at })).sort((a, b) => b.spelling.length - a.spelling.length || a.at - b.at);
}

/** A rule whose alternatives are a table's members (or the jobs named), longest first, each returning its value. */
function rule(name: string, table: string, jobs?: readonly string[], returns: Returns = "code"): WordBlock {
  return {
    name,
    render: (inventory) => {
      const alternatives = longestFirst(inventory, table, jobs).map(
        ({ spelling, job }) => `${JSON.stringify(spelling)} { return ${JSON.stringify(returned(table, job, returns))}; }`,
      );
      return `${name}\n  = ${alternatives.join("\n  / ")}\n`;
    },
  };
}

const ROLE = "form.roleLetter";
const ENDING = "parser.WORD_ENDING_CONSTRUCTIONS";
const LETTER = "form.letter";
const MARK = "form.wordMark";
const NUMBER = "form.numberWord";
const MARKER = "form.numberMarker";
const VOWELS = ["openVowel", "frontVowel", "backVowel", "closeVowel"] as const;
const ONSETS = [
  "glottalFricative", "labialGlide", "alveolarStop", "palatalGlide", "labialStop", "velarStop", "alveolarFricative",
  "labialNasal", "alveolarNasal", "labiodentalFricative", "lateral", "approximant",
] as const;

/** Every block of the word grammar, by the name its markers give. */
export const WORD_BLOCKS: readonly WordBlock[] = [
  {
    // The hooks a hook compound may end in, each spelling to its code, longest first: the split tries each in turn.
    name: "EXTRA_NOUN_HOOKS",
    render: (inventory) => {
      const hooks = longestFirst(inventory, "parser.EXTRA_NOUN_HOOKS").map(
        ({ spelling, job }) => `${JSON.stringify(spelling)}: ${JSON.stringify(returned("parser.EXTRA_NOUN_HOOKS", job, "code"))}`,
      );
      return `  const EXTRA_NOUN_HOOKS = { ${hooks.join(", ")} };\n`;
    },
  },
  {
    // A hooked join's hook before the seam, each written form to its code, longest first: every hook the hook sets
    // hold whose code or spelling ends in -l, -m or -r, an -l spelling written without its l (hooked-joins.md#hooked-joins),
    // so a named hook an inventory spells on -l reads as its code, which no join takes. A hook no set holds falls
    // through to the composed rule after the block.
    name: "HookedJoinHook",
    render: (inventory) => {
      const hooks = new Map<string, string>();
      for (const table of HOOK_CODE_SETS) {
        for (const { spelling, job } of longestFirst(inventory, table)) {
          const code = returned(table, job, "code");
          if (!/[lmr]$/.test(code) && !/[lmr]$/.test(spelling)) continue;
          const written = spelling.endsWith("l") ? spelling.slice(0, -1) : spelling;
          const was = hooks.get(written);
          if (was !== undefined && was !== code) throw new Error(`word grammar: the hooks ${was} and ${code} are both written ${written}`);
          hooks.set(written, code);
        }
      }
      const alternatives = [...hooks].map(([written, code], at) => ({ written, code, at }))
        .sort((a, b) => b.written.length - a.written.length || a.at - b.at)
        .map(({ written, code }) => `${JSON.stringify(written)} { return ${JSON.stringify(code)}; }`);
      return `GeneratedHookedJoinHook\n  = ${alternatives.join("\n  / ")}\n`;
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
  rule("Pos", ROLE),
  rule("AdjectivePos", ROLE, ["adjective"]),
  rule("ExtraNounPos", ROLE, ["extraNoun"]),
  rule("AdverbPos", ROLE, ["adverb"]),
  rule("RolePart", ROLE, ["stance", "subject", "object", "extraNoun", "adverb", "adjective", "act", "nextDescriber", "joiner", "verb"]),
  rule("RoleCompoundPart", ROLE, ["stance", "subject", "object", "extraNoun", "adverb", "adjective", "act", "nextDescriber", "joiner"]),
  rule("SayPart", ROLE, ["subject", "object", "extraNoun", "verb"]),
  rule("HostedMark", MARK, ["hosted"]),
  rule("RoleMarker", MARK, ["roleMarker"]),
  rule("CompoundSeam", MARK, ["compoundSeam"]),
  rule("ReachSeam", MARK, ["reachSeam"]),
  rule("ApproximateSeam", MARK, ["approximateSeam"]),
  rule("PluralMark", "form.pluralMark"),
  rule("Ending", ENDING, ["standInLocked", "standInOpen", "standInNamed", "concrete", "abstract", "named", "resume"]),
  rule("NumericEnding", ENDING, ["concrete", "abstract", "named", "resume"]),
  rule("HookEnding", ENDING, ["concrete", "abstract", "named", "resume"]),
  rule("PointerEnding", ENDING, ["resume", "concrete", "abstract"]),
  rule("SayEnding", ENDING, ["concrete", "abstract", "resume"]),
  rule("HookedJoinEnding", ENDING, ["concrete", "abstract", "resume"]),
  rule("HookedJoinHookEnding", ENDING, ["abstract", "resume"]),
  rule("HookZoneEnding", ENDING, ["abstract"]),
  rule("Horizon", ENDING, ["concrete", "abstract", "resume"]),
  rule("NameInstanceEnding", ENDING, ["nameInstance"]),
  rule("StandInBackEnding", ENDING, ["standInBack"]),
  rule("StandInCoda", ENDING, ["standInLocked", "standInOpen", "standInNamed", "standInBack"]),
  rule("StandInSeries", "parser.STAND_IN_CONSTRUCTIONS"),
  rule("JoinSeries", "parser.JOIN_SERIES"),
  rule("SeriesVowels", "form.vowelSeries"),
  rule("Vowel", LETTER, VOWELS),
  rule("BackVowel", LETTER, ["backVowel"]),
  rule("Onset", LETTER, ONSETS),
  rule("CodeLetter", LETTER, ["dentalFricative", "labialStop", "alveolarStop", "velarStop", "glottalFricative", "alveolarFricative", "labiodentalFricative", "approximant", "lateral", "alveolarNasal", "labialNasal", "labialGlide", "palatalGlide", "closeVowel", "openVowel", "backVowel", "frontVowel"]),
  rule("LetterName", "form.letterName", undefined, { codeOf: LETTER }),
  rule("SpeechDigitSyllable", "form.digit", undefined, { byJob: DIGIT_BY_JOB }),
  rule("DigitZeroOrOne", "form.digit", ["zero", "one"], { byJob: DIGIT_BY_JOB }),
  rule("SpeechMarker", MARKER, undefined, "job"),
  rule("LabelMarker", MARKER, ["label"]),
  rule("StackedMarker", MARKER, ["errorBound", "labelRank"]),
  rule("ExponentSign", NUMBER, ["exponentUp", "exponentDown"]),
  rule("ExponentEnd", NUMBER, ["exponentEnd"]),
  rule("DecimalPoint", NUMBER, ["decimalPoint"]),
  rule("SpeechPercent", NUMBER, ["percentagePoints", "percent"]),
  rule("GroupSeparator", NUMBER, ["groupSeparator"]),
];

const BLOCK_BY_NAME = new Map(WORD_BLOCKS.map((block) => [block.name, block]));
const OPEN = /^[ \t]*\/\/ generated: forms (\S+)$/;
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
      if (open) throw new Error(`word grammar: line ${at + 1}: block ${opened[1]} opens inside block ${open.name}`);
      if (!BLOCK_BY_NAME.has(opened[1]!)) throw new Error(`word grammar: line ${at + 1}: no generated block ${opened[1]}`);
      open = { name: opened[1]!, line: at };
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
  const base = defaultFormInventory();
  if (inventory === base) return true;
  defaultBlocksText ??= wordBlocksText(base);
  return wordBlocksText(inventory) === defaultBlocksText;
}
