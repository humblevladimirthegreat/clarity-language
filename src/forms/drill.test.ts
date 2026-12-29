import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatReadings } from "../interpret/cli.js";
import { readText } from "../interpret/read.js";
import { parseOverlayCsv } from "../lexicon-search.js";
import { memberOfText, memberSpelling, memberText } from "./set-jobs.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { project } from "../realize/meaning.js";
import { readData } from "../repo-paths.js";
import { readTurn } from "../round-trip/corpus.js";
import { realizeViews } from "../round-trip/round-trip.js";
import { codeTables, respellerInventory } from "./code-respell.js";
import { cycleOf, heldBackMembers, measureSets, ownPartMembers, partIndex, tradedInventory, withEndingMoves, writtenMembers } from "./drill-sets.js";
import { brokenPrefixStem, compareLines, drillContext, drillSet, forward, movedTables, resultLine, resultLines, verdictOf, wordTrade } from "./drill.js";
import { defaultFormInventory, jobOfFormIn } from "./inventory.js";
import { DEFAULT_INVENTORY, respellText, type Inventory } from "./respell.js";
import { FORM_TABLES } from "./tables.js";
import { twoWayCompounds, written, type JobTrade } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";
import { tryParseWord } from "../parse/try-parse.js";

/** A drill context over `corpus`, whose texts are written in the tests' spelling. */
function contextOf(corpus: Parameters<typeof drillContext>[0]): ReturnType<typeof drillContext> {
  return drillContext(corpus.map((entry) => ({ ...entry, text: written(entry.text) })));
}

/** The tree with the letters of `concrete` and `named` traded in the ending slot alone. */
function concreteNamedTraded(): Inventory {
  const [concrete, named] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];
  return { name: "concrete and named traded", words: new Map(), senses: new Map(), slots: { ending: new Map([[concrete, named], [named, concrete]]) } };
}

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

/** The same trade by its jobs, for a text as it reads after it. */
const CONCRETE_NAMED: JobTrade = ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"];

describe("forms drill sets", () => {
  it("holds back the resume hooks, whose row gives them a second job", () => {
    const held = heldBackMembers().filter((h) => h.set === "closed.discourseHook");
    assert.deepEqual(held.map((h) => memberOfText("closed.discourseHook", h.member)).sort(), ["addToEarlier", "backToMain", "restate"]);
    assert.ok(held.every((h) => h.row === "src/grammar/hooks/discourse.ts#hook"));
  });

  it("holds no role letter back, the joiner that parser.LINKER_ENGLISH leaves off the linkers included", () => {
    assert.deepEqual(heldBackMembers().filter((h) => h.set === "form.roleLetter"), []);
  });

  it("holds back a member made of a part of its own set, a composed ending named with the row that reads it, so the one-letter endings trade alone", () => {
    const held = ownPartMembers().filter((h) => h.set === "parser.WORD_ENDING_CONSTRUCTIONS");
    assert.deepEqual(held.map((h) => memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", h.member)), ["nameInstance", "standInLocked", "standInOpen", "standInNamed", "standInBack"]);
    assert.equal(held[0]!.row, "src/grammar/endings.ts#word.ending.nameInstance");
    assert.ok(held.every((h) => h.row.endsWith(`#word.ending.${memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", h.member)}`)));
    // The approximate seam is the open ending and the compound seam, a mark of its own set; no other table names its own members.
    assert.deepEqual(ownPartMembers().filter((h) => h.set !== "parser.WORD_ENDING_CONSTRUCTIONS").map((h) => [h.set, h.member]), [["form.wordMark", memberText("form.wordMark", "approximateSeam")]]);
  });

  it("trades a member made of other sets' parts within its own set", () => {
    const held = heldBackMembers();
    for (const set of ["parser.JOIN_SERIES", "parser.HOOK_EXTRA_NOUN", "parser.TIME_JOINS", "parser.DEGREE_WORDS"]) assert.deepEqual(held.filter((h) => h.set === set), [], set);
  });

  it("holds back what a written table spells, in it and in a table that names it as a written twin, symbols no inventory spells, named with the row that says both writings are one word", () => {
    const held = writtenMembers();
    assert.deepEqual(held.filter((h) => h.set === "parser.SPAN_ENDPOINT_KIND").map((h) => h.member), ["+", "-", "#", "#-", "_", "_-"]);
    // A written table's glyph holding a letter (`e`, `e-`) is held back too.
    assert.deepEqual(held.filter((h) => h.set === "form.writtenExponent").map((h) => h.member), ["e", "e-"]);
    for (const table of FORM_TABLES.filter((t) => t.written)) assert.equal(held.filter((h) => h.set === table.name).length, table.members.length, table.name);
    assert.deepEqual([...new Set(held.map((h) => h.set))].filter((set) => set !== "parser.SPAN_ENDPOINT_KIND" && !FORM_TABLES.some((t) => t.written && t.name === set)), []);
    assert.ok(held.every((h) => h.row === "src/grammar/numbers/markers.ts#number.writingMark.~"));
    assert.ok(heldBackMembers().some((h) => h.set === "parser.SPAN_ENDPOINT_KIND" && h.member === "#-"));
  });

  it("measures what a set's members are made of from the parse", () => {
    const [statement, question] = [memberText("closed.turn", "statement"), memberText("closed.turn", "question")];
    const theseDays = memberText("overlay.want", "wantTheseDays");
    const sets = {
      "closed.turn": { members: [statement, question, memberText("closed.turn", "command"), memberText("closed.turn", "prohibition")] },
      "parser.WORD_ENDING_CONSTRUCTIONS": { members: [ENDING.concrete, ENDING.abstract, ENDING.named].map((ending) => onEnding("", ending)) },
      "overlay.want": { members: [memberText("overlay.want", "wantLasting"), theseDays, memberText("overlay.want", "wantPassing")] },
      "parser.HOOK_JOBS": { members: ["clause", "discourse"] },
    };
    const made = new Map(measureSets(partIndex(["yel zazozon vowurol.", "yal zanal walom zazozon vowurol."].map((text) => written(text))), sets).map((m) => [m.set, m]));
    assert.deepEqual([made.get("closed.turn")!.kind, made.get("closed.turn")!.covered], ["words", [statement, question]]);
    assert.deepEqual([made.get("parser.WORD_ENDING_CONSTRUCTIONS")!.kind, made.get("parser.WORD_ENDING_CONSTRUCTIONS")!.slot], ["slot", "ending"]);
    assert.deepEqual([made.get("overlay.want")!.kind, made.get("overlay.want")!.covered], ["senses", [theseDays]]);
    assert.equal(made.get("parser.HOOK_JOBS")!.kind, "none");
  });

  it("measures no part for letters another set's slot owns", () => {
    const sets = {
      "parser.JOIN_SERIES": { members: [memberText("parser.JOIN_SERIES", "and"), memberText("parser.JOIN_SERIES", "equalRank"), memberText("parser.JOIN_SERIES", "anythingBut")] },
      "parser.SPAN_VOWELS": { members: [memberText("parser.SPAN_VOWELS", "bothEndsIn"), memberText("parser.SPAN_VOWELS", "secondEndOut")] },
    };
    const texts = [written("zoel zuel zazozon vowurol.")];
    const made = new Map(measureSets(partIndex(texts), sets).map((m) => [m.set, m]));
    // The range hooks' vowels are join series letters in a series slot, and inside a hook word no part of their own.
    assert.equal(made.get("parser.SPAN_VOWELS")!.kind, "none");
    assert.equal(made.get("parser.JOIN_SERIES")!.slot, "series");
  });

  it("trades each member for the next, an overlay set's senses keyed by role letter", () => {
    assert.deepEqual([...cycleOf(["a", "b", "c"])], [["a", "b"], ["b", "c"], ["c", "a"]]);
    assert.equal(cycleOf(["a"]).size, 0);
    const [lasting, theseDays, passing] = [memberText("overlay.want", "wantLasting"), memberText("overlay.want", "wantTheseDays"), memberText("overlay.want", "wantPassing")];
    const madeOf = { set: "overlay.want", kind: "senses" as const, members: [lasting, theseDays, passing], covered: [lasting, theseDays, passing], sharedWith: [] };
    const inventory = tradedInventory(madeOf, [], partIndex([]), parseOverlayCsv(readData("lexicon-overlays.csv")))!;
    const stance = memberText("form.roleLetter", "stance");
    assert.equal(inventory.senses.get(`${stance}${lasting}`), theseDays);
    assert.equal(inventory.senses.get(`${stance}${passing}`), lasting);
  });
});

describe("forms drill", () => {
  it("carries a name's gloss label through a trade of concrete and named, as the name is spelled", () => {
    const to = concreteNamedTraded();
    const text = written("zazozon vowurol.");
    const trade = wordTrade(text, to);
    assert.equal(trade.get(written("zazozon")), written("zazozol", CONCRETE_NAMED));
    /** A gloss whose names are spelled on `ending`: `named` before the trade, and the letters `concrete` had after it. */
    const walk = (ending: Ending) => `accept z-${onEnding("Azozo", ending)} | v-walk`;
    assert.equal(forward(walk(ENDING.named), text, trade, to), walk(ENDING.concrete));
    // Inside a span's gloss, on a name instance and a resume, each piece of a name compound; a quoted payload stays.
    const span = (ending: Ending) => {
      const [onuren, alazun, azozon] = ["Onure", "Alazu", "Azozo"].map((stem) => onEnding(stem, ending));
      return `accept d-NAME.CITE.about[${onuren} | ${alazun}] | z-←${azozon}.instance | b-Azozo-x-${alazun} | d-NAME.OPAQUE["Eden"]`;
    };
    assert.equal(forward(span(ENDING.named), text, trade, to), span(ENDING.concrete));
  });

  it("moves the join of a name's label with its dictionary compound's stem", () => {
    const to = withEndingMoves(concreteNamedTraded(), defaultFormInventory());
    const text = written("zalazun thoheleboran vudurul.");
    const [name, compound] = [written("zalazun"), written("thoheleboran")];
    const [nameMoved, compoundMoved] = [written("zalazul", CONCRETE_NAMED), written("thoheneboral", CONCRETE_NAMED)];
    const gloss = (z: string, th: string): string => `accept z-${capital(z.slice(1))} | th-${capital(th.slice(2))} | v-departure`;
    assert.equal(forward(gloss(name, compound), text, wordTrade(text, to), to), gloss(nameMoved, compoundMoved));
  });

  it("leaves a gloss's English labels alone, though one is spelled as a word of the text the trade respells", () => {
    const to = concreteNamedTraded();
    const text = written("zazozon vehohel on blehohel. zalazun vehohel aer.");
    // Both hooks move, so the English `on` is a word that the trade respells whichever of the two the tree spells so.
    const [forNamed, forHook] = [memberText("parser.HOOK_EXTRA_NOUN", "forNamed"), memberText("parser.HOOK_EXTRA_NOUN", "for")];
    const trade = new Map<string, string>([...wordTrade(text, to), [forNamed, forHook], [forHook, forNamed]]);
    // A gloss whose names are spelled on `ending`; `for` and `on.it` are English labels, which stay.
    const sitting = (ending: Ending) => `accept z-${onEnding("Azozo", ending)} | NAME[v-sit | for | bl-chair] . z-${onEnding("Alazu", ending)} | v-sit | on.it`;
    assert.equal(forward(sitting(ENDING.named), text, trade, to), sitting(ENDING.concrete));
    // A span's payload is quoted as the text writes it, so its forms are respelled.
    assert.equal(forward(`accept d-CITE["${written("zalazun")} <count>"] | on.it`, text, trade, to), `accept d-CITE["${written("zalazul", CONCRETE_NAMED)} <count>"] | on.it`);
    // A realized text holds forms, and its gloss after ` = ` labels; a reading holds forms.
    assert.equal(
      forward(`realized ${written("zalazun vehohel on blehohel.")} = z-${onEnding("Alazu", ENDING.named)} | on.it`, text, trade, to),
      `realized ${written("zalazul vehohen ol blehohen.", CONCRETE_NAMED)} = z-${onEnding("Alazu", ENDING.concrete)} | on.it`,
    );
    assert.equal(forward(`detail place ${written("on")} of ${written("blehohel")}`, text, trade, to), `detail place ${written("ol", CONCRETE_NAMED)} of ${written("blehohen", CONCRETE_NAMED)}`);
    // The denial `xul` puts on its own clause prints as a label, though the text writes a `vul` of its own.
    const denied = written("zahelan vehohel vul. xul zazozon vowurol.");
    const [vul, sit, walk] = ["vul", "vehohel", "vowurol"].map((word) => written(word));
    const [vun, sitTraded, walkTraded] = ["vun", "vehohen", "vowuron"].map((word) => written(word, CONCRETE_NAMED));
    assert.equal(forward(`claim verb list ${vul}(${sit}) | verb list (${vul})(${walk})`, denied, wordTrade(denied, to), to), `claim verb list ${vun}(${sitTraded}) | verb list (${vul})(${walkTraded})`);
  });

  it("counts the texts that use a set and those whose values differ", async () => {
    const ctx = contextOf([
      { kind: "doc", text: "yel zazozon vowurol.", page: "p.md", line: 1 },
      { kind: "doc", text: "zazozon vowurol.", page: "p.md", line: 2 },
      { kind: "doc", text: "yal zazozon vowurol.", page: "p.md", line: 3 },
    ]);
    // The engines read the act words by job, so the respelled texts give what the originals give.
    const turn = await drillSet("closed.turn", ctx);
    assert.equal(turn.texts, 2);
    assert.equal(turn.differ, 0);
    assert.match(resultLine(turn), /^closed\.turn: row-driven \(2 texts\); made of words 2\/4/);
    assert.equal(verdictOf(await drillSet("parser.HOOK_JOBS", ctx)), "no-trade");
  });

  it("reads a traded overlay word as its job's code, a join relation and a list verb too, its resume too, and writes the code as the trade spells it", async () => {
    const ctx = contextOf([
      // A bar the trade moves onto -r (`thevum` → `thevur`), which the realizer writes as the traded inventory spells it.
      { kind: "doc", text: "zazozon thevum zol gelazem.", page: "p.md", line: 1 },
      { kind: "doc", text: "zanal thebam zuol gagebem.", page: "p.md", line: 2 },
      // A likeness word on another ending (`hewem` → `hewel`), whose resume finds it by the letters it is written with.
      { kind: "doc", text: "zalazun hewem blazozon vemowul. zahelan dewer vayebel.", page: "p.md", line: 3 },
      { kind: "doc", text: "zalazun hewel blazozon vemowul.", page: "p.md", line: 4 },
      // A join relation and a list verb, whose series and ending are their job's parts (series-parts.ts), not their letters.
      { kind: "doc", text: "zugedal gan bluwedal.", page: "p.md", line: 5 },
      { kind: "doc", text: "zazozon daledel van.", page: "p.md", line: 6 },
      { kind: "doc", text: "zazozon han blalazun vowurol.", page: "p.md", line: 7 },
      { kind: "doc", text: "zazozon dumudel vun.", page: "p.md", line: 8 },
    ]);
    for (const set of ["overlay.evidential", "overlay.likeness", "overlay.joinRelation", "overlay.listVerb"]) {
      const result = await drillSet(set, ctx);
      assert.ok(result.texts >= 2, `${set} respells the texts that use it`);
      assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
    }
  });

  it("reads a traded hook as its job's code, in a hooked join and as a range too, and writes the code as the trade spells it", async () => {
    const ctx = contextOf([
      // A hooked join's hook, which the trade respells with its member (`al` → `aol` makes `zaxual` `zaoxual`).
      { kind: "doc", text: "zaxual bluzahal vezuvel el blohahal.", page: "p.md", line: 1 },
      { kind: "doc", text: "zodozel vezuvel al blohahal.", page: "p.md", line: 2 },
      // A range hook that is a member (`aol` → `el`), read as a range by its code.
      { kind: "doc", text: "zazozon aol zahelan varuyol.", page: "p.md", line: 3 },
      // The point-back hooks, a range among them (`uer`), and one that has no reading before the verb (`aer`).
      { kind: "doc", text: "zazozon uer zahelan vezuvel.", page: "p.md", line: 4 },
      { kind: "doc", text: "zazozon aor zahelan varuyol.", page: "p.md", line: 5 },
      { kind: "doc", text: "zazozon aer gamezem.", page: "p.md", line: 6 },
    ]);
    for (const set of ["closed.discourseHook", "closed.pointBackHook"]) {
      const result = await drillSet(set, ctx);
      assert.ok(result.texts >= 3, `${set} respells the texts that use it`);
      assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
    }
  });

  it("moves a hook with its column's vowels, and leaves out a hook prefix on a hook compound whose hook the trade gives two", async () => {
    const ctx = contextOf([
      { kind: "doc", text: "zazozon vehohel al blohahal.", page: "p.md", line: 1 },
      { kind: "doc", text: "zazozon zalazun er. zexual bledohel vehohel.", page: "p.md", line: 2 },
      { kind: "doc", text: "zalazun guexuvuvul.", page: "p.md", line: 3 },
      { kind: "doc", text: "zazozon dezahol vowurolul.", page: "p.md", line: 4 },
      // `ul` as `ual` closes no root-shaped stem, as `guoxowuroluel` is no word in the tree.
      { kind: "doc", text: "zalazun guoxowurolul.", page: "p.md", line: 5 },
      // Every vowel of the series, so that the trade cycles them all.
      { kind: "doc", text: "zazozon ael aol oel ual uel uol ol ul.", page: "p.md", line: 6 },
      { kind: "doc", text: "zalazun gonumuthal gonumuthel gonumuthol gonumuthul gonumuthael gonumuthaol gonumuthoel gonumuthual gonumuthuel gonumuthuol.", page: "p.md", line: 7 },
    ]);
    const madeOf = ctx.madeOf.get("form.vowelSeries")!;
    const to = tradedInventory(madeOf, [], ctx.index, ctx.overlays)!;
    assert.deepEqual(ctx.corpus.map(({ text }) => text).filter((text) => brokenPrefixStem(text, to)), [written("zalazun guoxowurolul.")]);
    assert.equal(tryParseWord(`${onEnding("guoxowuro", ENDING.concrete)}${memberText("parser.HOOK_EXTRA_NOUN", "through")}`), undefined);
    const result = await drillSet("form.vowelSeries", ctx);
    assert.ok(result.texts >= 4);
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  it("moves the hook of a hook compound with the hook sets, and leaves out a hook prefix on one whose hook the trade gives two vowels", async () => {
    const ctx = contextOf([
      { kind: "doc", text: "zazozon dezahol vowurolul.", page: "p.md", line: 1 },
      // The hook words the trade cycles (`ul` → `um` → `ul`).
      { kind: "doc", text: "zazozon vowurol ul blohahal.", page: "p.md", line: 2 },
      { kind: "doc", text: "zazozon vowurol um blohahal.", page: "p.md", line: 3 },
    ]);
    const to = tradedInventory(ctx.madeOf.get("parser.HOOK_EXTRA_NOUN")!, [], ctx.index, ctx.overlays)!;
    assert.equal(respellText(written("zazozon dezahol vowurolul."), DEFAULT_INVENTORY, to), written("zazozon dezahol vowurolum."));
    const result = await drillSet("parser.HOOK_EXTRA_NOUN", ctx);
    assert.equal(result.texts, 3);
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
    const hooks = (next: string): Inventory => ({ ...to, slots: { hook: new Map([[memberText("parser.HOOK_EXTRA_NOUN", "from"), next]]) } });
    assert.deepEqual((["awayFrom", "through"] as const).map((next) => brokenPrefixStem(written("zalazun guoxowurolul."), hooks(memberText("parser.HOOK_EXTRA_NOUN", next)))), [false, true]);
  });

  it("moves a hook word and a degree word with its ending under an ending trade", async () => {
    const ctx = contextOf([
      // A hook word, whose ending the trade moves in every hook set (`al` → `am`, still `in`).
      { kind: "doc", text: "zazozon vehohel al blohahal.", page: "p.md", line: 1 },
      { kind: "doc", text: "zalazun vowurol el bl_#22,7.", page: "p.md", line: 2 },
      // A degree word before a restrictor, whose ending the trade moves (`welazem` → `welazen`), still a degree word.
      { kind: "doc", text: "zazozon vowurol welazem hual.", page: "p.md", line: 3 },
    ]);
    const result = await drillSet("parser.WORD_ENDING_CONSTRUCTIONS", ctx);
    assert.equal(result.texts, 3);
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  it("reads a trade of two degree words by their jobs: a grade, a restrictor's degree, a resume on its own letter and on another", () => {
    const texts = [
      "zodozel welazem gonumul vowurol.",
      "zazozon wohalal gugowul.",
      "zazozon vowurol welazem hual.",
      // A resume reaches the degree word of its own kind, past a later adjective on the same stem (resume-sense.md#resume-sense).
      "zazozon welazem gelazem. zalazun welazer gugowul.",
      "zarowel welazem gerulol. zalazun delazer vayebel.",
      "zarowel welazem gerulol. zuzewel gelazer.",
    ].map((text) => written(text));
    const ctx = drillContext(texts.map((text, line) => ({ kind: "doc" as const, text, page: "p.md", line })));
    const tree = defaultFormInventory();
    const [very, extremely] = [memberSpelling("parser.DEGREE_WORDS", "very", tree), memberSpelling("parser.DEGREE_WORDS", "extremely", tree)];
    const swap = new Map([[very, extremely], [extremely, very]]);
    const tables = movedTables(new Map([["parser.DEGREE_WORDS", swap]]), ctx, "very and extremely traded");
    assert.equal(jobOfFormIn(tables.inventory, "parser.DEGREE_WORDS", extremely), "very");
    assert.equal(jobOfFormIn(tables.inventory, "parser.DEGREE_WORDS", very), "extremely");
    const to = respellerInventory(tables.inventory, codeTables(tables).overlays.values());
    const traded = texts.map((text) => respellText(text, DEFAULT_INVENTORY, to));
    assert.deepEqual(traded.slice(3), ["zazozon wohalal gelazem. zalazun wohalar gugowul.", "zarowel wohalal gerulol. zalazun dohalar vayebel.", "zarowel wohalal gerulol. zuzewel gohalar."].map((text) => written(text, ["parser.DEGREE_WORDS", "very", "extremely"])));
    texts.forEach((text, i) => {
      const gloss = morphGlossLine(text, ctx.tables);
      assert.equal(morphGlossLine(traded[i]!, tables), gloss, text);
      const trade = wordTrade(text, to);
      assert.equal(formatReadings(readText(traded[i]!, tables)).join("\n"), forward(formatReadings(readText(text, ctx.tables)).join("\n"), text, trade, to), text);
      const out = realizeViews(project(readTurn(traded[i]!, tables), tables), tables, false);
      assert.ok(!("gap" in out), `${text}: ${JSON.stringify(out)}`);
      assert.equal(out.ageben, traded[i], text);
    });
  });

  it("moves a traded hook in every set that spells it, so a discourse hook traded onto ur is not spelled as the point-back ur", async () => {
    const ctx = contextOf([
      // The discourse trade swaps `um` and `ur`, which `closed.pointBackHook` spells too (`ur`, from there).
      { kind: "doc", text: "zazozon vowurol. ur zalazun vezuvel.", page: "p.md", line: 1 },
      { kind: "doc", text: "zazozon vowurol um blohahal.", page: "p.md", line: 2 },
    ]);
    const result = await drillSet("closed.discourseHook", ctx);
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  it("drills a sample of the parser's hook sets: a named or stacked hook by its code, a hooked join's hook, a bare restrictor after h", async () => {
    const ctx = contextOf([
      // Hooked joins whose hooks the trades move onto other endings (`doxar` for, `domxar` used by, `zemxar` near).
      { kind: "doc", text: "doxar bluwen vuzuvem.", page: "p.md", line: 1 },
      { kind: "doc", text: "domxar bluwen vuzuvem.", page: "p.md", line: 2 },
      { kind: "doc", text: "zemxar bledohel vehohel.", page: "p.md", line: 3 },
      // Stacked hooks in a range (`oel`, `uel`, `oer`, `uor`), and a named hook between phrases (`en`).
      { kind: "doc", text: "zrazal oel zrawal", page: "p.md", line: 4 },
      { kind: "doc", text: "zruwal uel zrazal", page: "p.md", line: 5 },
      { kind: "doc", text: "dedudal en dogudal", page: "p.md", line: 6 },
      { kind: "doc", text: "zazozon dogozelx gragel oer grazal vayebel.", page: "p.md", line: 11 },
      { kind: "doc", text: "zazozon uor zahelan vezuvel.", page: "p.md", line: 12 },
      // Bare restrictors on /h/, asked and in a time's hooked join, beside the hook `al` they share letters with.
      { kind: "doc", text: "zazozon vazuvol har.", page: "p.md", line: 7 },
      { kind: "doc", text: "zazozon vazuvol hal.", page: "p.md", line: 13 },
      { kind: "doc", text: "zazozon vozuyel hemxar blozulul.", page: "p.md", line: 14 },
      { kind: "doc", text: "yel har zodozel veruvol.", page: "p.md", line: 8 },
      { kind: "doc", text: "zazozon vozuyel hamxual blozulul.", page: "p.md", line: 9 },
      { kind: "doc", text: "zodozel vezuvel al blohahal.", page: "p.md", line: 10 },
    ]);
    for (const set of ["parser.HOOK_EXTRA_NOUN", "parser.HOOK_IN_CLAUSE", "parser.TIME_JOINS"]) {
      const result = await drillSet(set, ctx);
      assert.ok(result.texts >= 2, `${set} respells the texts that use it`);
      assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
    }
  });

  it("drills a sample of the series sets: a bare restrictor moves with its series, a blank in a whether-clause stays one", async () => {
    const ctx = contextOf([
      // A blank inside `derl` (fill-ask-roles.md#blank-in-dependent), read by the stand-in's series code.
      { kind: "doc", text: "zazozon vanam derl zar vowurol.", page: "p.md", line: 1 },
      // Bare restrictors (`hual` always, `har` sometimes), which `parser.TIME_JOINS` spells as their series and ending.
      { kind: "doc", text: "yel zahelan vowurol vul. har.", page: "p.md", line: 2 },
      { kind: "doc", text: "zazozon hual vowurol.", page: "p.md", line: 3 },
      { kind: "doc", text: "zazozon vowurol herulal huel.", page: "p.md", line: 4 },
      { kind: "reject", text: "zazozon vowurol huel.", row: "bareRestrictor", file: "src/grammar/restrictors/occasions.ts" },
    ]);
    const result = await drillSet("parser.JOIN_SERIES", ctx);
    assert.ok(result.texts >= 2, "the trade respells the texts that use it");
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  it("drills the ending constructions: a content word's pinned resume as written, a bar on an overlay -r as the trade spells it", async () => {
    const ctx = contextOf([
      // `-rl` / `-rm` on a content word is the composed ending as written, which the trade holds back.
      { kind: "doc", text: "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel.", page: "p.md", line: 1 },
      // A bar on an overlay word on -r (`thalor`), which the realizer writes with the ending the trade spells.
      { kind: "doc", text: "zanal thalor zuol garolem.", page: "p.md", line: 2 },
    ]);
    const result = await drillSet("parser.WORD_ENDING_CONSTRUCTIONS", ctx);
    assert.ok(result.texts >= 2, "the trade respells the texts that use an ending");
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  it("moves a dictionary compound's stem with its join under an ending trade, in the text and in the tables, and names the stems that then split two ways", async () => {
    const ctx = contextOf([{ kind: "doc", text: "zazozon vanalayebel.", page: "p.md", line: 1 }]);
    const [concrete, named] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];
    const twoWay = twoWayCompounds(concrete, named);
    // The dictionary's own such stems are `ahuloraho` and `urolonona` until the tree makes this trade, then none: one more row splits on either tree.
    const added = twoWay.find(({ stem }) => ctx.compounds.every((row) => row.stem !== stem))!;
    const compounds = [...ctx.compounds, { ...added, concrete: "two-way", abstract: "", mnemonic: "", core: "" }];
    const result = await drillSet("parser.WORD_ENDING_CONSTRUCTIONS", { ...ctx, compounds }, true);
    assert.deepEqual([result.texts, result.first], [1, []]);
    const split = compounds.filter((row) => twoWay.some(({ stem }) => stem === row.stem)).map(({ stem, left, right }) => `${stem} as ${left}${named}${right}`);
    assert.ok(resultLine(result).includes(`: row-driven (1 texts); ${split.length} ${split.length === 1 ? "stem splits" : "stems split"} two ways (${split.join(", ")}); held back`), resultLine(result));
  });

  it("drills the number markers: a label spelled as the start of another marker, a numeric prefix, and the glossers' spoken numbers", async () => {
    const ctx = contextOf([
      // The trade spells the label `ro`, the start of the rank `roe` (`growamol` → `groewamol`).
      { kind: "doc", text: "zalazun growamol blazozon vowurol.", page: "p.md", line: 1 },
      // A numeric prefix on `rue`, which starts with the date's `ru` and is no stacked marker.
      { kind: "doc", text: "zahelan gruwuxahuyayel.", page: "p.md", line: 2 },
      { kind: "doc", text: "zrawaxolamal vuzuvem.", page: "p.md", line: 3 },
      // A scale word, a fraction, an offset from now and a count, each spelled back with the traded marker.
      { kind: "doc", text: "zedudal hwuvam blalazun zol gral.", page: "p.md", line: 4 },
      { kind: "doc", text: "zogozelx grudol vehohel.", page: "p.md", line: 5 },
      { kind: "doc", text: "zazozon thubom blral vowurol.", page: "p.md", line: 6 },
      { kind: "doc", text: "hragel zazozon vowurol.", page: "p.md", line: 7 },
    ]);
    const result = await drillSet("parser.SPAN_ENDPOINT_KIND", ctx);
    assert.equal(result.texts, 7, "the trade respells every text");
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  it("reads a traded pronoun as its job's code, with or without its -x, as a resume's antecedent and an anchor too, and a resume of it on its code", async () => {
    const ctx = contextOf([
      { kind: "doc", text: "zuwen thenam bl_#22,7 thagom vudurul.", page: "p.md", line: 1 },
      { kind: "doc", text: "zuwenx vowurol.", page: "p.md", line: 2 },
      { kind: "doc", text: "zayan dayar vebal.", page: "p.md", line: 3 },
      // A holder and a lateral whose anchor is a pronoun, which the trade respells with it.
      { kind: "doc", text: "zawan vebal hal thevumayan.", page: "p.md", line: 4 },
      { kind: "doc", text: "yol vowurol zawan hewuhothawan.", page: "p.md", line: 5 },
      // A resume of the topic pronoun, whose traded stem two pronouns share (`awan`, `awanx`): rejected on its antecedent's code.
      { kind: "reject", text: "xazozon zalen baler vayebel.", row: "topicOfTopic", file: "src/grammar/topic.ts" },
    ]);
    const result = await drillSet("closed.pronoun", ctx);
    assert.ok(result.texts >= 4, "the trade respells the texts that use a pronoun");
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  /**
   * A drill context over `corpus` whose default parse of `text` is one no respelling gives, so each text the ending
   * trade respells differs at the parse: the engines agree on every real text, and a test of how differences are kept
   * needs one that does not.
   */
  function differingContext(corpus: Parameters<typeof drillContext>[0], text: string): ReturnType<typeof drillContext> {
    const ctx = contextOf(corpus);
    ctx.defaults.set(written(text), { parse: "accept a value no respelling gives" });
    return ctx;
  }

  it("keeps the differing texts after the first three in rest only with all, and logs them", async () => {
    // Traded endings, with the as-of text's default parse one its respelling cannot give, four times over.
    const text = "zazozon henam bl_#22,7 vehohel al blohahal.";
    const ctx = differingContext([1, 2, 3, 4].map((line) => ({ kind: "doc" as const, text, page: "p.md", line })), text);
    const capped = await drillSet("parser.WORD_ENDING_CONSTRUCTIONS", ctx);
    assert.deepEqual([capped.differ, capped.first.length, capped.rest], [4, 3, undefined]);
    const all = await drillSet("parser.WORD_ENDING_CONSTRUCTIONS", ctx, true);
    assert.deepEqual([all.differ, all.first.length, all.rest?.map((d) => d.source)], [4, 3, ["p.md:4"]]);
    assert.equal(resultLines(all).filter((line) => line.startsWith("  parse ")).length, 4);
  });

  it("counts a text the corpus holds twice once per source, and lists it under each when it differs", async () => {
    // The same differing text as above, as a doc example and as a row's accept witness: its respelled values are
    // computed once for the set, and each source still counts and is listed.
    const text = "zazozon henam bl_#22,7 vehohel al blohahal.";
    const ctx = differingContext(
      [
        { kind: "doc", text, page: "p.md", line: 1 },
        { kind: "accept", text, row: "someRow", file: "src/grammar/some.ts" },
      ],
      text,
    );
    const result = await drillSet("parser.WORD_ENDING_CONSTRUCTIONS", ctx);
    assert.deepEqual([result.texts, result.differ, result.first.map((d) => d.source)], [2, 2, ["p.md:1", "accept someRow"]]);
  });

  it("keeps a restrictor's series and ending when its role letter is traded onto a longer one", async () => {
    // The role-letter trade writes `h` as `th`: `parser.TIME_JOINS` keeps `ual`, so `hual` is spelled `thual`, not `thhual`.
    const texts = ["thubor zazozon hual vowurol.", "zezuyol wuwathurur goyom hual.", "zazozon varn hual balazun varal.", "zazozon vowurol dodozel."];
    const ctx = contextOf(texts.map((text, i) => ({ kind: "doc" as const, text, page: "p.md", line: i + 1 })));
    const result = await drillSet("form.roleLetter", ctx);
    assert.equal(result.texts, 4);
    assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
  });

  it("logs each first difference with the line where the two values part", () => {
    const { madeOf } = contextOf([{ kind: "doc", text: "yel zazozon vowurol.", page: "p.md", line: 1 }]);
    const first = { source: "p.md:1", text: "yel.", respelled: "yol.", stage: "read" as const, expected: "a\nb", got: "a\nc" };
    const result = { set: "closed.turn", madeOf: madeOf.get("closed.turn")!, held: [], traded: [], noTrade: false, texts: 1, differ: 1, first: [first], splits: [{ from: "a", to: "b", splits: ["c + d"] }] };
    assert.match(resultLine(result), /; 1 stem splits two ways \(a as b\); made of/);
    assert.deepEqual(resultLines(result).slice(1), ["  a as b also splits as c + d", "  read p.md:1: yel. → yol.", "    expected: b", "    got:      c"]);
  });

  it("names each set whose saved result moved", () => {
    const set = { verdict: "differs" as const, texts: 4, differ: 2, madeOf: "words 4/4", held: [] };
    const next = { a: set, b: { ...set, verdict: "row-driven" as const, differ: 0 } };
    assert.deepEqual(compareLines({ a: set, b: set }, next), { moved: ["b: differs 2/4 → row-driven 0/4"], grown: [] });
  });

  it("tells a set that only gained texts from one whose result moved", () => {
    const set = { verdict: "differs" as const, texts: 4, differ: 2, madeOf: "words 3/4", held: ["x"] };
    const was = { fewer: set, grown: set, member: set, wrong: set };
    const now = { fewer: { ...set, texts: 3 }, grown: { ...set, texts: 5 }, member: { ...set, texts: 5, madeOf: "words 4/4" }, wrong: { ...set, texts: 5, differ: 3 } };
    assert.deepEqual(compareLines(was, now), {
      moved: ["fewer: differs 2/4 → differs 2/3", "member: differs 2/4 → differs 2/5 (made of words 3/4 → words 4/4)", "wrong: differs 2/4 → differs 3/5"],
      grown: ["grown"],
    });
  });
});
