import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseSentenceTokens } from "./sentence-parser.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { tokenizeUtterance, tokensFromLexWords, punctToken } from "../forms/tokenize.js";
import { classify } from "./classify.js";
import { parseWord } from "../forms/word.js";
import { loadDefaultTables } from "./default-tables.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

function tokens(text: string) {
  return tokenizeUtterance(text, tables);
}

describe("sentence-parser synthetic", () => {
  it("parses a lone subject-verb from classified words plus period", () => {
    const words = [ab("zazozon"), ab("vuwalal")].map((w) => classify(parseWord(w), tables));
    const stream = [...tokensFromLexWords(words), punctToken("period")];
    const result = parseSentenceTokens(stream, tables);
    assert.equal(result.utterances[0]!.bodies[0]!.clause.units.length, 2);
  });

  it(ab("parses polar-only turn yael.", "yael"), () => {
    const result = parseSentenceTokens(tokens(ab("yaol.")), tables);
    assert.equal(result.utterances[0]!.left.polars[0]?.raw, ab("yaol"));
    assert.equal(result.utterances[0]!.bodies.length, 0);
  });

  it(ab("parses emphatic yul yul as one prohibition", "yul yul"), () => {
    const result = parseSentenceTokens(tokens(ab("yul yul vazawdzorzal.")), tables);
    assert.equal(result.utterances[0]!.left.leadForce?.raw, ab("yul"));
    assert.equal(result.utterances[0]!.left.force?.raw, ab("yul"));
    assert.equal(result.utterances[0]!.bodies.length, 1);
  });

  it("starts a new turn after a period, not a stack", () => {
    const result = parseSentenceTokens(tokens(ab("yel. yel vazawdzorzal.")), tables);
    assert.equal(result.utterances.length, 2);
    assert.equal(result.utterances[0]!.left.leadForce, undefined);
  });

  it("continues a statement with a plain sentence, and gives each body the period after its own sentence", () => {
    const result = parseSentenceTokens(tokens(ab("yal. zazozon vowurol")), tables);
    assert.equal(result.utterances[0]!.bodies[0]!.punct, undefined);
    assert.equal(parseSentenceTokens(tokens(ab("yal. zazozon vowurol.")), tables).utterances[0]!.bodies[0]!.punct, "period");
  });

  it("starts an implied statement with a bare body after a question; a linker keeps the question (sentence-linkers.md#past-a-period)", () => {
    const bare = parseSentenceTokens(tokens(ab("yel zalazun veruvol. zalazun vozuyel.")), tables);
    assert.equal(bare.utterances[1]!.left.impliedForce, "statement");
    assert.equal(parseSentenceTokens(tokens(ab("yel. zazozon vowurol.")), tables).utterances.length, 2);
    const linked = parseSentenceTokens(tokens(ab("yel zalazun veruvol. xahom zalazun vozuyel.")), tables);
    assert.equal(linked.utterances[0]!.bodies.length, 2);
  });

  it("reads a /w/ + hook after a period as discourse glue, as at the start (in-clause-hooks.md#hook-w)", () => {
    const result = parseSentenceTokens(tokens(ab("zazozon vowurol. wewom al zalazun vezuvel.")), tables);
    assert.equal(result.utterances[1]!.left.hook?.raw, ab("al"));
    assert.equal(result.utterances[1]!.left.hookModifiers?.[0]?.raw, ab("wewom"));
  });

  it("parses two stacked act words, outer first (more-turn-words.md#stacked-acts)", () => {
    for (const [text, outer, inner] of [
      [ab("yal yel zar vegemal."), ab("yal"), ab("yel")],
      [ab("yam yem zazozon vowurol."), ab("yam"), ab("yem")],
      [ab("yol yel vabuvul dubogal zawan."), ab("yol"), ab("yel")],
      [ab("yel yal zar vabuvul dubogal."), ab("yel"), ab("yal")],
      [ab("yol yom vowurol."), ab("yol"), ab("yom")],
      [ab("yal yal zazozon vowurol."), ab("yal"), ab("yal")],
    ] as const) {
      const stacked = parseSentenceTokens(tokens(text), tables).utterances[0]!.left;
      assert.equal(stacked.leadForce?.raw, outer, text);
      assert.equal(stacked.force?.raw, inner, text);
    }
  });

  it("attaches a factor number after an equative scale only", () => {
    const factorOf = (text: string) => {
      const unit = parseSentenceTokens(tokens(text), tables).utterances[0]!.bodies[0]!.clause.units[0]!;
      return unit.kind === "np" ? unit.coord.parts.find((p) => p.join)?.factor?.raw : undefined;
    };
    assert.equal(factorOf(ab("zazozon zalazun zoel gelazem hradol.")), ab("hradol"));
    assert.equal(factorOf(ab("zazozon zalazun zol gelazem hradol.")), undefined);
    assert.equal(factorOf(ab("zazozon zalazun zoel gelazem hral.")), undefined);
  });

  it(ab("takes digitless bral as a shared time scale after a rank join only", "bral"), () => {
    const sharedOf = (text: string) => {
      const unit = parseSentenceTokens(tokens(text), tables).utterances[0]!.bodies[0]!.clause.units[0]!;
      const part = unit.kind === "np" ? unit.coord.parts.find((p) => p.join) : undefined;
      return part?.shared.map((item) => item.word.raw);
    };
    assert.deepEqual(sharedOf(ab("zazozon zalazun zol bral vavurol.")), [ab("bral")]);
    assert.deepEqual(sharedOf(ab("zazozon zalazun zal bral vavurol.")), []);
  });

  it("reads a sentence-initial hook with /b/ after it as an extra-noun hook", () => {
    const utt = parseSentenceTokens(tokens(ab("el blohahal zazozon vowurol.")), tables).utterances[0]!;
    assert.equal(utt.left.hook, undefined);
    assert.equal(utt.bodies[0]!.clause.units[0]!.kind, "hook");
    const vocative = parseSentenceTokens(tokens(ab("yazozon el blohahal zalazun vowurol.")), tables).utterances[0]!;
    assert.equal(vocative.left.hook, undefined);
    assert.equal(parseSentenceTokens(tokens(ab("al zazozon vowurol.")), tables).utterances[0]!.left.hook?.raw, ab("al"));
  });

  it("puts a /ɡ/ after an /h/ host's /b/ on that landmark, but not after a /th/ offset", () => {
    const last = (text: string) => parseSentenceTokens(tokens(text), tables).utterances[0]!.bodies[0]!.clause.units.at(-1)!;
    const like = last(ab("zazozon vowurol hewem blazozon gobulol."));
    assert.equal(like.kind === ROLE.adverb ? like.unit.hosted?.adjs?.[0]?.word.raw : undefined, ab("gobulol"));
    assert.equal(last(ab("zazozon thubom blral gamahum.")).kind, "predicate");
  });

  it("lets a kin number on an /h/ host's landmark host its own /b/, but keeps a count as the amount", () => {
    const last = (text: string) => parseSentenceTokens(tokens(text), tables).utterances[0]!.bodies[0]!.clause.units.at(-1)!;
    const kin = last(ab("zazozon vowurol han bleyel growubal blawan."));
    assert.equal(kin.kind === ROLE.adverb ? kin.unit.hosted?.amount : "not h", undefined);
    assert.equal(kin.kind === ROLE.adverb ? kin.unit.hosted?.adjs?.[0]?.hosted?.bound.raw : undefined, ab("blawan"));
    const offset = last(ab("zazozon vowurol halam blazurom grabal."));
    assert.equal(offset.kind === ROLE.adverb ? offset.unit.hosted?.amount?.raw : undefined, ab("grabal"));
  });

  it("puts a /ɡ/ after a SHARED relation's /b/ on that landmark", () => {
    const shared = parseSentenceTokens(tokens(ab("zodozel zogozel zal gobom blohahar gamezem.")), tables).utterances[0]!.bodies[0]!.clause.units;
    const unit = shared[0]!;
    const part = unit.kind === "np" ? unit.coord.parts.find((p) => p.join) : undefined;
    const pair = part?.shared[0];
    assert.equal(pair && "hosted" in pair ? pair.hosted?.adjs?.[0]?.word.raw : undefined, ab("gamezem"));
  });

  it("puts a hook + /b/ before a join word on the item before it", () => {
    const units = parseSentenceTokens(tokens(ab("zazozon zodozel om blazozor zal vowurol.")), tables).utterances[0]!.bodies[0]!.clause.units;
    const np = units[0]!;
    const items = np.kind === "np" ? np.coord.parts[0]!.items : [];
    const dog = items[1]!;
    const hook = dog.kind === "package" ? dog.package.adjs[0] : undefined;
    assert.equal(hook?.word.raw, ab("om"));
    assert.equal(hook?.hosted?.bound.raw, ab("blazozor"));
  });

  it("keeps a hook that is not right before a join word on the clause", () => {
    const units = parseSentenceTokens(tokens(ab("zodozel om blazozon zogozel zal vowurol.")), tables).utterances[0]!.bodies[0]!.clause.units;
    assert.equal(units[1]!.kind, "hook");
  });

  it("reads a signed measure on a time hinge with no channel", () => {
    const units = parseSentenceTokens(tokens(ab("yol zawan vuhamum harum blazurom grabal.")), tables).utterances[0]!.bodies[0]!.clause.units;
    const hinge = units.at(-1)!;
    assert.equal(hinge.kind === ROLE.adverb ? hinge.unit.word.raw : undefined, ab("harum"));
    assert.equal(hinge.kind === ROLE.adverb ? hinge.unit.hosted?.amount?.raw : undefined, ab("grabal"));
  });

  it("reads a command with only a /ɡ/ body", () => {
    const units = parseSentenceTokens(tokens(ab("yol guyulom.")), tables).utterances[0]!.bodies[0]!.clause.units;
    assert.deepEqual(units.map((u) => u.kind), ["predicate"]);
  });

  it("splits a kind word's joined predicate from its noun with /h/ words before or after (label-reach.md#how-firmly-a-kind-holds)", () => {
    for (const [text, kinds] of [
      [ab("zazozon godozel gul hual."), ["np", "adjectiveCoord", ROLE.adverb]],
      [ab("hual zazozon godozel gul."), [ROLE.adverb, "np", "adjectiveCoord"]],
    ] as const) {
      const units = parseSentenceTokens(tokens(text), tables).utterances[0]!.bodies[0]!.clause.units;
      assert.deepEqual(units.map((u) => u.kind), kinds, text);
    }
  });

  it("keeps a stance join fence after /th/ words", () => {
    const units = parseSentenceTokens(tokens(ab("zazozon vuwalal thuvuvum thul.")), tables).utterances[0]!.bodies[0]!.clause.units;
    const raws = units.flatMap((u) => (u.kind === ROLE.adverb ? [u.unit.word.raw] : []));
    assert.deepEqual(raws, [ab("thuvuvum"), ab("thul")]);
  });

  it("parses a standalone stance join with no /th/ words before it", () => {
    const units = parseSentenceTokens(tokens(ab("yel zazozon vuwalal thar.")), tables).utterances[0]!.bodies[0]!.clause.units;
    const raws = units.flatMap((u) => (u.kind === ROLE.adverb ? [u.unit.word.raw] : []));
    assert.deepEqual(raws, [ab("thar")]);
  });

  it("rejects leftover tokens after a complete clause", () => {
    assert.throws(() => parseSentenceTokens(tokens(ab("zazozon vuwalal yol.")), tables), SentenceParseError);
  });
});
