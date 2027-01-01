/**
 * Reader values the realizer reads (phase 15's core units): each case reads one text and checks the values one change
 * put in the reading. Kept apart from `read.test.ts`, which is near the code-layout ceiling.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readText } from "./read.js";
import type { Detail, Frame, Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { claimRoleOfCode } from "./claim-roles.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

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
    const [, second] = read(ab("yel zodozel vowurol. xezem zogozel veruvol."));
    const force = second!.frames.find((f) => f.key === "edge:force");
    assert.deepEqual([force?.values["carried"], force?.values["ask"]], ["linker", "yesNo"]);
  });

  it(ab("sentence-linkers.md: a `-r` linker resuming a published one keeps the resumed linker's gloss", "-r"), () => {
    const [, , third] = read(ab("zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel."));
    const linker = third!.links.find((l) => l.kind === "linker");
    assert.deepEqual([linker?.values?.["gloss"], linker?.values?.["ending"], linker?.values?.["root"]], ["therefore", "resume", undefined]);
  });

  it("spans.md: a span word keeps its bracket, marks, editorial close and letter; an opaque span its payload", () => {
    const literal = read(ab("zahelan d@[onuren alazun] vozuyel."))[0]!.claim.roles.object;
    assert.ok(literal?.kind === "literal");
    assert.deepEqual([literal.values?.["bracket"], literal.values?.["marks"]], ["[", "@"]);
    // spans.md#exact-approximate-proper: the marks go in either order, and the reading holds them `~` first
    const both = [ab("zahelan d@~[onuren alazun] vozuyel."), ab("zahelan d~@[onuren alazun] vozuyel.")].map((text) => read(text)[0]!.claim.roles.object);
    assert.deepEqual(both.map((term) => term?.kind === "literal" && term.values?.["marks"]), ["~@", "~@"]);
    const aside = read(ab("zazozon vowurol th(zemem gelazem)."))[0]!.claim.details.find((d) => d.values["bracket"] === "(");
    assert.equal(aside?.values["pos"], "stance");
    const [closed] = keyed(read(ab("zazozon d[abezum#] vezuyol.")), "unit:writingSpan") as Frame[];
    assert.equal(closed?.values["close"], "#");
    const [loan] = keyed(read(ab("zazozon h<allegro> vowurol.")), "unit:writingSpan") as Frame[];
    assert.deepEqual([loan?.values["payload"], loan?.values["bracket"], loan?.values["pos"]], ["allegro", "<", "adverb"]);
  });

  it("extra-noun-hooks.md: a hook on the left of its landmark is a detail of the term it follows", () => {
    const [reading] = read(ab("zazozon danal om blalazun vayebel."));
    const term = reading!.claim.roles.object;
    assert.ok(term && "details" in term && term.details?.some((d) => d.values["onLeft"]));
  });

  it("social-ties.md#genitive: a hook after a noun's adjective is a detail of that noun, after the adjective", () => {
    const [reading] = read(ab("zodozel gelazem om bluwen vezuvel."));
    const term = reading!.claim.roles.subject;
    const details = term && "details" in term ? term.details : undefined;
    assert.deepEqual([details?.map((d) => [d.key, d.values["onLeft"]]), reading!.claim.details], [[["slot:adj", undefined], ["hookJob:genitive", "true"]], []]);
  });

  it("social-ties.md#genitive: a genitive is a detail of the noun or the list it describes, and nothing is left on the claim", () => {
    /** The term that holds the genitive, by its head or its join word, `shared` when each item of a list has it. */
    const owner = (text: string): string[] => {
      const { claim } = read(text)[0]!;
      const owns = (details: Detail[] | undefined): boolean => details?.some((d) => d.key === "hookJob:genitive") ?? false;
      return [...Object.values(claim.roles), ...claim.details.flatMap((d) => d.hosted ?? [])].flatMap((term) => [
        ...(term.kind === "thing" && owns(term.details) ? [term.head.raw] : []),
        ...(term.kind === "list" && owns(term.sharedDetails) ? [`shared ${term.join?.raw}`] : []),
        ...(term.kind === "pronoun" && term.antecedent?.kind === "thing" && owns(term.antecedent.details) ? [`topic ${term.antecedent.head.raw}`] : []),
      ]).concat(owns(claim.details) ? ["claim"] : []);
    };
    const rows: [string, string[]][] = [
      [ab("zodozel zogozel zol hagamum om blahelan vowurol."), [ab("shared zol", "zol")]],
      [ab("zazozon zalazun zoel gelazem hradol om blahelan."), [ab("shared zoel", "zoel")]],
      [ab("zazozon vowurol vayebel val dodozel dogozel dal om blahelan."), [ab("shared dal", "dal")]],
      [ab("zazozon vowurol vayebel val dodozel om blahelan."), [ab("dodozel")]],
      [ab("zodozel zogozel zol hagamum blazozon om blahelan vowurol."), [ab("shared zol", "zol")]],
      [ab("zodozel zwal om blahelan vowurol."), [ab("zodozel")]],
      [ab("zuan godozel om blazozon vowurol."), [ab("godozel")]],
      [ab("zazozon vowurol hewem blalazun gegunum blazozon om blahelan."), [ab("blalazun")]],
      [ab("xodozel om blazozon zalen vezuvel."), [ab("topic xodozel", "xodozel")]],
    ];
    assert.deepEqual(rows.map(([text]) => [text, owner(text)]), rows);
  });

  it("verb-and-stance-joins.md#vp-clause-forms: a hook's landmark is no noun that joined verbs share", () => {
    const [reading] = read(ab("zazozon vowurol vayebel val dodozel om blahelan."));
    assert.deepEqual(reading!.links.filter((l) => l.kind === "verbShared").map((l) => l.values?.["part"]), ["object"]);
  });

  it(ab("proper-names.md#titled-phrases: a hook on -n names the unit it titles with its landmark", "-n"), () => {
    const titled = (text: string) => keyed(read(text), "hookJob:extraNoun").map((d) => d.values["titleLeft"]);
    assert.deepEqual(titled(ab("zazozon danal aon blabewol varuyol.")), ["object"]);
    assert.deepEqual(titled(ab("zazozon vozuyel aon bledudal.")), ["verb"]);
    assert.deepEqual(titled(ab("zazozon vozuyel aol bledudal.")), [undefined]);
  });

  it(ab("set-joins.md#named-phrase-n: a list on a join's -n is one name over its items, titled by its role letter", "-n"), () => {
    const title = (text: string, role: "z" | "d") => {
      const term = read(text)[0]!.claim.roles[claimRoleOfCode(role)];
      return term?.kind === "list" ? term.values["title"] : term?.kind;
    };
    assert.deepEqual(
      [title(ab("zobodel zubudal zan vagedal."), "z"), title(ab("zalazun dogudal dedudal dan vayebel."), "d"), title(ab("zobodel zubudal zal vagedal."), "z")],
      ["subject", "object", undefined],
    );
  });

  it("conversation-length.md: a talk-length greeting hosts the name it greets with", () => {
    const [named] = read(ab("alazuxen."));
    const greeting = named!.frames.find((f) => f.key === "reading:greeting");
    assert.deepEqual([greeting?.hosted?.kind, greeting?.hosted?.kind === "thing" && greeting.hosted.root], ["thing", "alazu"]);
    const [speaker] = read(ab("uwexun."));
    assert.equal(speaker!.frames.find((f) => f.key === "reading:greeting")?.hosted?.kind, "speaker");
  });

  it("conversation-length.md: the same speaker's later bid is a departure on o, e and u; a has no departure reading", () => {
    const bid = (text: string) => read(text).at(-1)!.frames.find((f) => f.key === "reading:greeting")?.values["bid"];
    const later = ["o", "e", "u", "a"].map((v) => bid(ab(`azozon. zazozon vowurol. ${onEnding(`azozox${v}`, ENDING.named)}.`)));
    assert.deepEqual(later, ["departure", "departure", "departure", undefined]);
    assert.deepEqual([bid(ab("azozoxon.")), bid(ab("azozon. alazuxon.")), bid(ab("azozoxan. azozoxen."))], [undefined, undefined, "departure"]);
  });

  it("viewpoint.md: a lateral word keeps its arrow root and anchor; facing a landmark, its reach and the landmark", () => {
    const [plain] = keyed(read(ab("yol vowurol hewuhothazozon.")), "unit:adverb");
    assert.deepEqual([plain?.values["built"], plain?.values["root"], plain?.values["anchor"]], ["lateral", "ewuho", "azozo"]);
    const [facing] = keyed(read(ab("zazozon vowurol honuhothel blohel.")), "unit:adverb");
    assert.deepEqual([facing?.values["built"], facing?.values["landmark"], facing?.hosted !== undefined], ["lateral", "true", true]);
  });

  it("numeric-derivation.md: a numeric prefix keys xFamily:numeric, on /th/ a stance word, each body its own number", () => {
    const [adverb] = keyed(read(ab("hrumoxuzubam vuzuvem.")), "xFamily:numeric");
    assert.deepEqual([adverb?.values["built"], adverb?.values["number"], adverb?.values["root"]], ["numeric", "-0", "uzuba"]);
    const [stance] = keyed(read(ab("thragexezuyol vuzuvem.")), "slot:stance");
    assert.deepEqual([stance?.values["built"], stance?.values["number"], stance?.values["root"]], ["numeric", "+3", "ezuyo"]);
    const body = (text: string) => (read(text)[0]!.claim.roles.subject as { values?: Record<string, string> } | undefined)?.values?.["number"];
    assert.deepEqual([body(ab("zragewaxazulam vayebel.")), body(ab("zrawagexolamal vayebel."))], ["+3e", "+e3"]);
  });

  it("number-markers.md: a number word keeps its marker apart from its number", () => {
    const [stance] = keyed(read(ab("zalazun vowurol th+70.")), "lexReading:number:stance");
    assert.deepEqual([stance?.values["number"], stance?.values["marker"]], ["+70", "+"]);
    const verb = read(ab("zazozon vrawal."))[0]!.claim.verb;
    assert.deepEqual(verb && "values" in verb ? verb.values : undefined, { number: "+e", marker: "+", ending: "concrete" });
  });
});

describe("reader (U19): values the realizer reads", () => {
  it(ab("sentence-linkers.md#continue-x: a sentence-initial xun marks its denial as the linker's", "xun"), () => {
    const [, second] = read(ab("zazozon vehohel. xun zazozor vowurol."));
    const verb = second!.claim.verb;
    assert.equal(verb?.kind === "list" ? verb.frames?.[0]?.values["from"] : verb?.kind, "linker");
  });

  it(ab("clause-sequence.md#clause-sequence: an in-sentence xun's denial has no linker mark", "xun"), () => {
    const [denial] = keyed(read(ab("zazozon vehohel xun zazozor vowurol.")), "joinSeries:not");
    assert.equal(denial!.values["from"], undefined);
  });

  it(ab("evidentiality.md#carry-forward: a written yal that ends a carried channel says so", "yal"), () => {
    const [, ends] = read(ab("zalazun thebam vudurul. yal zalazun vezuvel."));
    assert.equal(ends!.frames.find((f) => f.key === "edge:force")?.values["endsCarry"], "yes");
    const [lone] = read(ab("yal zalazun vezuvel."));
    assert.equal(lone!.frames.find((f) => f.key === "edge:force")?.values["endsCarry"], undefined);
  });

  it("comparative-arity.md#covarying: each clause's digitless number is its scale, and the covarying link says which way the two move", () => {
    const covarying = (text: string): Record<string, string> | undefined => read(text)[0]!.links.find((l) => l.kind === "covarying")?.values;
    const [same] = read(ab("zazozon hral vowurol xoel zalazun hral vezuvel."));
    assert.deepEqual(same!.links.find((l) => l.kind === "covarying")?.values, { direction: "same", scales: "frequency,frequency" });
    const members = same!.claim.clauses?.kind === "list" ? same!.claim.clauses.members : [];
    assert.deepEqual(members.map((m) => (m.kind === "clause" ? m.reading.claim.details.map((d) => d.values["scale"]) : [])), [["frequency"], ["frequency"]]);
    assert.deepEqual(covarying(ab("zazozon hral vowurol xuol zalazun hral vezuvel.")), { direction: "opposite", scales: "frequency,frequency" });
    assert.deepEqual(covarying(ab("zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.")), { direction: "same", scales: "amount,amount" });
    // A mixed pair: `gral` on its noun, `bral` in /b/.
    const [mixed] = read(ab("zazozon dodelx gral vozedal xuol zalazun bral vavurol."));
    assert.deepEqual(mixed!.links.find((l) => l.kind === "covarying")?.values, { direction: "opposite", scales: "amount,time" });
    const [first, second] = mixed!.claim.clauses?.kind === "list" ? mixed!.claim.clauses.members.map((m) => (m.kind === "clause" ? m.reading.claim : undefined)) : [];
    const eaten = first?.roles.object;
    assert.deepEqual(eaten?.kind === "thing" ? eaten.details.map((d) => d.values["scale"]) : undefined, ["amount"]);
    assert.equal(second?.roles.extraNoun?.kind === "number" ? second.roles.extraNoun.values?.["scale"] : undefined, "time");
    // A number with digits is an ordinary amount; two digitless numbers in one clause, another series, or a clause with none: no covarying reading.
    for (const text of [
      ab("zazozon hragel vowurol xoel zalazun hral vezuvel."),
      ab("zazozon dodelx gral hral vozedal xoel zalazun hral vezuvel."),
      ab("zazozon hral vowurol xol zalazun hral vezuvel."),
      ab("zazozon hral vowurol xoel zalazun vezuvel."),
    ]) {
      assert.equal(covarying(text), undefined, text);
      assert.deepEqual(keyed(read(text), "lexReading:number").filter((d) => d.values["scale"]), [], text);
    }
  });

  it("verb-and-stance-joins.md#vp-clause-forms: the shared noun's role letter is on the verbShared link", () => {
    const [reading] = read(ab("zazozon vugudol vozedal val dabedal."));
    assert.deepEqual(reading!.links.find((l) => l.kind === "verbShared")?.values, { part: "object" });
  });

  it("verb-and-stance-joins.md#vp-clause-forms: a shared /h/ adverb after the join is a claim detail its verbShared link names", () => {
    const [reading] = read(ab("zalazun vezuyol varal val bazozon hahunom."));
    const links = reading!.links.filter((l) => l.kind === "verbShared");
    assert.deepEqual(links.map((l) => l.values), [{ part: "extraNoun" }, { part: "adverb" }]);
    const adverb = reading!.claim.details.find((d) => d.key === "unit:adverb")!;
    assert.deepEqual(links[1]!.details!.map((d) => d === adverb), [true]);
    const [front] = read(ab("hahunom zalazun vezuyol varal val bazozon."));
    assert.deepEqual(front!.links.filter((l) => l.kind === "verbShared").map((l) => l.values), [{ part: "extraNoun" }]);
  });

  it("spans.md#pos: a cite in the verb slot is a quote term with its readings", () => {
    const [reading] = read(ab("zazozon v[vezohul]."));
    const verb = reading!.claim.verb;
    assert.deepEqual([verb?.kind, verb?.kind === "quote" && verb.readings.length], ["quote", 1]);
  });
});

describe("reader (C19): values the realizer reads", () => {
  it("spans-as-words.md#gl-spans: a /ɡ/ span before its noun has side gl; one after it has no side", () => {
    const [before] = keyed(read(ab("gl(gerulol) zodozel vowurol.")), "unit:writingSpan") as Frame[];
    assert.deepEqual([before?.values["side"], before?.values["pos"]], ["gl", "adjective"]);
    const [after] = keyed(read(ab("zodozel g(gerulol) vowurol.")), "unit:writingSpan") as Frame[];
    assert.deepEqual([after?.values["side"], after?.values["pos"]], [undefined, "adjective"]);
  });

  it("spans-as-words.md#mention: the topic link carries the mention marker's root, ending and gloss", () => {
    const [reading] = read(ab("glegol x[odoze] zalen gamezem."));
    const topic = reading!.links.find((l) => l.kind === "topic");
    assert.deepEqual([topic?.values?.["root"], topic?.values?.["ending"], topic?.values?.["gloss"]], ["ego", "concrete", "MENTION"]);
  });

  it(ab("verb-and-stance-joins.md#standalone-stance-joins: an asked standalone -r join of any vowel is the fill-ask blank", "-r"), () => {
    for (const [text, key] of [[ab("yel thar zazozon vowurol."), "joinSeries:and"], [ab("yel thuar zazozon vowurol."), "joinSeries:everythingBut"], [ab("yel thuor zazozon vowurol."), "joinSeries:rankLess"]] as const) {
      const [reading] = read(text);
      const blank = reading!.claim.details.find((d) => d.key === key);
      assert.deepEqual([reading!.unread, blank?.values["ask"], blank?.values["pos"]], [[], "fillAsk", "stance"], text);
    }
  });

  it("list-verbs.md#list-verbs: a list verb is no name, and its gloss is the act its vowel names", () => {
    const verb = read(ab("zazozon daledel van."))[0]!.claim.verb;
    assert.ok(verb?.kind === "thing");
    assert.deepEqual([verb.named, verb.values?.["gloss"], verb.values?.["ending"]], [false, "includes", "named"]);
  });
  it(ab("pronouns.md#resume-r: a topic word on -r carries the label of the most recent word with its stem", "-r"), () => {
    for (const [text, label] of [
      [ab("zarowel welazem gerulol. zalazun vabuvul. xelazer zazozon vozumul."), "very"],
      [ab("zalazun hewem blazozon vemowul. zazozon vabuvul. xewer zahelan vozumul."), "like"],
      [ab("zazozon vabuvul. xazozor vozumul."), ab("Azozon", "Azozon")],
    ] as const) {
      const link = read(text).at(-1)!.links.find((l) => l.key === "unit:linker");
      assert.deepEqual([link?.values?.["label"], link?.values?.["ending"]], [label, "resume"], text);
    }
  });
  it("spans-as-words.md#mention: a mention's cite is a literal whose content is its words' reading; an opaque one has none", () => {
    const cite = read(ab("glegol z[zazozon vozuyel] gamezem."))[0]!.claim.roles.subject;
    assert.ok(cite?.kind === "literal");
    const verb = cite.content?.[0]?.claim.verb;
    assert.deepEqual([cite.payload, verb?.kind === "thing" && verb.head.raw], [ab("zazozon vozuyel"), ab("vozuyel")]);
    for (const text of [ab("glegol z<kimchi> gamezem."), ab("glegol z[odoze] gamezem.")]) {
      const reading = read(text)[0]!;
      const bare = reading.claim.roles.subject;
      assert.deepEqual([bare?.kind, bare?.kind === "literal" && bare.content, reading.unread], ["literal", undefined, []], text);
    }
  });

  it(ab("say-people-places.md: a plain word on -r resuming a relation word keeps the resumed word's gloss", "-r"), () => {
    const [, mic] = read(ab("zalazun hewem blazozon vemowul. zuzewel gewer."));
    const predicate = mic!.claim.predicate[0];
    assert.ok(predicate?.kind === "thing");
    assert.deepEqual([predicate.values?.["gloss"], predicate.details?.[0]?.values["gloss"]], ["like", "like"]);
    const [, radio] = read(ab("zalazun hewem blazozon vemowul. zarowel wewer gelazem."));
    assert.equal(keyed(radio, "slot:nextDescriber")[0]?.values["gloss"], "like");
  });

  it(ab("resume-sense.md#how-english-approximates-r: a relation word on -r under its own letter is that relation again, with its noun", "-r"), () => {
    const [mute, broadcast] = read(ab("zalazun welazem hewem blazozon vemowul. zahelan hewer varowem."));
    const [said, again] = [mute!, broadcast!].map((reading) => reading.claim.details.find((d) => d.key === "overlay:likeness:adverb"));
    assert.deepEqual([again!.values, again!.words[0]?.raw, again!.resumes], [{ ...said!.values, ending: "resume" }, ab("hewer"), said!.words[0]]);
    assert.equal(again!.hosted, said!.hosted);
    // The degree word before the first is another word, and stays with it.
    assert.deepEqual([said!.details?.length, again!.details], [1, undefined]);
    // With no earlier relation word it is read as any other resume, and a role letter of another kind has no noun either.
    const [first] = read(ab("zahelan hewer varowem."));
    assert.deepEqual(keyed(first, "overlay:likeness:adverb"), []);
    const [, mic] = read(ab("zalazun hewem blazozon vemowul. zuzewel gewer."));
    assert.deepEqual(keyed(mic, "overlay:likeness:adjective"), []);
  });

  it("dated-channel.md#counting-from-now: a date on a channel dates the event as h_#22,7 does, and the channel keeps it", () => {
    const [hosted] = read(ab("zazozon thebam bl_#22,7 vowurol.", "zazozon thebam", "vowurol"));
    const [adverb] = read(ab("h_#22,7 zazozon vowurol."));
    const date = (reading: Reading) => reading.claim.details.filter((d) => d.key === "lexReading:number").map((d) => ({ kind: d.kind, values: d.values }));
    assert.deepEqual(date(hosted!), date(adverb!));
    assert.deepEqual(date(hosted!)[0]?.values, { number: "_#22,7", marker: "_#", ending: "concrete" });
    const channel = hosted!.frames.find((f) => f.member === "channel");
    assert.equal(channel?.hosted?.kind, "number");
    const [some] = read(ab("zazozon thebam blrel vowurol."));
    assert.deepEqual(date(some!)[0]?.values, { number: "_", marker: "_", ending: "concrete" });
    const [offset] = read(ab("zazozon thevum blugorum grugel vowurol."));
    assert.deepEqual(date(offset!), []);
    // PLAN dates the planned act the same way, and a holder's seam word dates the event, its host channel keeping the label.
    for (const text of [ab("zuwen thagom bl_#22,7 vudurul.", "zuwen thagom", "vudurul"), ab("zazozon thugem bl_#22,7 vowurol.", "zazozon thugem", "vowurol"), ab("zazozon thebamalazun bl_#22,7 vowurol.", "zazozon thebamalazun", "vowurol"), ab("zazozon thebamalazun thagom bl_#22,7 vowurol.", "zazozon thebamalazun thagom", "vowurol")]) {
      const [reading] = read(text);
      assert.deepEqual(date(reading!), date(adverb!), text);
      assert.deepEqual(reading!.frames.filter((f) => f.hosted?.kind === "number").map((f) => f.key), [text.includes(ab("thagom")) ? "overlay:plan:stance" : "overlay:evidential:stance"], text);
    }
    // After MAY or NOTIONAL a date dates the event too, and the stance keeps the label.
    for (const [text, key] of [[ab("zazozon thomam bl_#22,7 vowurol.", "zazozon thomam", "vowurol"), "overlay:may:stance"], [ab("zazozon theyum bl_#22,7 vowurol.", "zazozon theyum", "vowurol"), "overlay:notional:stance"]] as const) {
      const [reading] = read(text);
      assert.deepEqual(date(reading!), date(adverb!), text);
      assert.deepEqual(reading!.frames.filter((f) => f.hosted?.kind === "number").map((f) => f.key), [key], text);
    }
    // A noun with a rank after it is the channel's source, a thing with its rank on it, and dates nothing.
    const [ranked] = read(ab("zazozon thebam blugorum grogel vowurol."));
    assert.deepEqual(date(ranked!), []);
    const source = ranked!.frames.find((f) => f.member === "channel")?.hosted;
    assert.deepEqual([source?.kind, source?.kind === "thing" ? source.details.map((d) => d.kind) : []], ["thing", ["adjective"]]);
  });
});
