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
      ["zodozer vowurol.", "resolve.content.unbound"],
      ["yalazun.", "token.yVocative"],
      ["yemel.", "token.yInterjection"],
      ["zazozon vowurol.", "sentence.vpCoordPart.V"],
      ["zodozel vuzuvem.", "reading.existence"],
      ["zahelan vowurol. hal.", "reading.shortReply"],
      ["yel har zahelan vowurol. hal.", "reading.blankAnswer"],
      ["yel bar zazozon vezuyol. alazun.", "reading.blankAnswer"],
      ["zodozer gelazem. vul.", "reading.shortReply"],
      ["zuan gogozel guzemel.", "reading.kind"],
      ["yel.", "reading.bareQuestion"],
      ["zazozon vowurol. yal yaol.", "reading.checkBack"],
      ["zazozon vowurol. yuol yuol.", "polar.doubled"],
      ["zazozon vowurol. yaol yuom.", "polar.pair"],
      ["zazozon vowurol thomam.", "overlay.may.stance"],
      // A sake or ability word uses the sake / hostless-ability row of its host.
      ["zazozon vowurol thawethem.", "overlay.relatedness.stance"],
      ["zazozon hodaxol.", "overlay.ability.adverb"],
      // Per-form features of families taught across sections.
      ["zazozon zalazun zal vowurol.", "join.and"],
      ["yel zazozon vowurol.", "force.orExactlyOne"],
      ["zazozon vowurol hual.", "restrictor.always"],
      // A restrictor on `-r` traces the job of its own section, and `hul` the set group's.
      ["zalazun veruvol har.", "restrictor.sometimes"],
      ["zazozon vowurol herulal hul.", "restrictor.set"],
      // Carried frames and a question inside a supposition (evidentiality.md#carry-forward, notional.md#notional-as-if-framing).
      ["zalazun thebam vudurul. zalazun veruvol.", "resolve.carry.channel"],
      ["zalazun theyomazozon vudurul. zalazun vezuvel.", "resolve.carry.holder"],
      ["zazozon theyum vowurol. zazozon vehohel.", "resolve.carry.notional"],
      ["zazozon theyum vowurol. yel theyum vozuyel zazozon.", "resolve.supposition"],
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
      ["zazozon dodozexohahal vayebel.", ["word.family.x", "word.xFamily.compound"]],
      ["zazozon vozuyexal.", ["word.family.x", "word.xFamily.ability"]],
      // A sake word and its role pointer, a reach vowel, a lateral, a holder, a role compound: no `x` at the seam.
      ["zahelan vozuyel thobathel blwuzor.", ["word.xFamily.pointer", "word.xFamily.sake"]],
      ["zalazun gonumuthul.", ["word.xFamily.scope"]],
      ["yol vowurol hewuhothazozon.", ["word.xFamily.lateral"]],
      ["zalazun theyomazozonx vudurul.", ["word.xFamily.holder"]],
      ["zwuzeduyol veruvol.", ["word.xFamily.role"]],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, familyIds(input).sort()]),
      cases,
    );
  });

  it("traces a reaction and what describes it under its own ids, never a call's", () => {
    const turnIds = (input: string): string[] => ids(input).filter((id) => /^sentence\.(leftEdge\.(turnWord|reaction)|turnWord\.|reaction\.)/.test(id));
    const cases: [string, string[]][] = [
      ["yemel gelazem.", ["sentence.leftEdge.reaction", "sentence.reaction.Interjection", "sentence.reaction.adjectivePackage"]],
      ["welazem yemem.", ["sentence.leftEdge.reaction", "sentence.reaction.Interjection", "sentence.reaction.W"]],
      ["glugomam yuburol.", ["sentence.leftEdge.reaction", "sentence.reaction.Interjection", "sentence.reaction.glAdj"]],
      ["yalazun guzemel.", ["sentence.leftEdge.turnWord", "sentence.turnWord.Vocative", "sentence.turnWord.adjectivePackage"]],
      ["glolamam yalazun.", ["sentence.leftEdge.turnWord", "sentence.turnWord.Vocative", "sentence.turnWord.glAdj"]],
      // A reaction and a call in one opening: each keeps its own.
      ["yemel yalazun yol vowurol.", ["sentence.leftEdge.reaction", "sentence.leftEdge.turnWord", "sentence.reaction.Interjection", "sentence.turnWord.Vocative"]],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, turnIds(input).sort()]),
      cases,
    );
  });

  it("traces a lone /ɡ/ join after a plain adjective as its right close, and one after a noun or an -r join as a standalone join", () => {
    // `zodozel gar` (what kind?) and an -r join after an adjective stay standalone joins.
    const cases: [string, string[]][] = [
      ["zodozel gonumul gelazem gal vowurol.", ["sentence.adjectiveCoordPart.adjectiveJoinClose"]],
      ["zodozel gonumul gelazem gam vowurol.", ["sentence.adjectiveCoordPart.adjectiveJoinClose"]],
      ["zodozel gar.", ["sentence.adjectiveCoordPart.standaloneJoin"]],
      ["zodozel gonumul gar.", ["sentence.adjectiveCoordPart.standaloneJoin"]],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, ids(input).filter((id) => id.startsWith("sentence.adjectiveCoordPart."))]),
      cases,
    );
  });

  it("reads a bl- after a feeling as whose stake on STAYING, HELD, UNPLACED, and as the landmark on every other urge", () => {
    const cases: [string, string[]][] = [
      ["thunathulam blazozon.", ["reading.feelingStake"]],
      ["thunathulaem blazozon.", ["reading.feelingStake"]],
      ["thunathuluem blazozon.", ["reading.feelingStake"]],
      ["zonal wawethumam goyom blazozon.", ["reading.feelingStake"]],
      ["thudathumem blazozon.", ["reading.feelingLandmark"]],
      ["thudathumoem blazozon.", ["reading.feelingLandmark"]],
      ["thudathumom blazozon.", ["reading.feelingLandmark"]],
      ["thudathumuom blazozon.", ["reading.feelingLandmark"]],
      ["thudathumum blazozon.", ["reading.feelingLandmark"]],
      ["thudathumuam blazozon.", ["reading.feelingLandmark"]],
      ["thudathumaom blazozon.", ["reading.feelingLandmark"]],
      ["zabowam wawethumel goyom blalazun.", ["reading.feelingLandmark"]],
      // A plain sake word with no feeling tail records neither.
      ["thunathul blazozon.", []],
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
        "zodozel gelazem.",
        "zazozon gamahum.",
        "zagayul gorel blazozon.",
        "zodozel al blohahal.",
        "zol garolem.",
        "zoledel zagedal zal gerulol.",
        "zegodel zededel zoel gelazem.",
        "zual gohalaxowulal gozudal.",
        "zuan gogozel gozudal.",
        "zazozon zalazun zal gamahum.",
        "zodozel gelazem om bluwen.",
      ].map((input): [string, string[]] => [input, []]),
      // A lone feeling or sake word, a citation, a command with no command before it, a bare can't, a lone clause join.
      ...["thawetham.", "thudathumum.", "azozon.", "yol hadurom.", "zazozon hodaxol.", "hodaxol zazozon.", "xal."].map((input): [string, string[]] => [input, []]),
      // After a sentence, a reply.
      ...["hal.", "dodozel.", "balazun.", "gelazem.", "zul godozel.", "zodozel om bluwen.", "zazozon hodaxol.", "hodaxol zazozon."].map((r): [string, string[]] => [`zazozon vowurol. ${r}`, reply]),
      ["yol vowurol. yol hadurom.", reply],
      // A reply of `/w/` words alone grades the blank's host, a claim's predicate adjective, or the one gradable word before.
      ["yel zodozel gelazem. welazem.", reply],
      ["yel zazozon guzemel hual vowurol. wamezem.", reply],
      // A reply that fills a blank is a blank answer.
      ["yel war guzemel zazozon. wal.", ["reading.blankAnswer"]],
      ["yel zar vowurol. zazozon.", ["reading.blankAnswer"]],
      // A one-noun citation after a blank that asks for a noun is a blank answer too, with or without a statement word.
      ["yel zar vowurol. azozon.", ["reading.blankAnswer"]],
      ["yel zar vowurol. yal azozon.", ["reading.blankAnswer"]],
      ["yel dar zazozon vayebel. odozel.", ["reading.blankAnswer"]],
      ["yel bar zazozon vezuyol. alazun.", ["reading.blankAnswer"]],
      // A citation that cannot fill the blank, or a guess that leaves it open, is none.
      ["yel gar zodozel. azozon.", []],
      ["yel zodozel om blar vowurol. alazun.", []],
      ["yel zar vowurol. yel azozon.", []],
      // A phrase with no end mark is no sentence.
      ["zexual blohahal", []],
      // A lone `vul` after a sentence with a verb denies it, and after a verbless claim its one predicate: its `/ɡ/` word,
      // or a place claim's landmark (fill-ask-jobs.md#short-replies); as the sentence's own denial, it is no reply.
      ["yel zahelan vowurol. vul.", reply],
      ["zazozon vowurol vul. vul.", reply],
      ["zodozel gelazem. vul.", reply],
      ["zalazun gorel blazozon. vul.", reply],
      ["zodozel al blohahal. vul.", reply],
      ["zazozon vowurol vul.", []],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, ids(input).filter((id) => READINGS.includes(id))]),
      cases,
    );
  });

  it("comparative-arity.md#covarying: two clauses on xoel or xuol, each with one digitless gral, hral or bral", () => {
    const cases: [string, boolean][] = [
      ["zazozon hral vowurol xoel zalazun hral vezuvel.", true],
      ["zazozon hral vowurol xuol zalazun hral vezuvel.", true],
      ["zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.", true],
      ["zazozon bral vavurol xoel zalazun bral vudurul.", true],
      ["zazozon dodelx gral vozedal xoel zalazun hral vezuvel.", true],
      // A number with digits is an ordinary amount.
      ["zazozon hragel vowurol xoel zalazun hral vezuvel.", false],
      // One clause with no digitless number, another join series, two digitless numbers in a clause, a third clause.
      ["zazozon hral vowurol xoel zalazun vezuvel.", false],
      ["zazozon hral vowurol xol zalazun hral vezuvel.", false],
      ["zazozon dodelx gral hral vozedal xoel zalazun hral vezuvel.", false],
      ["zazozon hral vowurol xoel zalazun hral vezuvel xoel zedudal hral vowurol.", false],
      // A rank join's shared scale is not a clause's own scale.
      ["zazozon zalazun zol hral vowurol.", false],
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
      ...["gamahum zarl zazozon vowurol.", "wawethum goyom zarl zalazun wawethum goyom theyomazozon.", "yel gar zodozel.", "yel wrar gelazem zodozel.", "hual zerulal gohem blugalal."].map(
        (input): [string, string] => [input, "claim"],
      ),
      // A feeling or sake word with its stance words, a lone topic word, a prohibition, a reaction's hook and `/b/`.
      ...["thomam thobathumum.", "thudathumum thahum blerulal.", "thawethumam thahul blarl zuwen vezuyol.", "theyomazozon thawethumul blalazun.", "xazozon.", "xanal.", "yul gonumul.", "yohumal ol blazozon."].map(
        (input): [string, string] => [input, "kept"],
      ),
      // Any other verbless sentence with nothing before is a short reply with nothing to answer.
      ...[
        "gelazem.",
        "hal.",
        "dodozel.",
        "balazun.",
        "zul godozel.",
        "zodozel om bluwen.",
        "gamahum gul.",
        "thahum blerulal.",
        "zodozel thewom blazozon.",
        "zevelal thohem blerulal.",
        "thahum blarl zazozon vehohel.",
        "herom blarl zazozon vowurol.",
      ].map((input): [string, string] => [input, none]),
      // A hook that opens a sentence reads the sentence before, so with none it is rejected as one (sentence-linkers.md#past-a-period).
      ["ul barl zalazun vezuvel.", "linkerNoSentence"],
      // A hinge or hook with its stand-in clause and nothing else is a short reply (*Because Azozon sits.*): after a
      // sentence it parses (the first sentence, with its verb, is not verbless).
      ["zalazun veruvol. thahum blarl zazozon vehohel.", undefined],
      ["zalazun veruvol. herom blarl zazozon vowurol.", undefined],
      ["zalazun veruvol. ul blarl zalazun vezuvel.", undefined],
    ];
    assert.deepEqual(
      cases.map(([input]) => [input, outcome(input)]),
      cases,
    );
    // The error's detail prints the hinge's stand-in once.
    assert.throws(() => parse("thahum blarl zazozon vehohel."), (error: unknown) => error instanceof ConstructionError && error.message.startsWith("thahum blarl zazozon vehohel: "));
  });

  it("finds a lone /w/ reply's host in the last member of a clause join, as the reader applies a reply there", () => {
    const host = (input: string, bodyIndex: number): string | undefined => {
      const result = parse(input);
      const found = wReplyHost(result, contextOf(result), 0, bodyIndex, result.utterances[0]!.bodies[bodyIndex]!.wReply!);
      return found.kind === "word" ? found.word.raw : found.kind;
    };
    const cases: [string, number][] = [
      // The one gradable word before, in either member, or added by a reply.
      ["zazozon vowurol hadurom xam zalazun veruvol. welazem.", 1],
      ["zazozon vowurol xam zalazun veruvol hadurom. hal. welazem.", 2],
      ["zazozon vowurol hadurom xam zalazun veruvol. hal. welazem.", 2],
      ["zazozon vowurol xam zalazun veruvol. hadurom. welazem.", 2],
      // A reply's noun replaces the last member's subject with its adjective; the reader grades the adverb left there.
      ["zazozon vowurol xam zalazun guzemel veruvol hadurom. zalazun. welazem.", 2],
    ];
    assert.deepEqual(
      cases.map(([input, body]) => host(input, body)),
      cases.map(() => "hadurom"),
    );
  });

  it("reads a label after a hosted /b/ as an adjective on the landmark, not an offset amount", () => {
    const traced = ids("zazozon vowurol herom blovuvam g_1962.");
    assert.deepEqual(
      ["sentence.hUnitRule.G", "sentence.adjectivePackage.G"].map((id) => traced.includes(id)),
      [false, true],
    );
  });

  it("stays off by default", () => {
    assert.equal(parse("zazozon vowurol.").constructions, undefined);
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
