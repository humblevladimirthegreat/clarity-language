/**
 * The variant corpus (docs/meta/realizer.md#variants): slot domains collected from parsed words, and one example's
 * variants made with the `find --map` letter-slot maps, kept when they read, deduped by gloss and capped; a statement's
 * context variants and the rejection a context candidate gets. The variant run and its ratchet are
 * `npm run round-trip -- --variants`, too slow for this file.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { project } from "../realize/meaning.js";
import { buildLog } from "../interpret/log.js";
import { parseWithTables } from "../parse/parse-core.js";
import { oneTurnParse, readTurn, TurnRejected, type CorpusEntry } from "./corpus.js";
import { contextCandidates, contextVariants, exampleVariants, listMoveOf, slotDomains, textRejection, variantOf } from "./variants.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const entryOf = (ageben: string): CorpusEntry => {
  const readings = readTurn(ageben, tables);
  return { ageben, source: "t", readings, meanings: project(readings, tables) };
};

describe("variant corpus", () => {
  const domains = slotDomains([ab("zexual blohahal vezuvel."), ab("zexal blohahal vezuvel.")], tables);

  it("collects each slot's values over the parsed words, by field and family kind", () => {
    const series = [...domains].filter(([key]) => key.startsWith("series|"));
    assert.deepEqual(series.map(([, values]) => values), [["a", "ua"]]);
  });

  it("orders a slot's values by the members they spell, a hook by its column and then its ending", () => {
    const hooks = [ab("ael"), ab("al"), ab("am"), ab("aon"), ab("el")].map((hook) => ab(`zazozon vowurol ${hook} blezahol.`));
    const found = slotDomains([...hooks, ab("zazozon vowurol ar.")], tables);
    assert.deepEqual(found.get("form|hook"), [ab("al"), ab("am"), ab("ar"), ab("el"), ab("aon"), ab("ael")]);
  });

  it("changes one word's slot to each other value in its domain, marking the change in the source", () => {
    const variants = exampleVariants(entryOf(ab("zexual blohahal vezuvel.")), domains, tables);
    assert.deepEqual(
      variants.map((v) => [v.ageben, v.source, v.original, v.gloss, v.meanings.length]),
      [[ab("zexal blohahal vezuvel."), ab("t (zexual series ua→a)", "zexual"), ab("zexual blohahal vezuvel."), "[z-at-x-none | bl-house] | v-sleep", 1]],
    );
  });

  it("keeps a gloss once, and at most the cap per example", () => {
    const seen = new Set<string>();
    assert.equal(exampleVariants(entryOf(ab("zexual blohahal vezuvel.")), domains, tables, seen).length, 1);
    assert.equal(exampleVariants(entryOf(ab("zexual blohahal vezuvel.")), domains, tables, seen).length, 0);
    assert.equal(exampleVariants(entryOf(ab("zexual blohahal vezuvel.")), domains, tables, new Set(), 0).length, 0);
  });

  it("makes no variant of a candidate the parser rejects", () => {
    assert.equal(variantOf(entryOf(ab("zexual blohahal vezuvel.")), { text: "qqq.", change: "t" }, tables), undefined);
  });
});

describe("context variants", () => {
  it(ab("tries a statement as a question, denied, after varn and with its first bl- item later", "varn"), () => {
    const entry = entryOf(ab("zazozon hewem bl@<Ann> blodozel bal vezuvel."));
    assert.deepEqual(
      contextCandidates(entry, tables),
      [
        { text: ab("yel zazozon hewem bl@<Ann> blodozel bal vezuvel."), change: "question" },
        { text: ab("zazozon hewem bl@<Ann> blodozel bal vezuvel vul."), change: "denied" },
        { text: ab("varn zazozon hewem bl@<Ann> blodozel bal vezuvel."), change: ab("varn") },
        { text: ab("zazozon hewem blodozel bl@<Ann> bal vezuvel."), change: "bl@<Ann> later" },
      ],
    );
    assert.deepEqual(contextVariants(entry, tables).map((v) => v.source), ["t (question)", "t (denied)", ab("t (varn)", "varn"), "t (bl@<Ann> later)"]);
  });

  it(ab("puts the act word and varn after a call, and keeps a gloss once and at most the cap", "varn"), () => {
    assert.deepEqual(contextCandidates(entryOf(ab("yalazun zazozon vowurol.")), tables).map((c) => c.text), [ab("yalazun yel zazozon vowurol."), ab("yalazun zazozon vowurol vul."), ab("yalazun varn zazozon vowurol.")]);
    const seen = new Set<string>();
    assert.equal(contextVariants(entryOf(ab("zazozon vowurol.")), tables, seen).length, 3);
    assert.equal(contextVariants(entryOf(ab("zazozon vowurol.")), tables, seen).length, 0);
    assert.equal(contextVariants(entryOf(ab("zazozon vowurol.")), tables, new Set(), 1).length, 1);
  });

  it("makes none for a question, a phrase or two sentences, and moves no lone bl- item", () => {
    for (const text of [ab("yel zazozon vowurol."), ab("ael bonam"), ab("zazozon vowurol. zalazun vehohel.")]) assert.deepEqual(contextCandidates(entryOf(text), tables), [], text);
    assert.equal(listMoveOf(ab("zodozel om blazozon veruvol.")), undefined);
  });

  it("gives a rejected text's rejection id, null for one with none, and null for a text that parses", () => {
    assert.equal(textRejection(ab("varn yalazun zazozon vowurol."), tables)?.rejection, "turnMidSentence");
    assert.equal(textRejection("qqq.", tables)?.rejection, null);
    assert.equal(textRejection(ab("zazozon vowurol."), tables), null);
  });
});

describe("one turn's parse", () => {
  const text = ab("zexual blohahal vezuvel. zexal blohahal vezuvel.");

  it("keeps the turn's parse with no options, as a fresh parse makes it", () => {
    const { parse, plain } = oneTurnParse(tables);
    assert.deepEqual(parse(text, tables), parseWithTables(text, tables));
    assert.equal(plain()?.text, text);
  });

  it("parses fresh for speakers or another text", () => {
    const { parse } = oneTurnParse(tables);
    parse(text, tables);
    assert.deepEqual(parse(text, tables, { speakers: ["A", "B"] }), parseWithTables(text, tables, { speakers: ["A", "B"] }));
    assert.deepEqual(parse(ab("zexal blohahal vezuvel."), tables, { speakers: ["A"] }), parseWithTables(ab("zexal blohahal vezuvel."), tables, { speakers: ["A"] }));
  });

  it("rejects a turn as the log rejects it", () => {
    const error = buildLog([{ speaker: "A", at: 0, text: "qqq." }], tables).rejected[0]!.error.split("\n")[0];
    assert.throws(() => readTurn("qqq.", tables), (e) => e instanceof TurnRejected && e.message === error);
  });
});
