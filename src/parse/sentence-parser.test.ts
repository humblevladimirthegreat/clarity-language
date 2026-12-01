import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "./classify.js";
import { parseSentenceTokens } from "./sentence-parser.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { tokenizeUtterance, tokensFromLexWords, punctToken } from "./tokenize.js";
import { classify } from "./classify.js";
import { parseWord } from "./word.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);

function tokens(text: string) {
  return tokenizeUtterance(text, tables);
}

describe("sentence-parser synthetic", () => {
  it("parses a lone subject-verb from classified words plus period", () => {
    const words = ["zazozon", "vuwalal"].map((w) => classify(parseWord(w), tables));
    const stream = [...tokensFromLexWords(words), punctToken("period")];
    const result = parseSentenceTokens(stream);
    assert.equal(result.utterances[0]!.bodies[0]!.clause.units.length, 2);
  });

  it("parses polar-only turn yael.", () => {
    const result = parseSentenceTokens(tokens("yaol."));
    assert.equal(result.utterances[0]!.left.polars[0]?.raw, "yaol");
    assert.equal(result.utterances[0]!.bodies.length, 0);
  });

  it("parses emphatic yul yul as one prohibition", () => {
    const result = parseSentenceTokens(tokens("yul yul vazawdzorzal."));
    assert.equal(result.utterances.length, 1);
    assert.equal(result.utterances[0]!.left.leadForce?.raw, "yul");
    assert.equal(result.utterances[0]!.left.force?.raw, "yul");
    assert.equal(result.utterances[0]!.bodies.length, 1);
  });

  it("starts a new turn after a period, not a stack", () => {
    const result = parseSentenceTokens(tokens("yel. yel vazawdzorzal."));
    assert.equal(result.utterances.length, 2);
    assert.equal(result.utterances[0]!.left.leadForce, undefined);
  });

  it("continues a statement with a plain sentence, and gives each body the period after its own sentence", () => {
    const result = parseSentenceTokens(tokens("yal. zazozon vowurol"));
    assert.equal(result.utterances.length, 1);
    assert.equal(result.utterances[0]!.bodies[0]!.punct, undefined);
    assert.equal(parseSentenceTokens(tokens("yal. zazozon vowurol.")).utterances[0]!.bodies[0]!.punct, "period");
  });

  it("starts an implied statement with a bare body after a question; a linker keeps the question (sentence-linkers.md#past-a-period)", () => {
    const bare = parseSentenceTokens(tokens("yel zalazun veruvol. zalazun vozuyel."));
    assert.equal(bare.utterances.length, 2);
    assert.equal(bare.utterances[1]!.left.force, undefined);
    assert.equal(bare.utterances[1]!.left.impliedForce, "yal");
    assert.equal(parseSentenceTokens(tokens("yel. zazozon vowurol.")).utterances.length, 2);
    const linked = parseSentenceTokens(tokens("yel zalazun veruvol. xahom zalazun vozuyel."));
    assert.equal(linked.utterances.length, 1);
    assert.equal(linked.utterances[0]!.bodies.length, 2);
  });

  it("reads a /w/ + hook after a period as discourse glue, as at the start (in-clause-hooks.md#hook-w)", () => {
    const result = parseSentenceTokens(tokens("zazozon vowurol. wewom al zalazun vezuvel."));
    assert.equal(result.utterances.length, 2);
    assert.equal(result.utterances[1]!.left.hook?.raw, "al");
    assert.equal(result.utterances[1]!.left.hookModifiers?.[0]?.raw, "wewom");
  });

  it("parses two stacked act words, outer first (more-turn-words.md#stacked-acts)", () => {
    const left = parseSentenceTokens(tokens("yal yel zar vegemal.")).utterances[0]!.left;
    assert.equal(left.leadForce?.raw, "yal");
    assert.equal(left.force?.raw, "yel");
    for (const [text, outer, inner] of [
      ["yam yem zazozon vowurol.", "yam", "yem"],
      ["yol yel vabuvul dubogal zawan.", "yol", "yel"],
      ["yel yal zar vabuvul dubogal.", "yel", "yal"],
      ["yol yom vowurol.", "yol", "yom"],
      ["yal yal zazozon vowurol.", "yal", "yal"],
    ] as const) {
      const stacked = parseSentenceTokens(tokens(text)).utterances[0]!.left;
      assert.equal(stacked.leadForce?.raw, outer, text);
      assert.equal(stacked.force?.raw, inner, text);
    }
  });

  it("attaches a factor number after an equative scale only", () => {
    const factorOf = (text: string) => {
      const unit = parseSentenceTokens(tokens(text)).utterances[0]!.bodies[0]!.clause.units[0]!;
      return unit.kind === "np" ? unit.coord.parts.find((p) => p.join)?.factor?.raw : undefined;
    };
    assert.equal(factorOf("zazozon zalazun zoel gelazem hradol."), "hradol");
    assert.equal(factorOf("zazozon zalazun zol gelazem hradol."), undefined);
    assert.equal(factorOf("zazozon zalazun zoel gelazem hral."), undefined);
  });

  it("takes digitless bral as a shared time scale after a rank join only", () => {
    const sharedOf = (text: string) => {
      const unit = parseSentenceTokens(tokens(text)).utterances[0]!.bodies[0]!.clause.units[0]!;
      const part = unit.kind === "np" ? unit.coord.parts.find((p) => p.join) : undefined;
      return part?.shared.map((item) => item.word.raw);
    };
    assert.deepEqual(sharedOf("zazozon zalazun zol bral vavurol."), ["bral"]);
    assert.deepEqual(sharedOf("zazozon zalazun zal bral vavurol."), []);
  });

  it("reads a sentence-initial hook with /b/ after it as an extra-noun hook", () => {
    const utt = parseSentenceTokens(tokens("el bohahal zazozon vowurol.")).utterances[0]!;
    assert.equal(utt.left.hook, undefined);
    assert.equal(utt.bodies[0]!.clause.units[0]!.kind, "hook");
    const vocative = parseSentenceTokens(tokens("yazozon el bohahal zalazun vowurol.")).utterances[0]!;
    assert.equal(vocative.left.hook, undefined);
    assert.equal(parseSentenceTokens(tokens("al zazozon vowurol.")).utterances[0]!.left.hook?.raw, "al");
  });

  it("puts a /ɡ/ after an /h/ host's /b/ on that landmark, but not after a /th/ offset", () => {
    const last = (text: string) => parseSentenceTokens(tokens(text)).utterances[0]!.bodies[0]!.clause.units.at(-1)!;
    const like = last("zazozon vowurol hewem blazozon gobulol.");
    assert.equal(like.kind === "h" ? like.unit.hosted?.adjs?.[0]?.word.raw : undefined, "gobulol");
    assert.equal(last("zazozon thubom blral gamahum.").kind, "predicate");
  });

  it("lets a kin number on an /h/ host's landmark host its own /b/, but keeps a count as the amount", () => {
    const last = (text: string) => parseSentenceTokens(tokens(text)).utterances[0]!.bodies[0]!.clause.units.at(-1)!;
    const kin = last("zazozon vowurol han bleyel growubal blawan.");
    assert.equal(kin.kind === "h" ? kin.unit.hosted?.amount : "not h", undefined);
    assert.equal(kin.kind === "h" ? kin.unit.hosted?.adjs?.[0]?.hosted?.bound.raw : undefined, "blawan");
    const offset = last("zazozon vowurol halam blazurom grabal.");
    assert.equal(offset.kind === "h" ? offset.unit.hosted?.amount?.raw : undefined, "grabal");
  });

  it("puts a /ɡ/ after a SHARED relation's /b/ on that landmark", () => {
    const shared = parseSentenceTokens(tokens("zodozel zogozel zal gobom blohahar gamezem.")).utterances[0]!.bodies[0]!.clause.units;
    assert.equal(shared.length, 1);
    const unit = shared[0]!;
    const part = unit.kind === "np" ? unit.coord.parts.find((p) => p.join) : undefined;
    const pair = part?.shared[0];
    assert.equal(pair && "hosted" in pair ? pair.hosted?.adjs?.[0]?.word.raw : undefined, "gamezem");
  });

  it("puts a hook + /b/ before a join word on the item before it", () => {
    const units = parseSentenceTokens(tokens("zazozon zodozel om bazozor zal vowurol.")).utterances[0]!.bodies[0]!.clause.units;
    assert.equal(units.length, 2);
    const np = units[0]!;
    const items = np.kind === "np" ? np.coord.parts[0]!.items : [];
    assert.equal(items.length, 2);
    const dog = items[1]!;
    const hook = dog.kind === "package" ? dog.package.adjs[0] : undefined;
    assert.equal(hook?.word.raw, "om");
    assert.equal(hook?.hosted?.bound.raw, "bazozor");
  });

  it("keeps a hook that is not right before a join word on the clause", () => {
    const units = parseSentenceTokens(tokens("zodozel om bazozon zogozel zal vowurol.")).utterances[0]!.bodies[0]!.clause.units;
    assert.equal(units[1]!.kind, "hook");
  });

  it("reads a signed measure on a time hinge with no channel", () => {
    const units = parseSentenceTokens(tokens("yol zawan vuhamum harum blazurom grabal.")).utterances[0]!.bodies[0]!.clause.units;
    const hinge = units.at(-1)!;
    assert.equal(hinge.kind === "h" ? hinge.unit.word.raw : undefined, "harum");
    assert.equal(hinge.kind === "h" ? hinge.unit.hosted?.amount?.raw : undefined, "grabal");
  });

  it("reads a command with only a /ɡ/ body", () => {
    const units = parseSentenceTokens(tokens("yol guyulom.")).utterances[0]!.bodies[0]!.clause.units;
    assert.deepEqual(units.map((u) => u.kind), ["predicate"]);
  });

  it("splits a kind word's joined predicate from its noun with /h/ words before or after (label-reach.md#classification-packaging)", () => {
    for (const [text, kinds] of [
      ["zazozon godozel gul hual.", ["np", "gCoord", "h"]],
      ["hual zazozon godozel gul.", ["h", "np", "gCoord"]],
    ] as const) {
      const units = parseSentenceTokens(tokens(text)).utterances[0]!.bodies[0]!.clause.units;
      assert.deepEqual(units.map((u) => u.kind), kinds, text);
    }
  });

  it("keeps a stance join fence after /th/ words", () => {
    const units = parseSentenceTokens(tokens("zazozon vuwalal thuvuvum thul.")).utterances[0]!.bodies[0]!.clause.units;
    const raws = units.flatMap((u) => (u.kind === "h" ? [u.unit.word.raw] : []));
    assert.deepEqual(raws, ["thuvuvum", "thul"]);
  });

  it("parses a standalone stance join with no /th/ words before it", () => {
    const units = parseSentenceTokens(tokens("yel zazozon vuwalal thar.")).utterances[0]!.bodies[0]!.clause.units;
    const raws = units.flatMap((u) => (u.kind === "h" ? [u.unit.word.raw] : []));
    assert.deepEqual(raws, ["thar"]);
  });

  it("rejects leftover tokens after a complete clause", () => {
    assert.throws(() => parseSentenceTokens(tokens("zazozon vuwalal yol.")), SentenceParseError);
  });
});
