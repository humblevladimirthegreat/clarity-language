import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseOverlayCsv } from "../lexicon-search.js";
import { readData } from "../repo-paths.js";
import { cycleOf, heldBackMembers, measureSets, partIndex, tradedInventory, tradedMembers } from "./drill-sets.js";
import { defaultFormInventory, formOfJob, membersByJob } from "./inventory.js";
import { closedWordParts, inventoryMovedBy } from "./moved-inventory.js";
import { DEFAULT_INVENTORY, respellWord } from "./respell.js";

const base = defaultFormInventory();
const ENDINGS = "parser.WORD_ENDING_CONSTRUCTIONS";
const swap = (a: string, b: string) => new Map([[a, b], [b, a]]);
/** The inventory with two members of a set traded. */
const traded = (set: string, a: string, b: string) => inventoryMovedBy(base, new Map([[set, swap(a, b)]]), `${set} traded`);

describe("inventoryMovedBy", () => {
  it("moves the closed words on a traded role letter, and a table that names one less its letter keeps its spelling", () => {
    const [joiner, act] = [formOfJob(base, "form.roleLetter", "joiner"), formOfJob(base, "form.roleLetter", "act")];
    const moved = traded("form.roleLetter", joiner, act);
    assert.deepEqual([formOfJob(moved, "closed.linker", "next"), formOfJob(moved, "closed.turn", "statement")], ["yevewom", "xal"]);
    assert.equal(formOfJob(moved, "parser.LINKER_ENGLISH", "next"), formOfJob(base, "parser.LINKER_ENGLISH", "next"));
    assert.deepEqual(membersByJob(moved, "closed.pronoun"), membersByJob(base, "closed.pronoun"));
  });

  it("moves the act words, the bare restrictors, the list verbs and the join relations with their join series, and no hook, whose vowels are its column", () => {
    const moved = traded("parser.JOIN_SERIES", "a", "ao");
    assert.deepEqual([formOfJob(moved, "closed.turn", "statement"), formOfJob(moved, "closed.polar", "yes"), formOfJob(moved, "parser.TIME_JOINS", "never")], ["yaol", "yal", "aol"]);
    assert.deepEqual([["overlay.listVerb", "includes"], ["overlay.joinRelation", "include"]].map(([set, job]) => formOfJob(moved, set!, job!)), ["aon", "aon"]);
    for (const set of ["closed.pronoun", "closed.linker", "overlay.evidential"]) assert.deepEqual(membersByJob(moved, set), membersByJob(base, set), `${set}: a root's vowels are no series`);
    for (const set of ["closed.discourseHook", "closed.pointBackHook", "parser.HOOK_EXTRA_NOUN"]) assert.deepEqual(membersByJob(moved, set), membersByJob(base, set), set);
  });

  it("moves every word on a traded ending: an act word, a bare restrictor, a degree word, a composed ending, a hook in each set that lists it", () => {
    const moved = traded(ENDINGS, "l", "m");
    const forms = (refs: readonly (readonly [string, string])[]) => refs.map(([set, job]) => formOfJob(moved, set, job));
    assert.deepEqual(forms([["closed.turn", "statement"], ["parser.TIME_JOINS", "never"], ["parser.DEGREE_WORDS", "very"], [ENDINGS, "nameInstance"]]), ["yam", "am", "welazel", "mn"]);
    assert.deepEqual(forms([["closed.linker", "however"], ["parser.LINKER_ENGLISH", "however"], ["closed.pronoun", "softWe"], ["overlay.evidential", "clues"], ["overlay.evidential", "cluesStrong"]]), ["xezel", "ezel", "ayal", "eyol", "eyom"]);
    assert.deepEqual(forms([["closed.discourseHook", "add"], ["parser.HOOK_EXTRA_NOUN", "in"], ["parser.HOOK_IN_CLAUSE", "including"]]), ["am", "am", "am"]);
  });

  it("moves a group's pronoun with its ending and with the plural mark", () => {
    assert.equal(formOfJob(traded(ENDINGS, "n", "m"), "closed.pronoun", "allOfUs"), "ayamx");
    const mark = inventoryMovedBy(base, new Map([["form.pluralMark", new Map([["x", "zz"]])]]), "plural mark");
    assert.deepEqual([formOfJob(mark, "closed.pronoun", "allOfUs"), formOfJob(mark, "closed.linker", "but")], ["ayanzz", formOfJob(base, "closed.linker", "but")]);
  });

  it("moves a hook in every hook set that lists it, whichever set the trade names", () => {
    // `ur` is dropLast (discourse) and fromThere (point back).
    const moved = traded("closed.discourseHook", "um", "ur");
    assert.deepEqual([formOfJob(moved, "closed.discourseHook", "dropLast"), formOfJob(moved, "closed.pointBackHook", "fromThere")], ["um", "um"]);
    assert.deepEqual(membersByJob(moved, "parser.TIME_JOINS"), membersByJob(base, "parser.TIME_JOINS"), "a restrictor is no hook");
  });

  it("keeps a word the trade names where it says, and throws on a form of no member or one the trade spells two ways", () => {
    const moved = inventoryMovedBy(base, new Map([["closed.turn", swap("yal", "yel")], [ENDINGS, swap("l", "m")]]), "both");
    assert.deepEqual([formOfJob(moved, "closed.turn", "statement"), formOfJob(moved, "closed.turn", "command")], ["yel", "yom"]);
    assert.throws(() => traded("closed.turn", "yam", "yol"), /yam is no member of closed\.turn/);
    assert.throws(() => inventoryMovedBy(base, new Map([["parser.HOOK_EXTRA_NOUN", swap("al", "am")], ["parser.HOOK_IN_CLAUSE", swap("al", "em")]]), "two ways"), /another member of the trade spells it/);
  });

  it("gives a word spelled as another that word's parts", () => {
    const moved = traded("closed.turn", "yal", "yel");
    assert.deepEqual(closedWordParts("closed.turn", formOfJob(moved, "closed.turn", "statement"), moved), closedWordParts("closed.turn", formOfJob(base, "closed.turn", "question"), base));
  });

  it("spells each word made of parts as the respeller writes it, for each trade of a set that parts are members of", () => {
    const words = Object.keys(base.sets).filter((set) => set.startsWith("closed.")).flatMap((set) => Object.values(membersByJob(base, set)));
    const index = partIndex([words.join(" "), "zazozon vowurol gelazem blozoln dowurar zuol zuel.", ...Object.values(membersByJob(base, "form.vowelSeries")).map((v) => `z${v}l gonumuth${v}l`)]);
    const overlays = parseOverlayCsv(readData("lexicon-overlays.csv"));
    // A pronoun and a sense form are written after a role letter, which the cycle of the role letters moves alone.
    const senseSets = ["closed.pronoun", ...Object.keys(base.sets).filter((one) => one.startsWith("overlay."))];
    for (const set of ["form.roleLetter", "form.vowelSeries", "parser.JOIN_SERIES", ENDINGS]) {
      const madeOf = measureSets(index).find((one) => one.set === set)!;
      const cycle = cycleOf(tradedMembers(madeOf, heldBackMembers()));
      const to = { ...tradedInventory(madeOf, heldBackMembers(), index, overlays)!, words: new Map<string, string>(), senses: new Map<string, string>() };
      const moved = inventoryMovedBy(base, new Map([[set, cycle]]), set);
      let followed = 0;
      for (const closed of ["closed.turn", "closed.stance", "closed.polar", "closed.discourseHook", "closed.pointBackHook", "closed.linker", "parser.DEGREE_WORDS", ...senseSets]) {
        for (const [job, form] of Object.entries(membersByJob(base, closed))) {
          // The parts alone: the maps of whole words would only repeat the inventory.
          if (formOfJob(moved, closed, job) !== form) followed += 1;
          const [front, spelledFront] = senseSets.includes(closed) ? ["z", formOfJob(moved, "form.roleLetter", "subject")] : ["", ""];
          assert.equal(`${spelledFront}${formOfJob(moved, closed, job)}`, respellWord(`${front}${form}`, DEFAULT_INVENTORY, to), `${set}: ${closed}.${job}`);
        }
      }
      assert.ok(followed > 20, `${set} moves ${followed}`);
    }
  });
});
