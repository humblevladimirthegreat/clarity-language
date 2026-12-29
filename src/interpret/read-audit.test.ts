/**
 * Reader audits R4 and R8: doc examples, one per test, each checked against the meaning its doc gives. Kept apart from
 * `read.test.ts`, which is near the code-layout ceiling.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readText } from "./read.js";
import type { Detail, Frame, Reading, Term } from "./types.js";
import { asList, families, frame, one, orders, stanceList, tables } from "./read-test-helpers.js";

describe("reader audit (R4): doc examples, one per test, checked against the doc's meaning", () => {
  // Not a doc example: the R2 say/binder fixture, audited because the CLI shows its list as `zual()`.
  it("audit suspect: *every dog* keeps its kind on the list's shared record", () => {
    const z = asList(one("h-episode-event-ALLOW-said | [z-everything | g-dog] | v-walk | th-not").claim.roles.subject);
    assert.deepEqual([z.members, z.shared.map((r) => r.role)], [[], ["kind"]]);
  });

  it("causation.md:32: a command over an `if` hinge by text order; the condition clause is hosted", () => {
    const reading = one("y-command | v-walk | [th-if | bl-that-clause] | z-Alazun | v-sit");
    assert.deepEqual(families(reading), ["force", "hinge"]);
    assert.deepEqual(orders(reading), ["force>hinge rule"]);
    assert.equal(reading.claim.roles.subject, undefined);
    const hosted = frame(reading, "hinge").hosted;
    assert.ok(hosted?.kind === "clause" && hosted.reading.claim.roles.subject?.kind === "thing");
  });

  it("holder.md:141: the holder covers the no-judgment join (a rule) and its own channel (word shape)", () => {
    const reading = one("z-Azozon | v-walk | th-not | th-MEMORY-Azozon");
    assert.deepEqual([families(reading), orders(reading), frame(reading, "holder").party?.kind], [["polarity", "holder", "stance"], ["holder>polarity rule", "stance>polarity rule", "holder>stance wordShape"], "thing"]);
  });

  it("review-intermediate.md:451: a say word's fields", () => {
    const say = frame(one("z-Alazun | v-sit | h-episode-event-ALLOW-rule"), "say").values;
    assert.deepEqual([say["reach"], say["part"], say["answer"]], ["close", "verb", "open"]);
  });

  it("contrary-to.md:55: a say word inside a `whereas` clause stays in that clause", () => {
    const reading = one("z-speaker | v-sleep | [h-whereas | bl-that-clause] | z-speaker | v-walk | h-episode-agent-ALLOW-rule");
    assert.deepEqual(families(reading), ["hinge"]);
    const hosted = frame(reading, "hinge").hosted;
    assert.ok(hosted?.kind === "clause");
    assert.deepEqual(hosted.reading.frames.map((f) => [f.family, f.values["part"]]), [["say", "subject"]]);
  });

  it("hooked-joins.md:9: a free hook after a join is a detail of the clause, not the join's bound; its landmark is a new member", () => {
    const reading = one("z-everything | v-sleep | [at | bl-house]");
    assert.deepEqual(reading.frames.map((f) => f.key), ["joinSeries:everythingBut", "slot:newMember"]);
    assert.deepEqual(reading.claim.details.map((d) => [d.hosted?.kind, d.hosted === reading.frames[1]!.hosted]), [["thing", true]]);
  });

  it("stance-bars.md:36: REPORTED as a bar on a member of the rank fence, not a clause stance", () => {
    const reading = one("[z-book | th-REPORTED | z-rank/less | g-clarity]");
    assert.ok(!families(reading).includes("stance"));
    const z = asList(reading.claim.roles.subject);
    assert.ok(z.members.some((m) => m.kind === "thing" && m.frames?.some((f) => f.family === "bar")));
    assert.equal(z.shared[0]?.role, "scale");
  });

  it("usually-vs-must.md:26: a channel before *every* covers it by text order", () => {
    const reading = one("th-DEDUCED.strong | [z-everything | g-role-agent-teach] | v-teach");
    assert.deepEqual(orders(reading), ["stance>binder rule"]);
    assert.equal(asList(reading.claim.roles.subject).shared[0]?.role, "kind");
  });

  it("special-values.md:77: a channel's time offset is hosted on the channel", () => {
    const stance = frame(one("z-Azozon | [th-MEMORY | bl---e-] | v-walk"), "stance");
    assert.deepEqual([stance.member, stance.hosted?.kind], ["channel", "number"]);
  });

  it("already-still-yet.md:133: MAY over not-yet by text order", () => {
    assert.deepEqual(orders(one("z-Alazun | th-MAY | th-not-yet | v-departure")), ["stance>phase rule"]);
  });

  it("evidentiality.md#hand-depth: a hand count beside a channel, in either order, with no order between them", () => {
    for (const text of ["z-Alazun | th-REPORTED | th-3rd-hand | v-departure", "z-Alazun | th-3rd-hand | th-REPORTED | v-departure"]) {
      const reading = one(text);
      assert.deepEqual([families(reading), orders(reading)], [["stance", "stance"], []], text);
    }
  });

  it("holder.md:12: the holder is the party and sits over its channel by word shape", () => {
    const reading = one("z-Alazun | th-CLUES-Azozon | v-departure");
    assert.deepEqual([orders(reading), frame(reading, "holder").party?.kind], [["holder>stance wordShape"], "thing"]);
  });

  it("holder.md:57: an `-n` holder is a name, marked named as the same name in a role is; `-r` resumes it; a kind is not", () => {
    const party = (text: string): Term | undefined => frame(readText(text, tables).at(-1)!, "holder").party;
    const named = party("zalazun theyomazozon vudurul.");
    assert.ok(named?.kind === "thing" && named.named && named.root === "azozo");
    const role = readText("zazozon vowurol.", tables)[0]!.claim.roles.subject;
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
    const share = readings[1]!.claim.roles.object;
    assert.ok(share?.kind === "pronoun" && share.share && !share.antecedent);
    assert.ok(share.share.of === readings[0]!.claim.roles.subject && share.share.event === readings[0]);
    assert.deepEqual([share.values?.["part"], share.values?.["ending"]], ["subject", "abstract"]);
    // The person, on `-r`, stays an antecedent.
    const person = readText("zazozon dalazun vabuvul. zahelan dwuzer vayebel.", tables)[1]!.claim.roles.object;
    assert.ok(person?.kind === "pronoun" && !person.share && person.antecedent?.kind === "thing" && person.antecedent.root === "azozo");
    const later = readings[2]!.claim.roles.object;
    assert.ok(later?.kind === "pronoun" && later.antecedent === share);
    // An unsaid part's share is of the event's verb (pronouns.md#whoever-it-was).
    const unsaid = readText("dalazun vabuvul. zwuzum genemum.", tables);
    const whoever = unsaid[1]!.claim.roles.subject;
    assert.ok(whoever?.kind === "pronoun" && whoever.share?.event === unsaid[0] && !whoever.antecedent);
  });

  it("role-parts.md#content-of-the-event: a `y` pointer is the remark its turn made, a clause term holding that turn's reading", () => {
    const readings = readText("zazozon vowurol. zahelan dwuyer vayebel.", tables);
    const remark = readings[1]!.claim.roles.object;
    assert.ok(remark?.kind === "pronoun" && remark.antecedent?.kind === "clause" && remark.antecedent.reading === readings[0]);
    // An asked turn is that question, its act word the turn's head.
    const asked = readText("yel zazozon vowurol. zahelan dwuyer vayebel.", tables);
    const question = asked[1]!.claim.roles.object;
    assert.ok(question?.kind === "pronoun" && question.antecedent?.kind === "clause" && question.antecedent.reading === asked[0]);
  });

  it("pronouns.md#whoever-it-was: a pointer whose part no word fills names that part of its event (`names` `part`)", () => {
    const names = (text: string): string | undefined => {
      const term = readText(text, tables)[1]!.claim.roles.subject;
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
    assert.equal(cause?.key, "overlay:cause:stance");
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
      return pred?.kind === "thing" ? pred.details.filter((d) => d.key === "overlay:clause_hinge:adjective") : [];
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
      assert.deepEqual(role(text), ["overlay:likeness:adverb distribute"], text);
    }
    assert.deepEqual(role("zazozon zalazun zal heham vowurol."), ["overlay:exchange:adverb distribute"]);
    assert.deepEqual(role("zazozon zalazun zal hanem vowurol."), ["overlay:proxy:adverb distribute"]);
    // A `bl-` word names the model.
    assert.deepEqual(role("zazozon zalazun zal hewem bladozal vowurol."), ["overlay:likeness:adverb undefined"]);
  });

  it("same-role-words.md#same-role-words: a same-role word reads by its own row, and its B is a second member of A's role", () => {
    const details = (text: string): string[] =>
      readText(text, tables)[0]!.claim.details.map((d) => `${d.kind} ${d.key} ${d.values["role"]} ${d.values["part"]} ${d.hosted?.kind === "thing" ? d.hosted.root : d.hosted?.kind}`);
    assert.deepEqual(details("zazozon abam zahelan vowurol."), ["time lexReading:sameRole member subject ahela"]);
    assert.deepEqual(details("zazozon ewem zalazun vowurol."), ["likeness overlay:likeness:cite member subject alazu"]);
    // Two verbs, an object past the verb, and the fronted pair, whose B is the blank.
    assert.deepEqual(details("zazozon vowurol erom vazuvol."), ["time lexReading:sameRole member verb azuvo"]);
    assert.deepEqual(details("zazozon vowurol dadamul alam dohahal."), ["time lexReading:sameRole member object ohaha"]);
    assert.deepEqual(details("yel abam zar zazozon vowurol."), ["time lexReading:sameRole member subject blank"]);
    assert.equal(readText("zazozon abam zahelan vowurol.", tables)[0]!.claim.details[0]!.anchor, "same-role-words.md#before-and-after");
    // A chain: each word's detail is the claim's, so each B is a member of the role its first phrase fills, as in a
    // chain of hooks (in-clause-hooks.md#parallel-chains). No detail sits on the B before it.
    const chain = readText("zazozon abam zahelan abam zalazun vowurol.", tables)[0]!;
    assert.deepEqual(details("zazozon abam zahelan abam zalazun vowurol."), ["time lexReading:sameRole member subject ahela", "time lexReading:sameRole member subject alazu"]);
    assert.equal(chain.claim.roles.subject?.kind === "thing" && chain.claim.roles.subject.root, "azozo");
    assert.deepEqual(chain.claim.details.map((d) => (d.hosted?.kind === "thing" ? d.hosted.details.length : -1)), [0, 0]);
    assert.deepEqual(details("zuvayal am zazozon ul zalazun vowurol."), ["hook hookJob:clause undefined subject azozo", "hook hookJob:clause undefined subject alazu"]);
    // A hook in the same place changes who fills the role, and keeps the hook's row (in-clause-hooks.md#in-clause).
    assert.deepEqual(details("zuvayal am zazozon vowurol."), ["hook hookJob:clause undefined subject azozo"]);
  });

  it("list-structure.md#a-word-for-the-whole-list: a hook right after the join word is SHARED, each item's", () => {
    const reading = readText("zodozel zogozel zal om blahelan vowurol.", tables)[0]!;
    const z = reading.claim.roles.subject;
    assert.ok(z?.kind === "list");
    const [hook] = z.sharedDetails ?? [];
    assert.deepEqual([hook?.key, hook?.values["role"], hook?.hosted?.kind === "thing" && hook.hosted.root, reading.claim.details], ["hookJob:genitive", "distribute", "ahela", []]);
    // On the item before the join word, the hook is that item's alone.
    const item = readText("zazozon zodozel om blazozor zal vowurol.", tables)[0]!.claim.roles.subject;
    assert.ok(item?.kind === "list" && !item.sharedDetails);
  });

  it("list-structure.md#a-word-for-the-whole-list: `om` after the list's SHARED adjective is each item's, and after an item's adjective that item's", () => {
    const keys = (details: Detail[] | undefined) => (details ?? []).map((d) => [d.key, d.values["role"], d.hosted?.kind === "thing" ? d.hosted.root : undefined]);
    const cases: [text: string, role: "subject" | "object", adjective: string][] = [
      ["zodozel zogozel zal gamahum om blahelan vowurol.", "subject", "distribute"],
      ["zazozon dodozel dogozel dal gamahum om blahelan vayebel.", "object", "distribute"],
      // After a rank join the adjective is still the scale, and after a tie its quality.
      ["zodozel zogozel zol garolem om blahelan vowurol.", "subject", "scale"],
      ["zodozel zogozel zoel garolem om blahelan.", "subject", "equative"],
    ];
    for (const [text, role, adjective] of cases) {
      const { claim } = readText(text, tables)[0]!;
      const list = claim.roles[role];
      assert.ok(list?.kind === "list", text);
      assert.deepEqual([keys(list.sharedDetails), claim.details], [[["slot:adj", adjective, undefined], ["hookJob:genitive", "distribute", "ahela"]], []], text);
      assert.deepEqual(list.parts.map((p) => p.shared), [list.sharedDetails], text);
    }
    const own = [["slot:adj", undefined, undefined], ["hookJob:genitive", undefined, "ahela"]];
    const dog = readText("zodozel gamahum om blahelan vowurol.", tables)[0]!.claim.roles.subject;
    assert.ok(dog?.kind === "thing");
    assert.deepEqual(keys(dog.details), own);
    const list = readText("zodozel zogozel gamahum om blahelan zal vowurol.", tables)[0]!.claim.roles.subject;
    const cat = list?.kind === "list" && !list.sharedDetails ? list.members[1] : undefined;
    assert.ok(cat?.kind === "thing");
    assert.deepEqual(keys(cat.details).map(([, , root]) => root), [undefined, "ahela"]);
  });

  it("list-structure.md#a-word-for-the-whole-list: the count and the adjectives after a hosted list's join are SHARED, with the `om` after them, whatever word hosts the list", () => {
    const adjective = (raw: string) => [raw, "distribute"];
    const cases: [string, "subject" | "claim", unknown[]][] = [
      ["zalazun hedam bledavol blezahol bal gelazem vehohel.", "claim", [adjective("gelazem")]],
      ["zalazun hedam bledavol blezahol bal gragel gelazem gamahum vehohel.", "claim", [adjective("gragel"), adjective("gelazem"), adjective("gamahum")]],
      ["zodozel gewem blodozel blogozel bal gamahum om blazozon vowurol.", "subject", [adjective("gamahum"), adjective("om")]],
      ["zazozon vowurol hewem blodozel blogozel bol garolem.", "claim", [["garolem", "scale"]]],
    ];
    for (const [text, at, shared] of cases) {
      const { claim } = readText(text, tables)[0]!;
      const { subject } = claim.roles;
      const details = at === "claim" ? claim.details : subject?.kind === "thing" ? subject.details : [];
      const hosted = details.map((d) => d.hosted).find((t) => t?.kind === "list" && t.members.length === 2);
      assert.ok(hosted?.kind === "list", text);
      assert.deepEqual([(hosted.sharedDetails ?? []).map((d) => [d.words[0]?.raw, d.values["role"]]), claim.predicate], [shared, []], text);
    }
  });

  it("list-structure.md#a-word-for-the-whole-list: `om` after the list's SHARED `gegunum` and its `bl-` word is each item's, not the `bl-` noun's", () => {
    const shared = (text: string) => {
      const list = readText(text, tables)[0]!.claim.roles.subject;
      assert.ok(list?.kind === "list", text);
      return (list.sharedDetails ?? []).map((d) => d.words[0]?.raw);
    };
    const owned = readText("zodozel zogozel zal gegunum blazozon om blahelan vowurol.", tables)[0]!.claim.roles.subject;
    const [owner, user] = owned?.kind === "list" ? (owned.sharedDetails ?? []) : [];
    assert.deepEqual([user?.key, user?.values["role"], user?.hosted?.kind === "thing" && user.hosted.root], ["hookJob:genitive", "distribute", "ahela"]);
    assert.ok(owner?.hosted?.kind === "thing" && owner.hosted.root === "azozo" && !owner.hosted.details.length);
    // An adjective of the `bl-` noun does not stop it.
    assert.deepEqual(shared("zodozel zogozel zam gegunum blazozon guzemel om blahelan vowurol."), ["gegunum", "om"]);
    // After the hosted list's own join it is that list's, past the adjective that join shares.
    assert.deepEqual(shared("zodozel zogozel zal gegunum blazozon blalazun bal gamahum om blahelan vowurol."), ["gegunum"]);
    assert.deepEqual(shared("zodozel zogozel zal gegunum blazozon blalazun bal om blahelan vowurol."), ["gegunum"]);
  });

  it("list-structure.md#a-word-for-the-whole-list: a hook after a hosted list's join, or after a join with no items and its kind, is SHARED", () => {
    const sharedOn = (term: Term | undefined) => (term?.kind === "list" ? (term.sharedDetails ?? []).map((d) => [d.key, d.values["role"]]) : undefined);
    const genitive = ["hookJob:genitive", "distribute"];
    const place = readText("zazozon vowurol el blodozel blogozel bal om blazozon.", tables)[0]!;
    assert.deepEqual(place.claim.details.map((d) => [d.key, sharedOn(d.hosted)]), [["hookJob:extraNoun", [genitive]]]);
    const relation = readText("zazozon hedam bledavol blezahol bal om blazozon vehohel.", tables)[0]!;
    assert.deepEqual(relation.claim.details.map((d) => [d.key, sharedOn(d.hosted)]), [["overlay:locative:adverb", [genitive]]]);
    const adjective = readText("zodozel gewem blodozel blogozel bal om blazozon vowurol.", tables)[0]!.claim.roles.subject;
    assert.ok(adjective?.kind === "thing");
    assert.deepEqual(adjective.details.map((d) => sharedOn(d.hosted)), [[genitive]]);
    for (const text of ["zal godozel om blazozon vowurol.", "zual godozel om blazozon vowurol."]) {
      const { claim } = readText(text, tables)[0]!;
      assert.deepEqual([sharedOn(claim.roles.subject)?.at(-1), claim.details], [genitive, []], text);
    }
    // The kind itself is one individual and no list (universals-domains.md#kind-reference), so the genitive is its own.
    const { claim } = readText("zuan godozel om blazozon vowurol.", tables)[0]!;
    const kind = claim.roles.subject;
    assert.ok(kind?.kind === "thing" && kind.values?.["reading"] === "kind");
    assert.deepEqual([kind.details.map((d) => [d.key, d.values["role"]]), claim.details], [[["hookJob:genitive", undefined]], []]);
  });

  it("locative-relations.md#locative-relations: an adjective in a relation word's list, or in a hook's, describes the item before it", () => {
    const items = (term: Term | undefined) => (term?.kind === "list" ? term.members.map((m) => (m.kind === "thing" ? [m.head.raw, ...m.details.map((d) => d.words[0]?.raw)] : m.kind)) : term?.kind);
    const hosted = (text: string) => items(readText(text, tables)[0]!.claim.details[0]?.hosted);
    assert.deepEqual(hosted("zalazun hedam bledavol gelazem blezahol bal vehohel."), [["bledavol", "gelazem"], ["blezahol"]]);
    assert.deepEqual(hosted("zalazun hedam bledavol blezahol gelazem bal vehohel."), [["bledavol"], ["blezahol", "gelazem"]]);
    assert.deepEqual(hosted("zazozon vowurol al blodozel gelazem blogozel bal."), [["blodozel", "gelazem"], ["blogozel"]]);
    // Two `bl-` words after it are its own list, so the place is one dog.
    assert.equal(hosted("zazozon vowurol hewem blodozel gegunum blazozon blahelan bal."), "thing");
  });

  it("list-structure.md#a-word-for-the-whole-list: a second adjective after a join is SHARED as the first is, with the `om` after it, and a verbless clause keeps its last as the predicate", () => {
    const keys = (details: Detail[] | undefined) => (details ?? []).map((d) => [d.words[0]?.raw, d.values["role"]]);
    const every = readText("zual godozel gelazem om blazozon vowurol.", tables)[0]!.claim;
    assert.ok(every.roles.subject?.kind === "list");
    assert.deepEqual([keys(every.roles.subject.sharedDetails), every.predicate, every.details], [[["godozel", "kind"], ["gelazem", "kind"], ["om", "distribute"]], [], []]);
    // The kind itself is one individual, so both are its own.
    const kind = readText("zuan godozel gelazem om blazozon vowurol.", tables)[0]!.claim;
    assert.ok(kind.roles.subject?.kind === "thing" && kind.roles.subject.values?.["reading"] === "kind");
    assert.deepEqual([kind.roles.subject.details.map((d) => d.words[0]?.raw), kind.predicate, kind.details], [["gelazem", "om"], [], []]);
    const both = readText("zodozel zogozel zal gamahum gelazem vowurol.", tables)[0]!.claim;
    assert.ok(both.roles.subject?.kind === "list");
    assert.deepEqual([keys(both.roles.subject.sharedDetails), both.predicate], [[["gamahum", "distribute"], ["gelazem", "distribute"]], []]);
    const heads = (text: string) => readText(text, tables)[0]!.claim.predicate.map((t) => t.kind === "thing" && t.head.raw);
    assert.deepEqual([heads("zual godozel gelazem."), heads("zual godozel gelazem gubulel.")], [["gelazem"], ["gubulel"]]);
    // After a rank join the shared word is the one scale.
    assert.deepEqual(heads("zodozel zogozel zol garolem gelazem vowurol."), ["gelazem"]);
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
    const subject = reading.claim.roles.subject;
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
      assert.ok(claim.roles.subject?.kind === "thing" && claim.roles.subject.details.map((d) => d.words[0]?.raw).join() === "gonumul", text);
    }
  });

  it("predication.md#property-is-adj: a denied or listed adjective is the predicate inside a dependent and before one", () => {
    const listOf = ({ claim }: Reading) => {
      const [only, ...more] = claim.predicate;
      assert.ok(only?.kind === "list" && !more.length);
      const { subject } = claim.roles;
      assert.ok(subject && !("details" in subject && subject.details?.length));
      return [only.values["series"], only.members.map((m) => (m.kind === "thing" ? m.root : m.kind))];
    };
    const inside = (text: string): Reading => {
      const hosted = readText(text, tables)[0]!.frames.find((f) => f.hosted?.kind === "clause")?.hosted;
      assert.ok(hosted?.kind === "clause", text);
      return hosted.reading;
    };
    assert.deepEqual(listOf(inside("zazozon vowurol thebem blarl zalazun gelazem gul.")), ["not", ["elaze"]]);
    assert.deepEqual(listOf(readText("zazozon gohovam gul thebem blarl zalazun vowurol.", tables)[0]!), ["not", ["ohova"]]);
    assert.deepEqual(listOf(inside("zwal dwol velobal thebem blarl zwor gelazem gul.")), ["not", ["elaze"]]);
    assert.deepEqual(listOf(inside("zazozon vowurol thebem blarl zalazun gelazem guzemel gal.")), ["and", ["elaze", "uzeme"]]);
  });

  it("list-structure.md:113: *respectively* names its partner list", () => {
    const reading = one("[z-Azozon | z-Alazun | z-and] | [v-walk | v-run | w-respectively | v-and]");
    const pairing = reading.links.find((l) => l.kind === "pairing");
    assert.deepEqual(pairing?.partners?.map((p) => p === reading.claim.roles.subject), [true]);
    assert.equal(asList(reading.claim.verb).join, pairing!.words[1]);
  });

  it("list-structure.md:93: a noun list pairs with a noun list of another role", () => {
    const reading = one("[z-Azozon | z-Alazun | z-Ahelan | z-and] | [d-cat | d-dog | d-bird | w-respectively | d-and] | v-see");
    const pairing = reading.links.find((l) => l.kind === "pairing");
    assert.deepEqual(pairing?.partners, [reading.claim.roles.subject]);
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
      assert.deepEqual([families(reading), frame(reading, "ability").values["stanceVowel"]], [["ability"], "back"]);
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
    assert.deepEqual(each.frames.map((f) => f.key), ["joinSeries:everythingBut", "slot:newMember"]);
    assert.deepEqual(each.order.map((o) => `${o.over.key}>${o.under.key}`), ["joinSeries:everythingBut>slot:newMember"]);
    assert.deepEqual([each.claim.roles.object?.kind, each.frames[1]!.hosted === each.claim.roles.object], ["thing", true]);
    const single = one("[d-cat | d-tag.O] | [[z-everything | g-dog] | z-tag.A] | v-see");
    assert.deepEqual(single.order.map((o) => `${o.over.key}>${o.under.key}`), ["slot:newMember>joinSeries:everythingBut"]);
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
      assert.ok(see.kind === "clause" && see.reading.claim.roles.object?.kind === "thing" && see.reading.claim.verb);
    },
  );

  it(
    "hooked-joins.md:80: *for whom?* asks with a blank bounded by *for me*",
    () => {
      const reading = one("y-question | [d-for-x-wh | bl-speaker]");
      assert.equal(frame(reading, "force").values["ask"], "fillAsk");
      const d = reading.claim.roles.object;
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
    const blank = question!.claim.details.find((d) => d.key === "unit:adverb");
    assert.deepEqual([blank?.kind, blank?.words[0]?.raw, blank?.hosted?.kind], ["adverb", "har", "blank"]);
    const answer = reply!.links.find((l) => l.kind === "answer");
    assert.deepEqual([answer?.words[0]?.raw, answer?.to], ["har", question!.id]);
    assert.deepEqual(reply!.claim.details.map((d) => [d.key, d.words[0]?.raw]), [["unit:adverb", "hanurul"]]);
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
      const list = stanceList(reading, "not");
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
