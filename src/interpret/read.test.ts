import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { parse } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { PAIR_ROWS } from "../parse/scope.js";
import { coverage } from "./coverage.js";
import { allReadings, readParse, readText } from "./read.js";
import type { ReadOptions } from "./read-context.js";
import { movedFormInventory } from "../forms/inventory.js";
import type { Detail, Frame, Reading, StanceList, Term } from "./types.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);

/** Readings of a sentence written as morph gloss. */
function read(gloss: string): Reading[] {
  return readText(glossToAgeben(gloss, tables, index), tables);
}

const families = (reading: Reading): string[] => reading.frames.map((f) => f.family);
const orders = (reading: Reading): string[] => reading.order.map((o) => `${o.over.family}>${o.under.family} ${o.kind}`);
const frame = (reading: Reading, family: string): Frame => reading.frames.find((f) => f.family === family)!;

describe("reader: one fixture per frame family", () => {
  it("force and attitude: the act word's frame, the attitude outside the question", () => {
    const [reading] = read("y-question | th-hope | z-Azozon | v-walk");
    assert.deepEqual([families(reading!), frame(reading!, "force").values["ask"], frame(reading!, "attitude").anchor], [["force", "attitude"], "yesNo", "feelings.md#speaker-attitude"]);
  });

  it("feelings.md: a feeling root on /th/ is a speaker attitude; the same root as a label is the claim", () => {
    const [stance] = read("z-Azozon | th-hostility | v-walk");
    assert.deepEqual([families(stance!), frame(stance!, "attitude").key], [["attitude"], "slot:th"]);
    const [label] = read("z-speaker | g-angry");
    assert.deepEqual(families(label!), []);
  });

  it("polarity: a standalone /th/ join pairs by text order", () => {
    const [reading] = read("th-not | z-Azozon | v-walk | th-MAY");
    assert.deepEqual([families(reading!), frame(reading!, "polarity").key], [["polarity", "stance"], "joinSeries:u:standalone"]);
  });

  it("say and binder: the say word's own fields are values", () => {
    const [reading] = read("h-episode-event-ALLOW-said | [z-everything | g-dog] | v-walk | th-not");
    assert.deepEqual([families(reading!), frame(reading!, "say").values], [["say", "binder", "polarity"], { reach: "u", part: "v", answer: "a", ending: "m" }]);
  });

  it("plain details: an adjective, adverb or degree word's root is a value", () => {
    const [reading] = read("[z-dog | [w-very | g-angry]] | h-haste | v-walk");
    const thing = reading!.claim.roles.z;
    assert.ok(thing?.kind === "thing");
    const adj = thing.details[0]!;
    assert.deepEqual([adj, adj.details?.[0], reading!.claim.details[0]].map((detail) => detail?.values["root"]), ["onumu", "elaze", "aduro"]);
  });

  it("stance and mirative: a channel and MIRATIVE commute, so no order is recorded", () => {
    const [reading] = read("th-CLUES | z-Azozon | v-walk | th-MIRATIVE");
    assert.deepEqual(families(reading!), ["stance", "mirative"]);
    assert.deepEqual(reading!.order, []);
  });

  it("hinge: a `blarl` condition is the next sentence, through a grounds link", () => {
    const [reading, next] = read("y-question | th-MAY | z-Azozon | v-walk | [th-if | bl-that-clause] . z-Alazun | v-tell");
    const grounds = reading!.links.find((l) => l.kind === "grounds");
    assert.deepEqual([families(reading!), grounds?.to, grounds?.frame === frame(reading!, "hinge")], [["force", "stance", "hinge"], next!.id, true]);
  });

  it("intention: WANT and ATTEMPT", () => {
    assert.deepEqual(families(read("th-WANT-these-days | z-Azozon | v-walk")[0]!), ["intention"]);
    assert.deepEqual(families(read("z-Azozon | h-ATTEMPT-trial | v-walk")[0]!), ["intention"]);
  });

  it("ability, phase, notional", () => {
    assert.deepEqual(families(read("z-Azozon | h-ABIL | v-walk")[0]!), ["ability"]);
    assert.deepEqual(families(read("z-Azozon | h-still | v-walk")[0]!), ["phase"]);
    assert.deepEqual(families(read("th-NOTIONAL | z-Azozon | v-walk")[0]!), ["notional"]);
  });

  it("residue and occasion: FORMER covers a restrictor wherever it sits (a rule)", () => {
    const [reading] = read("z-Azozon | h-always | v-sing | h-FORMER");
    assert.deepEqual(families(reading!), ["occasion", "residue"]);
    assert.deepEqual(orders(reading!), ["residue>occasion rule"]);
  });

  it("occasion: a restrictor holds the run of /h/ occasion words right before it; a FORMER word there keeps its frame", () => {
    const [reading] = read("z-Azozon | h-FORMER | h-always | v-sing");
    assert.deepEqual([families(reading!), frame(reading!, "occasion").occasions], [["residue", "occasion"], undefined]);
    const [listed] = read("z-Azozon | v-walk | h-haste | h-rain | h-night | h-only-when");
    assert.deepEqual(frame(listed!, "occasion").occasions?.map((d) => d.words[0]!.raw), ["hadurom", "herulal", "hanurul"]);
  });

  it("contrary: the zone's stance is held inside the frame, not a frame on the claim", () => {
    const [reading] = read("z-Azozon | v-walk | [contrary-to | th-plan-itinerary]");
    assert.deepEqual(families(reading!), ["contrary"]);
    assert.deepEqual(frame(reading!, "contrary").inner?.map((f) => f.family), ["intention"]);
  });

  it("sake: stays outside the question", () => {
    const [reading] = read("y-question | z-Azozon | v-walk | th-physical-met-for-a-while");
    assert.deepEqual(orders(reading!), ["sake>force rule"]);
  });

  it("bar: nests in its rank fence and never pairs", () => {
    const [reading] = read("[z-Azozon | th-PATTERN | z-rank/more | g-sleepy]");
    assert.deepEqual(reading!.order, []);
    assert.deepEqual(asList(reading!.claim.roles.z).members.map((m) => (m.kind === "thing" ? m.frames?.map((f) => f.family) : m.kind)), [undefined, ["bar"]]);
  });

  it("quote: a cite is a nested reading with its own claim", () => {
    const [reading] = read("z-Azozon | v-tell | d-CITE[z-Alazun | v-walk]");
    const quote = frame(reading!, "quote");
    assert.deepEqual([quote.content?.length, quote.content![0]!.claim.roles.z?.kind, reading!.claim.roles.d?.kind], [1, "thing", "quote"]);
  });

  it("unknown: a word with no lexicon row is an unknown frame and an unread entry", () => {
    // Not a root: a string the lexicon does not hold.
    const reading = readText("zalazun veruvol. zoyel.", tables).at(-1);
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
    for (const gloss of ["th-CLUES | z-Azozon | v-walk | th-MIRATIVE", "th-not | z-Azozon | v-walk | th-MAY"]) {
      assert.deepEqual(read(gloss)[0]!.unordered, []);
    }
  });
});

describe("reader: claim, links and nesting", () => {
  it("points into the parse tree, never a copy", () => {
    const result = parse(glossToAgeben("z-Azozon | v-walk", tables, index), tables);
    const [reading] = readParse(result, { tables });
    assert.equal(reading!.source.clause, result.utterances[0]!.bodies[0]!.clause);
    const z = reading!.claim.roles.z;
    assert.deepEqual([z?.kind === "thing" && z.named, reading!.claim.verb?.kind], [true, "thing"]);
  });

  it("a joined role is a list term", () => {
    const [reading] = read("[z-Azozon | z-Alazun | z-and] | v-walk");
    const z = reading!.claim.roles.z;
    assert.deepEqual([z?.kind, z?.kind === "list" && z.members.length], ["list", 2]);
  });

  it("lists nested readings with allReadings", () => {
    const readings = allReadings(read("z-Azozon | v-tell | d-CITE[z-Alazun | v-walk]"));
    assert.equal(readings.length, 2);
  });
});

/** The one reading of a one-clause gloss. */
const one = (gloss: string): Reading => read(gloss)[0]!;
type ListTerm = Extract<Term, { kind: "list" }>;
/** The one stance list a reading has, closed by a join of this series. */
const stanceList = (reading: Reading, series: string): StanceList => {
  const lists = reading.stanceLists?.filter((l) => l.values["series"] === series) ?? [];
  assert.equal(lists.length, 1);
  return lists[0]!;
};
const asList = (term: Term | undefined): ListTerm => {
  assert.equal(term?.kind, "list");
  return term as ListTerm;
};

describe("reader audit (R4): doc examples, one per test, checked against the doc's meaning", () => {
  // Not a doc example: the R2 say/binder fixture, audited because the CLI shows its list as `zual()`.
  it("audit suspect: *every dog* keeps its kind on the list's shared record", () => {
    const z = asList(one("h-episode-event-ALLOW-said | [z-everything | g-dog] | v-walk | th-not").claim.roles.z);
    assert.deepEqual([z.members, z.shared.map((r) => r.role)], [[], ["kind"]]);
  });

  it("causation.md:32: a command over an `if` hinge by text order; the condition clause is hosted", () => {
    const reading = one("y-command | v-walk | [th-if | bl-that-clause] | z-Alazun | v-sit");
    assert.deepEqual(families(reading), ["force", "hinge"]);
    assert.deepEqual(orders(reading), ["force>hinge rule"]);
    assert.equal(reading.claim.roles.z, undefined);
    const hosted = frame(reading, "hinge").hosted;
    assert.ok(hosted?.kind === "clause" && hosted.reading.claim.roles.z?.kind === "thing");
  });

  it("holder.md:141: the holder covers the no-judgment join (a rule) and its own channel (word shape)", () => {
    const reading = one("z-Azozon | v-walk | th-not | th-MEMORY-Azozon");
    assert.deepEqual([families(reading), orders(reading), frame(reading, "holder").party?.kind], [["polarity", "holder", "stance"], ["holder>polarity rule", "stance>polarity rule", "holder>stance wordShape"], "thing"]);
  });

  it("review-intermediate.md:451: a say word's fields", () => {
    const say = frame(one("z-Alazun | v-sit | h-episode-event-ALLOW-rule"), "say").values;
    assert.deepEqual([say["reach"], say["part"], say["answer"]], ["u", "v", "a"]);
  });

  it("contrary-to.md:55: a say word inside a `whereas` clause stays in that clause", () => {
    const reading = one("z-speaker | v-sleep | [h-whereas | bl-that-clause] | z-speaker | v-walk | h-episode-agent-ALLOW-rule");
    assert.deepEqual(families(reading), ["hinge"]);
    const hosted = frame(reading, "hinge").hosted;
    assert.ok(hosted?.kind === "clause");
    assert.deepEqual(hosted.reading.frames.map((f) => [f.family, f.values["part"]]), [["say", "z"]]);
  });

  it("hooked-joins.md:9: a free hook after a join is a detail of the clause, not the join's bound; its landmark is a new member", () => {
    const reading = one("z-everything | v-sleep | [at | bl-house]");
    assert.deepEqual(reading.frames.map((f) => f.key), ["joinSeries:ua", "slot:newMember"]);
    assert.deepEqual(reading.claim.details.map((d) => [d.hosted?.kind, d.hosted === reading.frames[1]!.hosted]), [["thing", true]]);
  });

  it("stance-bars.md:36: REPORTED as a bar on a member of the rank fence, not a clause stance", () => {
    const reading = one("[z-book | th-REPORTED | z-rank/less | g-clarity]");
    assert.ok(!families(reading).includes("stance"));
    const z = asList(reading.claim.roles.z);
    assert.ok(z.members.some((m) => m.kind === "thing" && m.frames?.some((f) => f.family === "bar")));
    assert.equal(z.shared[0]?.role, "scale");
  });

  it("usually-vs-must.md:26: a channel before *every* covers it by text order", () => {
    const reading = one("th-DEDUCED.strong | [z-everything | g-role-agent-teach] | v-teach");
    assert.deepEqual(orders(reading), ["stance>binder rule"]);
    assert.equal(asList(reading.claim.roles.z).shared[0]?.role, "kind");
  });

  it("special-values.md:77: a channel's time offset is hosted on the channel", () => {
    const stance = frame(one("z-Azozon | [th-MEMORY | bl---e-] | v-walk"), "stance");
    assert.deepEqual([stance.member, stance.hosted?.kind], ["channel", "number"]);
  });

  it("already-still-yet.md:133: MAY over not-yet by text order", () => {
    assert.deepEqual(orders(one("z-Alazun | th-MAY | th-not-yet | v-departure")), ["stance>phase rule"]);
  });

  it("evidentiality.md:101: a hand-count number after a channel, text order", () => {
    const reading = one("z-Alazun | th-REPORTED | th-3rd-hand | v-departure");
    assert.deepEqual([families(reading), orders(reading)], [["stance", "stance"], ["stance>stance rule"]]);
  });

  it("holder.md:12: the holder is the party and sits over its channel by word shape", () => {
    const reading = one("z-Alazun | th-CLUES-Azozon | v-departure");
    assert.deepEqual([orders(reading), frame(reading, "holder").party?.kind], [["holder>stance wordShape"], "thing"]);
  });

  it("holder.md:57: an `-n` holder is a name, marked named as the same name in a role is; `-r` resumes it; a kind is not", () => {
    const party = (text: string): Term | undefined => frame(readText(text, tables).at(-1)!, "holder").party;
    const named = party("zalazun theyomazozon vudurul.");
    assert.ok(named?.kind === "thing" && named.named && named.root === "azozo");
    const role = readText("zazozon vowurol.", tables)[0]!.claim.roles.z;
    assert.ok(role?.kind === "thing" && role.named && role.root === "azozo");
    // R4a-4: `-r` is a pronoun whose antecedent is the name it resumes.
    const resumed = party("zazozon vowurol. zalazun theyomazozor vudurul.");
    const antecedent = resumed?.kind === "pronoun" ? resumed.antecedent : undefined;
    assert.ok(antecedent?.kind === "thing" && antecedent.named && antecedent.root === "azozo");
    const kind = party("zalazun theyomeyel vudurul.");
    assert.ok(kind?.kind === "thing" && !kind.named);
  });

  it("pronouns.md#share: a share is the participant's part in the event, with no antecedent; a later `-r` pointer reaches the share", () => {
    const readings = readText("zazozon dalazun vabuvul. zahelan dwuzem vayebel. zalazun dwuder vayebel.", tables);
    const share = readings[1]!.claim.roles.d;
    assert.ok(share?.kind === "pronoun" && share.share && !share.antecedent);
    assert.ok(share.share.of === readings[0]!.claim.roles.z && share.share.event === readings[0]);
    assert.deepEqual([share.values?.["part"], share.values?.["ending"]], ["z", "m"]);
    // The person, on `-r`, stays an antecedent.
    const person = readText("zazozon dalazun vabuvul. zahelan dwuzer vayebel.", tables)[1]!.claim.roles.d;
    assert.ok(person?.kind === "pronoun" && !person.share && person.antecedent?.kind === "thing" && person.antecedent.root === "azozo");
    const later = readings[2]!.claim.roles.d;
    assert.ok(later?.kind === "pronoun" && later.antecedent === share);
    // An unsaid part's share is of the event's verb (pronouns.md#whoever-it-was).
    const unsaid = readText("dalazun vabuvul. zwuzum genemum.", tables);
    const whoever = unsaid[1]!.claim.roles.z;
    assert.ok(whoever?.kind === "pronoun" && whoever.share?.event === unsaid[0] && !whoever.antecedent);
  });

  it("role-parts.md#content-of-the-event: a `y` pointer is the remark its turn made, a clause term holding that turn's reading", () => {
    const readings = readText("zazozon vowurol. zahelan dwuyer vayebel.", tables);
    const remark = readings[1]!.claim.roles.d;
    assert.ok(remark?.kind === "pronoun" && remark.antecedent?.kind === "clause" && remark.antecedent.reading === readings[0]);
    // An asked turn is that question, its act word the turn's head.
    const asked = readText("yel zazozon vowurol. zahelan dwuyer vayebel.", tables);
    const question = asked[1]!.claim.roles.d;
    assert.ok(question?.kind === "pronoun" && question.antecedent?.kind === "clause" && question.antecedent.reading === asked[0]);
  });

  it("pronouns.md#whoever-it-was: a pointer whose part no word fills names that part of its event (`names` `part`)", () => {
    const names = (text: string): string | undefined => {
      const term = readText(text, tables)[1]!.claim.roles.z;
      return term?.kind === "pronoun" ? term.values?.["names"] : undefined;
    };
    assert.equal(names("dugedel vayebel. zwuzur veruvol."), "part");
    // role-parts.md#content-of-the-event: the event's own manner, and a participant's state.
    assert.equal(names("zazozon vowurol. zwuher venemul."), "part");
    assert.equal(names("zazozon veruvol. zwuger venemul."), "part");
    // A pointer to a participant a word names is that participant.
    assert.equal(names("zazozon vowurol. zwuzer vehohel."), undefined);
  });

  it("because-and-iff.md:41: a stacked `thebem` takes the `thahum` frame's condition", () => {
    const hinges = (reading: Reading): Frame[] => reading.frames.filter((f) => f.family === "hinge");
    const [needs, fact] = hinges(readText("zazozon vowurol thebem thahum blarl zalazun vezuvel.", tables)[0]!);
    assert.deepEqual([needs?.values["gloss"], fact?.values["gloss"], fact?.hosted?.kind, needs?.hosted === fact?.hosted], ["only-if", "because", "clause", true]);
    const [nounNeeds, nounFact] = hinges(readText("zazozon vowurol thebem thahum blerulal.", tables)[0]!);
    assert.ok(nounFact?.hosted && nounNeeds?.hosted === nounFact.hosted);
    // `blarl` before a period: the next sentence is the condition of both, each through its own grounds link.
    const [first, next] = readText("zazozon vowurol thebem thahum blarl. zalazun vezuvel.", tables);
    const grounds = first!.links.filter((l) => l.kind === "grounds");
    assert.deepEqual(
      grounds.map((l) => [l.frame?.values["gloss"], l.to]),
      [
        ["because", next!.id],
        ["only-if", next!.id],
      ],
    );
    // A lone `thebem` keeps its own condition.
    const [alone] = hinges(readText("zalazun vehohel thebem blarl zazozon vowurol.", tables)[0]!);
    assert.equal(alone?.hosted?.kind, "clause");
  });

  it("dependents.md#time-hinges: a time hinge's `blarl` before a period points to the next sentence; with none it stays unread", () => {
    const [first, next] = readText("zazozon vowurol herom blarl. zalazun vehohel.", tables);
    const grounds = first!.links.filter((l) => l.kind === "grounds");
    assert.deepEqual(
      grounds.map((l) => [l.frame, l.to, l.words[0]?.raw]),
      [[undefined, next!.id, "blarl"]],
    );
    // Inline, the clause after `blarl` is the content, through the stand-in's own link.
    assert.equal(readText("zazozon vozuyel herom blarl zalazun vowurol.", tables)[0]!.links.filter((l) => l.kind === "grounds").length, 0);
    // No next sentence: no link (a speaker can trail off).
    const trailing = readText("zazozon vowurol. herom blarl.", tables);
    assert.equal(trailing.flatMap((r) => r.links).filter((l) => l.kind === "grounds").length, 0);
  });

  it("sentence-linkers.md#past-a-period: a bare stand-in before a period stands for the next sentence, as a hinge's `blarl` does", () => {
    const standIns = (reading: Reading) => reading.links.filter((l) => l.kind === "standIn").map((l) => [l.words[0]?.raw, l.to]);
    for (const [text, word] of [
      ["zazozon vezuyol balazun darl. zodozel veruvol.", "darl"],
      ["zazozon vayebel derl. zalazun vowurol.", "derl"],
    ] as const) {
      const [first, next] = readText(text, tables);
      assert.deepEqual(standIns(first!), [[word, next!.id]], text);
    }
    // A hinge's `blarl` keeps its grounds link; its stand-in link points nowhere of its own.
    const [hinge] = readText("zazozon vowurol thahum blarl. zalazun veruvol.", tables);
    assert.deepEqual(standIns(hinge!), [["blarl", undefined]]);
    // No next sentence: the stand-in points nowhere (a speaker can trail off).
    assert.deepEqual(standIns(readText("zazozon vezuyol balazun darl.", tables)[0]!), [["darl", undefined]]);
  });

  it("because-and-iff.md#unless-and-even-if, cause.md#mechanism: `thezem` and `thewom` right before a hinge share its `/b/`", () => {
    const hinges = (reading: Reading): Frame[] => reading.frames.filter((f) => f.family === "hinge");
    // CAUSE: "`thewom` right before the hinge, and the trigger in the hinge's `/b/`".
    const [cause, hinge] = hinges(readText("zazozon vowurol thewom thohem blerulal.", tables)[0]!);
    assert.equal(cause?.key, "overlay:cause:th");
    assert.ok(hinge?.hosted?.kind === "thing" && cause?.hosted === hinge.hosted);
    // *Even if*: "put the *although* hinge `thezem` right before `thohem`".
    const [although, iff] = hinges(readText("zazozon vowurol thezem thohem blarl zalazun vezuvel.", tables)[0]!);
    assert.equal(although?.values["gloss"], "although");
    assert.ok(iff?.hosted?.kind === "clause" && although?.hosted === iff.hosted);
    const [first, next] = readText("zazozon vowurol thezem thohem blarl. zalazun vezuvel.", tables);
    const grounds = first!.links.filter((l) => l.kind === "grounds");
    assert.deepEqual(
      grounds.map((l) => [l.frame?.values["gloss"], l.to]),
      [
        ["if", next!.id],
        ["although", next!.id],
      ],
    );
    // `thewom` with no hinge after it keeps its own `/b/` (the causer, cause.md#make).
    const [make] = hinges(readText("zalazun vezuyol thewom blazozon.", tables)[0]!);
    assert.ok(make?.hosted?.kind === "thing" && make.hosted.root === "azozo");
  });

  it("because-and-iff.md:18: a stacked `gebem` on a noun takes the `gahum` detail's condition, the pair one predicate", () => {
    const hinges = (reading: Reading) => {
      const [pred, more] = reading.claim.predicate;
      assert.equal(more, undefined);
      return pred?.kind === "thing" ? pred.details.filter((d) => d.key === "overlay:clause_hinge:g") : [];
    };
    const [needs, fact] = hinges(readText("zazozon gebem gahum blalazun.", tables)[0]!);
    assert.deepEqual([needs?.values["gloss"], fact?.values["gloss"], fact?.hosted?.kind === "thing" && fact.hosted.root, needs?.hosted === fact?.hosted], ["only-if", "because", "alazu", true]);
    // A lone `gebem` keeps its own condition.
    const [pred] = readText("zazozon gebem blalazun.", tables)[0]!.claim.predicate;
    const alone = pred?.kind === "thing" ? pred.details[0] : undefined;
    assert.ok(alone?.hosted?.kind === "thing" && alone.hosted.root === "alazu");
  });

  it("relations.md#likeness: a hosted `/h/` relation with no `bl-` word after a joined subject is each member's to the others", () => {
    const role = (text: string): (string | undefined)[] => readText(text, tables)[0]!.claim.details.map((d) => `${d.key} ${d.values["role"]}`);
    // The word may sit anywhere in the clause; exchange and proxy follow the rule.
    for (const text of ["zazozon zalazun zal hewem vowurol.", "zazozon zalazun zal vowurol hewem.", "hewem zazozon zalazun zal vowurol."]) {
      assert.deepEqual(role(text), ["overlay:likeness:h distribute"], text);
    }
    assert.deepEqual(role("zazozon zalazun zal heham vowurol."), ["overlay:exchange:h distribute"]);
    assert.deepEqual(role("zazozon zalazun zal hanem vowurol."), ["overlay:proxy:h distribute"]);
    // A `bl-` word names the model, and one subject or a joined object has no other members to be it.
    for (const text of ["zazozon zalazun zal hewem bladozal vowurol.", "zazozon hewem vowurol.", "zazozon dalazun dahelan dal hewem vayebel."]) {
      assert.deepEqual(role(text), ["overlay:likeness:h undefined"], text);
    }
  });

  it("same-role-words.md#same-role-words: a same-role word reads by its own row, and its B is a second member of A's role", () => {
    const details = (text: string): string[] =>
      readText(text, tables)[0]!.claim.details.map((d) => `${d.kind} ${d.key} ${d.values["role"]} ${d.values["part"]} ${d.hosted?.kind === "thing" ? d.hosted.root : d.hosted?.kind}`);
    assert.deepEqual(details("zazozon abam zahelan vowurol."), ["time lexReading:sameRole member z ahela"]);
    assert.deepEqual(details("zazozon ewem zalazun vowurol."), ["likeness overlay:likeness:cite member z alazu"]);
    // Two verbs, an object past the verb, and the fronted pair, whose B is the blank.
    assert.deepEqual(details("zazozon vowurol erom vazuvol."), ["time lexReading:sameRole member v azuvo"]);
    assert.deepEqual(details("zazozon vowurol dadamul alam dohahal."), ["time lexReading:sameRole member d ohaha"]);
    assert.deepEqual(details("yel abam zar zazozon vowurol."), ["time lexReading:sameRole member z blank"]);
    assert.equal(readText("zazozon abam zahelan vowurol.", tables)[0]!.claim.details[0]!.anchor, "same-role-words.md#before-and-after");
    // A chain: each word's detail is the claim's, so each B is a member of the role its first phrase fills, as in a
    // chain of hooks (in-clause-hooks.md#parallel-chains). No detail sits on the B before it.
    const chain = readText("zazozon abam zahelan abam zalazun vowurol.", tables)[0]!;
    assert.deepEqual(details("zazozon abam zahelan abam zalazun vowurol."), ["time lexReading:sameRole member z ahela", "time lexReading:sameRole member z alazu"]);
    assert.equal(chain.claim.roles.z?.kind === "thing" && chain.claim.roles.z.root, "azozo");
    assert.deepEqual(chain.claim.details.map((d) => (d.hosted?.kind === "thing" ? d.hosted.details.length : -1)), [0, 0]);
    assert.deepEqual(details("zuvayal am zazozon ul zalazun vowurol."), ["hook hookJob:clause undefined z azozo", "hook hookJob:clause undefined z alazu"]);
    // A hook in the same place changes who fills the role, and keeps the hook's row (in-clause-hooks.md#in-clause).
    assert.deepEqual(details("zuvayal am zazozon vowurol."), ["hook hookJob:clause undefined z azozo"]);
  });

  it("list-structure.md#a-word-for-the-whole-list: a hook right after the join word is SHARED, each item's", () => {
    const reading = readText("zodozel zogozel zal om blahelan vowurol.", tables)[0]!;
    const z = reading.claim.roles.z;
    assert.ok(z?.kind === "list");
    const [hook] = z.sharedDetails ?? [];
    assert.deepEqual([hook?.key, hook?.values["role"], hook?.hosted?.kind === "thing" && hook.hosted.root, reading.claim.details], ["hookJob:genitive", "distribute", "ahela", []]);
    // On the item before the join word, the hook is that item's alone.
    const item = readText("zazozon zodozel om blazozor zal vowurol.", tables)[0]!.claim.roles.z;
    assert.ok(item?.kind === "list" && !item.sharedDetails);
    // Anywhere else it is an extra noun of the clause.
    const clause = readText("zodozel zogozel zal gamahum om blahelan vowurol.", tables)[0]!;
    assert.deepEqual(clause.claim.details.map((d) => d.key), ["hookJob:genitive"]);
  });

  it("holder.md:84: a topic-pronoun holder carries the topic it is bound to", () => {
    const reading = readText("xazozon theyomalen zalazun vudurul.", tables)[0]!;
    const party = frame(reading, "holder").party;
    assert.ok(party?.kind === "pronoun" && party.sort === "topic" && party.antecedent?.kind === "thing" && party.antecedent.root === "azozo");
    assert.ok(reading.links.some((l) => l.key === "anaphor:topic"));
  });

  it("holder.md:9: a listener holder is the listener term, as `zawan` is in a role", () => {
    const reading = readText("zalazun theyomawan vudurul.", tables)[0]!;
    assert.equal(frame(reading, "holder").party?.kind, "listener");
  });

  it("contrary-to.md:113: a holder after `uom` has its party, and its channel with its gloss nests in it", () => {
    const inner = (text: string): Frame[] => frame(readText(text, tables).at(-1)!, "contrary").inner ?? [];
    const [holder] = inner("zazozon vowurol uom thebamalazun.");
    const channel = holder?.inner?.[0];
    assert.ok(holder?.family === "holder" && holder.party?.kind === "thing" && holder.party.named && holder.party.root === "alazu");
    assert.ok(channel?.family === "stance" && channel.holderHost && channel.member === "channel" && channel.values["gloss"] === "REPORTED");
    const plan = inner("zazozon vowurol uom theyomalazun thagom.");
    assert.deepEqual([plan.map((f) => f.family), plan[0]!.inner?.[0]?.values["gloss"]], [["holder", "intention"], "CLUES"]);
    assert.equal(inner("zazozon vowurol uom theyomawan thagom.")[0]!.party?.kind, "listener");
    const topic = inner("xazozon zazozon vowurol uom thebamalen.")[0]!.party;
    assert.ok(topic?.kind === "pronoun" && topic.antecedent?.kind === "thing" && topic.antecedent.root === "azozo");
  });

  it("contrary-to.md:104: a holder covers a later `although` hinge", () => {
    const reading = one("z-Azozon | v-walk | th-CLUES-Alazun | [th-although | bl-rain]");
    assert.deepEqual([orders(reading), frame(reading, "hinge").hosted?.kind], [["holder>stance wordShape", "holder>hinge rule", "stance>hinge rule"], "thing"]);
  });

  it("nested-dependents.md:11: a reason for a reason nests, and *Azozon is sleepy* is the predicate", () => {
    const reading = one("z-Azozon | g-sleepy | [th-because | bl-that-clause] | z-Alazun | v-walk | [th-because | bl-that-clause] | z-Ahelan | v-sleep");
    assert.equal(reading.claim.predicate.length, 1);
    const subject = reading.claim.roles.z;
    assert.ok(subject?.kind === "thing" && subject.details.length === 0);
    const middle = frame(reading, "hinge").hosted;
    assert.ok(middle?.kind === "clause");
    assert.deepEqual(middle.reading.unread, []);
    const inner = frame(middle.reading, "hinge").hosted;
    assert.ok(inner?.kind === "clause" && inner.reading.claim.verb?.kind === "thing");
    assert.equal(inner.reading.id, `${middle.reading.id}/d`);
  });

  it("predication.md:15: a bare property sentence and one before a hinge give the same predicate", () => {
    const bare = one("z-Azozon | g-sleepy");
    const hinged = one("z-Azozon | g-sleepy | [th-because | bl-that-clause] | z-Alazun | v-walk");
    for (const reading of [bare, hinged]) assert.deepEqual(reading.claim.predicate.map((t) => t.kind), ["thing"]);
    // A noun with its adjective under a verb keeps it as a detail.
    const described = one("[z-Azozon | g-sleepy] | v-walk");
    assert.equal(described.claim.predicate.length, 0);
  });

  it("predication.md#property-is-adj: of several bare `/ɡ/` words with no verb, the last is the predicate", () => {
    for (const text of ["zodozel gonumul gelazem.", "zodozel gonumul gelazem hahom blezuvel."]) {
      const { claim } = readText(text, tables)[0]!;
      const [pred, more] = claim.predicate;
      assert.ok(pred?.kind === "thing" && pred.root === "elaze" && !more, text);
      assert.ok(claim.roles.z?.kind === "thing" && claim.roles.z.details.map((d) => d.words[0]?.raw).join() === "gonumul", text);
    }
  });

  it("list-structure.md:113: *respectively* names its partner list", () => {
    const reading = one("[z-Azozon | z-Alazun | z-and] | [v-walk | v-run | w-respectively | v-and]");
    const pairing = reading.links.find((l) => l.kind === "pairing");
    assert.deepEqual(pairing?.partners?.map((p) => p === reading.claim.roles.z), [true]);
    assert.equal(asList(reading.claim.verb).join, pairing!.words[1]);
  });

  it("list-structure.md:93: a noun list pairs with a noun list of another role", () => {
    const reading = one("[z-Azozon | z-Alazun | z-Ahelan | z-and] | [d-cat | d-dog | d-bird | w-respectively | d-and] | v-see");
    const pairing = reading.links.find((l) => l.kind === "pairing");
    assert.deepEqual(pairing?.partners, [reading.claim.roles.z]);
  });

  it("joins.md:315: a different clause join closes the group before it", () => {
    const reading = one("[[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run] | x-and | z-Ahelan | v-sleep]");
    const outer = asList(reading.claim.clauses);
    const group = asList(outer.members[0]);
    assert.notEqual(group.join?.raw, outer.join?.raw);
    assert.deepEqual([outer.members.map((m) => m.kind), group.members.length], [["list", "clause"], 2]);
  });

  it("joins.md:317: a clause list closed and joined again nests on the left", () => {
    const reading = one("[[z-Azozon | v-walk | x-and | z-Alazun | v-run | x-and | z-Ahelan | v-sleep] | x-or-exactly-one | z-Azozon | v-sleep]");
    const outer = asList(reading.claim.clauses);
    const group = asList(outer.members[0]);
    assert.deepEqual(group.members.map((m) => m.kind), ["clause", "clause", "clause"]);
    assert.deepEqual(outer.parts.map((p) => p.join?.raw), [outer.join?.raw, undefined]);
  });

  it(
    "can-and-cant.md:100: one ability frame that says *unable* and *temporary*",
    () => {
      const reading = one("z-Azozon | h-ABIL-unable-temporary");
      assert.deepEqual([families(reading), frame(reading, "ability").values["stanceVowel"]], [["ability"], "o"]);
    },
  );

  it("as-of.md:17: RESIDUE is a frame and the as-of clock time a time detail", () => {
    const reading = one("z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_22,7] | v-departure");
    assert.deepEqual([families(reading), frame(reading, "residue").member, reading.claim.details.map((d) => d.hosted?.kind)], [["residue"], "residue", ["number"]]);
  });

  it(
    "hooked-joins.md:127: *never since the thunderstorm* keeps the hook that bounds the times",
    () => {
      const occasion = frame(one("z-listener | v-hear | [h-from-x-never.open | bl-storm]"), "occasion");
      assert.deepEqual([occasion.hosted?.kind, occasion.values["hook"]], ["thing", "ul"]);
    },
  );

  it("ought-for-a-sake.md:12: the sake's stake holder is a bound pronoun", () => {
    const sake = frame(one("z-Ahelan | v-sing | [th-physical-ought-invited | bl-←episode-agent.self]"), "sake");
    assert.ok(sake.party?.kind === "pronoun" && sake.party.antecedent?.kind === "thing");
  });

  it("clause.md:83: speaker attitude is a frame, under the new member before it", () => {
    const reading = one("z-dog | th-doubt | v-walk");
    assert.deepEqual([families(reading), orders(reading)], [["binder", "attitude"], ["binder>attitude rule"]]);
  });

  it("usually-vs-must.md:20: a weak pattern channel over *always* by text order", () => {
    const reading = one("th-PATTERN.weak | z-Azozon | h-always | v-walk");
    assert.deepEqual([orders(reading), frame(reading, "stance").member], [["stance>occasion rule"], "channel"]);
  });

  it("universals-domains.md:242 and :254: *every dog sees a cat* and *a cat, every dog sees* differ in order (joins.md#everything-ua)", () => {
    const each = one("[[z-everything | g-dog] | z-tag.A] | [d-cat | d-tag.O] | v-see");
    assert.deepEqual(each.frames.map((f) => f.key), ["joinSeries:ua", "slot:newMember"]);
    assert.deepEqual(each.order.map((o) => `${o.over.key}>${o.under.key}`), ["joinSeries:ua>slot:newMember"]);
    assert.deepEqual([each.claim.roles.d?.kind, each.frames[1]!.hosted === each.claim.roles.d], ["thing", true]);
    const single = one("[d-cat | d-tag.O] | [[z-everything | g-dog] | z-tag.A] | v-see");
    assert.deepEqual(single.order.map((o) => `${o.over.key}>${o.under.key}`), ["slot:newMember>joinSeries:ua"]);
  });

  it("want-and-decide.md:48: WANT before PLAN, text order", () => {
    assert.deepEqual(orders(one("z-speaker | th-WANT-lasting | th-plan-itinerary | v-walk")), ["intention>intention rule"]);
  });

  it("stand-in-vowels.md#stand-in-back: a plan covers a later `because` hinge", () => {
    const reading = one("th-plan-itinerary | z-Azozon | v-walk | [th-because | bl-that-clause] | z-Alazun | v-tell");
    assert.deepEqual(orders(reading), ["intention>hinge rule"]);
    assert.ok(reading.links.some((l) => l.kind === "standIn"));
  });

  it(
    "verb-and-stance-joins.md:32: *sees Ahelan* keeps Ahelan as the object of see",
    () => {
      const verb = asList(one("z-Azozon | [v-walk | [d-Ahelan | v-see] | v-and]").claim.verb);
      const see = verb.members[1]!;
      assert.ok(see.kind === "clause" && see.reading.claim.roles.d?.kind === "thing" && see.reading.claim.verb);
    },
  );

  it(
    "hooked-joins.md:80: *for whom?* asks with a blank bounded by *for me*",
    () => {
      const reading = one("y-question | [d-for-x-wh | bl-speaker]");
      assert.equal(frame(reading, "force").values["ask"], "fillAsk");
      const d = reading.claim.roles.d;
      assert.ok(d?.kind === "blank" && d.details?.[0]?.hosted?.kind === "speaker");
    },
  );

  it(
    "fill-ask-jobs.md:13: *what kind of dog?* puts a blank term on the adjective",
    () => {
      const reading = one("y-question | g-wh | z-dog");
      assert.deepEqual([frame(reading, "force").values["ask"], reading.claim.predicate.map((t) => t.kind)], ["fillAsk", ["blank"]]);
    },
  );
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
    const reading = placed("[z-Azozon | z-Alazun | z-rank/more | [[w-as-of.ledger | b-_22,7] | g-challenge]]");
    const [shared] = list(reading.claim.roles.z).sharedDetails ?? [];
    assert.deepEqual([shared?.values["role"], shared?.details?.map((d) => d.hosted?.kind)], ["scale", ["number"]]);
  });

  it("comparative-arity.md#amount-scale: a digitless /ɡ/ number after a rank join names the scale of its own kind", () => {
    const scales = ["g-amount", "g-some-rank", "g-negative-unspecified", "g-some-label.spelled", "g-some-rank-from-end"].map((word) => {
      const [shared] = list(placed(`[z-Azozon | z-Alazun | z-rank/more | ${word}]`).claim.roles.z).sharedDetails ?? [];
      return shared?.values["scale"];
    });
    assert.deepEqual(scales, ["amount", "rank", "negative-amount", "code", "rank-from-end"]);
  });

  it("stance-bars.md:62: a bar's hosted `bl-` word is the bar frame's hosted", () => {
    const reading = placed("[z-book | [th-REPORTED | bl-Alazun] | z-rank/less | g-clarity]");
    const bar = list(reading.claim.roles.z).members[1];
    assert.ok(bar?.kind === "thing" && bar.frames?.[0]?.hosted?.kind === "thing");
  });

  it("hooked-joins.md:11: *everyone at the house* keeps its bound on the list, and the binder frame hosts the list", () => {
    const reading = placed("[z-at-x-everything | bl-house] | v-sleep");
    assert.deepEqual(families(reading), ["binder"]);
    const z = list(reading.claim.roles.z);
    assert.equal(frame(reading, "binder").hosted, z);
    assert.ok(z.values["hook"] && z.bound?.values["hook"] === z.values["hook"] && z.bound.hosted?.kind === "thing");
  });

  it("span-nesting.md:13: a faulty quote is a nested reading in the object role, the term the quote frame hosts", () => {
    const reading = placed("z-Azozon | d-CITE[flaw]# | v-tell");
    const quote = frame(reading, "quote");
    assert.deepEqual([quote.content?.length, reading.claim.roles.d?.kind, quote.hosted === reading.claim.roles.d], [1, "quote", true]);
  });

  it("joins.md:297: every join of a clause list is kept", () => {
    const reading = placed("[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]");
    const clauses = list(reading.claim.clauses);
    assert.equal(clauses.parts.filter((p) => p.join).length, 2);
  });

  it("left-bound-adjectives.md:19: an adjective on a reaction is a detail on its frame", () => {
    const reading = placed("[gl-angry | y-dog]");
    assert.equal(frame(reading, "attitude").details?.[0]?.key, "slot:adj");
  });

  it("stand-in-roles.md:28: a verb stand-in's dependent nests on the verb", () => {
    const reading = placed("z-Azozon | v-confirm | z-Alazun | v-sit");
    const verb = reading.claim.verb;
    assert.deepEqual([verb?.kind === "thing" && verb.details.map((d) => d.kind), reading.claim.details], [["dependent"], []]);
  });

  it("scope-islands.md:62: a joined adjective list is read with its joins", () => {
    const reading = placed("[z-dog | [g-red | SCOPE[g-small | g-not] | g-and]] | v-walk");
    const subject = reading.claim.roles.z;
    assert.ok(subject?.kind === "thing");
    const adjectives = list(subject.details.find((d) => d.key === "unit:gCoord")?.hosted);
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
    assert.deepEqual(reading!.frames.filter((f) => f.family === "force").map((f) => f.words[0]!.raw), ["yol", "yel"]);
    const acts = reading!.order.filter((o) => o.under.family === "force");
    assert.deepEqual(acts.map((o) => `${o.over.words[0]!.raw}>${o.under.words[0]!.raw} ${o.anchors.join(" ")}`), ["yol>yel clause.md#which-covers-which more-turn-words.md#stacked-acts"]);
  });

  it("comparative-arity.md#frequency-scale and feelings.md#feeling-whose-stake: a detail and a party, no frame", () => {
    const [scale] = read("[z-Azozon | z-Alazun | z-rank/more | h-how-often] | v-walk");
    assert.deepEqual(scale!.frames, []);
    const [stake] = read("[th-autonomy-unmet-irreversible-STAYING-LINGERING | bl-Azozon]");
    assert.deepEqual(stake!.frames.map((f) => `${f.family} ${f.key} ${f.party?.kind}`), ["sake lexReading:sake thing"]);
  });

  it("how-you-feel.md#urge-landmark: after an `e`, `o` or `u` urge the `bl-` word is the landmark, after `a` the party", () => {
    const [away] = readText("thewathumum blalazun.", tables);
    const urge = away!.frames[0]!;
    assert.deepEqual([urge.party, urge.hosted?.kind === "thing" && urge.hosted.root], [undefined, "alazu"]);
    const [stay] = readText("thewathumam blalazun.", tables);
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
    assert.deepEqual(reading!.frames.map((f) => f.key), ["slot:th", "slot:newMember", "slot:th"]);
    assert.deepEqual(byWord(reading!), [`${concern}>${dog}`, `${concern}>${doubt}`, `${dog}>${doubt}`]);
    assert.equal(reading!.frames[1]!.hosted, reading!.claim.roles.z);
  });

  it("a new member and a standalone join follow text order", () => {
    const [reading] = placedAll("z-dog | v-walk | th-not");
    assert.deepEqual(orders(reading!), ["binder>polarity rule"]);
  });

  it("a named noun, and a list with one, bring in no new-member frame", () => {
    assert.deepEqual(families(one("z-Azozon | v-walk")), []);
    assert.deepEqual(families(one("[z-Azozon | z-dog | z-and] | v-walk")), []);
  });

  it("a new member's frame hosts its whole role phrase: `-r`, an and-list, `-m`, an `x` compound, a number (joins.md#everything-ua)", () => {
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
      assert.deepEqual(reading!.frames.map((f) => [f.key, f.hosted === reading!.claim.roles.z]), [["slot:newMember", true]], gloss);
    }
  });

  it("a join word on -r hosted by a hinge or a relation is the unspecified member `zar` reads as, and resumes nothing (joins.md#unspecified-member-r-phrase)", () => {
    const shape = (term: Term | undefined): unknown => (term?.kind === "list" ? [term.members.length, term.parts.length, term.values] : term?.kind);
    const role = shape(readText("zar vowurol.", tables)[0]!.claim.roles.z);
    assert.deepEqual(role, [0, 1, { series: "a", ending: "r" }]);
    for (const text of ["thahum blar", "zazozon vowurol thahum blar."]) assert.deepEqual(shape(readText(text, tables)[0]!.frames[0]?.hosted), role, text);
    assert.deepEqual(shape(readText("zazozon vowurol hehugom blar.", tables)[0]!.claim.details[0]?.hosted), role);
    // Another series keeps its own vowel; a content word on -r is still a resume.
    assert.deepEqual(shape(readText("zazozon vowurol thahum bler.", tables)[0]!.frames[0]?.hosted), [0, 1, { series: "e", ending: "r" }]);
    assert.equal(shape(readText("zodozel vowurol. zazozon vowurol thahum blodozer.", tables)[1]!.frames.find((f) => f.family === "hinge")?.hosted), "pronoun");
  });

  it("a measure phrase brings in no new member; a counted noun does (measures-and-percent.md#units)", () => {
    const [measure] = placedAll("z-cost | [b-percentage-point | g-two] | v-rise");
    assert.deepEqual(measure!.frames.map((f) => `${f.key} ${f.words[0]?.pos}`), ["slot:newMember z"]);
    const [counted] = placedAll("z-Azozon | v-tell | [b-dog | g-two]");
    assert.deepEqual(counted!.frames.map((f) => f.key), ["slot:newMember"]);
  });

  it("a fill-ask blank and a title's words bring in no new member (questions.md#fill-ask, proper-names.md#titled-phrases)", () => {
    const [ask] = placedAll("y-question | z-wh | d-wh | v-see");
    assert.deepEqual([ask!.frames.map((f) => f.key), ask!.unordered], [["edge:force"], []]);
    const [title] = placedAll("NAME[d-tea | instead | d-coffee]");
    assert.deepEqual(title!.frames, []);
  });

  it("a hook's landmark brings in a new member: its frame hosts the landmark and covers a later stance word", () => {
    const [reading] = placedAll("z-Azozon | v-sleep | [in | bl-house] | th-MAY");
    assert.deepEqual([reading!.frames.map((f) => f.key), orders(reading!)], [["slot:newMember", "overlay:may:th"], ["binder>stance rule"]]);
    const hook = reading!.claim.details.find((d) => d.hosted);
    assert.equal(reading!.frames[0]!.hosted, hook?.hosted);
  });

  it("a role phrase of a verb-list item is a new member of that item's reading; a shared one, of the clause's", () => {
    const [reading] = placedAll("z-Azozon | [v-see | [d-bird | v-eat] | v-and] | th-MAY");
    assert.deepEqual(reading!.frames.map((f) => f.key), ["overlay:may:th"]);
    const verb = reading!.claim.verb;
    const item = verb?.kind === "list" ? verb.members.find((m) => m.kind === "clause") : undefined;
    const inner = item?.kind === "clause" ? item.reading : undefined;
    assert.deepEqual(inner?.frames.map((f) => [f.key, f.hosted === inner.claim.roles.d]), [["slot:newMember", true]]);
    const [shared] = placedAll("z-Azozon | [v-see | v-eat | v-and | d-bird]");
    assert.deepEqual(shared!.frames.map((f) => [f.key, f.hosted === shared!.claim.roles.d]), [["slot:newMember", true]]);
  });

  it("a call commutes with every frame in its clause and is no force frame (speech-moves.md#vocative)", () => {
    const [reading] = placedAll("y-Azozon | y-question | z-Azozon | v-walk | th-MAY");
    assert.deepEqual([reading!.frames.map((f) => `${f.family} ${f.key}`), orders(reading!), reading!.frames[0]!.party?.kind], [["call edge:vocative", "force edge:force", "stance overlay:may:th"], ["force>stance rule"], "thing"]);
  });

  it("a greeting gets a greeting frame; a one-name answer after the act word does not (word-endings.md#greeting, questions.md#fill-ask)", () => {
    const [greeting] = placedAll("Azozon", ".");
    assert.deepEqual(greeting!.frames.map((f) => [f.key, f.hosted === greeting!.claim.roles.z]), [["reading:greeting", true]]);
    const [, answer] = placedAll("y-question | z-wh | v-walk . y-statement | Azozon");
    assert.deepEqual(answer!.frames.map((f) => f.key), ["edge:force"]);
  });

  it("a turn with no body has a scope record, matched by utterance", () => {
    const result = parse(glossToAgeben("y-Azozon | y-question", tables, index), tables);
    const record = result.resolve?.scope?.find((s) => s.bodiless);
    assert.equal(record?.utteranceIndex, 0);
    const [reading] = placedAll("y-Azozon | y-question");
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
    const { readings } = toned("z-Azozon | ?d-dog | v-see");
    const dog = readings[0]!.claim.roles.d as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(dog.frames).values, { mark: "?", names: "unsure", scope: "word" });
    assert.ok(!readings[0]!.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
  });

  it("polar-inventory.md:241: a mark on a polar word, a linker or an opening hook sits on that word's link, and nothing is left unread", () => {
    const rows: [string, string, string][] = [
      ["y-request | v-walk | z-listener . !!y-sure", "polar", "!!"],
      ["z-Azozon | v-walk . y-question | ?!y-yes", "polar", "?!"],
      ["z-Azozon | v-walk . !x-therefore | z-Alazun | v-walk", "linker", "!"],
      ["z-Azozon | v-walk . !instead | z-Alazun | v-walk", "discourse", "!"],
    ];
    for (const [gloss, kind, mark] of rows) {
      const reading = toned(gloss).readings.at(-1)!;
      const link = reading.links.find((l) => l.kind === kind)!;
      assert.deepEqual([tone(link.frames).values["mark"], tone(link.frames).values["scope"], reading.unread, reading.frames.filter((f) => f.key === "edge:tone")], [mark, "word", [], []], gloss);
    }
  });

  it("tone-marks.md:122: a mark on a span sits on the span's term", () => {
    const { readings } = toned("z-Azozon | ?d-CITE[Azozon] | v-tell");
    const quote = readings[0]!.claim.roles.d!;
    assert.deepEqual([quote.kind, tone("frames" in quote ? quote.frames : undefined).values["scope"]], ["quote", "span"]);
  });

  it("an island's two whole-clause frames come from its scope record, not the reader (interpreter.md#reader-rules, rule 3)", () => {
    const all = allReadings(read("z-Azozon | SCOPE[h-possibility | h-already | [z-dog | g-red]] | v-see"));
    const island = all.find((r) => /\/i\d+$/.test(r.id))!;
    assert.deepEqual([families(island), orders(island), all.flatMap((r) => r.unread)], [["phase", "binder"], ["phase>binder rule"], []]);
  });

  it("scope-islands.md:19: a mark before an island's brace frames the island's reading only", () => {
    const { readings, all } = toned("z-Ahelan | !SCOPE[h-possibility | d-untruth] | v-see");
    const island = all.find((r) => /\/i\d+$/.test(r.id))!;
    assert.deepEqual(tone(island.frames).values, { mark: "!", names: "strong", scope: "island" });
    assert.ok(!readings[0]!.frames.some((f) => f.key === "edge:tone"), "not the clause's frame");
  });

  it("tone-marks.md:52: a mark standing alone is a whole-clause attitude frame, ordered with the act word by its row", () => {
    const { readings } = toned("! | y-soft-question | z-Azozon | v-walk");
    const reading = readings[0]!;
    assert.deepEqual([families(reading), tone(reading.frames).values, orders(reading)], [["attitude", "force"], { mark: "!", names: "strong", scope: "rest" }, ["attitude>force rule"]]);
  });

  it("tone-marks.md#showing-your-tone: a mark after only the act word colors the whole body, so it is a whole-clause frame too", () => {
    const reading = toned("y-statement | ? | z-Azozon | v-walk").readings[0]!;
    const azozon = reading.claim.roles.z as Extract<Term, { kind: "thing" }>;
    assert.deepEqual([families(reading), tone(reading.frames).values, orders(reading), azozon.frames ?? []], [["force", "attitude"], { mark: "?", names: "unsure", scope: "rest" }, ["attitude>force rule"], []]);
  });

  it("tone-marks.md:72: a stack is one mark with both names, in one order however it is written", () => {
    const values = ["?! | z-Alazun | d-dog | v-see", "!? | z-Alazun | d-dog | v-see"].map((gloss) => tone(toned(gloss).readings[0]!.frames).values);
    assert.deepEqual(values, [
      { mark: "?!", names: "unsure strong", scope: "rest" },
      { mark: "?!", names: "unsure strong", scope: "rest" },
    ]);
  });

  it("tone-marks.md:128: a second free-standing mark cuts the first short: each colors only its words, with no clause frame", () => {
    const { readings } = toned("! | z-Azozon | % | d-dog | v-see");
    const reading = readings[0]!;
    assert.deepEqual(reading.unordered, []);
    assert.ok(!reading.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
    const dog = reading.claim.roles.d as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(dog.frames).values, { mark: "%", names: "joking", scope: "rest" });
    assert.equal(tone(reading.claim.verb && "frames" in reading.claim.verb ? reading.claim.verb.frames : undefined).values["mark"], "%");
    const azozon = reading.claim.roles.z as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(azozon.frames).values, { mark: "!", names: "strong", scope: "rest" });
  });

  it("tone-marks.md:131: a mark attached to a word replaces the free-standing mark on that word", () => {
    const { readings } = toned("! | z-Azozon | ?v-walk");
    const reading = readings[0]!;
    assert.ok(!reading.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
    assert.deepEqual(tone(reading.claim.verb && "frames" in reading.claim.verb ? reading.claim.verb.frames : undefined).values, { mark: "?", names: "unsure", scope: "word" });
    const azozon = reading.claim.roles.z as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(azozon.frames).values, { mark: "!", names: "strong", scope: "rest" });
  });

  it("tone-marks.md:142: a free-standing mark mid-sentence colors only the words after it, with no clause frame", () => {
    const { readings } = toned("z-Azozon | ! | d-dog | v-see");
    const reading = readings[0]!;
    assert.ok(!reading.frames.some((f) => f.key === "edge:tone"), "not a whole-clause frame");
    assert.deepEqual(orders(reading), []);
    const dog = reading.claim.roles.d as Extract<Term, { kind: "thing" }>;
    assert.deepEqual(tone(dog.frames).values, { mark: "!", names: "strong", scope: "rest" });
    const azozon = reading.claim.roles.z as Extract<Term, { kind: "thing" }>;
    assert.ok(!azozon.frames?.some((f) => f.key === "edge:tone"), "the word before the mark is not colored");
  });
});

describe("reader audit (R8): doc examples, one per test, checked against the doc's meaning", () => {
  it("hooked-joins.md:170: an `/h/` hooked join before `blarl` is an occasion whose stretch is the next clause", () => {
    const reading = one("z-listener | v-hear | [h-from-x-never | bl-that-clause] | z-interlocutors | v-go | [in | bl-house]");
    assert.deepEqual([families(reading), frame(reading, "occasion").hosted?.kind], [["occasion"], "clause"]);
  });

  it("same-role-words.md:63: *before whom* is a fill ask with a blank on the same-role hook", () => {
    const reading = one("y-question | before.open | z-wh | z-Azozon | v-walk");
    assert.deepEqual([frame(reading, "force").values["ask"], reading.claim.details.map((d) => d.hosted?.kind)], ["fillAsk", ["blank"]]);
  });

  it("fill-ask-jobs.md#when: an asked `har` is a blank in the occasion place, and the reply's `/h/` word answers it", () => {
    const [question, reply] = readText("yel har zahelan vowurol. hanurul.", tables);
    assert.equal(question!.frames.some((f) => f.key.startsWith("lexReading:restrictor")), false);
    const blank = question!.claim.details.find((d) => d.key === "unit:h");
    assert.deepEqual([blank?.kind, blank?.words[0]?.raw, blank?.hosted?.kind], ["adverb", "har", "blank"]);
    const answer = reply!.links.find((l) => l.kind === "answer");
    assert.deepEqual([answer?.words[0]?.raw, answer?.to], ["har", question!.id]);
    assert.deepEqual(reply!.claim.details.map((d) => [d.key, d.words[0]?.raw]), [["unit:h", "hanurul"]]);
    // In a statement `har` is *sometimes*, the restrictor frame, with no blank.
    const [statement] = readText("har zahelan vowurol.", tables);
    assert.deepEqual([statement!.frames.map((f) => f.key), statement!.claim.details], [["lexReading:restrictor"], []]);
  });

  it("fill-ask-jobs.md#when: the asked `war` restrictor carries the question type; `har` *sometimes* does not", () => {
    const asked = (text: string, at: number): (string | undefined)[] => {
      const frames: Frame[] = [];
      const walk = (value: unknown, seen = new Set<object>()): void => {
        if (value === null || typeof value !== "object" || seen.has(value) || "raw" in value) return;
        seen.add(value);
        const f = value as Frame;
        if (typeof f.key === "string" && f.key.startsWith("lexReading:restrictor")) frames.push(f);
        for (const [key, child] of Object.entries(value)) if (key !== "source" && key !== "links") walk(child, seen);
      };
      walk(readText(text, tables)[at]);
      return frames.map((f) => f.values["ask"]);
    };
    assert.deepEqual(asked("yel har zahelan vowurol.", 0), []);
    assert.deepEqual(asked("yel war guzemel zazozon.", 0), ["fillAsk"]);
    assert.deepEqual(asked("zahelan vowurol har.", 0), [undefined]);
    // A short reply's `har` is a statement's *sometimes*, not the question's blank.
    assert.deepEqual(asked("yel zahelan vowurol. har.", 1), [undefined]);
  });

  it("verb-and-stance-joins.md:252: MAY covers a standalone *no judgment* by text order", () => {
    const reading = one("th-MAY | z-Azozon | v-walk | th-not");
    assert.deepEqual(orders(reading), ["stance>polarity rule"]);
  });

  it(
    "verb-and-stance-joins.md:186: a join between a hinge and `blarl` denies only the grounds: a stance list of one",
    () => {
      const reading = one("z-Azozon | v-walk | [th-because | th-not] | bl-that-clause | z-Alazun | v-run");
      assert.ok(!reading.frames.some((f) => f.family === "polarity"), "not a whole-clause frame");
      const list = stanceList(reading, "u");
      assert.deepEqual([list.members, list.inner?.map((f) => f.family), frame(reading, "hinge").inner], [[frame(reading, "hinge")], ["polarity"], undefined]);
    },
  );

  it(
    "in-clause-hooks.md:86: `never` on the hook covers the house after it (*never in a house*)",
    () => {
      const reading = one("z-dog | v-sleep | [[w-never | in] | bl-house]");
      const house = reading.frames.find((f) => f.family === "binder" && f.words[0]?.raw === "blohahal");
      assert.ok(!house, "the house's binder sits under `never`, not over the clause");
    },
  );
});

describe("reader (R9): a `/th/` join that closes stance words reads as one stance list", () => {
  it("verb-and-stance-joins.md:154: `thul` after one hinge denies the grounds: a list of one, the claim stands", () => {
    const reading = one("z-Azozon | v-walk | [[th-because | bl-rain] | th-not]");
    const list = stanceList(reading, "u");
    // No whole-clause polarity.
    assert.deepEqual([list.members, list.inner?.map((f) => f.family), families(reading)], [[frame(reading, "hinge")], ["polarity"], ["hinge"]]);
  });

  it("verb-and-stance-joins.md:162: a rank join over two grounds is a list with no frame of its own", () => {
    const reading = one("z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-rank/more]");
    const list = stanceList(reading, "o");
    // The join is not an adverb on the claim.
    assert.deepEqual([list.members, list.inner, reading.claim.details], [reading.frames.filter((f) => f.family === "hinge"), undefined, []]);
  });

  it("decision 17: `thul` after two grounds denies their list, not the clause", () => {
    const reading = one("z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-not]");
    const list = stanceList(reading, "u");
    assert.deepEqual(
      list.members.map((m) => ("kind" in m ? m.join.raw : m.words[0]?.raw)),
      reading.frames.filter((f) => f.family === "hinge").map((f) => f.words[0]?.raw),
      "both hinges, in text order",
    );
    assert.deepEqual([list.inner?.map((f) => f.family), families(reading), reading.unread], [["polarity"], ["hinge", "hinge"], []]);
  });

  it("verb-and-stance-joins.md:246: `thul` right after MAY denies MAY: a list of one", () => {
    const reading = one("z-Azozon | v-walk | [th-MAY | th-not]");
    const list = stanceList(reading, "u");
    assert.deepEqual([list.members, list.inner?.map((f) => f.family), families(reading)], [[frame(reading, "stance")], ["polarity"], ["stance"]]);
  });

  it("verb-and-stance-joins.md:198: a standalone join closes nothing, so it is no list", () => {
    const reading = one("z-Azozon | v-walk | th-not");
    assert.deepEqual([reading.stanceLists, families(reading)], [undefined, ["polarity"]]);
  });

  it("verb-and-stance-joins.md#standalone-stance-joins: `thal` and `thual` alone are stance frames under their own keys", () => {
    for (const [gloss, key] of [
      ["z-Azozon | v-walk | th-and", "joinSeries:a:standalone"],
      ["z-Azozon | v-walk | th-everything-but", "joinSeries:ua:standalone"],
    ] as const) {
      const reading = one(gloss);
      assert.deepEqual([reading.stanceLists, families(reading), frame(reading, "stance").key, reading.unread], [undefined, ["stance"], key, []]);
    }
  });
});

describe("reader (B0): *no K* and a range on a counted noun", () => {
  it("universals-domains.md:46: `zul` + kind is a binder over the list, its denial inside, its kind shared", () => {
    const reading = one("[z-no | g-cat] | v-sit");
    const binder = frame(reading, "binder");
    const z = asList(reading.claim.roles.z);
    // The denial rides in the binder, not on the list.
    assert.deepEqual(
      [families(reading), binder.key, binder.inner?.map((f) => `${f.family} ${f.key}`), binder.hosted === z, z.members, z.frames, z.shared.map((r) => r.role), z.sharedDetails?.map((d) => d.values["role"]), reading.links.map((l) => l.key), reading.unread],
      [["binder"], "joinSeries:u:kind", ["polarity joinSeries:u"], true, [], undefined, ["kind"], ["kind"], ["shared:kind"], []],
    );
  });

  it("universals-domains.md:54: with no verb, `zul godozel` is the same binder; `zodozel zul` stays a list denial", () => {
    assert.equal(frame(one("[z-no | g-dog]"), "binder").key, "joinSeries:u:kind");
    const not = one("[z-dog | z-not] | v-walk");
    assert.deepEqual([families(not), asList(not.claim.roles.z).frames?.map((f) => f.family)], [[], ["polarity"]]);
  });

  it("ranges.md:136: a range on a counted noun sits on its number detail, both ends there, no predicate", () => {
    const reading = one("[z-dog | g-three] | through | g-five | v-walk");
    const z = reading.claim.roles.z;
    assert.ok(z?.kind === "thing");
    const number = z.details.find((d) => d.key === "lexReading:number")!;
    const range = number.details?.find((d) => d.kind === "range");
    assert.deepEqual(
      [reading.claim.predicate, reading.claim.details, number.words[0]!.raw, range?.key, range?.words[0]!.raw, range?.hosted?.kind === "number" && range.hosted.word.raw],
      [[], [], "gragel", "hookJob:span", "oel", "grazal"],
    );
  });

  it("open-ranges.md:9: a ray on a counted noun reads the same way", () => {
    const reading = one("z-Alazun | [d-dog | g-plus-infinity] | through-excluding | g-three | v-see");
    const d = reading.claim.roles.d;
    assert.ok(d?.kind === "thing");
    const range = d.details.find((x) => x.key === "lexReading:number")?.details?.[0];
    assert.deepEqual([reading.claim.predicate, range?.words[0]!.raw, range?.hosted?.kind === "number" && range.hosted.word.raw], [[], "uel", "gragel"]);
  });

  it("ranges.md#number-ranges: a range on a hooked landmark's label sits on its number, no stray predicate", () => {
    const [reading] = readText("zazozon al blurahal g_3 oel g_5 vowurol.", tables);
    const landmark = reading!.claim.details.find((d) => d.key === "hookJob:extraNoun")?.hosted;
    assert.ok(landmark?.kind === "thing");
    const number = landmark.details.find((d) => d.key === "lexReading:number")!;
    const range = number.details?.find((d) => d.kind === "range");
    assert.deepEqual(
      [reading!.claim.predicate, number.words[0]!.raw, range?.key, range?.hosted?.kind === "number" && range.hosted.word.raw],
      [[], "g_3", "hookJob:span", "g_5"],
    );
    // A `/b/` on the right is the path's other end, from room 3 to room 5.
    const [path] = readText("zazozon ul blurahal g_3 oel blurahal g_5 vowurol.", tables);
    assert.deepEqual(path!.claim.details.map((d) => d.key), ["hookJob:extraNoun", "hookJob:extraNoun"]);
  });
});

describe("reader: links that point back past a period", () => {
  const linkOf = (reading: Reading, kind: string) => reading.links.find((l) => l.kind === kind);

  it("collectives.md#vocatives-y: a `yawanx` call names no one, so its party is the listener and no *you* resolves to it", () => {
    const to = (readings: (Reading | undefined)[]) => readings.map((r) => r!.links.filter((l) => l.kind === "addressees").map((l) => l.to));
    const [named, all, sit] = readText("yazozon. yawanx. zawanx vehohel.", tables);
    const party = all!.frames.find((f) => f.key === "edge:vocative")?.party;
    assert.deepEqual([party?.kind, party?.kind === "listener" && party.values?.["plural"]], ["listener", "x"]);
    // The call's own link and the later *you all* both point at the call that named someone.
    assert.deepEqual(to([all, sit]), [[named!.id], [named!.id]]);
    // With no call that names anyone, neither resolves.
    assert.deepEqual(to(readText("yawanx. zawanx vehohel.", tables)), [[undefined], [undefined]]);
  });

  it("stand-in-vowels.md#stand-in-back: `-rth` stands for the most recent content of its vowel's kind", () => {
    // `durth`: the last *not* / *lest* content is the `durl` dependent, not the sentence before.
    const [first, second] = readText("zazozon vezuyol balazun durl vehohel. zalazun valom durth.", tables);
    assert.deepEqual([linkOf(second!, "standInBack")?.to, first!.links.find((l) => l.kind === "standIn")?.to], [`${first!.id}/d`, `${first!.id}/d`]);
    // `darth`: the last statement, the sentence itself (it ends after its dependents).
    const [said, so] = readText("zalazun vehohel. zazozon vezuyol darth.", tables);
    assert.equal(linkOf(so!, "standInBack")?.to, said!.id);
    // A question is not a statement: `darth` skips it to the statement before; `derth` takes it.
    const [statement, , back] = readText("zalazun vehohel. yel zazozon vowurol. zazozon vezuyol darth.", tables);
    assert.equal(linkOf(back!, "standInBack")?.to, statement!.id);
    const [asked, that] = readText("yel zalazun vehohel. zazozon vezuyol derth.", tables);
    assert.equal(linkOf(that!, "standInBack")?.to, asked!.id);
    // No content of that kind: no `to`.
    const [, none] = readText("yel zalazun vehohel. zazozon vezuyol darth.", tables);
    assert.equal(linkOf(none!, "standInBack")?.to, undefined);
  });

  it("in-clause-hooks.md#hook-resume: a point-back hook takes the landmark already in play", () => {
    const [first, second] = readText("zazozon vehohel el blohahal. zalazun vehohel er.", tables);
    const resume = linkOf(second!, "hookResume");
    assert.deepEqual(
      [resume?.to, resume?.resumed?.key, resume?.resumed?.hosted?.kind === "thing" ? resume.resumed.hosted.head.raw : undefined],
      [first!.id, "hookJob:extraNoun", "blohahal"],
    );
    // Stacked vowels keep the extra they named: `aor` takes the `aol` landmark, not the later `ael` one.
    const [, writes] = readText("zazozon danal aol blabewol ael blehohel varuyol. zalazun varuyol aor.", tables);
    const means = linkOf(writes!, "hookResume")?.resumed?.hosted;
    assert.equal(means?.kind === "thing" ? means.head.raw : undefined, "blabewol");
    // No earlier landmark: no `to`.
    assert.equal(linkOf(readText("zalazun vehohel er.", tables)[0]!, "hookResume")?.to, undefined);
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
    assert.deepEqual(resumes("zexual blohahal vezuvel. zalazun vehohel er."), [0, "er", "blohahal"]);
    // A hosted `bl-` word (here a time hinge's), and the latest landmark whatever named it.
    assert.deepEqual(resumes("zazozon vowurol halam blozulul. zalazun vehohel er."), [0, "er", "blozulul"]);
    assert.deepEqual(resumes("zazozon vehohel el blohahal. zexual bluzahal vezuvel. zalazun vehohel er."), [1, "er", "bluzahal"]);
    // A landmark that is a join word alone (role-parts.md#places-tools-times: `el blar`, *somewhere*) is in play by that word.
    const [somewhere, too] = readText("zazozon vezuvel el blar. zahelan vezuvel er.", tables);
    assert.deepEqual([linkOf(too!, "hookResume")?.to, linkOf(too!, "hookResume")?.resumed?.words[0]?.raw], [somewhere!.id, "el"]);
    // A landmark named earlier in the same sentence, or in a clause of a clause join, is in play.
    assert.deepEqual(resumes("zazozon vehohel el blohahal xal zalazun vowurol er."), [0, "el", "blohahal"]);
    assert.deepEqual(resumes("zazozon vowurol xal zalazun vehohel el blohahal. zahelan vehohel er."), [0, "el", "blohahal"]);
    // A goodbye on the turn cluster: its own sentence still reads the landmark, and the sentence after does not.
    assert.deepEqual(resumes("alazuxan. zexual blohahal vezuvel. alazuxan zalazun vehohel er."), [1, "er", "blohahal"]);
    assert.deepEqual(resumes("alazuxan. zexual blohahal vezuvel. alazuxan zalazun vowurol. zalazun vehohel er."), [-1, undefined, undefined]);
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
    assert.deepEqual(snapshot("zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", onClaim), ["henar", "asOf", "bl_#22,7"]);
    assert.deepEqual(snapshot("zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.", onClaim), ["thenar", "asOf", "bl_#22,7"]);
    // A bookmark's resume takes the latest pair of its letter, a ledger's too, and a sentence without one is skipped.
    assert.deepEqual(snapshot("zalazun henam bl_#22,7 vudurul. zazozon vowurol. zahelan hunor vehohel.", onClaim), ["hunor", "asOf", "bl_#22,7"]);
    // On a noun, and on the adjective right after the pair.
    const noun = (r: Reading) => (r.claim.roles["d"]?.kind === "thing" ? r.claim.roles["d"].details[0] : undefined);
    assert.deepEqual(snapshot("zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.", noun), ["genar", "asOf", "bl_#22,7"]);
    const adjective = (r: Reading) => (r.claim.predicate[0]?.kind === "thing" ? r.claim.predicate[0].details[0]?.details?.[0] : undefined);
    assert.deepEqual(snapshot("zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.", adjective), ["wenar", "asOf", "b_#22,7"]);
    // A snapshot that is the next clause (`henam blarl`) is resumed as that clause.
    assert.deepEqual(snapshot("zalazun vudurul henam blarl zalazun vezuyol. zazozon henar vowurol.", onClaim), ["henar", "asOf", "clause"]);
    // The pair itself hosts its `/b/`, no pronoun.
    assert.equal(readText("zalazun henam bl_#22,7 vudurul.", tables)[0]!.claim.details[0]?.hosted?.kind, "number");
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
    assert.deepEqual(label("zazozon gorel bl@<Sam>."), ["literal", "Sam", "@"]);
    assert.deepEqual(label("zanaxageran gorel bl<loans>."), ["literal", "loans", undefined]);
    assert.deepEqual(literal(readText("zodozel vezuvel hewem bl<koala>.", tables)[0]!.claim.details[0]), ["literal", "koala", undefined]);
    // The same term a plain /b/ span is.
    const plain = readText("zazozon vowurol b@<Sam>.", tables)[0]!.claim.roles["b"];
    assert.deepEqual(plain?.kind === "literal" && [plain.payload, plain.values?.["marks"]], ["Sam", "@"]);
  });

  it("a point-back inside a quote looks only within the quote", () => {
    const quoted = (text: string, kind: string) =>
      allReadings(readText(text, tables))
        .filter((r) => r.id.includes("/q"))
        .flatMap((r) => r.links.filter((l) => l.kind === kind));
    // `darth` in the quote: no statement before it inside the quote, so no `to`, not the outer sentence before.
    const [back] = quoted("zalazun vehohel. zahelan d[ zazozon vezuyol darth ] varuyol.", "standInBack");
    assert.equal(back!.to, undefined);
    // With a statement inside the quote, `darth` takes it.
    const [inner] = quoted("zalazun vehohel. zahelan d[ zazozon vowurol. zazozon vezuyol darth ] varuyol.", "standInBack");
    assert.match(inner?.to ?? "", /\/q\d+:0\.0$/);
    // `er` in the quote does not take the landmark named before it.
    const [resume] = quoted("zazozon vehohel el blohahal. zahelan d[ zalazun vehohel er ] varuyol.", "hookResume");
    assert.equal(resume!.to, undefined);
    // A `-r` in the quote binds no word outside it (quote-contents.md#topic-quotes); the same word after the quote does.
    const binds = allReadings(readText("xazozon zalazun d[zazozor vowurol] vezuyol. zazozor vezuvel.", tables)).flatMap((r) =>
      r.links.filter((l) => l.kind === "anaphor").map((l) => [r.id.includes("/q"), l.bind?.antecedent?.raw]),
    );
    assert.deepEqual(binds, [[true, undefined], [false, "xazozon"]]);
  });

  // A goodbye is a greeting from a name that already greeted (word-endings.md#greeting), so each text opens with one.
  it("interpreter.md#discourse-slots: nothing after a goodbye reads what came before it", () => {
    const [, , , back] = readText("alazuxan. zazozon vowurol. alazuxan. zawan vebal darth.", tables);
    assert.equal(linkOf(back!, "standInBack")?.to, undefined);
    const [, , , resume] = readText("alazuxan. zazozon danal aol blabewol varuyol. alazuxan. zalazun varuyol aor.", tables);
    assert.equal(linkOf(resume!, "hookResume")?.to, undefined);
    // A discourse hook, a sentence linker or a polar word there has no sentence to read, so its sentence is rejected
    // (sentence-linkers.md#past-a-period).
    for (const after of ["el zalazun vezuvel.", "xezem zalazun vezuvel.", "yaol."]) {
      assert.throws(() => readText(`alazuxan. zazozon vowurol. alazuxan. ${after}`, tables), { rejection: "linkerNoSentence" }, after);
    }
    const [, , , answer] = readText("alazuxan. yel zar vowurol. alazuxan. azozon.", tables);
    assert.equal(linkOf(answer!, "answer"), undefined);
  });

  it("interpreter.md#discourse-slots: the goodbye sentence itself still reads all four, so you can answer as you leave", () => {
    const [, said, back] = readText("alazuxan. zazozon vowurol. alazuxan zawan vebal darth.", tables);
    assert.equal(linkOf(back!, "standInBack")?.to, said!.id);
    const [, named, resume] = readText("alazuxan. zazozon danal aol blabewol varuyol. alazuxan zalazun varuyol aor.", tables);
    assert.equal(linkOf(resume!, "hookResume")?.to, named!.id);
    const [, asked, yes] = readText("alazuxan. yel zazozon develal vowurol. yaol alazuxan.", tables);
    assert.equal(linkOf(yes!, "polar")?.to, asked!.id);
  });

  it("stand-in-vowels.md#stand-in-back: a greeting claims nothing, so `darth` skips a hello, but not a name that answers", () => {
    const [said, , back] = readText("zazozon vowurol. alahelan. zawan vebal darth.", tables);
    assert.equal(linkOf(back!, "standInBack")?.to, said!.id);
    const [, , answer, that] = readText("alazuxan. yel zar vowurol. azozon. zawan vebal darth.", tables);
    assert.ok(linkOf(answer!, "answer"));
    assert.equal(linkOf(that!, "standInBack")?.to, answer!.id);
  });

  it("hooks.md#discourse-hooks: `el` / `em` / `ul` / `um` on the left edge point to the claim before", () => {
    for (const hook of ["el", "um"]) {
      const [first, second] = readText(`zalazun veruvol. ${hook} zalazun vezuvel.`, tables);
      assert.equal(linkOf(second!, "discourse")?.to, first!.id, hook);
    }
    const [, plain] = readText("zalazun veruvol. al zalazun vezuvel.", tables);
    assert.equal(linkOf(plain!, "discourse")?.to, undefined);
  });

  it("discourse-hooks.md#discourse-placements: each opening hook links, also right after the act word", () => {
    const hooks = (text: string) => allReadings(readText(text, tables)).at(-1)!.links.filter((l) => l.key === "edge:hook").map((l) => l.words.map((w) => w.raw).join(" "));
    assert.deepEqual(hooks("zalazun veruvol. er al zalazun vowurol."), ["er", "al"]);
    assert.deepEqual(hooks("zalazun veruvol. yal al zalazun vowurol."), ["al"]);
  });

  it("join-relations.md#join-relations: a join-relation carries its row's job, the same on /ɡ/ and /h/", () => {
    const joinOf = (text: string) => {
      const r = allReadings(readText(text, tables)).at(-1)!;
      const details = [...r.claim.details, ...r.claim.predicate.flatMap((p) => ("details" in p && p.details ? p.details : []))];
      return details.find((d) => d.key === "lexReading:joinRelation")?.values;
    };
    assert.deepEqual([joinOf("zalazun vowurol hun bluwedal.")?.["job"], joinOf("zugedal gun bluwedal.")], ["against", { job: "against", ending: "n", series: "u" }]);
  });

  it("join-relations.md#join-relations: a join-relation's and a discourse hook's job come from the read's inventory, none with no tables", () => {
    const base = tables.inventory;
    const hooks = movedFormInventory(base, "closed.discourseHook", new Map([["el", "aol"], ["aol", "el"]]), "traded hooks");
    const moved = { ...tables, inventory: movedFormInventory(hooks, "overlay.joinRelation", new Map([["un", "an"], ["an", "un"]]), "traded") };
    const hookOf = (text: string, options: ReadOptions) => allReadings(readParse(parse(text, tables), options)).at(-1)!.links.find((l) => l.key === "edge:hook")?.values;
    const joinOf = (text: string, options: ReadOptions) => allReadings(readParse(parse(text, tables), options)).at(-1)!.claim.predicate.flatMap((p) => ("details" in p && p.details ? p.details : [])).find((d) => d.key === "lexReading:joinRelation")?.values;
    assert.deepEqual(hookOf("zalazun veruvol. el zalazun vezuvel.", { tables: moved }), { job: "goFurther" });
    assert.deepEqual(joinOf("zugedal gun bluwedal.", { tables: moved })?.["job"], "include");
    // A read with no tables (ReadOptions.tables) names no job.
    assert.deepEqual(hookOf("zalazun veruvol. el zalazun vezuvel.", {}), {});
    assert.equal(joinOf("zugedal gun bluwedal.", {})?.["job"], undefined);
  });

  it("join-relations.md#join-relations: on a join-relation -n does not mark a name", () => {
    const [pred] = allReadings(readText("zugedal gan bluwedal.", tables)).at(-1)!.claim.predicate;
    assert.equal(pred?.kind === "thing" && pred.named, false);
  });

  it("interpreter.md#links: a linker, polar word or stand-in link carries its word's gloss, series and ending; a discourse hook its row's job", () => {
    const valuesOf = (text: string, key: string, at = -1) => allReadings(readText(text, tables)).at(at)!.links.find((l) => l.key === key)?.values;
    assert.deepEqual(valuesOf("zalazun veruvol. xahom zalazun vezuvel.", "unit:linker"), { ending: "m", gloss: "therefore" });
    assert.deepEqual(valuesOf("zalazun veruvol. el zalazun vezuvel.", "edge:hook"), { job: "replace" });
    assert.deepEqual(valuesOf("zalazun veruvol. aol zalazun vezuvel.", "edge:hook"), { job: "goFurther" });
    // A discourse hook on -n (`an` at the front) is rejected (discourse-hooks.md#discourse), so every edge hook has a row.
    assert.deepEqual(valuesOf("zalazun veruvol xal ul zazozon vezuvel.", "hookJob:discourse"), { job: "except" });
    assert.deepEqual(valuesOf("zalazun veruvol. yaor.", "edge:polar"), { series: "ao", ending: "r", gloss: "yes-for-now" });
    assert.deepEqual(valuesOf("zalazun veruvol thahum blarl zazozon vehohel.", "lexReading:standIn", 0), { series: "a", ending: "rl", gloss: "that-clause" });
    assert.deepEqual(valuesOf("zalazun veruvol. zazozon vehohel barth.", "lexReading:standInBack"), { series: "a", ending: "rth", gloss: "that-same-claim" });
  });
});

describe("reader (B4): holder and say-word parties", () => {
  const holder = (text: string): Frame => frame(readText(text, tables).at(-1)!, "holder");
  const say = (text: string): Frame => readText(text, tables).at(-1)!.frames.find((f) => f.key === "wordFamily:say")!;

  it("topic.md#topic-pronoun: the topic pronoun in a role is a pronoun of sort `topic`", () => {
    const role = readText("xazozon zalen vudurul.", tables)[0]!.claim.roles.z;
    assert.ok(role?.kind === "pronoun" && role.sort === "topic");
  });

  it("pronouns.md#generic-pronoun: the generic pronoun holder is a pronoun of sort `generic`", () => {
    const party = holder("zalazun theyomeyen vudurul.").party;
    assert.ok(party?.kind === "pronoun" && party.sort === "generic" && !party.bind);
  });

  it("pronouns.md#generic-pronoun: the generic pronoun in a role is a pronoun of sort `generic`, and a `-r` holder resuming it keeps it", () => {
    const role = readText("zeyen vudurul.", tables)[0]!.claim.roles.z;
    assert.ok(role?.kind === "pronoun" && role.sort === "generic" && !role.antecedent);
    const party = holder("zeyen vudurul. zalazun theyomeyer vudurul.").party;
    assert.ok(party?.kind === "pronoun" && party.antecedent?.kind === "pronoun" && party.antecedent.sort === "generic");
  });

  it("holder.md#naming-a-holder: a `-r` holder resuming the group `zayanx` is the turn's *we* as a group; resuming `zayan`, the *we* term", () => {
    const group = holder("zayanx vudurul. zalazun theyomayar vudurul.").party;
    assert.ok(group?.kind === "we" && group.word.plural);
    const we = holder("zayan vudurul. zalazun theyomayar vudurul.").party;
    assert.ok(we?.kind === "pronoun" && we.antecedent?.kind === "we");
  });

  it("holder.md#naming-a-holder: the handshake named is the turn's *we*; the headphones on another ending have no party", () => {
    assert.equal(holder("zalazun theyomayan vudurul.").party?.kind, "we");
    const group = holder("zalazun theyomayanx vudurul.").party;
    assert.ok(group?.kind === "we" && group.word.plural);
    assert.equal(holder("zalazun theyomawal vudurul.").party, undefined);
  });

  it("holder.md#naming-a-holder: a `-r` holder with no antecedent is the name it spells, its anaphor link kept", () => {
    const reading = readText("zalazun theyomazozor vudurul.", tables)[0]!;
    const party = frame(reading, "holder").party;
    assert.ok(party?.kind === "thing" && party.named && party.root === "azozo");
    assert.ok(reading.links.some((l) => l.kind === "anaphor"));
  });

  it("permission-consent.md#say-words: on `v` the party is the hosted `bl-` word, else the speaker on `-m`; `-l` and `-r` give a source", () => {
    const hosted = say("zazozon vowurol hwuvam blalazun.");
    assert.ok(hosted.party?.kind === "thing" && hosted.party.root === "alazu" && !hosted.hosted);
    assert.equal(say("zazozon vowurol hwuvam.").party?.kind, "speaker");
    const rules = say("zahelan vehohel hwuval.");
    assert.ok(!rules.party && rules.values["source"] === "rules");
    const unsaid = say("zalazun vezuvel hwuvor.");
    assert.ok(!unsaid.party && unsaid.values["source"] === "unsaid");
  });

  it("permission-consent.md#say-words: off `v` the say word has no party, and its hosted `bl-` word stays whom it is said to", () => {
    const off = say("zuwen vowurol hwezal blahelan.");
    assert.ok(!off.party && !off.values["source"] && off.hosted?.kind === "thing");
    assert.ok(!say("zazozon vezuyol bahelan hwubam.").party);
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
    const [bar] = keyed(readText("zazozon thabemalazun zol guzemel.", tables), "slot:bar") as Frame[];
    assert.deepEqual([bar?.values, bar?.party?.kind === "thing" && bar.party.root], [{ gloss: "INTUITION", ending: "n", pos: "th", built: "holder" }, "alazu"]);
  });

  it("bars.md#bars: a holder word before a PLAN or WANT bar is held in the bar's frame, and the ranking stays the speaker's", () => {
    for (const [text, barWord] of [
      ["zanal theyomalazun thalom zuol garolem.", "thalom"],
      ["zazozon theyomalazun thagom zol bral vavurol.", "thagom"],
    ] as const) {
      const [reading] = readText(text, tables);
      const [bar] = keyed(reading, "slot:bar") as Frame[];
      assert.equal(bar?.words[0]?.raw, barWord, text);
      assert.equal(bar?.values["built"], undefined, text);
      const [holder] = bar!.inner ?? [];
      assert.equal(holder?.key, "xFamily:holder", text);
      assert.ok(holder?.party?.kind === "thing" && holder.party.root === "alazu", text);
      assert.ok(holder?.inner?.[0]?.key === "overlay:evidential:th" && holder.inner[0].holderHost, text);
      assert.ok(!reading!.frames.some((f) => f.family === "holder" || f.holderHost), text);
      assert.deepEqual(reading!.unread, [], text);
    }
    // On the clause the same holder word covers the whole comparison (holder.md#what-the-holder-covers).
    const [whole] = readText("zanal thalom zuol garolem theyomalazun.", tables);
    assert.ok(whole!.frames.some((f) => f.family === "holder"));
    assert.equal((keyed(whole, "slot:bar") as Frame[])[0]?.inner, undefined);
  });

  it("stand-in-vowels.md#stand-in-back: a stand-in pronoun with no bind keeps its vowel and ending", () => {
    const [, second] = readText("zalazun vezuyol. zazozon vowurol thahum blarth.", tables);
    const hinge = second!.frames.find((f) => f.family === "hinge");
    assert.ok(hinge?.hosted?.kind === "pronoun");
    assert.deepEqual(hinge.hosted.values, { series: "a", ending: "rth" });
  });
});

describe("reader: what `-x` names (plurality.md#associative, collectives.md#verbs-v)", () => {
  it("plurality.md#associative: `-x` on a first mention of a kind is an indefinite group, and on a name the anchor and associates", () => {
    const group = (text: string, role: "z" | "d" = "z") => {
      const term = readText(text, tables)[0]!.claim.roles[role];
      return term?.kind === "thing" ? [term.values?.["plural"], term.values?.["group"]] : undefined;
    };
    assert.deepEqual(group("zogozelx vehohel."), ["x", "indefinite"]);
    assert.deepEqual(group("zazozon dobevamx vayebel.", "d"), ["x", "indefinite"]);
    assert.deepEqual(group("zazozonx vowurol."), ["x", undefined]);
    assert.deepEqual(group("zogozel vehohel."), [undefined, undefined]);
    // A verb's `-x` is one shared act and names no set.
    const verb = readText("zazozonx vozuyelx.", tables)[0]!.claim.verb;
    assert.deepEqual(verb?.kind === "thing" && [verb.values?.["plural"], verb.values?.["group"]], ["x", undefined]);
  });

  it("plurality.md#associative: a pointer `-x` over a part that held a joined list names the whole list as one group", () => {
    const pointer = (text: string) => {
      const term = readText(text, tables)[1]!.claim.roles["z"];
      return term?.kind === "pronoun" ? [term.antecedent?.kind, term.values?.["plural"], term.values?.["group"]] : undefined;
    };
    assert.deepEqual(pointer("zazozon zalazun zal vowurol. zwuzerx vehohel."), ["list", "x", "list"]);
    assert.deepEqual(pointer("zazozon zalazun zal vowurol. zwuzer vehohel."), ["list", undefined, undefined]);
    assert.deepEqual(pointer("zazozon vowurol. zwuzerx vehohel."), ["thing", "x", undefined]);
  });

  it("collectives.md#associate-set-resolution: a name's `-x` takes as its group a joined list already named that holds the name", () => {
    const named = (text: string) => {
      const term = readText(text, tables).at(-1)!.claim.roles["z"];
      return term?.kind === "pronoun" ? [term.bind?.kind, term.antecedent?.kind, term.values?.["group"], term.values?.["root"]] : term?.kind;
    };
    assert.deepEqual(named("zazozon zalazun zal vowurol. zazozonx veruvol."), ["group", "list", "list", "azozo"]);
    // An *or* list names no group, a list without the name is not its group, and with no list the associates stay open.
    assert.equal(named("zazozon zalazun zol vowurol. zazozonx veruvol."), "thing");
    assert.equal(named("zalazun zahelan zal vowurol. zazozonx veruvol."), "thing");
    assert.equal(named("zazozon vowurol. zazozonx veruvol."), "thing");
  });

  it("here-there.md#deixis: after `darl` *I* is the turn's speaker, and inside a cite span the quoted person, the teller of the reading `to` names", () => {
    const speaker = (text: string) =>
      allReadings(readText(text, tables)).flatMap((r) => r.links.filter((l) => l.kind === "speaker").map((l) => [r.id, l.to ?? null]));
    assert.deepEqual(speaker("zalazun vezuyol darl zodozel vehohel em bluwen."), [["t:0.0/d", null]]);
    assert.deepEqual(speaker("zalazun d[zodozel vehohel em bluwen] vezuyol."), [["t:0.0/q1:0.0", "t:0.0"]]);
    assert.deepEqual(speaker("zuwen vehohel."), [["t:0.0", null]]);
  });

  it("thanks-and-sorry.md#saying-thanks: a lone plain sake word links to the sentence before; a lone feeling word links nothing", () => {
    const acts = (text: string) => readText(text, tables).flatMap((r) => r.links.filter((l) => l.kind === "sakeAct").map((l) => [r.id, l.to ?? null]));
    assert.deepEqual(acts("zalazun dodozel vayebel. thawethum blawan."), [["t:0.1", "t:0.0"]]);
    assert.deepEqual(acts("thawetham."), [["t:0.0", null]]);
    assert.deepEqual(acts("zazozon vezuyol thawetham. thawethumum."), []);
  });

  it("collectives.md#verbs-v: a collective verb whose subject names one has unnamed co-agents", () => {
    const co = (text: string) =>
      readText(text, tables).map((r) => {
        const verb = r.claim.verb;
        return verb?.kind === "thing" || verb?.kind === "pronoun" || verb?.kind === "list" ? (verb.values?.["coAgents"] ?? "-") : "-";
      });
    assert.deepEqual(co("zazozon vozuyelx."), ["unnamed"]);
    assert.deepEqual(co("zuwen vozuyelx."), ["unnamed"]);
    // A resume of one named, and a verb resumed on `-rx`.
    assert.deepEqual(co("zazozon vowurol. zazozor vozuyelx."), ["-", "unnamed"]);
    assert.deepEqual(co("zazozon vozuyelx. zalazun vozuyerx."), ["unnamed", "unnamed"]);
    // A set shares the act among its own, a kind word may name a group that acts as one unit, and no `-x` is no shared act.
    for (const text of ["zazozonx vozuyelx.", "zazozon zalazun zal vozuyelx.", "zuvayal vowurolx.", "zazozon vozuyel.", "zazozon vozuyelx. zalazun vozuyer."]) {
      assert.deepEqual(co(text).at(-1), "-", text);
    }
  });
});

describe("reader (C14): values the realizer reads", () => {
  it("pronouns.md#resume-r: a plain `/h/` resume hosts its pronoun, with the thing it names", () => {
    const [, second] = readText("zazozon varowem. zalazun hazozor vemowul.", tables);
    const resume = second!.claim.details.find((d) => d.key === "unit:h");
    assert.ok(resume?.hosted?.kind === "pronoun" && resume.hosted.antecedent?.kind === "thing" && resume.hosted.antecedent.root === "azozo");
  });

  it("topic.md#topic: a topic word's link keeps its noun's root and ending, and a built noun's stem", () => {
    const valuesOf = (text: string) => readText(text, tables).at(-1)!.links.find((l) => l.kind === "linker")?.values;
    assert.deepEqual(valuesOf("xazozon zazozon vowurol."), { ending: "n", root: "azozo" });
    assert.deepEqual(valuesOf("xemowur."), { ending: "r", root: "emowu" });
    assert.equal(valuesOf("xwuzeduyol.")?.["built"], "role");
    assert.equal(valuesOf("zalazun vezuvel. xavedam zodozel veruvol.")?.["root"], undefined);
  });

  it("sentence-linkers.md#past-a-period: a quote's words are a text of their own, so a linker, a discourse hook or a polar word that opens them leaves the quote unread", () => {
    for (const words of ["xezem zazozon vehohel.", "al zazozon vehohel.", "yaol."]) {
      // The sentence around the quote still parses; the rejection is the quote's own, as a short reply's is there.
      const [outer] = readText(`zalazun d[${words}] varuyol.`, tables);
      assert.deepEqual(outer!.unread.map((u) => u.reason), ["quoteParse"], words);
    }
    // With a sentence before it inside the quote, or with no end mark (a phrase), the quote reads.
    for (const words of ["zalazun veruvol. xezem zazozon vehohel.", "xezem zazozon vehohel"]) {
      assert.deepEqual(readText(`zalazun d[${words}] varuyol.`, tables)[0]!.unread, [], words);
    }
  });
});
