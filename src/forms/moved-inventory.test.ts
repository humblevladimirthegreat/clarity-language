import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ENDING } from "../grammar/jobs.generated.js";
import { parseOverlayCsv } from "../lexicon-search.js";
import { readData } from "../repo-paths.js";
import { cycleOf, heldBackMembers, measureSets, partIndex, tradedInventory, tradedMembers } from "./drill-sets.js";
import { defaultFormInventory, formOfJob, membersByJob } from "./inventory.js";
import { closedWordParts, inventoryMovedBy } from "./moved-inventory.js";
import { DEFAULT_INVENTORY, respellWord } from "./respell.js";
import { memberText, type MemberJob } from "./set-jobs.js";
import { inventoryTraded, written, type JobTrade } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";
import type { Ending } from "../parse/types.js";

const base = defaultFormInventory();
const ENDINGS = "parser.WORD_ENDING_CONSTRUCTIONS";
const swap = (a: string, b: string) => new Map([[a, b], [b, a]]);
/** The inventory with two members of a set traded (`inventoryMovedBy`). */
const traded = (...trade: JobTrade) => inventoryTraded(base, trade);
const role = (job: MemberJob<"form.roleLetter">) => memberText("form.roleLetter", job);
/** A join series on an ending, as the tree spells the two. */
const series = (job: MemberJob<"parser.JOIN_SERIES">, ending: Ending) => onEnding(memberText("parser.JOIN_SERIES", job), ending);
const { concrete, abstract, named } = ENDING;

describe("inventoryMovedBy", () => {
  it("moves the closed words on a traded role letter, and a table that names one less its letter keeps its spelling", () => {
    const moved = traded("form.roleLetter", "joiner", "act");
    assert.deepEqual([formOfJob(moved, "closed.linker", "next"), formOfJob(moved, "closed.turn", "statement")], [onEnding(`${role("act")}evewo`, abstract), `${role("joiner")}${series("and", concrete)}`]);
    assert.equal(formOfJob(moved, "parser.LINKER_ENGLISH", "next"), formOfJob(base, "parser.LINKER_ENGLISH", "next"));
    assert.deepEqual(membersByJob(moved, "closed.pronoun"), membersByJob(base, "closed.pronoun"));
  });

  it("moves the act words, the bare restrictors, the list verbs and the join relations with their join series, and no hook, whose vowels are its column", () => {
    const moved = traded("parser.JOIN_SERIES", "and", "inOrder");
    assert.deepEqual([formOfJob(moved, "closed.turn", "statement"), formOfJob(moved, "closed.polar", "yes"), formOfJob(moved, "parser.TIME_JOINS", "never")], [`${role("act")}${series("inOrder", concrete)}`, `${role("act")}${series("and", concrete)}`, series("inOrder", concrete)]);
    assert.deepEqual([["overlay.listVerb", "includes"], ["overlay.joinRelation", "include"]].map(([set, job]) => formOfJob(moved, set!, job!)), [series("inOrder", named), series("inOrder", named)]);
    for (const set of ["closed.pronoun", "closed.linker", "overlay.evidential"]) assert.deepEqual(membersByJob(moved, set), membersByJob(base, set), `${set}: a root's vowels are no series`);
    for (const set of ["closed.discourseHook", "closed.pointBackHook", "parser.HOOK_EXTRA_NOUN"]) assert.deepEqual(membersByJob(moved, set), membersByJob(base, set), set);
  });

  it("moves every word on a traded ending: an act word, a bare restrictor, a degree word, a composed ending, a hook in each set that lists it", () => {
    const moved = traded(ENDINGS, "concrete", "abstract");
    const forms = (refs: readonly (readonly [string, string])[]) => refs.map(([set, job]) => formOfJob(moved, set, job));
    assert.deepEqual(forms([["closed.turn", "statement"], ["parser.TIME_JOINS", "never"], ["parser.DEGREE_WORDS", "very"], [ENDINGS, "nameInstance"]]), [`${role("act")}${series("and", abstract)}`, series("and", abstract), onEnding(`${role("nextDescriber")}elaze`, concrete), `${onEnding("", abstract)}${onEnding("", named)}`]);
    assert.deepEqual(forms([["closed.linker", "however"], ["parser.LINKER_ENGLISH", "however"], ["closed.pronoun", "softWe"], ["overlay.evidential", "clues"], ["overlay.evidential", "cluesStrong"]]), [onEnding(`${role("joiner")}eze`, concrete), onEnding("eze", concrete), onEnding("aya", concrete), onEnding("eyo", concrete), onEnding("eyo", abstract)]);
    assert.deepEqual(forms([["closed.discourseHook", "add"], ["parser.HOOK_EXTRA_NOUN", "in"], ["parser.HOOK_IN_CLAUSE", "including"]]), Array<string>(3).fill(memberText("parser.HOOK_EXTRA_NOUN", "amid")));
  });

  it("moves a group's pronoun with its ending and with the plural mark", () => {
    const plural = memberText("form.pluralMark", "plural");
    assert.equal(formOfJob(traded(ENDINGS, "named", "abstract"), "closed.pronoun", "allOfUs"), `${onEnding("aya", abstract)}${plural}`);
    const mark = inventoryMovedBy(base, new Map([["form.pluralMark", new Map([[plural, "zz"]])]]), "plural mark");
    assert.deepEqual([formOfJob(mark, "closed.pronoun", "allOfUs"), formOfJob(mark, "closed.linker", "but")], [`${onEnding("aya", named)}zz`, formOfJob(base, "closed.linker", "but")]);
  });

  it("moves a hook in every hook set that lists it, whichever set the trade names", () => {
    // *dropLast* (discourse) and *fromThere* (point back) are one word.
    const moved = traded("closed.discourseHook", "exceptOpen", "dropLast");
    const exceptOpen = memberText("closed.discourseHook", "exceptOpen");
    assert.deepEqual([formOfJob(moved, "closed.discourseHook", "dropLast"), formOfJob(moved, "closed.pointBackHook", "fromThere")], [exceptOpen, exceptOpen]);
    assert.deepEqual(membersByJob(moved, "parser.TIME_JOINS"), membersByJob(base, "parser.TIME_JOINS"), "a restrictor is no hook");
  });

  it("keeps a word the trade names where it says, and throws on a form of no member or one the trade spells two ways", () => {
    const [statement, question, command] = [memberText("closed.turn", "statement"), memberText("closed.turn", "question"), memberText("closed.turn", "command")];
    const moved = inventoryMovedBy(base, new Map([["closed.turn", swap(statement, question)], [ENDINGS, swap(onEnding("", concrete), onEnding("", abstract))]]), "both");
    assert.deepEqual([formOfJob(moved, "closed.turn", "statement"), formOfJob(moved, "closed.turn", "command")], [question, `${role("act")}${series("rankMore", abstract)}`]);
    const stance = memberText("closed.stance", "forWhatItsWorth");
    assert.throws(() => inventoryMovedBy(base, new Map([["closed.turn", swap(stance, command)]]), "no member"), new RegExp(`${stance} is no member of closed\\.turn`));
    const inClause = swap(memberText("parser.HOOK_IN_CLAUSE", "including"), memberText("parser.HOOK_IN_CLAUSE", "insteadOpen"));
    assert.throws(() => inventoryMovedBy(base, new Map([["parser.HOOK_EXTRA_NOUN", swap(memberText("parser.HOOK_EXTRA_NOUN", "in"), memberText("parser.HOOK_EXTRA_NOUN", "amid"))], ["parser.HOOK_IN_CLAUSE", inClause]]), "two ways"), /another member of the trade spells it/);
  });

  it("gives a word spelled as another that word's parts", () => {
    const moved = traded("closed.turn", "statement", "question");
    assert.deepEqual(closedWordParts("closed.turn", formOfJob(moved, "closed.turn", "statement"), moved), closedWordParts("closed.turn", formOfJob(base, "closed.turn", "question"), base));
  });

  it("spells each word made of parts as the respeller writes it, for each trade of a set that parts are members of", () => {
    const words = Object.keys(base.sets).filter((set) => set.startsWith("closed.")).flatMap((set) => Object.values(membersByJob(base, set)));
    const index = partIndex([words.join(" "), written("zazozon vowurol gelazem blozoln dowurar zuol zuel."), ...Object.values(membersByJob(base, "form.vowelSeries")).map((v) => `${onEnding(`${role("subject")}${v}`, concrete)} ${onEnding(`${role("adjective")}onumuth${v}`, concrete)}`)]);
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
          const [front, spelledFront] = senseSets.includes(closed) ? [role("subject"), formOfJob(moved, "form.roleLetter", "subject")] : ["", ""];
          assert.equal(`${spelledFront}${formOfJob(moved, closed, job)}`, respellWord(`${front}${form}`, DEFAULT_INVENTORY, to), `${set}: ${closed}.${job}`);
        }
      }
      assert.ok(followed > 20, `${set} moves ${followed}`);
    }
  });
});
