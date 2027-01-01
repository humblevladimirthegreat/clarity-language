import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { constructionRegistry, REJECTIONS } from "../grammar/registry.js";
import { grammarHeadings } from "../lint/grammar-anchors.js";
import { sentenceGrammarKeys } from "./construction-trace.js";
import { ConstructionError } from "./enforce.js";
import { wReplyHost } from "./enforce-structure.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { buildExampleIndex, constructionReaders } from "./llm-examples.js";
import { verblessKind } from "./verbless.js";
import { grammarFile, GRAMMAR_DIR } from "../repo-paths.js";

const CONSTRUCTIONS = constructionRegistry(loadDefaultTables().overlays.values());
import { sentenceGrammar } from "./sentence-parser.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: doc-example-index

/** The construction ids a parse reports. */
const ids = (input: string): string[] => parse(input, undefined, { constructions: true }).constructions ?? [];

/** The reader's context for a parse, as `verblessKind` and `wReplyHost` take it. */
const contextOf = (result: ReturnType<typeof parse>) => ({ shared: result.resolve?.shared ?? [], goodbyes: result.resolve?.goodbyes ?? [] });

describe("construction registry", () => {
  it("covers every sentence-grammar production, and only those", () => {
    const grammar = sentenceGrammarKeys(sentenceGrammar());
    const registered = new Set([...CONSTRUCTIONS.keys()].filter((id) => id.startsWith("sentence.")));
    assert.deepEqual([...grammar].filter((key) => !registered.has(key)).sort(), [], "grammar keys with no entry");
    assert.deepEqual([...registered].filter((key) => !grammar.has(key)).sort(), [], "entries with no grammar key");
  });

  // A registry anchor names its home section, so it must be that heading's own id
  // (docs/meta/learning-levels.md#learning-order-check), not an <a id> inside the section.
  it("anchors resolve to a grammar page heading id", () => {
    const anchorsByPage = new Map<string, Set<string>>();
    const broken: string[] = [];
    const entries = [...CONSTRUCTIONS, ...Object.entries(REJECTIONS).map(([id, entry]) => [`reject.${id}`, entry] as const)];
    for (const [id, entry] of entries) {
      const [page, fragment] = entry.anchor.split("#");
      const path = grammarFile(page!);
      if (!fragment || !existsSync(path)) {
        broken.push(`${id}: ${entry.anchor}`);
        continue;
      }
      let anchors = anchorsByPage.get(page!);
      if (!anchors) {
        anchors = new Set(grammarHeadings(readFileSync(path, "utf8")).map((h) => h.id));
        anchorsByPage.set(page!, anchors);
      }
      if (!anchors.has(fragment)) broken.push(`${id}: ${entry.anchor}`);
    }
    assert.deepEqual(broken, []);
  });

  it("reports construction IDs, all registered", () => {
    const cases: [string, string][] = [
      [ab("zodozer vowurol."), "resolve.content.unbound"],
      [ab("yalazun."), "token.yVocative"],
      [ab("yemel."), "token.yInterjection"],
      [ab("zazozon vowurol."), "sentence.vpCoordPart.V"],
      [ab("zodozel vuzuvem."), "reading.existence"],
      [ab("zahelan vowurol. hal."), "reading.shortReply"],
      [ab("yel har zahelan vowurol. hal."), "reading.blankAnswer"],
      [ab("yel bar zazozon vezuyol. alazun."), "reading.blankAnswer"],
      [ab("zodozer gelazem. vul."), "reading.shortReply"],
      [ab("zuan gogozel guzemel."), "reading.kind"],
      [ab("yel."), "reading.bareQuestion"],
      [ab("zazozon vowurol. yal yaol."), "reading.checkBack"],
      [ab("zazozon vowurol. yuol yuol."), "polar.doubled"],
      [ab("zazozon vowurol. yaol yuom."), "polar.pair"],
      [ab("zazozon vowurol thomam."), "overlay.may.stance"],
      // A sake or ability word uses the sake / hostless-ability row of its host.
      [ab("zazozon vowurol thawethem."), "overlay.relatedness.stance"],
      [ab("zazozon hodaxol."), "overlay.ability.adverb"],
      // Per-form features of families taught across sections.
      [ab("zazozon zalazun zal vowurol."), "join.and"],
      [ab("yel zazozon vowurol."), "force.orExactlyOne"],
      [ab("zazozon vowurol hual."), "restrictor.always"],
      // A restrictor on `-r` traces the job of its own section, and `hul` the set group's.
      [ab("zalazun veruvol har."), "restrictor.sometimes"],
      [ab("zazozon vowurol herulal hul."), "restrictor.set"],
      // Carried frames and a question inside a supposition (evidentiality.md#carry-forward, notional.md#notional-as-if-framing).
      [ab("zalazun thebam vudurul. zalazun veruvol."), "resolve.carry.channel"],
      [ab("zalazun theyomazozon vudurul. zalazun vezuvel."), "resolve.carry.holder"],
      [ab("zazozon theyum vowurol. zazozon vehohel."), "resolve.carry.notional"],
      [ab("zazozon theyum vowurol. yel theyum vozuyel zazozon."), "resolve.supposition"],
    ];
    const reported = cases.map(([input]) => ids(input));
    assert.deepEqual(
      cases.flatMap(([input, expected], i) => (reported[i]!.includes(expected) ? [] : [`${input} → ${reported[i]!.join(" ")}`])),
      [],
    );
    assert.deepEqual(
      reported.flat().filter((id) => !CONSTRUCTIONS.has(id)),
      [],
    );
  });

  it("traces word.family.x on a word written with a mid-word x, and on no other seam word", () => {
    const familyIds = (input: string): string[] => ids(input).filter((id) => /^word\.(family\.x$|xFamily\.)/.test(id));
    const cases: [string, string[]][] = [
      [ab("zazozon dodozexohahal vayebel."), ["word.family.x", "word.xFamily.compound"]],
      [ab("zazozon vozuyexal."), ["word.family.x", "word.xFamily.ability"]],
      // A sake word and its role pointer, a reach vowel, a lateral, a holder, a role compound: no `x` at the seam.
      [ab("zahelan vozuyel thobathel blwuzor."), ["word.xFamily.pointer", "word.xFamily.sake"]],
      [ab("zalazun gonumuthul."), ["word.xFamily.scope"]],
      [ab("yol vowurol hewuhothazozon."), ["word.xFamily.lateral"]],
      [ab("zalazun theyomazozonx vudurul."), ["word.xFamily.holder"]],
      [ab("zwuzeduyol veruvol."), ["word.xFamily.role"]],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, familyIds(input).sort()]),
      cases,
    );
  });

  it("traces a reaction and what describes it under its own ids, never a call's", () => {
    const turnIds = (input: string): string[] => ids(input).filter((id) => /^sentence\.(leftEdge\.(turnWord|reaction)|turnWord\.|reaction\.)/.test(id));
    const cases: [string, string[]][] = [
      [ab("yemel gelazem."), ["sentence.leftEdge.reaction", "sentence.reaction.Interjection", "sentence.reaction.adjectivePackage"]],
      [ab("welazem yemem."), ["sentence.leftEdge.reaction", "sentence.reaction.Interjection", "sentence.reaction.W"]],
      [ab("glugomam yuburol."), ["sentence.leftEdge.reaction", "sentence.reaction.Interjection", "sentence.reaction.glAdj"]],
      [ab("yalazun guzemel."), ["sentence.leftEdge.turnWord", "sentence.turnWord.Vocative", "sentence.turnWord.adjectivePackage"]],
      [ab("glolamam yalazun."), ["sentence.leftEdge.turnWord", "sentence.turnWord.Vocative", "sentence.turnWord.glAdj"]],
      // A reaction and a call in one opening: each keeps its own.
      [ab("yemel yalazun yol vowurol."), ["sentence.leftEdge.reaction", "sentence.leftEdge.turnWord", "sentence.reaction.Interjection", "sentence.turnWord.Vocative"]],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, turnIds(input).sort()]),
      cases,
    );
  });

  it(ab("traces a lone /ɡ/ join after a plain adjective as its right close, and one after a noun or an -r join as a standalone join", "-r"), () => {
    // `zodozel gar` (what kind?) and an -r join after an adjective stay standalone joins.
    const cases: [string, string[]][] = [
      [ab("zodozel gonumul gelazem gal vowurol."), ["sentence.adjectiveCoordPart.adjectiveJoinClose"]],
      [ab("zodozel gonumul gelazem gam vowurol."), ["sentence.adjectiveCoordPart.adjectiveJoinClose"]],
      [ab("zodozel gar."), ["sentence.adjectiveCoordPart.standaloneJoin"]],
      [ab("zodozel gonumul gar."), ["sentence.adjectiveCoordPart.standaloneJoin"]],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, ids(input).filter((id) => id.startsWith("sentence.adjectiveCoordPart."))]),
      cases,
    );
  });

  it("reads a bl- after a feeling as whose stake on STAYING, HELD, UNPLACED, and as the landmark on every other urge", () => {
    const cases: [string, string[]][] = [
      [ab("thunathulam blazozon."), ["reading.feelingStake"]],
      [ab("thunathulaem blazozon."), ["reading.feelingStake"]],
      [ab("thunathuluem blazozon."), ["reading.feelingStake"]],
      [ab("zonal wawethumam goyom blazozon."), ["reading.feelingStake"]],
      [ab("thudathumem blazozon."), ["reading.feelingLandmark"]],
      [ab("thudathumoem blazozon."), ["reading.feelingLandmark"]],
      [ab("thudathumom blazozon."), ["reading.feelingLandmark"]],
      [ab("thudathumuom blazozon."), ["reading.feelingLandmark"]],
      [ab("thudathumum blazozon."), ["reading.feelingLandmark"]],
      [ab("thudathumuam blazozon."), ["reading.feelingLandmark"]],
      [ab("thudathumaom blazozon."), ["reading.feelingLandmark"]],
      [ab("zabowam wawethumel goyom blalazun."), ["reading.feelingLandmark"]],
      // A plain sake word with no feeling tail records neither.
      [ab("thunathul blazozon."), []],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, ids(input).filter((id) => id.startsWith("reading.feeling"))]),
      cases,
    );
  });

  it("reads a verbless subject + predicate as a claim, and any other verbless sentence after one as a short reply", () => {
    const READINGS = ["reading.shortReply", "reading.existence", "reading.blankAnswer"];
    const reply = ["reading.shortReply"];
    const cases: [string, string[]][] = [
      // Claims.
      ...[
        ab("zodozel gelazem."),
        ab("zazozon gamahum."),
        ab("zagayul gorel blazozon."),
        ab("zodozel al blohahal."),
        ab("zol garolem."),
        ab("zoledel zagedal zal gerulol."),
        ab("zegodel zededel zoel gelazem."),
        ab("zual gohalaxowulal gozudal."),
        ab("zuan gogozel gozudal."),
        ab("zazozon zalazun zal gamahum."),
        ab("zodozel gelazem om bluwen."),
      ].map((input): [string, string[]] => [input, []]),
      // A lone feeling or sake word, a citation, a command with no command before it, a bare can't, a lone clause join.
      ...[ab("thawetham."), ab("thudathumum."), ab("azozon."), ab("yol hadurom."), ab("zazozon hodaxol."), ab("hodaxol zazozon."), ab("xal.")].map((input): [string, string[]] => [input, []]),
      // After a sentence, a reply.
      ...[ab("hal."), ab("dodozel."), ab("balazun."), ab("gelazem."), ab("zul godozel."), ab("zodozel om bluwen."), ab("zazozon hodaxol."), ab("hodaxol zazozon.")].map((r): [string, string[]] => [ab(`zazozon vowurol. ${r}`), reply]),
      [ab("yol vowurol. yol hadurom."), reply],
      // A reply of `/w/` words alone grades the blank's host, a claim's predicate adjective, or the one gradable word before.
      [ab("yel zodozel gelazem. welazem."), reply],
      [ab("yel zazozon guzemel vowurol. wamezem."), reply],
      [ab("yel zazozon vowurol hual. wamezem."), reply],
      // A reply that fills a blank is a blank answer.
      [ab("yel war guzemel zazozon. wal."), ["reading.blankAnswer"]],
      [ab("yel zar vowurol. zazozon."), ["reading.blankAnswer"]],
      // A one-noun citation after a blank that asks for a noun is a blank answer too, with or without a statement word.
      [ab("yel zar vowurol. azozon."), ["reading.blankAnswer"]],
      [ab("yel zar vowurol. yal azozon."), ["reading.blankAnswer"]],
      [ab("yel dar zazozon vayebel. odozel."), ["reading.blankAnswer"]],
      [ab("yel bar zazozon vezuyol. alazun."), ["reading.blankAnswer"]],
      // A citation that cannot fill the blank, or a guess that leaves it open, is none.
      [ab("yel gar zodozel. azozon."), []],
      [ab("yel zodozel om blar vowurol. alazun."), []],
      [ab("yel zar vowurol. yel azozon."), []],
      // A phrase with no end mark is no sentence.
      [ab("zexual blohahal"), []],
      // A lone `vul` after a sentence with a verb denies it, and after a verbless claim its one predicate: its `/ɡ/` word,
      // or a place claim's landmark (fill-ask-jobs.md#short-replies); as the sentence's own denial, it is no reply.
      [ab("yel zahelan vowurol. vul."), reply],
      [ab("zazozon vowurol vul. vul."), reply],
      [ab("zodozel gelazem. vul."), reply],
      [ab("zalazun gorel blazozon. vul."), reply],
      [ab("zodozel al blohahal. vul."), reply],
      [ab("zazozon vowurol vul."), []],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, ids(input).filter((id) => READINGS.includes(id))]),
      cases,
    );
  });

  it(ab("comparative-arity.md#covarying: two clauses on xoel or xuol, each with one digitless gral, hral or bral", "xoel", "xuol", "gral, hral or bral"), () => {
    const cases: [string, boolean][] = [
      [ab("zazozon hral vowurol xoel zalazun hral vezuvel."), true],
      [ab("zazozon hral vowurol xuol zalazun hral vezuvel."), true],
      [ab("zogozelx gral vuzuvem xoel zodozelx gral vuzuvem."), true],
      [ab("zazozon bral vavurol xoel zalazun bral vudurul."), true],
      [ab("zazozon dodelx gral vozedal xoel zalazun hral vezuvel."), true],
      // A number with digits is an ordinary amount.
      [ab("zazozon hragel vowurol xoel zalazun hral vezuvel."), false],
      // One clause with no digitless number, another join series, two digitless numbers in a clause, a third clause.
      [ab("zazozon hral vowurol xoel zalazun vezuvel."), false],
      [ab("zazozon hral vowurol xol zalazun hral vezuvel."), false],
      [ab("zazozon dodelx gral hral vozedal xoel zalazun hral vezuvel."), false],
      [ab("zazozon hral vowurol xoel zalazun hral vezuvel xoel zedudal hral vowurol."), false],
      // A rank join's shared scale is not a clause's own scale.
      [ab("zazozon zalazun zol hral vowurol."), false],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, ids(input).includes("reading.covarying")]),
      cases,
    );
  });

  it("reads taught verbless sentences with nothing before them as claims or kept, and rejects any other as a short reply", () => {
    const outcome = (input: string): string | undefined => {
      try {
        const result = parse(input);
        return verblessKind(result.utterances, contextOf(result), 0, 0);
      } catch (error) {
        if (!(error instanceof ConstructionError)) throw error;
        return error.rejection;
      }
    };
    const none = "shortReplyNoSentence";
    const cases: [string, string | undefined][] = [
      // A `/ɡ/` predicate before its subject, graded or a blank; `/h/` words before a noun with one `/ɡ/`.
      ...[ab("gamahum zarl zazozon vowurol."), ab("wawethum goyom zarl zalazun wawethum goyom theyomazozon."), ab("yel gar zodozel."), ab("yel wrar gelazem zodozel."), ab("hual zerulal gohem blugalal.")].map(
        (input): [string, string] => [input, "claim"],
      ),
      // A feeling or sake word with its stance words, a lone topic word, a prohibition, a reaction's hook and `/b/`.
      ...[ab("thomam thobathumum."), ab("thudathumum thahum blerulal."), ab("thawethumam thahul blarl zuwen vezuyol."), ab("theyomazozon thawethumul blalazun."), ab("xazozon."), ab("xanal."), ab("yul gonumul."), ab("yohumal ol blazozon.")].map(
        (input): [string, string] => [input, "kept"],
      ),
      // Any other verbless sentence with nothing before is a short reply with nothing to answer.
      ...[
        ab("gelazem."),
        ab("hal."),
        ab("dodozel."),
        ab("balazun."),
        ab("zul godozel."),
        ab("zodozel om bluwen."),
        ab("gamahum gul."),
        ab("thahum blerulal."),
        ab("zodozel thewom blazozon."),
        ab("zevelal thohem blerulal."),
        ab("thahum blarl zazozon vehohel."),
        ab("herom blarl zazozon vowurol."),
      ].map((input): [string, string] => [input, none]),
      // A hook that opens a sentence reads the sentence before, so with none it is rejected as one (sentence-linkers.md#past-a-period).
      [ab("ul barl zalazun vezuvel."), "linkerNoSentence"],
      // A hinge or hook with its stand-in clause and nothing else is a short reply (*Because Azozon sits.*): after a
      // sentence it parses (the first sentence, with its verb, is not verbless).
      [ab("zalazun veruvol. thahum blarl zazozon vehohel."), undefined],
      [ab("zalazun veruvol. herom blarl zazozon vowurol."), undefined],
      [ab("zalazun veruvol. ul blarl zalazun vezuvel."), undefined],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, outcome(input)]),
      cases,
    );
    // The error's detail prints the hinge's stand-in once.
    assert.throws(() => parse(ab("thahum blarl zazozon vehohel.")), (error: unknown) => error instanceof ConstructionError && error.message.startsWith(ab("thahum blarl zazozon vehohel: ")));
  });

  it("finds a lone /w/ reply's host in the last member of a clause join, as the reader applies a reply there", () => {
    const host = (input: string, bodyIndex: number): string | undefined => {
      const result = parse(input);
      const found = wReplyHost(result, contextOf(result), 0, bodyIndex, result.utterances[0]!.bodies[bodyIndex]!.wReply!);
      return found.kind === "word" ? found.word.raw : found.kind;
    };
    const cases: [string, number][] = [
      // The one gradable word before, in either member, or added by a reply.
      [ab("zazozon vowurol hadurom xam zalazun veruvol. welazem."), 1],
      [ab("zazozon vowurol xam zalazun veruvol hadurom. zahelan. welazem."), 2],
      [ab("zazozon vowurol hadurom xam zalazun veruvol. zahelan. welazem."), 2],
      [ab("zazozon vowurol xam zalazun veruvol. hadurom. welazem."), 2],
      // A reply's noun replaces the last member's subject with its adjective; the reader grades the adverb left there.
      [ab("zazozon vowurol xam zalazun guzemel veruvol hadurom. zalazun. welazem."), 2],
    ];
    assert.deepEqual(
      cases.map(([input, body]) => host(input, body)),
      cases.map(() => ab("hadurom")),
    );
  });

  it("reads a label after a hosted /b/ as an adjective on the landmark, not an offset amount", () => {
    const traced = ids(ab("zazozon vowurol herom blovuvam g_1962."));
    assert.deepEqual(
      ["sentence.hUnitRule.G", "sentence.adjectivePackage.G"].map((id) => traced.includes(id)),
      [false, true],
    );
  });

  it("stays off by default", () => {
    assert.equal(parse(ab("zazozon vowurol.")).constructions, undefined);
  });
});

describe("construction reader notes", () => {
  const tables = loadDefaultTables();
  const index = buildExampleIndex(GRAMMAR_DIR, tables);

  it("writes reader notes with placeholder names, so a note never gives away a doc example's answer", () => {
    // Every capitalized word a doc gloss uses as a noun (house cast, offices, places).
    const names = new Set(index.flatMap((pair) => [...pair.gloss.matchAll(/\b[a-z]{1,2}-←?([A-Z][a-z]+)\b/g)].map((m) => m[1]!)));
    const named = [...constructionReaders(tables)].flatMap(([id, text]) => {
      const used = [...names].filter((name) => new RegExp(`\\b${name}\\b`).test(text));
      return used.length ? [`${id} names ${used.join(", ")}; write X / Y`] : [];
    });
    assert.deepEqual(named, []);
  });
});
