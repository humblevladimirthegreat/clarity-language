/**
 * The boundary under a trade of every set (docs/meta/grammar-tables.md#boundary-test): each spelling set of the grammar
 * trades its members' spellings as the forms drill trades them (`tradedTables`), and under that inventory every member
 * of every set reads to its code, every code spells its member, and no code equals a spelling. Then each word of a
 * sample that spells every member, and that reaches every rule of the word grammar, is written by the boundary's one
 * spelling step (`spellBuilt`) and read back by the traded word parser and `classify`, and reads to the jobs its
 * untraded spelling reads to. The engines past the boundary see jobs alone, so no engine runs here; the drill
 * (`npm run forms -- --drill`) runs them all over the docs' examples.
 *
 * What it cannot see is a member spelled whole that is made of another set's parts, which is written two ways once
 * those parts trade (docs/meta/grammar-tables.md#boundary-test).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_SETS } from "../grammar/sets.generated.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { grammar as SHAPES } from "../grammar/shape-rows.js";
import { classify, overlaySpelling, SAME_ROLE_POS } from "../parse/classify.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isTreeRoot, loadDefaultTables } from "../parse/default-tables.js";
import { drawShapeRows } from "../parse/shape-draw.js";
import { tryParseWord } from "../parse/try-parse.js";
import { writtenHookForm } from "../parse/written-forms.js";
import { readData, REPO_ROOT } from "../repo-paths.js";
import { readRequired } from "../fs-required.js";
import { parseOverlayCsv } from "../lexicon-search.js";
import { spellBuilt } from "./code-respell.js";
import { drillContext, tradedTables } from "./drill.js";
import { cycleOf, tradedInventory } from "./drill-sets.js";
import { defaultFormInventory, holdsCodes, membersByJob, spellingRoot } from "./inventory.js";
import { spokenOfWritten } from "./number-marker.js";
import { UnspelledWord } from "./parts.js";
import { DEFAULT_INVENTORY, respellerParts, respellWordAlone } from "./respell.js";
import { type JobSet, memberCode, memberJobs, memberOfSpelling, memberSpelling, memberText } from "./set-jobs.js";
import { codeMember, codeSets, hostKey } from "./word-codes.js";
import { CODE_TABLE } from "./code-table.js";
import { rootEndingJob, wordSenseKey, writtenJob } from "./word-reads.js";
import { DEFAULT_WORD_GRAMMAR, parseWord } from "./word.js";

const base = defaultFormInventory();
const membersText = (set: JobSet): string[] => memberJobs(set).map((job) => memberText(set, job));
const role = (job: (typeof ROLE)[keyof typeof ROLE]): string => memberText("form.roleLetter", job);

/** The sets that spell their members; every other set of the grammar holds names (word kinds, construction ids). */
const SPELLED = (Object.keys(GRAMMAR_SETS) as (keyof typeof GRAMMAR_SETS)[]).filter((set) => holdsCodes(set)) as JobSet[];

/** The hooks a hooked join can be written with: those that end in the ending its seam reads. */
const JOINED_HOOKS = codeSets("hook").flatMap((set) => membersText(set as JobSet)).filter((hook) => /[lmr]$/.test(hook));

/**
 * Whether a drawn or built string is a word the respeller can lay in parts: not a written span whose brackets differ
 * (`w~(a |]`), no stem that only has a hook compound's shape (`olozomal`), which the lexicon alone tells apart
 * (`Inventory.isRoot`, respell.ts), and no hook compound on a three-letter root, which no word is
 * (hook-compounds.md#hook-compounds).
 */
function isSampleWord(text: string): boolean {
  const word = tryParseWord(text);
  if (!word) return false;
  try {
    if (respellerParts(word).length !== respellerParts(word, isTreeRoot).length) return false;
  } catch (error) {
    if (error instanceof UnspelledWord) return false;
    throw error;
  }
  return (classify(word, loadDefaultTables()).hookCompound?.leftRoot.length ?? 5) === 5;
}

/** Words drawn from the shape rows, taken while one of their rows has been reached fewer than twice, with the rows they reach. */
const DRAWN: { words: string[]; reached: Map<string, number> } = { words: [], reached: new Map() };
for (const { text, rows } of [...drawShapeRows(SHAPES.wordShapes, { keep: 10, tries: 150 }).values()].flat()) {
  if (rows.every((row) => (DRAWN.reached.get(row) ?? 0) >= 2) || !isSampleWord(text)) continue;
  DRAWN.words.push(text);
  for (const row of rows) DRAWN.reached.set(row, (DRAWN.reached.get(row) ?? 0) + 1);
}

/** The words read whole: each closed word, hook, degree word, bare restrictor and pronoun, each overlay word, and a holder on its host. */
const WHOLE_WORDS = [...new Set([
  ...(["closed.turn", "closed.stance", "closed.polar", "closed.linker", "parser.DEGREE_WORDS"] as const).flatMap(membersText),
  ...codeSets("hook").flatMap((set) => membersText(set as JobSet)),
  ...membersText("parser.TIME_JOINS").map((form) => role(ROLE.adverb) + form),
  ...membersText("closed.pronoun").map((form) => role(ROLE.subject) + form),
  ...parseOverlayCsv(readData("lexicon-overlays.csv")).map(overlaySpelling),
  // A holder on a host with an ending of its own (holder.md#naming-a-holder).
  "theyomazozor",
])].filter(isSampleWord);

/** The sample: the words read whole, words that spell every part member, and the drawn words. */
const WORDS = [...new Set([
  ...WHOLE_WORDS,
  ...membersText("form.roleLetter").flatMap((letter) => membersText("parser.WORD_ENDING_CONSTRUCTIONS").map((ending) => `${letter}azozo${ending}`)),
  ...membersText("parser.JOIN_SERIES").flatMap((series) => ["l", "m", "r"].map((ending) => role(ROLE.subject) + series + ending)),
  ...JOINED_HOOKS.map((hook) => `${role(ROLE.subject)}${writtenHookForm(hook)}xual`),
  ...membersText("form.vowelSeries").map((vowel) => `${role(ROLE.subject)}azozo${memberText("form.wordMark", "reachSeam")}${vowel}l`),
  ...membersText("parser.EXTRA_NOUN_HOOKS").map((hook) => `${role(ROLE.verb)}owurol${hook}`),
  ...["+", "-", "#", "#-", "_", "_#", "_-", "+-"].flatMap((marker) => [`${role(ROLE.adjective)}${spokenOfWritten(marker, base)}bal`, `${role(ROLE.adjective)}${marker}3`]),
  ...DRAWN.words,
])].filter(isSampleWord);

const ctx = drillContext([{ kind: "doc", text: WORDS.join(" "), page: "boundary.test.ts", line: 1 }]);

/** A sense form no lexicon row holds, for a set of one member, which has no other member's spelling to take. */
const FRESH = "ububum";

/** The tables under which each member of a set takes the next one's spelling, as the drill trades it; a member the drill holds back keeps its own. */
function tradedTablesOf(set: JobSet): ClassifyTables {
  const held = new Set(ctx.held.filter((one) => one.set === set).map((one) => one.member));
  const members = ctx.madeOf.get(set)!.members.filter((member) => !held.has(member));
  return tradedTables(set, members.length === 1 ? new Map([[members[0]!, FRESH]]) : cycleOf(members), ctx);
}

/**
 * What a word reads to by job: each part `classify` gives it, an overlay word's root and ending being its row's by job.
 * A member that is a root and an ending of the lexicon's own (a linker, a degree word, a sake or mention word where it
 * is an ordinary word, a holder's host) is its job, since the trade gives it another member's root.
 */
function readingOf(text: string, tables: ClassifyTables): unknown {
  const { inventory } = tables;
  const word = classify(parseWord(text, tables.wordParser), tables);
  const { raw: _raw, overlay, hostOverlay, hookCompound, ending, family, rootGloss, ...rest } = word;
  const jobOf = (row: { kind: string; job?: string | undefined } | undefined) => row && `${row.kind}.${row.job}`;
  const parts = {
    ...rest,
    overlay: jobOf(overlay),
    hostOverlay: jobOf(hostOverlay),
    hookCompound: hookCompound && { ...hookCompound, stem: undefined },
  };
  if (overlay) return { ...parts, ending, family };
  const key = wordSenseKey(word.gl ? "gl" : word.bl ? "bl" : (word.pos ?? SAME_ROLE_POS), word);
  const member =
    jobOf(key === undefined ? undefined : tables.overlays.get(key)) ??
    (word.pos === ROLE.joiner ? rootEndingJob("parser.LINKER_ENGLISH", word, inventory) : undefined) ??
    writtenJob("parser.DEGREE_WORDS", word, inventory);
  if (member) return { ...parts, member };
  const host = family.kind === "x" && family.grade ? jobOf(tables.overlays.get(hostKey(family.leftRoots[0]!, family.grade))) : undefined;
  return { ...parts, ending, rootGloss, host, family: host ? { ...family, leftRoots: undefined, grade: undefined } : family };
}

const UNTRADED = new Map(WORDS.map((word) => [word, readingOf(word, ctx.tables)]));
const HOOK_SETS: readonly string[] = codeSets("hook");
const isHookPrefix = (word: string): boolean => {
  const { family } = parseWord(word);
  return family.kind === "x" && family.xFamily === "hookPrefix";
};

describe("the boundary under each set's trade", () => {
  it("covers every member of every set that spells one, every rule of the word grammar, and every set the drill trades", () => {
    // A same-role word (`abal`) is a whole word, though its set's members are measured after a role letter.
    const missing = SPELLED.filter((set) => ctx.madeOf.get(set)!.members.some((member) => !ctx.madeOf.get(set)!.covered.includes(member) && !ctx.index.words.has(member)));
    // The range hooks' vowels: each range hook is a member of a hook set, which spells it whole.
    assert.deepEqual(missing, ["parser.SPAN_VOWELS"]);
    assert.deepEqual(SHAPES.wordShapes.filter((row) => !DRAWN.reached.has(row.id)).map((row) => row.id), []);
    const { sets } = JSON.parse(readRequired(`${REPO_ROOT}/src/forms/drill-baseline.json`)) as { sets: Record<string, { verdict: string }> };
    const drilled = Object.keys(sets).filter((set) => sets[set]!.verdict !== "no-trade");
    assert.deepEqual(drilled.filter((set) => !(SPELLED as string[]).includes(set)), []);
  });

  for (const set of SPELLED) {
    it(`reads and spells every member and word with ${set} traded`, () => {
      const tables = tradedTablesOf(set);
      const { inventory } = tables;
      assert.notDeepEqual(membersByJob(inventory, set), membersByJob(base, set), "the trade moves the set");

      const spellings = new Set<string>(Object.values(inventory.sets).flatMap((forms) => Object.values(forms)));
      const faults: string[] = [];
      for (const one of Object.keys(inventory.sets) as JobSet[]) {
        for (const job of memberJobs(one)) {
          const [code, form] = [memberCode(one, job), memberSpelling(one, job, inventory)];
          const read = memberOfSpelling(one, form, inventory);
          if (read === undefined || memberCode(one, read) !== code) faults.push(`${one} ${job}: ${form} reads to ${read}`);
          if (spellings.has(String(code))) faults.push(`${one} ${job}: its code is a spelling`);
          if (CODE_TABLE.some((row) => row.set === one) && codeMember(one as never, code, inventory)?.member !== form) faults.push(`${one} ${job}: its code does not spell ${form}`);
        }
      }
      assert.deepEqual(faults, []);

      // A number marker is no part of the code table: a number's builder spells it (spoken-number.ts), so the word is
      // traded by the respeller's slot rule. A hook prefix is its column's vowels and its own ending, which a trade
      // of whole hooks leaves as they are.
      const markers = set === "parser.SPAN_ENDPOINT_KIND" ? tradedInventory(ctx.madeOf.get(set)!, ctx.held.filter((one) => one.set === set), ctx.index, ctx.overlays)! : undefined;
      const hooks = memberJobs(set).every((job) => HOOK_SETS.includes(spellingRoot(base, set, job).set));
      const spell = (word: string): string =>
        markers ? respellWordAlone(word, DEFAULT_INVENTORY, markers)
        : hooks && isHookPrefix(word) ? word
        : spellBuilt([{ slot: "written", text: word }], tables);
      // A trade that leaves the word grammar as it is moves whole words alone, and the other words parse as before.
      for (const word of tables.wordParser.grammar === DEFAULT_WORD_GRAMMAR ? WHOLE_WORDS : WORDS) {
        const spelled = spell(word);
        assert.deepEqual(readingOf(spelled, tables), UNTRADED.get(word), `${word} is written ${spelled}`);
      }
    });
  }
});
