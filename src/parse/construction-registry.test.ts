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

describe("construction registry", () => {
  it("covers every sentence-grammar production, and only those", () => {
    const grammar = sentenceGrammarKeys(sentenceGrammar());
    const registered = new Set([...CONSTRUCTIONS.keys()].filter((id) => id.startsWith("sentence.")));
    assert.deepEqual([...grammar].filter((key) => !registered.has(key)).sort(), [], "grammar keys with no entry");
    assert.deepEqual([...registered].filter((key) => !grammar.has(key)).sort(), [], "entries with no grammar key");
  });

  it("gives every closed overlay row its own construction", () => {
    const overlays = [...loadDefaultTables().overlays.values()];
    assert.ok(overlays.length > 0);
    for (const o of overlays) assert.ok(CONSTRUCTIONS.has(`overlay.${o.senseForm}.${o.pos}`), `${o.senseForm} + ${o.pos}`);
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
      ["zuan gogozel guzemel.", "reading.kind"],
      ["yel.", "reading.bareQuestion"],
      ["yuol yuol.", "polar.doubled"],
      ["yaol yuom.", "polar.pair"],
      ["zazozon vowurol thomam.", "overlay.omam.th"],
      // A sake or ability word uses the sake / hostless-ability row of its host.
      ["zazozon vowurol thawethem.", "overlay.awem.th"],
      ["zazozon hodaxol.", "overlay.odam.h"],
      // Per-form features of families taught across sections.
      ["zazozon zalazun zal vowurol.", "join.a"],
      ["yel zazozon vowurol.", "force.e"],
      ["zazozon vowurol hual.", "restrictor.always"],
      // Carried frames and a question inside a supposition (evidentiality.md#carry-forward, notional.md#notional-as-if-framing).
      ["zalazun thebam vudurul. zalazun veruvol.", "resolve.carry.channel"],
      ["zalazun theyomazozon vudurul. zalazun vezuvel.", "resolve.carry.holder"],
      ["zazozon theyum vowurol. zazozon vehohel.", "resolve.carry.notional"],
      ["zazozon theyum vowurol. yel theyum vozuyel zazozon.", "resolve.supposition"],
    ];
    for (const [input, expected] of cases) {
      const ids = parse(input, undefined, { constructions: true }).constructions ?? [];
      assert.ok(ids.includes(expected), `${input} → ${ids.join(" ")}`);
      for (const id of ids) assert.ok(CONSTRUCTIONS.has(id), `unregistered ${id} from ${input}`);
    }
  });

  it("traces a lone /ɡ/ join after a plain adjective as its right close, and one after a noun as a standalone join", () => {
    const ids = (input: string): string[] => parse(input, undefined, { constructions: true }).constructions ?? [];
    for (const input of ["zodozel gonumul gelazem gal vowurol.", "zodozel gonumul gelazem gam vowurol."]) {
      assert.ok(ids(input).includes("sentence.gCoordPart.gJoinClose"), `${input} → ${ids(input).join(" ")}`);
      assert.ok(!ids(input).includes("sentence.gCoordPart.standaloneJoin"), `${input} → ${ids(input).join(" ")}`);
    }
    // `zodozel gar` (what kind?) and an -r join after an adjective stay standalone joins.
    for (const input of ["zodozel gar.", "zodozel gonumul gar."]) {
      assert.ok(ids(input).includes("sentence.gCoordPart.standaloneJoin"), `${input} → ${ids(input).join(" ")}`);
      assert.ok(!ids(input).includes("sentence.gCoordPart.gJoinClose"), `${input} → ${ids(input).join(" ")}`);
    }
  });

  it("reads a bl- after a feeling as whose stake on STAYING, HELD, UNPLACED, and as the landmark on every other urge", () => {
    const cases: [string, "reading.feelingStake" | "reading.feelingLandmark"][] = [
      ["thunathulam blazozon.", "reading.feelingStake"],
      ["thunathulaem blazozon.", "reading.feelingStake"],
      ["thunathuluem blazozon.", "reading.feelingStake"],
      ["zonal wawethumam goyom blazozon.", "reading.feelingStake"],
      ["thudathumem blazozon.", "reading.feelingLandmark"],
      ["thudathumoem blazozon.", "reading.feelingLandmark"],
      ["thudathumom blazozon.", "reading.feelingLandmark"],
      ["thudathumuom blazozon.", "reading.feelingLandmark"],
      ["thudathumum blazozon.", "reading.feelingLandmark"],
      ["thudathumuam blazozon.", "reading.feelingLandmark"],
      ["thudathumaom blazozon.", "reading.feelingLandmark"],
      ["zabowam wawethumel goyom blalazun.", "reading.feelingLandmark"],
    ];
    for (const [input, expected] of cases) {
      const ids = parse(input, undefined, { constructions: true }).constructions ?? [];
      const other = expected === "reading.feelingStake" ? "reading.feelingLandmark" : "reading.feelingStake";
      assert.ok(ids.includes(expected) && !ids.includes(other), `${input} → ${ids.join(" ")}`);
    }
    // A plain sake word with no feeling tail records neither.
    const plain = parse("thunathul blazozon.", undefined, { constructions: true }).constructions ?? [];
    assert.ok(!plain.some((id) => id.startsWith("reading.feeling")), plain.join(" "));
  });

  it("reads a verbless subject + predicate as a claim, and any other verbless sentence as a short reply", () => {
    const has = (input: string, id: string): boolean => (parse(input, undefined, { constructions: true }).constructions ?? []).includes(id);
    const claims = [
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
    ];
    for (const input of claims) assert.ok(!has(input, "reading.shortReply") && !has(input, "reading.existence"), input);
    // A lone feeling or sake word, a citation, a command with no command before it, a bare can't, a lone clause join.
    for (const input of ["thawetham.", "thudathumum.", "azozon.", "yol hadurom.", "zazozon hodaxol.", "hodaxol zazozon.", "xal."]) assert.ok(!has(input, "reading.shortReply"), input);
    const replies = ["hal.", "dodozel.", "balazun.", "gelazem.", "zul godozel.", "zodozel om bluwen.", "zazozon hodaxol.", "hodaxol zazozon."];
    for (const reply of replies) assert.ok(has(`zazozon vowurol. ${reply}`, "reading.shortReply"), reply);
    assert.ok(has("yol vowurol. yol hadurom.", "reading.shortReply"));
    // A reply of `/w/` words alone grades the blank's host, a claim's predicate adjective, or the one gradable word before.
    for (const input of ["yel zodozel gelazem. welazem.", "yel zazozon guzemel hual vowurol. wamezem."]) assert.ok(has(input, "reading.shortReply"), input);
    assert.ok(has("yel war guzemel zazozon. wal.", "reading.blankAnswer"));
    // With nothing before, a short reply is rejected (a bare can't is kept); a reply that fills a blank is a blank answer.
    for (const reply of replies.slice(0, 6)) assert.throws(() => parse(reply), (error: unknown) => error instanceof ConstructionError && error.rejection === "shortReplyNoSentence", reply);
    assert.ok(has("yel zar vowurol. zazozon.", "reading.blankAnswer") && !has("yel zar vowurol. zazozon.", "reading.shortReply"));
    // A phrase with no end mark is no sentence.
    assert.ok(!has("zexual blohahal", "reading.shortReply"));
    // A lone `vul` after a sentence with a verb denies it; after a verbless claim, or as the sentence's own denial, it is no reply.
    assert.ok(has("yel zahelan vowurol. vul.", "reading.shortReply") && has("zazozon vowurol vul. vul.", "reading.shortReply"));
    for (const input of ["zodozel gelazem. vul.", "zazozon vowurol vul."]) assert.ok(!has(input, "reading.shortReply"), input);
    assert.ok(has("zodozel vuzuvem.", "reading.existence"));
  });

  it("comparative-arity.md#covarying: two clauses on xoel or xuol, each with one digitless gral, hral or bral", () => {
    const has = (input: string): boolean => (parse(input, undefined, { constructions: true }).constructions ?? []).includes("reading.covarying");
    const covarying = [
      "zazozon hral vowurol xoel zalazun hral vezuvel.",
      "zazozon hral vowurol xuol zalazun hral vezuvel.",
      "zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.",
      "zazozon bral vavurol xoel zalazun bral vudurul.",
      "zazozon dodelx gral vozedal xoel zalazun hral vezuvel.",
    ];
    for (const input of covarying) assert.ok(has(input), input);
    const plain = [
      // A number with digits is an ordinary amount.
      "zazozon hragel vowurol xoel zalazun hral vezuvel.",
      // One clause with no digitless number, another join series, two digitless numbers in a clause, a third clause.
      "zazozon hral vowurol xoel zalazun vezuvel.",
      "zazozon hral vowurol xol zalazun hral vezuvel.",
      "zazozon dodelx gral hral vozedal xoel zalazun hral vezuvel.",
      "zazozon hral vowurol xoel zalazun hral vezuvel xoel zedudal hral vowurol.",
      // A rank join's shared scale is not a clause's own scale.
      "zazozon zalazun zol hral vowurol.",
    ];
    for (const input of plain) assert.ok(!has(input), input);
  });

  it("reads taught verbless sentences with nothing before them as claims or kept, not short replies", () => {
    const kind = (input: string): string | undefined => {
      const result = parse(input);
      const context = { shared: result.resolve?.shared ?? [], goodbyes: result.resolve?.goodbyes ?? [] };
      return verblessKind(result.utterances, context, 0, 0);
    };
    // A `/ɡ/` predicate before its subject, graded or a blank; `/h/` words before a noun with one `/ɡ/`.
    for (const input of ["gamahum zarl zazozon vowurol.", "wawethum goyom zarl zalazun wawethum goyom theyomazozon.", "yel gar zodozel.", "yel wrar gelazem zodozel.", "hual zerulal gohem blugalal."]) {
      assert.equal(kind(input), "claim", input);
    }
    // A feeling or sake word with its stance words, a lone topic word, a prohibition, a reaction's hook and `/b/`.
    const kept = ["thomam thobathumum.", "thudathumum thahum blerulal.", "thawethumam thahul blarl zuwen vezuyol.", "theyomazozon thawethumul blalazun.", "xazozon.", "xanal.", "yul gonumul.", "yohumal ol blazozon."];
    for (const input of kept) assert.equal(kind(input), "kept", input);
    // Any other verbless sentence with nothing before is a short reply with nothing to answer.
    for (const input of ["gelazem.", "hal.", "dodozel.", "gamahum gul.", "thahum blerulal.", "zodozel thewom blazozon.", "zevelal thohem blerulal.", "thahum blarl zazozon vehohel.", "herom blarl zazozon vowurol.", "ul barl zalazun vezuvel."]) {
      assert.throws(() => parse(input), (error: unknown) => error instanceof ConstructionError && error.rejection === "shortReplyNoSentence", input);
    }
    // A hinge or hook with its stand-in clause and nothing else is a short reply (*Because Azozon sits.*): after a sentence it parses.
    for (const input of ["zalazun veruvol. thahum blarl zazozon vehohel.", "zalazun veruvol. herom blarl zazozon vowurol.", "zalazun veruvol. ul blarl zalazun vezuvel."]) assert.doesNotThrow(() => parse(input), input);
    // The error's detail prints the hinge's stand-in once.
    assert.throws(() => parse("thahum blarl zazozon vehohel."), (error: unknown) => error instanceof ConstructionError && error.rejection === "shortReplyNoSentence" && error.message.startsWith("thahum blarl zazozon vehohel: "));
  });

  it("finds a lone /w/ reply's host in the last member of a clause join, as the reader applies a reply there", () => {
    const host = (input: string, bodyIndex: number): string | undefined => {
      const result = parse(input);
      const context = { shared: result.resolve?.shared ?? [], goodbyes: result.resolve?.goodbyes ?? [] };
      const found = wReplyHost(result, context, 0, bodyIndex, result.utterances[0]!.bodies[bodyIndex]!.wReply!);
      return found.kind === "word" ? found.word.raw : found.kind;
    };
    // The one gradable word before, in either member, or added by a reply.
    assert.equal(host("zazozon vowurol hadurom xam zalazun veruvol. welazem.", 1), "hadurom");
    assert.equal(host("zazozon vowurol xam zalazun veruvol hadurom. hal. welazem.", 2), "hadurom");
    assert.equal(host("zazozon vowurol hadurom xam zalazun veruvol. hal. welazem.", 2), "hadurom");
    assert.equal(host("zazozon vowurol xam zalazun veruvol. hadurom. welazem.", 2), "hadurom");
    // A reply's noun replaces the last member's subject with its adjective; the reader grades the adverb left there.
    assert.equal(host("zazozon vowurol xam zalazun guzemel veruvol hadurom. zalazun. welazem.", 2), "hadurom");
  });

  it("reads a label after a hosted /b/ as an adjective on the landmark, not an offset amount", () => {
    const ids = parse("zazozon vowurol herom blovuvam g_1962.", undefined, { constructions: true }).constructions ?? [];
    assert.ok(!ids.includes("sentence.hUnitRule.G"), ids.join(" "));
    assert.ok(ids.includes("sentence.gPackage.G"), ids.join(" "));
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
    for (const [id, text] of constructionReaders(tables)) {
      const used = [...names].filter((name) => new RegExp(`\\b${name}\\b`).test(text));
      assert.deepEqual(used, [], `${id} names ${used.join(", ")}; write X / Y`);
    }
  });
});
