import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { glossToAgeben } from "../parse/gloss-inverse.js";
import { parse } from "../parse/index.js";
import { PAIR_ROWS } from "../parse/scope.js";
import { coverage } from "./coverage.js";
import { allReadings, readParse, readText } from "./read.js";
import type { ReadOptions } from "./read-context.js";
import { movedFormInventory } from "../forms/inventory.js";
import { memberText } from "../forms/set-jobs.js";
import type { Detail, Frame, Reading, Term } from "./types.js";
import { read, families, frame, orders, asList, tables, index, one, stanceList } from "./read-test-helpers.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { claimRoleOfCode } from "./claim-roles.js";
import { spellingMoves } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

describe("reader: one fixture per frame family", () => {
  it("force and attitude: the act word's frame, the attitude outside the question", () => {
    const [reading] = read(ab("y-question | th-hope | z-Azozon | v-walk", "Azozon"));
    assert.deepEqual([families(reading!), frame(reading!, "force").values["ask"], frame(reading!, "attitude").anchor], [["force", "attitude"], "yesNo", "feelings.md#speaker-attitude"]);
  });

  it("feelings.md: a feeling root on /th/ is a speaker attitude; the same root as a label is the claim", () => {
    const [stance] = read(ab("z-Azozon | th-hostility | v-walk", "Azozon"));
    assert.deepEqual([families(stance!), frame(stance!, "attitude").key], [["attitude"], "slot:stance"]);
    const [label] = read("z-speaker | g-angry");
    assert.deepEqual(families(label!), []);
  });

  it("polarity: a standalone /th/ join pairs by text order", () => {
    const [reading] = read(ab("th-not | z-Azozon | v-walk | th-MAY", "Azozon"));
    assert.deepEqual([families(reading!), frame(reading!, "polarity").key], [["polarity", "stance"], "joinSeries:not:standalone"]);
  });

  it("say and binder: the say word's own fields are values", () => {
    const [reading] = read("h-episode-event-ALLOW-said | [z-everything | g-dog] | v-walk | th-not");
    assert.deepEqual([families(reading!), frame(reading!, "say").values], [["say", "binder", "polarity"], { reach: "close", part: "verb", answer: "open", ending: "abstract" }]);
  });

  it("plain details: an adjective's or adverb's root is a value, a degree word's job in place of its root", () => {
    const [reading] = read("[z-dog | [w-very | g-angry]] | h-haste | v-walk");
    const thing = reading!.claim.roles.subject;
    assert.ok(thing?.kind === "thing");
    const adj = thing.details[0]!;
    assert.deepEqual([adj, reading!.claim.details[0]].map((detail) => detail?.values["root"]), ["onumu", "aduro"]);
    assert.deepEqual(adj.details?.[0]?.values, { degree: "very" });
  });

  it("label-seams.md#reach-vowels: a hosted `/h/` relation with a label reach is that relation, its reach a value", () => {
    const relation = (text: string): unknown[] => {
      const { kind, key, values, hosted } = readText(text, tables)[0]!.claim.details[0]!;
      return [kind, key, values["gloss"], values["stanceVowel"], values["root"], hosted?.kind === "thing" && hosted.root];
    };
    for (const [plain, reached, name] of [[ab("hewem"), ab("hewethum"), "likeness"], [ab("hewel"), ab("hewethul"), "likeness"], [ab("heham"), ab("hehathum"), "exchange"], [ab("hanem"), ab("hanethum"), "proxy"]] as const) {
      const [kind, key, gloss] = relation(ab(`zalazun ${plain} blazozon vowurol.`));
      assert.equal(key, `overlay:${name}:adverb`);
      assert.deepEqual(relation(ab(`zalazun ${reached} blazozon vowurol.`)), [kind, key, gloss, "close", undefined, "azozo"], reached);
    }
    // After a joined subject with no `bl-` word it is each member's to the others, as `hewem` is (relations.md#likeness).
    assert.equal(readText(ab("zazozon zalazun zal hewethum vowurol."), tables)[0]!.claim.details[0]!.values["role"], "distribute");
    // A name with a reach is no relation.
    assert.equal(relation(ab("zalazun hewethun blazozon vowurol."))[1], "unit:adverb");
  });

  it("stance and mirative: a channel and MIRATIVE commute, so no order is recorded", () => {
    const [reading] = read(ab("th-CLUES | z-Azozon | v-walk | th-MIRATIVE", "Azozon"));
    assert.deepEqual(families(reading!), ["stance", "mirative"]);
    assert.deepEqual(reading!.order, []);
  });

  it(ab("hinge: a `blarl` condition is the next sentence, through a grounds link"), () => {
    const [reading, next] = read(ab("y-question | th-MAY | z-Azozon | v-walk | [th-if | bl-that-clause] . z-Alazun | v-tell", "Azozon", "Alazun"));
    const grounds = reading!.links.find((l) => l.kind === "grounds");
    assert.deepEqual([families(reading!), grounds?.to, grounds?.frame === frame(reading!, "hinge")], [["force", "stance", "hinge"], next!.id, true]);
  });

  it("intention: WANT and ATTEMPT", () => {
    assert.deepEqual(families(read(ab("th-WANT-these-days | z-Azozon | v-walk", "Azozon"))[0]!), ["intention"]);
    assert.deepEqual(families(read(ab("z-Azozon | h-ATTEMPT-trial | v-walk", "Azozon"))[0]!), ["intention"]);
  });

  it("ability, phase, notional", () => {
    assert.deepEqual(families(read(ab("z-Azozon | h-ABIL | v-walk", "Azozon"))[0]!), ["ability"]);
    assert.deepEqual(families(read(ab("z-Azozon | h-still | v-walk", "Azozon"))[0]!), ["phase"]);
    assert.deepEqual(families(read(ab("th-NOTIONAL | z-Azozon | v-walk", "Azozon"))[0]!), ["notional"]);
  });

  it("residue and occasion: FORMER covers a restrictor wherever it sits (a rule)", () => {
    const [reading] = read(ab("z-Azozon | h-always | v-sing | h-FORMER", "Azozon"));
    assert.deepEqual(families(reading!), ["occasion", "residue"]);
    assert.deepEqual(orders(reading!), ["residue>occasion rule"]);
  });

  it("occasion: a restrictor holds the run of /h/ occasion words right before it; a FORMER word there keeps its frame", () => {
    const [reading] = read(ab("z-Azozon | h-FORMER | h-always | v-sing", "Azozon"));
    assert.deepEqual([families(reading!), frame(reading!, "occasion").occasions], [["residue", "occasion"], undefined]);
    const [listed] = read(ab("z-Azozon | v-walk | h-haste | h-rain | h-night | h-only-when", "Azozon"));
    assert.deepEqual(frame(listed!, "occasion").occasions?.map((d) => d.words[0]!.raw), [ab("hadurom"), ab("herulal"), ab("hanurul")]);
  });

  it("contrary: the zone's stance is held inside the frame, not a frame on the claim", () => {
    const [reading] = read(ab("z-Azozon | v-walk | [contrary-to | th-plan-itinerary]", "Azozon"));
    assert.deepEqual(families(reading!), ["contrary"]);
    assert.deepEqual(frame(reading!, "contrary").inner?.map((f) => f.family), ["intention"]);
  });

  it("sake: stays outside the question", () => {
    const [reading] = read(ab("y-question | z-Azozon | v-walk | th-physical-met-for-a-while", "Azozon"));
    assert.deepEqual(orders(reading!), ["sake>force rule"]);
  });

  it("bar: nests in its rank fence and never pairs", () => {
    const [reading] = read(ab("[z-Azozon | th-PATTERN | z-rank/more | g-sleepy]", "Azozon"));
    assert.deepEqual(reading!.order, []);
    assert.deepEqual(asList(reading!.claim.roles.subject).members.map((m) => (m.kind === "thing" ? m.frames?.map((f) => f.family) : m.kind)), [undefined, [ab("bar")]]);
  });

  it("quote: a cite is a nested reading with its own claim", () => {
    const [reading] = read(ab("z-Azozon | v-tell | d-CITE[z-Alazun | v-walk]", "Azozon", "Alazun"));
    const quote = frame(reading!, "quote");
    assert.deepEqual([quote.content?.length, quote.content![0]!.claim.roles.subject?.kind, reading!.claim.roles.object?.kind], [1, "thing", "quote"]);
  });

  it("unknown: a word with no lexicon row is an unknown frame and an unread entry", () => {
    // Not a root: a string the lexicon does not hold.
    const reading = readText(ab("zalazun veruvol. zoyel."), tables).at(-1);
    assert.deepEqual([families(reading!), reading!.unread.map((u) => u.reason)], [["unknown"], ["unknownWord"]]);
  });
});

describe("reader: pair kinds copied from the resolve stage", () => {
  it("rule: text order, the earlier over the later", () => {
    const [reading] = read("h-episode-event-ALLOW-said | [z-everything | g-dog] | v-walk | th-not");
    assert.deepEqual(orders(reading!), ["say>binder rule", "say>polarity rule", "binder>polarity rule"]);
    assert.ok(reading!.order.every((o) => reading!.frames.includes(o.over) && reading!.frames.includes(o.under)));
  });

  it("commutes: nothing recorded (see the stance fixture); unsettled: no row is unsettled today", () => {
    assert.deepEqual(PAIR_ROWS.filter((row) => row.kind === "unsettled"), []);
    for (const gloss of [ab("th-CLUES | z-Azozon | v-walk | th-MIRATIVE", "Azozon"), ab("th-not | z-Azozon | v-walk | th-MAY", "Azozon")]) {
      assert.deepEqual(read(gloss)[0]!.unordered, []);
    }
  });
});

describe("reader: claim, links and nesting", () => {
  it("points into the parse tree, never a copy", () => {
    const result = parse(glossToAgeben(ab("z-Azozon | v-walk", "Azozon"), tables, index), tables);
    const [reading] = readParse(result, { tables });
    assert.equal(reading!.source.clause, result.utterances[0]!.bodies[0]!.clause);
    const z = reading!.claim.roles.subject;
    assert.deepEqual([z?.kind === "thing" && z.named, reading!.claim.verb?.kind], [true, "thing"]);
  });

  it("a joined role is a list term", () => {
    const [reading] = read(ab("[z-Azozon | z-Alazun | z-and] | v-walk", "Azozon", "Alazun"));
    const z = reading!.claim.roles.subject;
    assert.deepEqual([z?.kind, z?.kind === "list" && z.members.length], ["list", 2]);
  });

  it("lists nested readings with allReadings", () => {
    const readings = allReadings(read(ab("z-Azozon | v-tell | d-CITE[z-Alazun | v-walk]", "Azozon", "Alazun")));
    assert.equal(readings.length, 2);
    // A hinge's condition is on its frame, not in the claim; what the reader could not place there is found too.
    const unread = (text: string) => allReadings(readText(text, tables)).map((r) => r.unread.map((u) => u.reason));
    assert.deepEqual(unread(ab("zual ganozal vavobol thohem blarl zanozar vowurol.")), [[], []]);
    assert.deepEqual(unread(ab("zodozel vowurol thohem blarl zalazun d[xezem zazozon vehohel.] varuyol.")), [[], ["quoteParse"]]);
  });
});

describe("reader: every word in one place (R6a coverage fixes)", () => {
  /** The first reading of a sentence written as morph gloss, after checking that every word has exactly one place. */
  function placed(gloss: string): Reading {
    const result = parse(glossToAgeben(gloss, tables, index), tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled].map((words) => words.map((w) => w.word.raw)), [[], []]);
    return readings[0]!;
  }
  const list = (term: Term | undefined): Extract<Term, { kind: "list" }> => {
    assert.equal(term?.kind, "list");
    return term as Extract<Term, { kind: "list" }>;
  };

  it("as-of.md:62: a shared adjective is a detail on the list, with its as-of pair and bound", () => {
    const reading = placed(ab("[z-Azozon | z-Alazun | z-rank/more | [[w-as-of.ledger | b-_22,7] | g-challenge]]", "Azozon", "Alazun"));
    const [shared] = list(reading.claim.roles.subject).sharedDetails ?? [];
    assert.deepEqual([shared?.values["role"], shared?.details?.map((d) => d.hosted?.kind)], ["scale", ["number"]]);
  });

  it("comparative-arity.md#amount-scale: a digitless /ɡ/ number after a rank join names the scale of its own kind", () => {
    const scales = ["g-amount", "g-some-rank", "g-negative-unspecified", "g-some-label.spelled", "g-some-rank-from-end"].map((word) => {
      const [shared] = list(placed(ab(`[z-Azozon | z-Alazun | z-rank/more | ${word}]`, "Azozon", "Alazun")).claim.roles.subject).sharedDetails ?? [];
      return shared?.values["scale"];
    });
    assert.deepEqual(scales, ["amount", "rank", "negative-amount", "code", "rank-from-end"]);
  });

  it("stance-bars.md:62: a bar's hosted `bl-` word is the bar frame's hosted", () => {
    const reading = placed(ab("[z-book | [th-REPORTED | bl-Alazun] | z-rank/less | g-clarity]", "Alazun"));
    const bar = list(reading.claim.roles.subject).members[1];
    assert.ok(bar?.kind === "thing" && bar.frames?.[0]?.hosted?.kind === "thing");
  });

  it("hooked-joins.md:11: *everyone at the house* keeps its bound on the list, and the binder frame hosts the list", () => {
    const reading = placed("[z-at-x-everything | bl-house] | v-sleep");
    assert.deepEqual(families(reading), ["binder"]);
    const z = list(reading.claim.roles.subject);
    assert.equal(frame(reading, "binder").hosted, z);
    assert.ok(z.values["hook"] && z.bound?.values["hook"] === z.values["hook"] && z.bound.hosted?.kind === "thing");
  });

  it("span-nesting.md:13: a faulty quote is a nested reading in the object role, the term the quote frame hosts", () => {
    const reading = placed(ab("z-Azozon | d-CITE[flaw]# | v-tell", "Azozon"));
    const quote = frame(reading, "quote");
    assert.deepEqual([quote.content?.length, reading.claim.roles.object?.kind, quote.hosted === reading.claim.roles.object], [1, "quote", true]);
  });

  it("joins.md:297: every join of a clause list is kept", () => {
    const reading = placed(ab("[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]", "Azozon", "Alazun", "Ahelan"));
    const clauses = list(reading.claim.clauses);
    assert.equal(clauses.parts.filter((p) => p.join).length, 2);
  });

  it("left-bound-adjectives.md:19: an adjective on a reaction is a detail on its frame", () => {
    const reading = placed("[gl-angry | y-dog]");
    assert.equal(frame(reading, "attitude").details?.[0]?.key, "slot:adj");
  });

  it("stand-in-roles.md:28: a verb stand-in's dependent nests on the verb", () => {
    const reading = placed(ab("z-Azozon | v-confirm | z-Alazun | v-sit", "Azozon", "Alazun"));
    const verb = reading.claim.verb;
    assert.deepEqual([verb?.kind === "thing" && verb.details.map((d) => d.kind), reading.claim.details], [["dependent"], []]);
  });

  it("scope-islands.md:62: a joined adjective list is read with its joins", () => {
    const reading = placed("[z-dog | [g-red | SCOPE[g-small | g-not] | g-and]] | v-walk");
    const subject = reading.claim.roles.subject;
    assert.ok(subject?.kind === "thing");
    const adjectives = list(subject.details.find((d) => d.key === "unit:adjectiveCoord")?.hosted);
    assert.equal(adjectives.members.length, 2);
  });
});

describe("reader: scope rows the reader needs (R6b)", () => {
  it("more-turn-words.md:13: a doubled act word gives each word a force frame, and the two commute", () => {
    const result = parse(glossToAgeben("y-prohibition | y-prohibition | v-sneak", tables, index), tables);
    const [reading] = readParse(result, { tables });
    assert.deepEqual(coverage(result, [reading!]).missing, []);
    assert.deepEqual([reading!.frames.map((f) => `${f.key} ${f.member ?? ""}`), reading!.order], [["edge:force repeat", "edge:force repeat"], []]);
  });

  it("more-turn-words.md#stacked-acts: the first act word, the real act, covers the second", () => {
    const [reading] = read("y-command | y-question | v-punch | d-box | z-listener");
    assert.deepEqual(reading!.frames.filter((f) => f.family === "force").map((f) => f.words[0]!.raw), [ab("yol"), ab("yel")]);
    const acts = reading!.order.filter((o) => o.under.family === "force");
    assert.deepEqual(acts.map((o) => `${o.over.words[0]!.raw}>${o.under.words[0]!.raw} ${o.anchors.join(" ")}`), [ab("yol>yel clause.md#which-covers-which more-turn-words.md#stacked-acts", "yol", "yel")]);
  });

  it("comparative-arity.md#frequency-scale and feelings.md#feeling-whose-stake: a detail and a party, no frame", () => {
    const [scale] = read(ab("[z-Azozon | z-Alazun | z-rank/more | h-how-often] | v-walk", "Azozon", "Alazun"));
    assert.deepEqual(scale!.frames, []);
    const [stake] = read(ab("[th-autonomy-unmet-irreversible-STAYING-LINGERING | bl-Azozon]", "Azozon"));
    assert.deepEqual(stake!.frames.map((f) => `${f.family} ${f.key} ${f.party?.kind}`), ["sake lexReading:sake thing"]);
  });

  it("how-you-feel.md#urge-landmark: after an `e`, `o` or `u` urge the `bl-` word is the landmark, after `a` the party", () => {
    const [away] = readText(ab("thewathumum blalazun."), tables);
    const urge = away!.frames[0]!;
    assert.deepEqual([urge.party, urge.hosted?.kind === "thing" && urge.hosted.root], [undefined, "alazu"]);
    const [stay] = readText(ab("thewathumam blalazun."), tables);
    assert.equal(stay!.frames[0]!.party?.kind, "thing");
  });
});

describe("reader: new members, calls, greetings and bodiless turns (R6d)", () => {
  /** Readings of a text in morph gloss, after checking that every word has exactly one place. */
  function placedAll(gloss: string, end = ""): Reading[] {
    const result = parse(glossToAgeben(gloss, tables, index) + end, tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled].map((words) => words.map((w) => w.word.raw)), [[], []]);
    return readings;
  }
  const byWord = (reading: Reading): string[] => reading.order.map((o) => `${o.over.words[0]!.raw}>${o.under.words[0]!.raw}`);

  it("clause.md:97: concern covers the new dog, which covers the doubt (clause.md#which-covers-which, joins.md#everything-ua)", () => {
    const [reading] = placedAll("th-concern | z-dog | th-doubt | v-walk");
    const [concern, dog, doubt] = reading!.frames.map((f) => f.words[0]!.raw);
    assert.deepEqual(reading!.frames.map((f) => f.key), ["slot:stance", "slot:newMember", "slot:stance"]);
    assert.deepEqual(byWord(reading!), [`${concern}>${dog}`, `${concern}>${doubt}`, `${dog}>${doubt}`]);
    assert.equal(reading!.frames[1]!.hosted, reading!.claim.roles.subject);
  });

  it("a new member and a standalone join follow text order", () => {
    const [reading] = placedAll("z-dog | v-walk | th-not");
    assert.deepEqual(orders(reading!), ["binder>polarity rule"]);
  });

  it("a named noun, and a list with one, bring in no new-member frame", () => {
    assert.deepEqual(families(one(ab("z-Azozon | v-walk", "Azozon"))), []);
    assert.deepEqual(families(one(ab("[z-Azozon | z-dog | z-and] | v-walk", "Azozon"))), []);
  });

  it(ab("a new member's frame hosts its whole role phrase: `-r`, an and-list, `-m`, an `x` compound, a number (joins.md#everything-ua)", "-r", "-m"), () => {
    const glosses = [
      "z-something | v-walk",
      "[z-person | z-something] | v-walk",
      "[z-dog | z-cat | z-and] | v-walk",
      "z-grace | v-walk",
      "z-peanut-x-butter | v-walk",
      "[z-cat-x | g-three] | v-walk",
    ];
    for (const gloss of glosses) {
      const [reading] = placedAll(gloss);
      assert.deepEqual(reading!.frames.map((f) => [f.key, f.hosted === reading!.claim.roles.subject]), [["slot:newMember", true]], gloss);
    }
  });

  it(ab("a join word on -r hosted by a hinge or a relation is the unspecified member `zar` reads as, and resumes nothing (joins.md#unspecified-member-r-phrase)", "-r"), () => {
    const shape = (term: Term | undefined): unknown => (term?.kind === "list" ? [term.members.length, term.parts.length, term.values] : term?.kind);
    const role = shape(readText(ab("zar vowurol."), tables)[0]!.claim.roles.subject);
    assert.deepEqual(role, [0, 1, { series: "and", ending: "resume" }]);
    for (const text of [ab("thahum blar"), ab("zazozon vowurol thahum blar.")]) assert.deepEqual(shape(readText(text, tables)[0]!.frames[0]?.hosted), role, text);
    assert.deepEqual(shape(readText(ab("zazozon vowurol hehugom blar."), tables)[0]!.claim.details[0]?.hosted), role);
    // Another series keeps its own vowel; a content word on -r is still a resume.
    assert.deepEqual(shape(readText(ab("zazozon vowurol thahum bler."), tables)[0]!.frames[0]?.hosted), [0, 1, { series: "orExactlyOne", ending: "resume" }]);
    assert.equal(shape(readText(ab("zodozel vowurol. zazozon vowurol thahum blodozer."), tables)[1]!.frames.find((f) => f.family === "hinge")?.hosted), "pronoun");
  });

  it(ab("a join word on -l hosted by a hinge or a relation is the list it is in a role, under its own binder frame (joins.md#everything-ua)", "-l"), () => {
    const [hinge] = readText(ab("zazozon vowurol thahum blual."), tables);
    const hosted = hinge!.frames.find((f) => f.family === "hinge")?.hosted;
    assert.equal(hosted?.kind, "list");
    assert.deepEqual(hosted?.kind === "list" && [hosted.members.length, hosted.values], [0, { series: "everythingBut", ending: "concrete" }]);
    const binder = hinge!.frames.find((f) => f.key === "joinSeries:everythingBut");
    assert.equal(binder?.words[0]?.raw, ab("blual"));
    assert.equal(binder?.hosted, hosted);
    // The adjective after it is its shared kind, as after `zual` in a role (say-amounts.md: *every day*).
    const [time] = readText(ab("zazozon herom blual gazurom vowurol."), tables);
    const list = time!.claim.details[0]?.hosted;
    assert.equal(list?.kind, "list");
    assert.deepEqual(list?.kind === "list" && list.sharedDetails?.map((d) => [d.words[0]?.raw, d.values["role"]]), [[ab("gazurom"), "kind"]]);
    assert.equal(time!.frames.find((f) => f.key === "joinSeries:everythingBut")?.hosted, list);
    // A hosted *no K* takes its kind as `zul` in a role does.
    const [none] = readText(ab("zohahal gaen blul gazurom."), tables);
    assert.deepEqual(none!.links.flatMap((l) => (l.shared ? [[l.key, l.shared.role]] : [])), [["shared:kind", "kind"]]);
  });

  it("a hosted item list is hosted by its binder, and a count after a hosted join is its shared word (list-structure.md#a-word-for-the-whole-list)", () => {
    const hosted = (text: string) => {
      const reading = readText(text, tables)[0]!;
      const list = reading.claim.details[0]?.hosted;
      assert.ok(list?.kind === "list");
      assert.equal(reading.frames.find((f) => f.key === "joinSeries:everythingBut")?.hosted, list);
      return [list.members.length, list.sharedDetails?.map((d) => [d.words[0]?.raw, d.key, d.values["role"]])];
    };
    assert.deepEqual(hosted(ab("zazozon vowurol hewem blalazun blual.")), [1, undefined]);
    assert.deepEqual(hosted(ab("zazozon vowurol hewem blual gragel gazurom.")), [0, [[ab("gragel"), "lexReading:number", "kind"], [ab("gazurom"), "slot:adj", "kind"]]]);
  });

  it("a tag in a hosted list names its item's term (locative-relations.md#locative-relations)", () => {
    const reading = readText(ab("zazozon vowurol hedam blurahal gelazem bwol blogozel bwel bal."), tables)[0]!;
    const list = reading.claim.details[0]?.hosted;
    assert.ok(list?.kind === "list");
    assert.deepEqual(reading.links.filter((l) => l.key === "slot:tag").map((l) => list.members.indexOf(l.tagged!)), [0, 1]);
  });

  it("a tag after a landmark names the landmark's term, a list's as one (tag-pronouns.md#naming-with-a-tag)", () => {
    for (const text of [ab("zazozon vowurol hewem blodozel gelazem bwol."), ab("zazozon vowurol hedam blurahal blogozel bal bwol."), ab("zazozon vowurol hewem blual gragel gazurom bwol.")]) {
      const reading = readText(text, tables)[0]!;
      const landmark = reading.claim.details[0]?.hosted;
      assert.ok(landmark, text);
      assert.deepEqual(reading.links.filter((l) => l.key === "slot:tag").map((l) => l.tagged === landmark), [true], text);
    }
  });

  it("a join after a landmark's adjectives makes them one detail of the landmark's term, as after a hook (longer-chains.md#complex-chaining)", () => {
    const adjectives = (text: string) => {
      const { claim, frames } = readText(text, tables)[0]!;
      const landmark = [...claim.details, ...frames].find((d) => d.hosted)?.hosted;
      assert.ok(landmark?.kind === "thing", text);
      return (landmark.details ?? []).map((d) => [d.key, d.hosted?.kind === "list" ? [d.hosted.join?.raw, d.hosted.members.length] : undefined]);
    };
    for (const text of [ab("zazozon vowurol al blodozel gelazem gamahum gal."), ab("zazozon vowurol hewem blodozel gelazem gamahum gal."), ab("zazozon vowurol thahum blodozel gelazem gamahum gal bwol.")]) {
      assert.deepEqual(adjectives(text), [["unit:adjectiveCoord", [ab("gal"), 2]]], text);
    }
  });

  it("a hook after such a tag is a detail of the landmark's term, a list's shared one (extra-noun-hooks.md)", () => {
    const keys = (details: Detail[] | undefined) => (details ?? []).map((d) => d.key);
    for (const text of [ab("zazozon vowurol hewem blodozel bwol al blohahal bwal."), ab("zazozon vowurol thahum blodozel gelazem bwol al blohahal."), ab("zazozon vowurol hedam blodozel blogozel bal bwol al blohahal.")]) {
      const { claim, frames } = readText(text, tables)[0]!;
      const landmark = [...claim.details, ...frames].find((d) => d.hosted)?.hosted;
      const own = landmark?.kind === "list" ? landmark.sharedDetails : landmark?.kind === "thing" ? landmark.details : undefined;
      assert.ok(keys(own).includes("hookJob:extraNoun"), text);
      assert.ok(!keys(claim.details).includes("hookJob:extraNoun"), text);
    }
  });

  it("a measure phrase brings in no new member; a counted noun does (measures-and-percent.md#units)", () => {
    const [measure] = placedAll("z-cost | [b-percentage-point | g-two] | v-rise");
    assert.deepEqual(measure!.frames.map((f) => `${f.key} ${f.words[0]?.pos}`), [`slot:newMember ${ROLE.subject}`]);
    const [counted] = placedAll(ab("z-Azozon | v-tell | [b-dog | g-two]", "Azozon"));
    assert.deepEqual(counted!.frames.map((f) => f.key), ["slot:newMember"]);
  });

  it("a fill-ask blank and a title's words bring in no new member (questions.md#fill-ask, proper-names.md#titled-phrases)", () => {
    const [ask] = placedAll("y-question | z-wh | d-wh | v-see");
    assert.deepEqual([ask!.frames.map((f) => f.key), ask!.unordered], [["edge:force"], []]);
    const [title] = placedAll("NAME[d-tea | instead | d-coffee]");
    assert.deepEqual(title!.frames, []);
  });

  it("a hook's landmark brings in a new member: its frame hosts the landmark and covers a later stance word", () => {
    const [reading] = placedAll(ab("z-Azozon | v-sleep | [in | bl-house] | th-MAY", "Azozon"));
    assert.deepEqual([reading!.frames.map((f) => f.key), orders(reading!)], [["slot:newMember", "overlay:may:stance"], ["binder>stance rule"]]);
    const hook = reading!.claim.details.find((d) => d.hosted);
    assert.equal(reading!.frames[0]!.hosted, hook?.hosted);
  });

  it("a role phrase of a verb-list item is a new member of that item's reading; a shared one, of the clause's", () => {
    const [reading] = placedAll(ab("z-Azozon | [v-see | [d-bird | v-eat] | v-and] | th-MAY", "Azozon"));
    assert.deepEqual(reading!.frames.map((f) => f.key), ["overlay:may:stance"]);
    const verb = reading!.claim.verb;
    const item = verb?.kind === "list" ? verb.members.find((m) => m.kind === "clause") : undefined;
    const inner = item?.kind === "clause" ? item.reading : undefined;
    assert.deepEqual(inner?.frames.map((f) => [f.key, f.hosted === inner.claim.roles.object]), [["slot:newMember", true]]);
    const [shared] = placedAll(ab("z-Azozon | [v-see | v-eat | v-and | d-bird]", "Azozon"));
    assert.deepEqual(shared!.frames.map((f) => [f.key, f.hosted === shared!.claim.roles.object]), [["slot:newMember", true]]);
  });

  it("a call commutes with every frame in its clause and is no force frame (speech-moves.md#vocative)", () => {
    const [reading] = placedAll(ab("y-Azozon | y-question | z-Azozon | v-walk | th-MAY", "Azozon"));
    assert.deepEqual([reading!.frames.map((f) => `${f.family} ${f.key}`), orders(reading!), reading!.frames[0]!.party?.kind], [["call edge:vocative", "force edge:force", "stance overlay:may:stance"], ["force>stance rule"], "thing"]);
  });

  it("a greeting gets a greeting frame; a one-name answer after the act word does not (word-endings.md#greeting, questions.md#fill-ask)", () => {
    const [greeting] = placedAll(ab("Azozon", "Azozon"), ".");
    assert.deepEqual(greeting!.frames.map((f) => [f.key, f.hosted === greeting!.claim.roles.subject]), [["reading:greeting", true]]);
    const [, answer] = placedAll(ab("y-question | z-wh | v-walk . y-statement | Azozon", "Azozon"));
    assert.deepEqual(answer!.frames.map((f) => f.key), ["edge:force"]);
  });

  it("a turn with no body has a scope record, matched by utterance", () => {
    const result = parse(glossToAgeben(ab("y-Azozon | y-question", "Azozon"), tables, index), tables);
    const record = result.resolve?.scope?.find((s) => s.bodiless);
    assert.equal(record?.utteranceIndex, 0);
    const [reading] = placedAll(ab("y-Azozon | y-question", "Azozon"));
    assert.deepEqual([reading!.frames.map((f) => f.family), reading!.order, reading!.frames[1]!.values["ask"]], [["call", "force"], [], "yesNo"]);
  });
});

describe("reader: tone marks (tone-marks.md#showing-your-tone)", () => {
  /** Readings of a gloss, with every word placed once. */
  function toned(gloss: string): { readings: Reading[]; all: Reading[] } {
    const result = parse(glossToAgeben(gloss, tables, index), tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled].map((words) => words.map((w) => w.word.raw)), [[], []]);
    return { readings, all: allReadings(readings) };
  }
  const tone = (frames: Frame[] | undefined): Frame => {
    const found = frames?.filter((f) => f.key === "edge:tone") ?? [];
    // One tone frame, an attitude with no word of its own.
    assert.deepEqual(found.map((f) => [f.family, f.anchor, f.words]), [["attitude", "tone-marks.md#showing-your-tone", []]]);
    return found[0]!;
  };

  it("tone-marks.md:46: a mark on a word sits on that word's term (unsure about just the dog)", () => {
    const { readings } = toned(ab("z-Azozon | ?d-dog | v-see", "Azozon"));
    const dog = readings[0]!.claim.roles.object as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(dog.frames).values, { mark: "?", names: "unsure", scope: "word" });
    assert.ok(!readings[0]!.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
  });

  it("polar-inventory.md:241: a mark on a polar word, a linker or an opening hook sits on that word's link, and nothing is left unread", () => {
    const rows: [string, string, string][] = [
      ["y-request | v-walk | z-listener . !!y-sure", "polar", "!!"],
      [ab("z-Azozon | v-walk . y-question | ?!y-yes", "Azozon"), "polar", "?!"],
      [ab("z-Azozon | v-walk . !x-therefore | z-Alazun | v-walk", "Azozon", "Alazun"), "linker", "!"],
      [ab("z-Azozon | v-walk . !instead | z-Alazun | v-walk", "Azozon", "Alazun"), "discourse", "!"],
    ];
    for (const [gloss, kind, mark] of rows) {
      const reading = toned(gloss).readings.at(-1)!;
      const link = reading.links.find((l) => l.kind === kind)!;
      assert.deepEqual([tone(link.frames).values["mark"], tone(link.frames).values["scope"], reading.unread, reading.frames.filter((f) => f.key === "edge:tone")], [mark, "word", [], []], gloss);
    }
  });

  it("tone-marks.md:122: a mark on a span sits on the span's term", () => {
    const { readings } = toned(ab("z-Azozon | ?d-CITE[Azozon] | v-tell", "Azozon"));
    const quote = readings[0]!.claim.roles.object!;
    assert.deepEqual([quote.kind, tone("frames" in quote ? quote.frames : undefined).values["scope"]], ["quote", "span"]);
  });

  it("an island in a verb list is a reading of its own among the list's verbs (scope-islands.md#scope-islands)", () => {
    const { verb } = read(ab("z-Azozon | [v-walk | SCOPE[v-sit | v-and] | v-and.open]", "Azozon"))[0]!.claim;
    assert.ok(verb?.kind === "list" && verb.members[1]?.kind === "clause");
    assert.deepEqual([verb.members.map((m) => m.kind), verb.members[1].reading.claim.verb?.kind], [["thing", "clause"], "list"]);
  });

  it("an island's two whole-clause frames come from its scope record, not the reader (interpreter.md#reader-rules, rule 3)", () => {
    const all = allReadings(read(ab("z-Azozon | SCOPE[h-possibility | h-already | [d-dog | g-red]] | v-see", "Azozon")));
    const island = all.find((r) => /\/i\d+$/.test(r.id))!;
    assert.deepEqual([families(island), orders(island), all.flatMap((r) => r.unread)], [["phase", "binder"], ["phase>binder rule"], []]);
  });

  it("scope-islands.md:19: a mark before an island's brace frames the island's reading only", () => {
    const { readings, all } = toned(ab("z-Ahelan | !SCOPE[h-possibility | d-untruth] | v-see", "Ahelan"));
    const island = all.find((r) => /\/i\d+$/.test(r.id))!;
    assert.deepEqual(tone(island.frames).values, { mark: "!", names: "strong", scope: "island" });
    assert.ok(!readings[0]!.frames.some((f) => f.key === "edge:tone"), "not the clause's frame");
  });

  it("tone-marks.md:52: a mark standing alone is a whole-clause attitude frame, ordered with the act word by its row", () => {
    const { readings } = toned(ab("! | y-soft-question | z-Azozon | v-walk", "Azozon"));
    const reading = readings[0]!;
    assert.deepEqual([families(reading), tone(reading.frames).values, orders(reading)], [["attitude", "force"], { mark: "!", names: "strong", scope: "rest" }, ["attitude>force rule"]]);
  });

  it("tone-marks.md#showing-your-tone: a mark after only the act word colors the whole body, so it is a whole-clause frame too", () => {
    const reading = toned(ab("y-statement | ? | z-Azozon | v-walk", "Azozon")).readings[0]!;
    const azozon = reading.claim.roles.subject as Extract<Term, { kind: "thing" }>;
    assert.deepEqual([families(reading), tone(reading.frames).values, orders(reading), azozon.frames ?? []], [["force", "attitude"], { mark: "?", names: "unsure", scope: "rest" }, ["attitude>force rule"], []]);
  });

  it("tone-marks.md:72: a stack is one mark with both names, in one order however it is written", () => {
    const values = [ab("?! | z-Alazun | d-dog | v-see", "Alazun"), ab("!? | z-Alazun | d-dog | v-see", "Alazun")].map((gloss) => tone(toned(gloss).readings[0]!.frames).values);
    assert.deepEqual(values, [
      { mark: "?!", names: "unsure strong", scope: "rest" },
      { mark: "?!", names: "unsure strong", scope: "rest" },
    ]);
  });

  it("tone-marks.md:128: a second free-standing mark cuts the first short: each colors only its words, with no clause frame", () => {
    const { readings } = toned(ab("! | z-Azozon | % | d-dog | v-see", "Azozon"));
    const reading = readings[0]!;
    assert.deepEqual(reading.unordered, []);
    assert.ok(!reading.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
    const dog = reading.claim.roles.object as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(dog.frames).values, { mark: "%", names: "joking", scope: "rest" });
    assert.equal(tone(reading.claim.verb && "frames" in reading.claim.verb ? reading.claim.verb.frames : undefined).values["mark"], "%");
    const azozon = reading.claim.roles.subject as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(azozon.frames).values, { mark: "!", names: "strong", scope: "rest" });
  });

  it("tone-marks.md:131: a mark attached to a word replaces the free-standing mark on that word", () => {
    const { readings } = toned(ab("! | z-Azozon | ?v-walk", "Azozon"));
    const reading = readings[0]!;
    assert.ok(!reading.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
    assert.deepEqual(tone(reading.claim.verb && "frames" in reading.claim.verb ? reading.claim.verb.frames : undefined).values, { mark: "?", names: "unsure", scope: "word" });
    const azozon = reading.claim.roles.subject as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(azozon.frames).values, { mark: "!", names: "strong", scope: "rest" });
  });

  it("tone-marks.md:142: a free-standing mark mid-sentence colors only the words after it, with no clause frame", () => {
    const { readings } = toned(ab("z-Azozon | ! | d-dog | v-see", "Azozon"));
    const reading = readings[0]!;
    assert.ok(!reading.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
    assert.deepEqual(orders(reading), []);
    const dog = reading.claim.roles.object as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(dog.frames).values, { mark: "!", names: "strong", scope: "rest" });
    const azozon = reading.claim.roles.subject as Extract<Term, { kind: "thing" }>;
    assert.ok(!azozon.frames?.some((f) => f.key === "edge:tone"), "the word before the mark is not colored");
  });
});

describe("reader (R9): a `/th/` join that closes stance words reads as one stance list", () => {
  it(ab("verb-and-stance-joins.md:154: `thul` after one hinge denies the grounds: a list of one, the claim stands"), () => {
    const reading = one(ab("z-Azozon | v-walk | [[th-because | bl-rain] | th-not]", "Azozon"));
    const list = stanceList(reading, "not");
    // No whole-clause polarity.
    assert.deepEqual([list.members, list.inner?.map((f) => f.family), families(reading)], [[frame(reading, "hinge")], ["polarity"], ["hinge"]]);
  });

  it("verb-and-stance-joins.md:162: a rank join over two grounds is a list with no frame of its own", () => {
    const reading = one(ab("z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-rank/more]", "Azozon", "Alazun"));
    const list = stanceList(reading, "rankMore");
    // The join is not an adverb on the claim.
    assert.deepEqual([list.members, list.inner, reading.claim.details], [reading.frames.filter((f) => f.family === "hinge"), undefined, []]);
  });

  it(ab("decision 17: `thul` after two grounds denies their list, not the clause"), () => {
    const reading = one(ab("z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-not]", "Azozon", "Alazun"));
    const list = stanceList(reading, "not");
    assert.deepEqual(
      list.members.map((m) => ("kind" in m ? m.join.raw : m.words[0]?.raw)),
      reading.frames.filter((f) => f.family === "hinge").map((f) => f.words[0]?.raw),
      "both hinges, in text order",
    );
    assert.deepEqual([list.inner?.map((f) => f.family), families(reading), reading.unread], [["polarity"], ["hinge", "hinge"], []]);
  });

  it(ab("verb-and-stance-joins.md:246: `thul` right after MAY denies MAY: a list of one"), () => {
    const reading = one(ab("z-Azozon | v-walk | [th-MAY | th-not]", "Azozon"));
    const list = stanceList(reading, "not");
    assert.deepEqual([list.members, list.inner?.map((f) => f.family), families(reading)], [[frame(reading, "stance")], ["polarity"], ["stance"]]);
  });

  it("verb-and-stance-joins.md:198: a standalone join closes nothing, so it is no list", () => {
    const reading = one(ab("z-Azozon | v-walk | th-not", "Azozon"));
    assert.deepEqual([reading.stanceLists, families(reading)], [undefined, ["polarity"]]);
  });

  it(ab("verb-and-stance-joins.md#standalone-stance-joins: `thal` and `thual` alone are stance frames under their own keys"), () => {
    for (const [gloss, key] of [
      [ab("z-Azozon | v-walk | th-and", "Azozon"), "joinSeries:and:standalone"],
      [ab("z-Azozon | v-walk | th-everything-but", "Azozon"), "joinSeries:everythingBut:standalone"],
    ] as const) {
      const reading = one(gloss);
      assert.deepEqual([reading.stanceLists, families(reading), frame(reading, "stance").key, reading.unread], [undefined, ["stance"], key, []]);
    }
  });
});

describe("reader (B0): *no K* and a range on a counted noun", () => {
  it(ab("universals-domains.md:46: `zul` + kind is a binder over the list, its denial inside, its kind shared"), () => {
    const reading = one("[z-no | g-cat] | v-sit");
    const binder = frame(reading, "binder");
    const z = asList(reading.claim.roles.subject);
    // The denial rides in the binder, not on the list.
    assert.deepEqual(
      [families(reading), binder.key, binder.inner?.map((f) => `${f.family} ${f.key}`), binder.hosted === z, z.members, z.frames, z.shared.map((r) => r.role), z.sharedDetails?.map((d) => d.values["role"]), reading.links.map((l) => l.key), reading.unread],
      [["binder"], "joinSeries:not:kind", ["polarity joinSeries:not"], true, [], undefined, ["kind"], ["kind"], ["shared:kind"], []],
    );
  });

  it(ab("universals-domains.md:54: with no verb, `zul godozel` is the same binder; `zodozel zul` stays a list denial"), () => {
    assert.equal(frame(one("[z-no | g-dog]"), "binder").key, "joinSeries:not:kind");
    const not = one("[z-dog | z-not] | v-walk");
    assert.deepEqual([families(not), asList(not.claim.roles.subject).frames?.map((f) => f.family)], [[], ["polarity"]]);
  });

  it("ranges.md:136: a range on a counted noun sits on its number detail, both ends there, no predicate", () => {
    const reading = one("[z-dog | g-three] | through | g-five | v-walk");
    const z = reading.claim.roles.subject;
    assert.ok(z?.kind === "thing");
    const number = z.details.find((d) => d.key === "lexReading:number")!;
    const range = number.details?.find((d) => d.kind === "range");
    assert.deepEqual(
      [reading.claim.predicate, reading.claim.details, number.words[0]!.raw, range?.key, range?.words[0]!.raw, range?.hosted?.kind === "number" && range.hosted.word.raw],
      [[], [], ab("gragel"), "hookJob:span", ab("oel"), ab("grazal")],
    );
  });

  it("open-ranges.md:9: a ray on a counted noun reads the same way", () => {
    const reading = one(ab("z-Alazun | [d-dog | g-plus-infinity] | through-excluding | g-three | v-see", "Alazun"));
    const d = reading.claim.roles.object;
    assert.ok(d?.kind === "thing");
    const range = d.details.find((x) => x.key === "lexReading:number")?.details?.[0];
    assert.deepEqual([reading.claim.predicate, range?.words[0]!.raw, range?.hosted?.kind === "number" && range.hosted.word.raw], [[], ab("uel"), ab("gragel")]);
  });

  it("ranges.md#number-ranges: a range on a hooked landmark's label sits on its number, no stray predicate", () => {
    const [reading] = readText(ab("zazozon al blurahal g_3 oel g_5 vowurol."), tables);
    const landmark = reading!.claim.details.find((d) => d.key === "hookJob:extraNoun")?.hosted;
    assert.ok(landmark?.kind === "thing");
    const number = landmark.details.find((d) => d.key === "lexReading:number")!;
    const range = number.details?.find((d) => d.kind === "range");
    assert.deepEqual(
      [reading!.claim.predicate, number.words[0]!.raw, range?.key, range?.hosted?.kind === "number" && range.hosted.word.raw],
      [[], "g_3", "hookJob:span", "g_5"],
    );
    // A `/b/` on the right is the path's other end, from room 3 to room 5.
    const [path] = readText(ab("zazozon ul blurahal g_3 oel blurahal g_5 vowurol."), tables);
    assert.deepEqual(path!.claim.details.map((d) => d.key), ["hookJob:extraNoun", "hookJob:extraNoun"]);
  });

  it("in-clause-hooks.md: a landmark list member's hook reads by its extra-noun job, as the plain landmark's does", () => {
    const hookOf = (text: string) => {
      const landmark = readText(text, tables)[0]!.claim.details.find((d) => d.key === "hookJob:extraNoun")?.hosted;
      const member = landmark?.kind === "list" ? landmark.members[0] : landmark;
      const hook = member?.kind === "thing" ? member.details.find((d) => d.words[0]?.raw === ab("al")) : undefined;
      return [hook?.key, hook?.kind, hook?.hosted?.kind === "thing" ? hook.hosted.head.raw : undefined];
    };
    // The same nested hook, in a `blul` list (*not at the house at the station*) and in the plain landmark.
    assert.deepEqual(hookOf(ab("zazozon el blohahal al blezahol blul.")), hookOf(ab("zazozon el blohahal al blezahol.")));
    assert.deepEqual(hookOf(ab("zazozon el blohahal al blezahol blul.")), ["hookJob:extraNoun", "place", ab("blezahol")]);
  });
});

describe("reader: links that point back past a period", () => {
  const linkOf = (reading: Reading, kind: string) => reading.links.find((l) => l.kind === kind);

  it(ab("collectives.md#vocatives-y: a `yawanx` call names no one, so its party is the listener and no *you* resolves to it"), () => {
    const to = (readings: (Reading | undefined)[]) => readings.map((r) => r!.links.filter((l) => l.kind === "addressees").map((l) => l.to));
    const [named, all, sit] = readText(ab("yazozon. yawanx. zawanx vehohel."), tables);
    const party = all!.frames.find((f) => f.key === "edge:vocative")?.party;
    assert.deepEqual([party?.kind, party?.kind === "listener" && party.values?.["plural"]], ["listener", "x"]);
    // The call's own link and the later *you all* both point at the call that named someone.
    assert.deepEqual(to([all, sit]), [[named!.id], [named!.id]]);
    // With no call that names anyone, neither resolves.
    assert.deepEqual(to(readText(ab("yawanx. zawanx vehohel."), tables)), [[undefined], [undefined]]);
  });

  it(ab("stand-in-vowels.md#stand-in-back: `-rth` stands for the most recent content of its vowel's kind", "-rth"), () => {
    // `durth`: the last *not* / *lest* content is the `durl` dependent, not the sentence before.
    const [first, second] = readText(ab("zazozon vezuyol balazun durl vehohel. zalazun valom durth."), tables);
    assert.deepEqual([linkOf(second!, "standInBack")?.to, first!.links.find((l) => l.kind === "standIn")?.to], [`${first!.id}/d`, `${first!.id}/d`]);
    // `darth`: the last statement, the sentence itself (it ends after its dependents).
    const [said, so] = readText(ab("zalazun vehohel. zazozon vezuyol darth."), tables);
    assert.equal(linkOf(so!, "standInBack")?.to, said!.id);
    // A question is not a statement: `darth` skips it to the statement before; `derth` takes it.
    const [statement, , back] = readText(ab("zalazun vehohel. yel zazozon vowurol. zazozon vezuyol darth."), tables);
    assert.equal(linkOf(back!, "standInBack")?.to, statement!.id);
    const [asked, that] = readText(ab("yel zalazun vehohel. zazozon vezuyol derth."), tables);
    assert.equal(linkOf(that!, "standInBack")?.to, asked!.id);
    // No content of that kind: no `to`.
    const [, none] = readText(ab("yel zalazun vehohel. zazozon vezuyol darth."), tables);
    assert.equal(linkOf(none!, "standInBack")?.to, undefined);
  });

  it("in-clause-hooks.md#hook-resume: a point-back hook takes the landmark already in play", () => {
    const [first, second] = readText(ab("zazozon vehohel el blohahal. zalazun vehohel er."), tables);
    const resume = linkOf(second!, "hookResume");
    assert.deepEqual(
      [resume?.to, resume?.resumed?.key, resume?.resumed?.hosted?.kind === "thing" ? resume.resumed.hosted.head.raw : undefined],
      [first!.id, "hookJob:extraNoun", ab("blohahal")],
    );
    // Stacked vowels keep the extra they named: `aor` takes the `aol` landmark, not the later `ael` one.
    const [, writes] = readText(ab("zazozon danal aol blabewol ael blehohel varuyol. zalazun varuyol aor."), tables);
    const means = linkOf(writes!, "hookResume")?.resumed?.hosted;
    assert.equal(means?.kind === "thing" ? means.head.raw : undefined, ab("blabewol"));
    // No earlier landmark: no `to`.
    assert.equal(linkOf(readText(ab("zalazun vehohel er."), tables)[0]!, "hookResume")?.to, undefined);
  });

  it("in-clause-hooks.md#hook-resume: a point-back hook sees every landmark a hooked join's point-back sees", () => {
    // [the sentence `to` names (by index), the word that carries the resumed detail, the landmark it hosts]
    const resumes = (text: string): unknown[] => {
      const readings = readText(text, tables);
      const resume = allReadings(readings).flatMap((r) => linkOf(r, "hookResume") ?? [])[0];
      const hosted = resume?.resumed?.hosted;
      return [readings.findIndex((r) => r.id === resume?.to), resume?.resumed?.words[0]?.raw, hosted?.kind === "thing" ? hosted.head.raw : undefined];
    };
    // A hooked join's landmark: no extra-noun hook named the house, so the point-back hook's own detail hosts it.
    assert.deepEqual(resumes(ab("zexual blohahal vezuvel. zalazun vehohel er.")), [0, ab("er"), ab("blohahal")]);
    // A hosted `bl-` word (here a time hinge's), and the latest landmark whatever named it.
    assert.deepEqual(resumes(ab("zazozon vowurol halam blozulul. zalazun vehohel er.")), [0, ab("er"), ab("blozulul")]);
    assert.deepEqual(resumes(ab("zazozon vehohel el blohahal. zexual bluzahal vezuvel. zalazun vehohel er.")), [1, ab("er"), ab("bluzahal")]);
    // The landmark of *of* on any noun (social-ties.md#genitive): `om` names no way there, so the point-back hook's own detail hosts it.
    assert.deepEqual(resumes(ab("zodozel om blohahal vezuvel. zogozel veruvol ur.")), [0, ab("ur"), ab("blohahal")]);
    assert.deepEqual(resumes(ab("zazozon vayebel dodozel om blohahal. zogozel veruvol ur.")), [0, ab("ur"), ab("blohahal")]);
    assert.deepEqual(resumes(ab("zodozel om blohahal zal vezuvel. zogozel veruvol ur.")), [0, ab("ur"), ab("blohahal")]);
    // A landmark that is a join word alone (role-parts.md#places-tools-times: `el blar`, *somewhere*) is in play by that word.
    const [somewhere, too] = readText(ab("zazozon vezuvel el blar. zahelan vezuvel er."), tables);
    assert.deepEqual([linkOf(too!, "hookResume")?.to, linkOf(too!, "hookResume")?.resumed?.words[0]?.raw], [somewhere!.id, ab("el")]);
    // A landmark named earlier in the same sentence, or in a clause of a clause join, is in play.
    assert.deepEqual(resumes(ab("zazozon vehohel el blohahal xal zalazun vowurol er.")), [0, ab("el"), ab("blohahal")]);
    assert.deepEqual(resumes(ab("zazozon vowurol xal zalazun vehohel el blohahal. zahelan vehohel er.")), [0, ab("el"), ab("blohahal")]);
    // A goodbye on the turn cluster: its own sentence still reads the landmark, and the sentence after does not.
    assert.deepEqual(resumes(ab("alazuxan. zexual blohahal vezuvel. alazuxan zalazun vehohel er.")), [1, ab("er"), ab("blohahal")]);
    assert.deepEqual(resumes(ab("alazuxan. zexual blohahal vezuvel. alazuxan zalazun vowurol. zalazun vehohel er.")), [-1, undefined, undefined]);
  });

  it("as-of.md#as-of: an as-of resume hosts the snapshot of the pair it resumes", () => {
    // [the resume's hosted term, its bind, the snapshot its antecedent is]
    const snapshot = (text: string, at: (r: Reading) => Detail | undefined): unknown[] => {
      const reading = readText(text, tables).at(-1)!;
      const hosted = at(reading)?.hosted;
      const antecedent = hosted?.kind === "pronoun" ? hosted.antecedent : undefined;
      return [hosted?.kind === "pronoun" && hosted.word.raw, hosted?.kind === "pronoun" && hosted.bind?.kind, antecedent?.kind === "number" ? antecedent.word.raw : antecedent?.kind];
    };
    const onClaim = (r: Reading) => r.claim.details[0];
    assert.deepEqual(snapshot(ab("zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", "zalazun henam", "vudurul. xazozon henar vowurol"), onClaim), [ab("henar"), "asOf", "bl_#22,7"]);
    assert.deepEqual(snapshot(ab("zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.", "zalazun thenam", "thomam vudurul. xazozon thenar thomam vowurol"), onClaim), [ab("thenar"), "asOf", "bl_#22,7"]);
    // A bookmark's resume takes the latest pair of its letter, a ledger's too, and a sentence without one is skipped.
    assert.deepEqual(snapshot(ab("zalazun henam bl_#22,7 vudurul. zazozon vowurol. zahelan hunor vehohel.", "zalazun henam", "vudurul. zazozon vowurol. zahelan hunor vehohel"), onClaim), [ab("hunor"), "asOf", "bl_#22,7"]);
    // On a noun, and on the adjective right after the pair.
    const noun = (r: Reading) => (r.claim.roles.object?.kind === "thing" ? r.claim.roles.object.details[0] : undefined);
    assert.deepEqual(snapshot(ab("zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.", "zazozon dohahal genam", "vayebel. xalazun dohahal genar vayebel"), noun), [ab("genar"), "asOf", "bl_#22,7"]);
    const adjective = (r: Reading) => (r.claim.predicate[0]?.kind === "thing" ? r.claim.predicate[0].details[0]?.details?.[0] : undefined);
    assert.deepEqual(snapshot(ab("zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum."), adjective), [ab("wenar"), "asOf", "b_#22,7"]);
    // A snapshot that is the next clause (`henam blarl`) is resumed as that clause.
    assert.deepEqual(snapshot(ab("zalazun vudurul henam blarl zalazun vezuyol. zazozon henar vowurol."), onClaim), [ab("henar"), "asOf", "clause"]);
    // The pair itself hosts its `/b/`, no pronoun.
    assert.equal(readText(ab("zalazun henam bl_#22,7 vudurul.", "zalazun henam", "vudurul"), tables)[0]!.claim.details[0]?.hosted?.kind, "number");
  });

  it("spans.md#pos: a span after bl- is the literal its host's detail hosts, read as under any other letter", () => {
    // [the hosted term's kind, its payload, its marks]
    const literal = (detail: Detail | undefined): unknown[] => {
      const hosted = detail?.hosted;
      return hosted?.kind === "literal" ? [hosted.kind, hosted.payload, hosted.values?.["marks"]] : [hosted?.kind];
    };
    const label = (text: string) => {
      const predicate = readText(text, tables)[0]!.claim.predicate[0];
      return literal(predicate?.kind === "thing" ? predicate.details[0] : undefined);
    };
    assert.deepEqual(label(ab("zazozon gorel bl@<Sam>.")), ["literal", "Sam", "@"]);
    assert.deepEqual(label(ab("zanaxageran gorel bl<loans>.")), ["literal", "loans", undefined]);
    assert.deepEqual(literal(readText(ab("zodozel vezuvel hewem bl<koala>."), tables)[0]!.claim.details[0]), ["literal", "koala", undefined]);
    // The same term a plain /b/ span is.
    const plain = readText(ab("zazozon vowurol b@<Sam>."), tables)[0]!.claim.roles.extraNoun;
    assert.deepEqual(plain?.kind === "literal" && [plain.payload, plain.values?.["marks"]], ["Sam", "@"]);
  });

  it("a point-back inside a quote looks only within the quote", () => {
    const quoted = (text: string, kind: string) =>
      allReadings(readText(text, tables))
        .filter((r) => r.id.includes("/q"))
        .flatMap((r) => r.links.filter((l) => l.kind === kind));
    // `darth` in the quote: no statement before it inside the quote, so no `to`, not the outer sentence before.
    const [back] = quoted(ab("zalazun vehohel. zahelan d[ zazozon vezuyol darth ] varuyol."), "standInBack");
    assert.equal(back!.to, undefined);
    // With a statement inside the quote, `darth` takes it.
    const [inner] = quoted(ab("zalazun vehohel. zahelan d[ zazozon vowurol. zazozon vezuyol darth ] varuyol."), "standInBack");
    assert.match(inner?.to ?? "", /\/q\d+:0\.0$/);
    // `er` in the quote does not take the landmark named before it.
    const [resume] = quoted(ab("zazozon vehohel el blohahal. zahelan d[ zalazun vehohel er ] varuyol."), "hookResume");
    assert.equal(resume!.to, undefined);
    // A `-r` in the quote binds no word outside it (quote-contents.md#topic-quotes); the same word after the quote does.
    const binds = allReadings(readText(ab("xazozon zalazun d[zazozor vowurol] vezuyol. zazozor vezuvel."), tables)).flatMap((r) =>
      r.links.filter((l) => l.kind === "anaphor").map((l) => [r.id.includes("/q"), l.bind?.antecedent?.raw]),
    );
    assert.deepEqual(binds, [[true, undefined], [false, ab("xazozon")]]);
  });

  // A goodbye is a greeting from a name that already greeted (word-endings.md#greeting), so each text opens with one.
  it("interpreter.md#discourse-slots: nothing after a goodbye reads what came before it", () => {
    const [, , , back] = readText(ab("alazuxan. zazozon vowurol. alazuxan. zawan vebal darth."), tables);
    assert.equal(linkOf(back!, "standInBack")?.to, undefined);
    const [, , , resume] = readText(ab("alazuxan. zazozon danal aol blabewol varuyol. alazuxan. zalazun varuyol aor."), tables);
    assert.equal(linkOf(resume!, "hookResume")?.to, undefined);
    // A discourse hook, a sentence linker or a polar word there has no sentence to read, so its sentence is rejected
    // (sentence-linkers.md#past-a-period).
    for (const after of [ab("el zalazun vezuvel."), ab("xezem zalazun vezuvel."), ab("yaol.")]) {
      assert.throws(() => readText(ab(`alazuxan. zazozon vowurol. alazuxan. ${after}`), tables), { rejection: "linkerNoSentence" }, after);
    }
    const [, , , answer] = readText(ab("alazuxan. yel zar vowurol. alazuxan. azozon."), tables);
    assert.equal(linkOf(answer!, "answer"), undefined);
  });

  it("interpreter.md#discourse-slots: the goodbye sentence itself still reads all four, so you can answer as you leave", () => {
    const [, said, back] = readText(ab("alazuxan. zazozon vowurol. alazuxan zawan vebal darth."), tables);
    assert.equal(linkOf(back!, "standInBack")?.to, said!.id);
    const [, named, resume] = readText(ab("alazuxan. zazozon danal aol blabewol varuyol. alazuxan zalazun varuyol aor."), tables);
    assert.equal(linkOf(resume!, "hookResume")?.to, named!.id);
    const [, asked, yes] = readText(ab("alazuxan. yel zazozon develal vowurol. yaol alazuxan."), tables);
    assert.equal(linkOf(yes!, "polar")?.to, asked!.id);
  });

  it(ab("stand-in-vowels.md#stand-in-back: a greeting claims nothing, so `darth` skips a hello, but not a name that answers"), () => {
    const [said, , back] = readText(ab("zazozon vowurol. alahelan. zawan vebal darth."), tables);
    assert.equal(linkOf(back!, "standInBack")?.to, said!.id);
    const [, , answer, that] = readText(ab("alazuxan. yel zar vowurol. azozon. zawan vebal darth."), tables);
    assert.ok(linkOf(answer!, "answer"));
    assert.equal(linkOf(that!, "standInBack")?.to, answer!.id);
  });

  it(ab("hooks.md#discourse-hooks: `el` / `em` / `ul` / `um` on the left edge point to the claim before"), () => {
    for (const hook of [ab("el"), ab("um")]) {
      const [first, second] = readText(ab(`zalazun veruvol. ${hook} zalazun vezuvel.`), tables);
      assert.equal(linkOf(second!, "discourse")?.to, first!.id, hook);
    }
    const [, plain] = readText(ab("zalazun veruvol. al zalazun vezuvel."), tables);
    assert.equal(linkOf(plain!, "discourse")?.to, undefined);
  });

  it("discourse-hooks.md#discourse-placements: each opening hook links, also right after the act word", () => {
    const hooks = (text: string) => allReadings(readText(text, tables)).at(-1)!.links.filter((l) => l.key === "edge:hook").map((l) => l.words.map((w) => w.raw).join(" "));
    assert.deepEqual(hooks(ab("zalazun veruvol. er al zalazun vowurol.")), [ab("er"), ab("al")]);
    assert.deepEqual(hooks(ab("zalazun veruvol. yal al zalazun vowurol.")), [ab("al")]);
  });

  it("discourse-hooks.md#discourse-placements: a hook that opens a stand-in's sentence links from that sentence, to the clause before the main one", () => {
    const linksOf = (text: string) =>
      allReadings(readText(text, tables)).flatMap((r) => r.links.filter((l) => l.kind === "discourse").map((l) => [r.id, l.key, l.values?.["job"], l.to]));
    assert.deepEqual(linksOf(ab("zahelan vowurol. zazozon varn el zalazun vezuvel.")), [["t:0.1/d", "hookJob:discourse", "replace", "t:0.0"]]);
    assert.deepEqual(linksOf(ab("zahelan vowurol. zazozon vayebel darl al zalazun vezuvel.")), [["t:0.1/d", "hookJob:discourse", "add", undefined]]);
    // With no sentence before, the hook still says how the words were put.
    assert.deepEqual(linksOf(ab("zalazun varn ul vehohel.")), [["t:0.0/d", "hookJob:discourse", "except", undefined]]);
    // In a later clause of a join, the clause before it; inside a join in there, that join's.
    assert.deepEqual(linksOf(ab("zahelan vowurol. zazozon vehohel xam zahelan varn el zalazun vezuvel xam el zazozon vowurol.")), [
      ["t:0.1/m1/d/m0", "hookJob:discourse", "replace", "t:0.1/m0"],
      ["t:0.1/m1/d/m1", "hookJob:discourse", "replace", "t:0.1/m1/d/m0"],
    ]);
  });

  it("join-relations.md#join-relations: a join-relation carries its row's job, the same on /ɡ/ and /h/", () => {
    const joinOf = (text: string) => {
      const r = allReadings(readText(text, tables)).at(-1)!;
      const details = [...r.claim.details, ...r.claim.predicate.flatMap((p) => ("details" in p && p.details ? p.details : []))];
      return details.find((d) => d.key === "lexReading:joinRelation")?.values;
    };
    assert.deepEqual([joinOf(ab("zalazun vowurol hun bluwedal."))?.["job"], joinOf(ab("zugedal gun bluwedal."))], ["against", { job: "against", ending: "named", series: "not" }]);
  });

  it("join-relations.md#join-relations: a discourse hook's job and a join-relation's are their word's own, whatever inventory the read is given", () => {
    const base = tables.inventory;
    const [against, include] = [memberText("overlay.joinRelation", "against"), memberText("overlay.joinRelation", "include")];
    const hooks = movedFormInventory(base, "closed.discourseHook", spellingMoves([[ab("el"), ab("aol")], [ab("aol"), ab("el")]]), "traded hooks");
    const moved = { ...tables, inventory: movedFormInventory(hooks, "overlay.joinRelation", spellingMoves([[against, include], [include, against]]), "traded") };
    const hookOf = (text: string, options: ReadOptions) => allReadings(readParse(parse(text, tables), options)).at(-1)!.links.find((l) => l.key === "edge:hook")?.values;
    const joinOf = (text: string, options: ReadOptions) => allReadings(readParse(parse(text, tables), options)).at(-1)!.claim.predicate.flatMap((p) => ("details" in p && p.details ? p.details : [])).find((d) => d.key === "lexReading:joinRelation")?.values;
    assert.deepEqual(hookOf(ab("zalazun veruvol. el zalazun vezuvel."), { tables: moved }), { job: "replace" });
    assert.deepEqual(joinOf(ab("zugedal gun bluwedal."), { tables: moved })?.["job"], "against");
    assert.deepEqual(hookOf(ab("zalazun veruvol. el zalazun vezuvel."), {}), { job: "replace" });
    assert.equal(joinOf(ab("zugedal gun bluwedal."), {})?.["job"], "against");
  });

  it(ab("join-relations.md#join-relations: on a join-relation -n does not mark a name", "-n"), () => {
    const [pred] = allReadings(readText(ab("zugedal gan bluwedal."), tables)).at(-1)!.claim.predicate;
    assert.equal(pred?.kind === "thing" && pred.named, false);
  });

  it("interpreter.md#links: a linker, polar word or stand-in link carries its word's gloss, series and ending; a discourse hook its row's job", () => {
    const valuesOf = (text: string, key: string, at = -1) => allReadings(readText(text, tables)).at(at)!.links.find((l) => l.key === key)?.values;
    assert.deepEqual(valuesOf(ab("zalazun veruvol. xahom zalazun vezuvel."), "unit:linker"), { ending: "abstract", gloss: "therefore" });
    assert.deepEqual(valuesOf(ab("zalazun veruvol. el zalazun vezuvel."), "edge:hook"), { job: "replace" });
    assert.deepEqual(valuesOf(ab("zalazun veruvol. aol zalazun vezuvel."), "edge:hook"), { job: "goFurther" });
    // A discourse hook on -n (`an` at the front) is rejected (discourse-hooks.md#discourse), so every edge hook has a row.
    assert.deepEqual(valuesOf(ab("zalazun veruvol xal ul zazozon vezuvel."), "hookJob:discourse"), { job: "except" });
    assert.deepEqual(valuesOf(ab("zalazun veruvol. yaor."), "edge:polar"), { series: "inOrder", ending: "resume", gloss: "yes-for-now" });
    assert.deepEqual(valuesOf(ab("zalazun veruvol thahum blarl zazozon vehohel."), "lexReading:standIn", 0), { series: "and", ending: "standInLocked", gloss: "that-clause" });
    assert.deepEqual(valuesOf(ab("zalazun veruvol. zazozon vehohel barth."), "lexReading:standInBack"), { series: "and", ending: "standInBack", gloss: "that-same-claim" });
  });
});

describe("reader (B4): holder and say-word parties", () => {
  const holder = (text: string): Frame => frame(readText(text, tables).at(-1)!, "holder");
  const say = (text: string): Frame => readText(text, tables).at(-1)!.frames.find((f) => f.key === "wordFamily:say")!;

  it("topic.md#topic-pronoun: the topic pronoun in a role is a pronoun of sort `topic`", () => {
    const role = readText(ab("xazozon zalen vudurul."), tables)[0]!.claim.roles.subject;
    assert.ok(role?.kind === "pronoun" && role.sort === "topic");
  });

  it("pronouns.md#generic-pronoun: the generic pronoun holder is a pronoun of sort `generic`", () => {
    const party = holder(ab("zalazun theyomeyen vudurul.")).party;
    assert.ok(party?.kind === "pronoun" && party.sort === "generic" && !party.bind);
  });

  it(ab("pronouns.md#generic-pronoun: the generic pronoun in a role is a pronoun of sort `generic`, and a `-r` holder resuming it keeps it", "-r"), () => {
    const role = readText(ab("zeyen vudurul."), tables)[0]!.claim.roles.subject;
    assert.ok(role?.kind === "pronoun" && role.sort === "generic" && !role.antecedent);
    const party = holder(ab("zeyen vudurul. zalazun theyomeyer vudurul.")).party;
    assert.ok(party?.kind === "pronoun" && party.antecedent?.kind === "pronoun" && party.antecedent.sort === "generic");
  });

  it(ab("holder.md#naming-a-holder: a `-r` holder resuming the group `zayanx` is the turn's *we* as a group; resuming `zayan`, the *we* term", "-r"), () => {
    const group = holder(ab("zayanx vudurul. zalazun theyomayar vudurul.")).party;
    assert.ok(group?.kind === "we" && group.word.plural);
    const we = holder(ab("zayan vudurul. zalazun theyomayar vudurul.")).party;
    assert.ok(we?.kind === "pronoun" && we.antecedent?.kind === "we");
  });

  it("holder.md#naming-a-holder: the handshake named is the turn's *we*; the headphones on another ending have no party", () => {
    assert.equal(holder(ab("zalazun theyomayan vudurul.")).party?.kind, "we");
    const group = holder(ab("zalazun theyomayanx vudurul.")).party;
    assert.ok(group?.kind === "we" && group.word.plural);
    assert.equal(holder(ab("zalazun theyomawal vudurul.")).party, undefined);
  });

  it(ab("holder.md#naming-a-holder: a `-r` holder with no antecedent is the name it spells, its anaphor link kept", "-r"), () => {
    const reading = readText(ab("zalazun theyomazozor vudurul."), tables)[0]!;
    const party = frame(reading, "holder").party;
    assert.ok(party?.kind === "thing" && party.named && party.root === "azozo");
    assert.ok(reading.links.some((l) => l.kind === "anaphor"));
  });

  it(ab("permission-consent.md#say-words: on `v` the party is the hosted `bl-` word, else the speaker on `-m`; `-l` and `-r` give a source", "-m", "-l", "-r"), () => {
    const hosted = say(ab("zazozon vowurol hwuvam blalazun."));
    assert.ok(hosted.party?.kind === "thing" && hosted.party.root === "alazu" && !hosted.hosted);
    assert.equal(say(ab("zazozon vowurol hwuvam.")).party?.kind, "speaker");
    const rules = say(ab("zahelan vehohel hwuval."));
    assert.ok(!rules.party && rules.values["source"] === "rules");
    const unsaid = say(ab("zalazun vezuvel hwuvor."));
    assert.ok(!unsaid.party && unsaid.values["source"] === "unsaid");
  });

  it("permission-consent.md#say-words: off `v` the say word has no party, and its hosted `bl-` word stays whom it is said to", () => {
    const off = say(ab("zuwen vowurol hwezal blahelan."));
    assert.ok(!off.party && !off.values["source"] && off.hosted?.kind === "thing");
    assert.ok(!say(ab("zazozon vezuyol bahelan hwubam.")).party);
  });
});

describe("reader (C13): values the realizer reads", () => {
  /** Every object under `value` with the given `key`, skipping the links back up the tree. */
  function keyed(value: unknown, key: string, seen = new Set<object>()): (Frame | Detail)[] {
    if (value === null || typeof value !== "object" || seen.has(value) || typeof (value as { raw?: unknown }).raw === "string") return [];
    seen.add(value);
    const own = (value as { key?: string }).key === key ? [value as Frame | Detail] : [];
    return [...own, ...Object.entries(value).filter(([k]) => !["source", "people"].includes(k)).flatMap(([, child]) => keyed(child, key, seen))];
  }

  it("bars.md: a holder-seam bar's frame carries its channel's gloss, `built: holder` and the holder as its party", () => {
    const [bar] = keyed(readText(ab("zazozon thabemalazun zol guzemel."), tables), "slot:bar") as Frame[];
    assert.deepEqual([bar?.values, bar?.party?.kind === "thing" && bar.party.root], [{ gloss: "INTUITION", ending: "named", pos: "stance", built: "holder" }, "alazu"]);
  });

  it("bars.md#bars: a holder word before a PLAN or WANT bar is held in the bar's frame, and the ranking stays the speaker's", () => {
    for (const [text, barWord] of [
      [ab("zanal theyomalazun thalom zuol garolem."), ab("thalom")],
      [ab("zazozon theyomalazun thagom zol bral vavurol."), ab("thagom")],
    ] as const) {
      const [reading] = readText(text, tables);
      const [bar] = keyed(reading, "slot:bar") as Frame[];
      assert.equal(bar?.words[0]?.raw, barWord, text);
      assert.equal(bar?.values["built"], undefined, text);
      const [holder] = bar!.inner ?? [];
      assert.equal(holder?.key, "xFamily:holder", text);
      assert.ok(holder?.party?.kind === "thing" && holder.party.root === "alazu", text);
      assert.ok(holder?.inner?.[0]?.key === "overlay:evidential:stance" && holder.inner[0].holderHost, text);
      assert.ok(!reading!.frames.some((f) => f.family === "holder" || f.holderHost), text);
      assert.deepEqual(reading!.unread, [], text);
    }
    // On the clause the same holder word covers the whole comparison (holder.md#what-the-holder-covers).
    const [whole] = readText(ab("zanal thalom zuol garolem theyomalazun."), tables);
    assert.ok(whole!.frames.some((f) => f.family === "holder"));
    assert.equal((keyed(whole, "slot:bar") as Frame[])[0]?.inner, undefined);
  });

  it("stand-in-vowels.md#stand-in-back: a stand-in pronoun with no bind keeps its vowel and ending", () => {
    const [, second] = readText(ab("zalazun vezuyol. zazozon vowurol thahum blarth."), tables);
    const hinge = second!.frames.find((f) => f.family === "hinge");
    assert.ok(hinge?.hosted?.kind === "pronoun");
    assert.deepEqual(hinge.hosted.values, { series: "and", ending: "standInBack" });
  });
});

describe("reader: what `-x` names (plurality.md#associative, collectives.md#verbs-v)", () => {
  it("plurality.md#associative: `-x` on a first mention of a kind is an indefinite group, and on a name the anchor and associates", () => {
    const group = (text: string, role: "z" | "d" = "z") => {
      const term = readText(text, tables)[0]!.claim.roles[claimRoleOfCode(role)];
      return term?.kind === "thing" ? [term.values?.["plural"], term.values?.["group"]] : undefined;
    };
    assert.deepEqual(group(ab("zogozelx vehohel.")), ["x", "indefinite"]);
    assert.deepEqual(group(ab("zazozon dobevamx vayebel."), "d"), ["x", "indefinite"]);
    assert.deepEqual(group(ab("zazozonx vowurol.")), ["x", undefined]);
    assert.deepEqual(group(ab("zogozel vehohel.")), [undefined, undefined]);
    // A verb's `-x` is one shared act and names no set.
    const verb = readText(ab("zazozonx vozuyelx."), tables)[0]!.claim.verb;
    assert.deepEqual(verb?.kind === "thing" && [verb.values?.["plural"], verb.values?.["group"]], ["x", undefined]);
  });

  it("plurality.md#associative: a pointer `-x` over a part that held a joined list names the whole list as one group", () => {
    const pointer = (text: string) => {
      const term = readText(text, tables)[1]!.claim.roles.subject;
      return term?.kind === "pronoun" ? [term.antecedent?.kind, term.values?.["plural"], term.values?.["group"]] : undefined;
    };
    assert.deepEqual(pointer(ab("zazozon zalazun zal vowurol. zwuzerx vehohel.")), ["list", "x", "list"]);
    assert.deepEqual(pointer(ab("zazozon zalazun zal vowurol. zwuzer vehohel.")), ["list", undefined, undefined]);
    assert.deepEqual(pointer(ab("zazozon vowurol. zwuzerx vehohel.")), ["thing", "x", undefined]);
  });

  it("collectives.md#associate-set-resolution: a name's `-x` takes as its group a joined list already named that holds the name", () => {
    const named = (text: string) => {
      const term = readText(text, tables).at(-1)!.claim.roles.subject;
      return term?.kind === "pronoun" ? [term.bind?.kind, term.antecedent?.kind, term.values?.["group"], term.values?.["root"]] : term?.kind;
    };
    assert.deepEqual(named(ab("zazozon zalazun zal vowurol. zazozonx veruvol.")), ["group", "list", "list", "azozo"]);
    // An *or* list names no group, a list without the name is not its group, and with no list the associates stay open.
    assert.equal(named(ab("zazozon zalazun zol vowurol. zazozonx veruvol.")), "thing");
    assert.equal(named(ab("zalazun zahelan zal vowurol. zazozonx veruvol.")), "thing");
    assert.equal(named(ab("zazozon vowurol. zazozonx veruvol.")), "thing");
  });

  it(ab("here-there.md#deixis: after `darl` *I* is the turn's speaker, and inside a cite span the quoted person, the teller of the reading `to` names"), () => {
    const speaker = (text: string) =>
      allReadings(readText(text, tables)).flatMap((r) => r.links.filter((l) => l.kind === "speaker").map((l) => [r.id, l.to ?? null]));
    assert.deepEqual(speaker(ab("zalazun vezuyol darl zodozel vehohel em bluwen.")), [["t:0.0/d", null]]);
    assert.deepEqual(speaker(ab("zalazun d[zodozel vehohel em bluwen] vezuyol.")), [["t:0.0/q1:0.0", "t:0.0"]]);
    assert.deepEqual(speaker(ab("zuwen vehohel.")), [["t:0.0", null]]);
  });

  it("thanks-and-sorry.md#saying-thanks: a lone plain sake word links to the sentence before; a lone feeling word links nothing", () => {
    const acts = (text: string) => readText(text, tables).flatMap((r) => r.links.filter((l) => l.kind === "sakeAct").map((l) => [r.id, l.to ?? null]));
    assert.deepEqual(acts(ab("zalazun dodozel vayebel. thawethum blawan.")), [["t:0.1", "t:0.0"]]);
    assert.deepEqual(acts(ab("thawetham.")), [["t:0.0", null]]);
    assert.deepEqual(acts(ab("zazozon vezuyol thawetham. thawethumum.")), []);
  });

  it("collectives.md#verbs-v: a collective verb whose subject names one has unnamed co-agents", () => {
    const co = (text: string) =>
      readText(text, tables).map((r) => {
        const verb = r.claim.verb;
        return verb?.kind === "thing" || verb?.kind === "pronoun" || verb?.kind === "list" ? (verb.values?.["coAgents"] ?? "-") : "-";
      });
    assert.deepEqual(co(ab("zazozon vozuyelx.")), ["unnamed"]);
    assert.deepEqual(co(ab("zuwen vozuyelx.")), ["unnamed"]);
    // A resume of one named, and a verb resumed on `-rx`.
    assert.deepEqual(co(ab("zazozon vowurol. zazozor vozuyelx.")), ["-", "unnamed"]);
    assert.deepEqual(co(ab("zazozon vozuyelx. zalazun vozuyerx.")), ["unnamed", "unnamed"]);
    // A set shares the act among its own, a kind word may name a group that acts as one unit, and no `-x` is no shared act.
    for (const text of [ab("zazozonx vozuyelx."), ab("zazozon zalazun zal vozuyelx."), ab("zuvayal vowurolx."), ab("zazozon vozuyel."), ab("zazozon vozuyelx. zalazun vozuyer.")]) {
      assert.deepEqual(co(text).at(-1), "-", text);
    }
  });
});

describe("reader (C14): values the realizer reads", () => {
  it("pronouns.md#resume-r: a plain `/h/` resume hosts its pronoun, with the thing it names", () => {
    const [, second] = readText(ab("zazozon varowem. zalazun hazozor vemowul."), tables);
    const resume = second!.claim.details.find((d) => d.key === "unit:adverb");
    assert.ok(resume?.hosted?.kind === "pronoun" && resume.hosted.antecedent?.kind === "thing" && resume.hosted.antecedent.root === "azozo");
  });

  it("topic.md#topic: a topic word's link keeps its noun's root and ending, and a built noun's stem", () => {
    const valuesOf = (text: string) => readText(text, tables).at(-1)!.links.find((l) => l.kind === "linker")?.values;
    assert.deepEqual(valuesOf(ab("xazozon zazozon vowurol.")), { ending: "named", root: "azozo" });
    assert.deepEqual(valuesOf(ab("xemowur.")), { ending: "resume", root: "emowu" });
    assert.equal(valuesOf(ab("xwuzeduyol."))?.["built"], "role");
    assert.equal(valuesOf(ab("zalazun vezuvel. xavedam zodozel veruvol."))?.["root"], undefined);
  });

  it("sentence-linkers.md#past-a-period: a quote's words are a text of their own, so a linker, a discourse hook or a polar word that opens them leaves the quote unread", () => {
    for (const words of [ab("xezem zazozon vehohel."), ab("al zazozon vehohel."), ab("yaol.")]) {
      // The sentence around the quote still parses; the rejection is the quote's own, as a short reply's is there.
      const [outer] = readText(ab(`zalazun d[${words}] varuyol.`), tables);
      assert.deepEqual(outer!.unread.map((u) => u.reason), ["quoteParse"], words);
    }
    // With a sentence before it inside the quote, or with no end mark (a phrase), the quote reads.
    for (const words of [ab("zalazun veruvol. xezem zazozon vehohel."), ab("xezem zazozon vehohel")]) {
      assert.deepEqual(readText(ab(`zalazun d[${words}] varuyol.`), tables)[0]!.unread, [], words);
    }
  });
});
