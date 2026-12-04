/**
 * Reader values the realizer reads (phase 15's core units): each case reads one text and checks the values one change
 * put in the reading. Kept apart from `read.test.ts`, which is near the code-layout ceiling.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { readText } from "./read.js";
import type { Detail, Frame, Reading } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);

const read = (text: string): Reading[] => readText(text, tables);

/** Every object under `value` with the given `key`, skipping the links back up the tree. */
function keyed(value: unknown, key: string, seen = new Set<object>()): (Frame | Detail)[] {
  if (value === null || typeof value !== "object" || seen.has(value) || typeof (value as { raw?: unknown }).raw === "string") return [];
  seen.add(value);
  const own = (value as { key?: string }).key === key ? [value as Frame | Detail] : [];
  return [...own, ...Object.entries(value).filter(([k]) => !["source", "people"].includes(k)).flatMap(([, child]) => keyed(child, key, seen))];
}

describe("reader (C15): values the realizer reads", () => {
  it("sentence-linkers.md: a force a linker carries past the period says so, with the turn's question type", () => {
    const [, second] = read("yel zodozel vowurol. xezem zogozel veruvol.");
    const force = second!.frames.find((f) => f.key === "edge:force");
    assert.equal(force?.values.carried, "linker");
    assert.equal(force?.values.ask, "yesNo");
  });

  it("sentence-linkers.md: a `-r` linker resuming a published one keeps the resumed linker's gloss", () => {
    const [, , third] = read("zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.");
    const linker = third!.links.find((l) => l.kind === "linker");
    assert.equal(linker?.values?.gloss, "therefore");
    assert.equal(linker?.values?.ending, "r");
    assert.equal(linker?.values?.root, undefined);
  });

  it("spans.md: a span word keeps its bracket, marks, editorial close and letter; an opaque span its payload", () => {
    const literal = read("zahelan d@[onuren alazun] vozuyel.")[0]!.claim.roles.d;
    assert.ok(literal?.kind === "literal");
    assert.equal(literal.values?.bracket, "[");
    assert.equal(literal.values?.marks, "@");
    const aside = read("zazozon vowurol th(zemem gelazem).")[0]!.claim.details.find((d) => d.values.bracket === "(");
    assert.equal(aside?.values.pos, "th");
    const [closed] = keyed(read("zazozon d[abezum#] vezuyol."), "unit:writingSpan") as Frame[];
    assert.equal(closed?.values.close, "#");
    const [loan] = keyed(read("zazozon h<allegro> vowurol."), "unit:writingSpan") as Frame[];
    assert.equal(loan?.values.payload, "allegro");
    assert.equal(loan?.values.bracket, "<");
    assert.equal(loan?.values.pos, "h");
  });

  it("extra-noun-hooks.md: a hook on the left of its landmark is a detail of the term it follows", () => {
    const [reading] = read("zazozon danal om balazun vayebel.");
    const term = reading!.claim.roles.d;
    assert.ok(term && "details" in term && term.details?.some((d) => d.values.onLeft));
  });

  it("social-ties.md#genitive: a hook after a noun's adjective is a detail of that noun, after the adjective", () => {
    const [reading] = read("zodozel gelazem om buwen vezuvel.");
    const term = reading!.claim.roles.z;
    const details = term && "details" in term ? term.details : undefined;
    assert.deepEqual(details?.map((d) => d.key), ["slot:adj", "hookJob:genitive"]);
    assert.equal(details?.[1]?.values.onLeft, "true");
    assert.equal(reading!.claim.details.length, 0);
  });

  it("proper-names.md#titled-phrases: a hook on -n names the unit it titles with its landmark", () => {
    const titled = (text: string) => keyed(read(text), "hookJob:extraNoun").map((d) => d.values.titleLeft);
    assert.deepEqual(titled("zazozon danal aon babewol varuyol."), ["d"]);
    assert.deepEqual(titled("zazozon vozuyel aon bedudal."), ["v"]);
    assert.deepEqual(titled("zazozon vozuyel aol bedudal."), [undefined]);
  });

  it("conversation-length.md: a talk-length greeting hosts the name it greets with", () => {
    const [named] = read("alazuxen.");
    const greeting = named!.frames.find((f) => f.key === "reading:greeting");
    assert.ok(greeting?.hosted?.kind === "thing" && greeting.hosted.root === "alazu");
    const [speaker] = read("uwexun.");
    assert.equal(speaker!.frames.find((f) => f.key === "reading:greeting")?.hosted?.kind, "speaker");
  });

  it("viewpoint.md: a lateral word keeps its arrow root and anchor; facing a landmark, its reach and the landmark", () => {
    const [plain] = keyed(read("yol vowurol hewuhothazozon."), "unit:h");
    assert.equal(plain?.values.built, "lateral");
    assert.equal(plain?.values.root, "ewuho");
    assert.equal(plain?.values.anchor, "azozo");
    const [facing] = keyed(read("zazozon vowurol honuhothel blohel."), "unit:h");
    assert.equal(facing?.values.built, "lateral");
    assert.equal(facing?.values.landmark, "true");
    assert.ok(facing?.hosted);
  });

  it("numeric-derivation.md: a numeric prefix keys xFamily:numeric, on /th/ a stance word, each body its own number", () => {
    const [adverb] = keyed(read("hrumoxuzubam vuzuvem."), "xFamily:numeric");
    assert.deepEqual([adverb?.values.built, adverb?.values.number, adverb?.values.root], ["numeric", "-0", "uzuba"]);
    const [stance] = keyed(read("thragexezuyol vuzuvem."), "slot:th");
    assert.deepEqual([stance?.values.built, stance?.values.number, stance?.values.root], ["numeric", "+3", "ezuyo"]);
    const body = (text: string) => (read(text)[0]!.claim.roles.z as { values?: Record<string, string> } | undefined)?.values?.number;
    assert.equal(body("zragewaxazulam vayebel."), "+3e");
    assert.equal(body("zrawagexolamal vayebel."), "+e3");
  });

  it("number-markers.md: a number word keeps its marker apart from its number", () => {
    const [stance] = keyed(read("zalazun vowurol th+70."), "lexReading:number:th");
    assert.equal(stance?.values.number, "+70");
    assert.equal(stance?.values.marker, "+");
    const verb = read("zazozon vrawal.")[0]!.claim.verb;
    const values = verb && "values" in verb ? (verb.values as Record<string, string> | undefined) : undefined;
    assert.equal(values?.marker, "+");
    assert.ok(values?.number);
  });
});

describe("reader (U19): values the realizer reads", () => {
  it("sentence-linkers.md#continue-x: a sentence-initial xun marks its denial as the linker's", () => {
    const [, second] = read("zazozon vehohel. xun zazozor vowurol.");
    const verb = second!.claim.verb;
    assert.equal(verb?.kind, "list");
    assert.equal(verb?.kind === "list" ? verb.frames?.[0]?.values.from : undefined, "linker");
  });

  it("clause-sequence.md#clause-sequence: an in-sentence xun's denial has no linker mark", () => {
    const [denial] = keyed(read("zazozon vehohel xun zazozor vowurol."), "joinSeries:u");
    assert.ok(denial);
    assert.equal(denial.values.from, undefined);
  });

  it("evidentiality.md#carry-forward: a written yal that ends a carried channel says so", () => {
    const [, ends] = read("zalazun thebam vudurul. yal zalazun vezuvel.");
    assert.equal(ends!.frames.find((f) => f.key === "edge:force")?.values.endsCarry, "yes");
    const [lone] = read("yal zalazun vezuvel.");
    assert.equal(lone!.frames.find((f) => f.key === "edge:force")?.values.endsCarry, undefined);
  });

  it("comparative-arity.md#covarying: each clause's digitless number is its scale, and the covarying link says which way the two move", () => {
    const covarying = (text: string): Record<string, string> | undefined => read(text)[0]!.links.find((l) => l.kind === "covarying")?.values;
    const [same] = read("zazozon hral vowurol xoel zalazun hral vezuvel.");
    assert.deepEqual(same!.links.find((l) => l.kind === "covarying")?.values, { direction: "same", scales: "frequency,frequency" });
    const members = same!.claim.clauses?.kind === "list" ? same!.claim.clauses.members : [];
    assert.deepEqual(members.map((m) => (m.kind === "clause" ? m.reading.claim.details.map((d) => d.values.scale) : [])), [["frequency"], ["frequency"]]);
    assert.deepEqual(covarying("zazozon hral vowurol xuol zalazun hral vezuvel."), { direction: "opposite", scales: "frequency,frequency" });
    assert.deepEqual(covarying("zogozelx gral vuzuvem xoel zodozelx gral vuzuvem."), { direction: "same", scales: "amount,amount" });
    // A mixed pair: `gral` on its noun, `bral` in /b/.
    const [mixed] = read("zazozon dodelx gral vozedal xuol zalazun bral vavurol.");
    assert.deepEqual(mixed!.links.find((l) => l.kind === "covarying")?.values, { direction: "opposite", scales: "amount,time" });
    const [first, second] = mixed!.claim.clauses?.kind === "list" ? mixed!.claim.clauses.members.map((m) => (m.kind === "clause" ? m.reading.claim : undefined)) : [];
    const eaten = first?.roles.d;
    assert.deepEqual(eaten?.kind === "thing" ? eaten.details.map((d) => d.values.scale) : undefined, ["amount"]);
    assert.equal(second?.roles.b?.kind === "number" ? second.roles.b.values?.scale : undefined, "time");
    // A number with digits is an ordinary amount; two digitless numbers in one clause, another series, or a clause with none: no covarying reading.
    for (const text of [
      "zazozon hragel vowurol xoel zalazun hral vezuvel.",
      "zazozon dodelx gral hral vozedal xoel zalazun hral vezuvel.",
      "zazozon hral vowurol xol zalazun hral vezuvel.",
      "zazozon hral vowurol xoel zalazun vezuvel.",
    ]) {
      assert.equal(covarying(text), undefined, text);
      assert.deepEqual(keyed(read(text), "lexReading:number").filter((d) => d.values.scale), [], text);
    }
  });

  it("verb-and-stance-joins.md#vp-clause-forms: the shared noun's role letter is on the verbShared link", () => {
    const [reading] = read("zazozon vugudol vozedal val dabedal.");
    assert.deepEqual(reading!.links.find((l) => l.kind === "verbShared")?.values, { part: "d" });
  });

  it("verb-and-stance-joins.md#vp-clause-forms: a shared /h/ adverb after the join is a claim detail its verbShared link names", () => {
    const [reading] = read("zalazun vezuyol varal val bazozon hahunom.");
    const links = reading!.links.filter((l) => l.kind === "verbShared");
    assert.deepEqual(links.map((l) => l.values), [{ part: "b" }, { part: "h" }]);
    const adverb = reading!.claim.details.find((d) => d.key === "unit:h");
    assert.ok(adverb);
    assert.deepEqual(links[1]!.details, [adverb]);
    assert.equal(links[1]!.details![0], adverb);
    const [front] = read("hahunom zalazun vezuyol varal val bazozon.");
    assert.deepEqual(front!.links.filter((l) => l.kind === "verbShared").map((l) => l.values), [{ part: "b" }]);
  });

  it("spans.md#pos: a cite in the verb slot is a quote term with its readings", () => {
    const [reading] = read("zazozon v[vezohul].");
    const verb = reading!.claim.verb;
    assert.equal(verb?.kind, "quote");
    assert.equal(verb?.kind === "quote" ? verb.readings.length : 0, 1);
  });
});

describe("reader (C19): values the realizer reads", () => {
  it("spans-as-words.md#gl-spans: a /ɡ/ span before its noun has side gl; one after it has no side", () => {
    const [before] = keyed(read("gl(gerulol) zodozel vowurol."), "unit:writingSpan") as Frame[];
    assert.equal(before?.values.side, "gl");
    assert.equal(before?.values.pos, "g");
    const [after] = keyed(read("zodozel g(gerulol) vowurol."), "unit:writingSpan") as Frame[];
    assert.equal(after?.values.side, undefined);
    assert.equal(after?.values.pos, "g");
  });

  it("spans-as-words.md#mention: the topic link carries the mention marker's root, ending and gloss", () => {
    const [reading] = read("glegol x[odoze] zalen gamezem.");
    const topic = reading!.links.find((l) => l.kind === "topic");
    assert.equal(topic?.values?.root, "ego");
    assert.equal(topic?.values?.ending, "l");
    assert.equal(topic?.values?.gloss, "MENTION");
  });

  it("verb-and-stance-joins.md#standalone-stance-joins: an asked standalone -r join of any vowel is the fill-ask blank", () => {
    for (const [text, key] of [["yel thar zazozon vowurol.", "joinSeries:a"], ["yel thuar zazozon vowurol.", "joinSeries:ua"], ["yel thuor zazozon vowurol.", "joinSeries:uo"]] as const) {
      const [reading] = read(text);
      assert.deepEqual(reading!.unread, [], text);
      const blank = reading!.claim.details.find((d) => d.key === key);
      assert.equal(blank?.values.ask, "fillAsk", text);
      assert.equal(blank?.values.pos, "th", text);
    }
  });

  it("list-verbs.md#list-verbs: a list verb is no name, and its gloss is the act its vowel names", () => {
    const verb = read("zazozon daledel van.")[0]!.claim.verb;
    assert.ok(verb?.kind === "thing");
    assert.equal(verb.named, false);
    assert.equal(verb.values?.gloss, "includes");
    assert.equal(verb.values?.ending, "n");
  });
  it("pronouns.md#resume-r: a topic word on -r carries the label of the most recent word with its stem", () => {
    for (const [text, label] of [
      ["zarowel welazem gerulol. zalazun vabuvul. xelazer zazozon vozumul.", "very"],
      ["zalazun hewem blazozon vemowul. zazozon vabuvul. xewer zahelan vozumul.", "like"],
      ["zazozon vabuvul. xazozor vozumul.", "Azozon"],
    ] as const) {
      const link = read(text).at(-1)!.links.find((l) => l.key === "unit:linker");
      assert.equal(link?.values?.label, label, text);
      assert.equal(link?.values?.ending, "r", text);
    }
  });
  it("spans-as-words.md#mention: a mention's cite is a literal whose content is its words' reading; an opaque one has none", () => {
    const cite = read("glegol z[zazozon vozuyel] gamezem.")[0]!.claim.roles.z;
    assert.ok(cite?.kind === "literal");
    assert.equal(cite.payload, "zazozon vozuyel");
    const verb = cite.content?.[0]?.claim.verb;
    assert.ok(verb?.kind === "thing" && verb.head.raw === "vozuyel");
    for (const text of ["glegol z<kimchi> gamezem.", "glegol z[odoze] gamezem."]) {
      const reading = read(text)[0]!;
      const bare = reading.claim.roles.z;
      assert.ok(bare?.kind === "literal", text);
      assert.equal(bare.content, undefined, text);
      assert.deepEqual(reading.unread, [], text);
    }
  });

  it("say-people-places.md: a plain word on -r resuming a relation word keeps the resumed word's gloss", () => {
    const [, mic] = read("zalazun hewem blazozon vemowul. zuzewel gewer.");
    const predicate = mic!.claim.predicate[0];
    assert.ok(predicate?.kind === "thing");
    assert.equal(predicate.values?.gloss, "like");
    assert.equal(predicate.details?.[0]?.values.gloss, "like");
    const [, radio] = read("zalazun hewem blazozon vemowul. zarowel wewer gelazem.");
    assert.equal(keyed(radio, "slot:w")[0]?.values.gloss, "like");
    const [, broadcast] = read("zalazun hewem blazozon vemowul. zahelan hewer varowem.");
    assert.equal(broadcast!.claim.details.find((d) => d.key === "unit:h")?.values.gloss, "like");
  });

  it("dated-channel.md#counting-from-now: a date on a channel dates the event as h_#22,7 does, and the channel keeps it", () => {
    const [hosted] = read("zazozon thebam bl_#22,7 vowurol.");
    const [adverb] = read("h_#22,7 zazozon vowurol.");
    const date = (reading: Reading) => reading.claim.details.filter((d) => d.key === "lexReading:number").map((d) => ({ kind: d.kind, values: d.values }));
    assert.deepEqual(date(hosted!), date(adverb!));
    assert.deepEqual(date(hosted!)[0]?.values, { number: "_#22,7", marker: "_#", ending: "l" });
    const channel = hosted!.frames.find((f) => f.member === "channel");
    assert.equal(channel?.hosted?.kind, "number");
    const [some] = read("zazozon thebam blrel vowurol.");
    assert.deepEqual(date(some!)[0]?.values, { number: "_", marker: "_", ending: "l" });
    const [offset] = read("zazozon thevum blugorum grugel vowurol.");
    assert.deepEqual(date(offset!), []);
  });
});
