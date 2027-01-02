import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { couldBe, follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { wholeQuestion } from "./translate-next-sentence.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const left = (...texts: string[]) => translate(logOf(texts), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key ?? l.construction}`);
/** The verdict of each question after a log that is read whole. */
const check = async (texts: string[], answers: Record<string, string>) => {
  assert.deepEqual(left(...texts), []);
  const log = logOf(texts);
  for (const [question, verdict] of Object.entries(answers)) {
    const reading = wholeQuestion(readQuestion(log, question, tables, { speaker: "a" }));
    assert.ok(reading !== undefined && reading !== "several", question);
    assert.equal((await follows(log, reading, { lexicon: tables })).verdict, verdict, `${texts.join(" ")} ${question}`);
  }
};

const [A_WALKS, B_WALKS, C_SITS] = [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vehohel.")];
const said = (hinge: string, cond: string = ab("zazozon zalazun zam vowurol.")) => ab(`zahelan vehohel ${hinge} ${cond}`);

describe("translate: an *and* list in a hinge's condition (row 98, joins.md#and-lists-a)", () => {
  it("*if A and B walk* needs both, and with the outcome denied and one held denies the other", async () => {
    const hinge = said(ab("thohem blarl"));
    await check([hinge, A_WALKS, B_WALKS], { [ab("yel zahelan vehohel.")]: "yes" });
    await check([hinge, ab("zazozon zalazun zam vowurol.")], { [ab("yel zahelan vehohel.")]: "yes" });
    await check([hinge, A_WALKS], { [ab("yel zahelan vehohel.")]: "unknown" });
    await check([hinge, ab("zahelan vehohel vul.")], { [ab("yel zazozon vowurol.")]: "unknown", [ab("yel zazozon zalazun zam vowurol.")]: "no" });
    await check([hinge, ab("zahelan vehohel vul."), A_WALKS], { [ab("yel zalazun vowurol.")]: "no" });
  });

  it("*only if*, *iff* and *unless* give and deny each item", async () => {
    await check([said(ab("thebem blarl")), C_SITS], { [ab("yel zazozon vowurol.")]: "yes", [ab("yel zazozon zalazun zam vowurol.")]: "yes" });
    await check([said(ab("thebem blarl")), ab("zazozon vowurol vul.")], { [ab("yel zahelan vehohel.")]: "no" });
    await check([said(ab("thewum blarl")), C_SITS], { [ab("yel zalazun vowurol.")]: "yes" });
    await check([said(ab("thohem blurl")), ab("zalazun vowurol vul.")], { [ab("yel zahelan vehohel.")]: "yes" });
    await check([said(ab("thohem blurl")), A_WALKS], { [ab("yel zahelan vehohel.")]: "unknown" });
  });

  it("takes a list in another role, an adjective said of each, and a member of the hinge's set beside a name", async () => {
    await check([said(ab("thohem blarl"), ab("zazozon dalazun dogozel dam vayebel.")), ab("zazozon dalazun vayebel."), ab("zazozon dogozel vayebel.")], { [ab("yel zahelan vehohel.")]: "yes" });
    await check([said(ab("thohem blarl"), ab("zazozon zalazun zam guzemel.")), ab("zazozon guzemel."), ab("zalazun guzemel.")], { [ab("yel zahelan vehohel.")]: "yes" });
    const each = [ab("zual gogozel zwal vezuvel thohem blarl zwar zazozon zam vowurol."), ab("zalazun gogozel."), B_WALKS];
    await check(each, { [ab("yel zalazun vezuvel.")]: "unknown" });
    await check([...each, A_WALKS], { [ab("yel zalazun vezuvel.")]: "yes" });
  });

  it("a question's conditional is met by one that needs no more, whatever the order of the items", async () => {
    const asked = { one: ab("yel zahelan vehohel thohem blarl zalazun vowurol."), both: ab("yel zahelan vehohel thohem blarl zalazun zazozon zam vowurol.") };
    await check([said(ab("thohem blarl"))], { [asked.both]: "yes", [asked.one]: "unknown" });
    await check([said(ab("thohem blarl"), B_WALKS)], { [asked.both]: "yes", [asked.one]: "yes" });
    await check([said(ab("thebem blarl"))], { [ab("yel zahelan vehohel thebem blarl zalazun vowurol.")]: "yes" });
  });

  it("*because* claims each item, a closed list's too", async () => {
    await check([said(ab("thahum blarl"))], { [ab("yel zazozon vowurol.")]: "yes", [ab("yel zahelan vehohel.")]: "yes" });
    await check([said(ab("thahum blarl"), ab("zazozon zalazun zal vowurol."))], { [ab("yel zalazun vowurol.")]: "yes" });
  });

  it("leaves a closed list (*and nobody else*) and MAY over a list whole", () => {
    assert.deepEqual(left(said(ab("thohem blarl"), ab("zazozon zalazun zal vowurol."))), ["dropped joinSeries:and"]);
    assert.deepEqual(left(said(ab("thohem blarl"), ab("zazozon zalazun zam thomam vowurol."))), ["dropped joinSeries:and"]);
  });
});

describe("translate: a pair of tags in the condition of a hinge over two sets (rows 22 and 98, tag-pronouns.md#tag-pairs)", () => {
  const people = [ab("zazozon godozel."), ab("zalazun gogozel.")];
  const sees = (hinge: string) => ab(`zual godozel zwal dual gogozel dwol vayebel ${hinge} zwaor vowurol.`);

  it("*every dog A sees every cat O if A and O walk* holds for the pairs where both walk", async () => {
    const hinge = sees(ab("thohem blarl"));
    await check([hinge], { [ab(`yel ${hinge}`)]: "yes", [ab(`yel ${hinge.replace(ab("zwaor"), ab("zwar"))}`)]: "unknown" });
    await check([...people, hinge, A_WALKS], { [ab("yel zazozon dalazun vayebel.")]: "unknown" });
    await check([...people, ab("zahelan gogozel."), hinge, A_WALKS, B_WALKS], { [ab("yel zazozon dalazun vayebel.")]: "yes", [ab("yel zalazun dazozon vayebel.")]: "unknown", [ab("yel zazozon dahelan vayebel.")]: "unknown" });
    await check([...people, hinge, A_WALKS, ab("zazozon dalazun vayebel vul.")], { [ab("yel zalazun vowurol.")]: "no" });
  });

  it("*only if* gives each of the two, and one that does not walk denies the outcome", async () => {
    await check([...people, sees(ab("thebem blarl")), ab("zazozon dalazun vayebel.")], { [ab("yel zazozon vowurol.")]: "yes", [ab("yel zalazun vowurol.")]: "yes" });
    await check([...people, sees(ab("thebem blarl")), ab("zalazun vowurol vul.")], { [ab("yel zazozon dalazun vayebel.")]: "no" });
    await check([...people, sees(ab("thohem blurl")), ab("zalazun vowurol vul.")], { [ab("yel zazozon dalazun vayebel.")]: "yes" });
  });

  it("two joined clauses in the condition are its items, in any order", async () => {
    const hinge = ab("zahelan vehohel thohem blarl. zazozon vowurol xam zalazun vozuyel.");
    await check([hinge, A_WALKS], { [ab("yel zahelan vehohel.")]: "unknown" });
    await check([hinge, A_WALKS, ab("zalazun vozuyel.")], { [ab("yel zahelan vehohel.")]: "yes" });
    await check([hinge, A_WALKS, ab("zahelan vehohel vul.")], { [ab("yel zalazun vozuyel.")]: "no" });
    await check([hinge], { [ab("yel zahelan vehohel thohem blarl. zalazun vozuyel xam zazozon vowurol.")]: "yes", [ab("yel zahelan vehohel thohem blarl. zazozon vowurol.")]: "unknown" });
    // The same act of each is the list's own condition.
    await check([ab("zahelan vehohel thohem blarl zazozon vowurol xam zalazun vowurol.")], { [ab("yel zahelan vehohel thohem blarl zazozon zalazun zam vowurol.")]: "yes" });
    await check([ab("zahelan vehohel thebem blarl. zazozon vowurol xam zalazun vozuyel."), C_SITS], { [ab("yel zazozon vowurol.")]: "yes", [ab("yel zalazun vozuyel.")]: "yes" });
    await check([ab("zahelan vehohel thohem blurl. zazozon vowurol xam zalazun vozuyel."), ab("zazozon vowurol vul.")], { [ab("yel zahelan vehohel.")]: "yes" });
    for (const claimed of [ab("thahum"), ab("thezem")]) await check([ab(`zahelan vehohel ${claimed} blarl. zazozon vowurol xam zalazun vozuyel.`)], { [ab("yel zahelan vehohel.")]: "yes", [ab("yel zazozon vowurol.")]: "yes", [ab("yel zalazun vozuyel.")]: "yes" });
    // The closed join, *and nothing else happened*, is part of what is asked.
    const closed = ab("zahelan vehohel thahum blarl. zazozon vowurol xal zalazun vozuyel.");
    await check([closed], { [ab(`yel ${closed}`)]: "yes", [ab("yel zazozon vowurol.")]: "yes" });
    await check([closed.replace(ab("xal"), ab("xam"))], { [ab(`yel ${closed}`)]: "unknown" });
    assert.deepEqual(left(ab("zahelan vehohel thohem blarl. zazozon vowurol xem zalazun vozuyel.")), ["noRow overlay:clause_hinge:stance", "noRow slot:grounds"]);
  });

  it("a list in the outcome is what the hinge says of each member, or of each verb", async () => {
    const both = ab("zazozon zalazun zam vehohel thohem blarl zahelan vowurol.");
    await check([both], { [ab("yel zazozon vehohel.")]: "unknown", [ab("yel zazozon vehohel thohem blarl zahelan vowurol.")]: "yes", [ab(`yel ${both}`)]: "yes" });
    await check([both, ab("zahelan vowurol.")], { [ab("yel zazozon vehohel.")]: "yes", [ab("yel zazozon zalazun zam vehohel.")]: "yes" });
    await check([both, ab("zazozon vehohel vul.")], { [ab("yel zahelan vowurol.")]: "no" });
    await check([ab("zazozon vehohel thohem blarl zahelan vowurol."), ab("zalazun vehohel thohem blarl zahelan vowurol.")], { [ab(`yel ${both}`)]: "yes" });
    await check([ab("zazozon vehohel thohem blarl zahelan vowurol.")], { [ab(`yel ${both}`)]: "unknown" });
    await check([ab("zazozon vehohel vowurol vam thohem blarl zahelan vozuyel."), ab("zahelan vozuyel.")], { [ab("yel zazozon vowurol.")]: "yes", [ab("yel zazozon vehohel vowurol vam.")]: "yes" });
    for (const claimed of [ab("thahum"), ab("thezem")]) await check([ab(`zazozon zalazun zam vehohel ${claimed} blarl zahelan vowurol.`)], { [ab("yel zazozon vehohel.")]: "yes", [ab("yel zahelan vowurol.")]: "yes" });
    // A closed list says of everyone else that they don't, which no hinge on one member does.
    assert.deepEqual(left(ab("zazozon zalazun zal vehohel thohem blarl zahelan vowurol."))[0], "unused joinSeries:and");
    assert.deepEqual(left(ab("zazozon vowurol val thahum blarl zalazun vozuyel.")), ["unused joinSeries:and"]);
  });

  it("a denied condition is what must not hold, as after *unless*", async () => {
    const hinge = ab("zazozon veruvol thohem blarl zalazun vowurol vul.");
    await check([hinge], { [ab(`yel ${hinge}`)]: "yes", [ab("yel zazozon veruvol thohem blurl zalazun vowurol.")]: "yes", [ab("yel zazozon veruvol thohem blarl zalazun vowurol.")]: "unknown" });
    await check([ab("zazozon veruvol thohem blarl zalazun vowurol.")], { [ab(`yel ${hinge}`)]: "unknown" });
    await check([hinge, ab("zalazun vowurol vul.")], { [ab("yel zazozon veruvol.")]: "yes" });
    await check([hinge, B_WALKS], { [ab("yel zazozon veruvol.")]: "unknown" });
    await check([hinge, ab("zazozon veruvol vul.")], { [ab("yel zalazun vowurol.")]: "yes" });
    await check([ab("zazozon veruvol thebem blarl zalazun vowurol vul."), ab("zazozon veruvol.")], { [ab("yel zalazun vowurol.")]: "no" });
    await check([ab("zazozon veruvol thohem blurl zalazun vowurol vul."), B_WALKS], { [ab("yel zazozon veruvol.")]: "yes" });
  });

  it("two hinges on the two cases of something nobody has said give what both say, and leave it open", async () => {
    const [sings, not] = [ab("zazozon vowurol thohem blarl zalazun vozuyel."), ab("zazozon vowurol thohem blurl zalazun vozuyel.")];
    const [walks, open] = [ab("yel zazozon vowurol."), ab("yel zalazun vozuyel.")];
    for (const other of [not, ab("zazozon vowurol thohem blarl zalazun vozuyel vul.")]) await check([sings, other], { [walks]: "yes", [open]: "unknown" });
    await check([sings], { [walks]: "unknown" });
    await check([sings, ab("zazozon vowurol thohem blurl zahelan vozuyel.")], { [walks]: "unknown" });
    await check([sings, ab("zazozon vowurol vul thohem blurl zalazun vozuyel.")], { [walks]: "unknown" });
    await check([sings, not, ab("zahelan vehohel thohem blarl zazozon vowurol.")], { [ab("yel zahelan vehohel.")]: "yes" });
    // *Only if* and *if and only if* step from the outcome too, so the open claim may be the one that both give.
    await check([ab("zazozon vowurol thebem blarl zalazun vozuyel."), not], { [walks]: "unknown", [open]: "yes" });
    await check([ab("zazozon vowurol thewum blarl zalazun vozuyel."), not], { [walks]: "yes", [open]: "yes" });
    // A list both ways, one case narrower than the other's denial, and each member of a set.
    await check([ab("zazozon vowurol thohem blarl zalazun zahelan zam vozuyel."), ab("zazozon vowurol thohem blurl zalazun zahelan zam vozuyel.")], { [walks]: "yes" });
    await check([sings, ab("zazozon vowurol thohem blurl zalazun zahelan zam vozuyel.")], { [walks]: "yes" });
    await check([ab("zazozon vowurol thohem blarl zalazun zahelan zam vozuyel."), not], { [walks]: "unknown" });
    await check([ab("zahelan gebayol."), ab("zual gebayol vowurol thohem blarl zalazun vozuyel."), ab("zual gebayol vowurol thohem blurl zalazun vozuyel.")], { [ab("yel zahelan vowurol.")]: "yes", [walks]: "unknown" });
    // MAY over one of them leaves a world without it.
    await check([ab(`thomam ${sings}`), not], { [walks]: "unknown" });
  });

  it("two hinges on the two cases add no world, no clash and no line where there is no such pair", async () => {
    const [sings, not] = [ab("zazozon vowurol thohem blarl zalazun vozuyel."), ab("zazozon vowurol thohem blurl zalazun vozuyel.")];
    const could = async (question: string) => (await couldBe(logOf([sings, not]), readText(question, tables)[0]!, { lexicon: tables })).verdict;
    assert.deepEqual([await could(ab("zalazun vozuyel.")), await could(ab("zazozon vowurol."))], ["unknown", "yes"]);
    const program = (...texts: string[]) => translate(logOf(texts), { lexicon: tables }).program;
    assert.match(program(sings, not), /% Cases/);
    for (const other of [ab("zazozon vowurol thohem blurl zahelan vozuyel."), ab("zazozon vowurol vul thohem blurl zalazun vozuyel.")]) assert.doesNotMatch(program(sings, other), /% Cases/);
    // Two that can't both be so clash no more than before.
    assert.doesNotMatch(program(ab("zazozon vowurol thewum blarl zalazun vozuyel."), ab("zazozon vowurol thewum blarl zalazun vozuyel vul.")), /% Cases/);
  });

  it("a denied reason of *because* is claimed as a denial, and so is one with a denied outcome", async () => {
    const [plain, no] = [said(ab("thahum blarl"), A_WALKS), said(ab("thahum blarl"), ab("zazozon vowurol vul."))];
    await check([no], { [ab("yel zahelan vehohel.")]: "yes", [ab("yel zazozon vowurol.")]: "no", [ab(`yel ${no}`)]: "yes", [ab(`yel ${plain}`)]: "no", [ab(`yel ${said(ab("thahum blarl"), ab("zalazun vowurol vul."))}`)]: "unknown" });
    await check([plain], { [ab(`yel ${no}`)]: "no" });
    await check([C_SITS, ab("zazozon vowurol vul.")], { [ab(`yel ${no}`)]: "unknown" });
    await check([ab("zahelan vehohel vul thahum blarl zazozon vowurol vul.")], { [ab("yel zahelan vehohel.")]: "no", [ab("yel zazozon vowurol.")]: "no", [ab(`yel ${no}`)]: "no" });
    // *Sort of because* holds back the link alone, and *not because* leaves the reason unstated.
    await check([said(ab("waburom thahum blarl"), ab("zazozon vowurol vul."))], { [ab("yel zahelan vehohel.")]: "yes", [ab("yel zazozon vowurol.")]: "no", [ab(`yel ${no}`)]: "unknown" });
    await check([said(ab("thahum thul blarl"), ab("zazozon vowurol vul."))], { [ab("yel zahelan vehohel.")]: "yes", [ab("yel zazozon vowurol.")]: "unknown", [ab(`yel ${no}`)]: "no" });
    // MAY or a holder in the reason covers the denial there, and *neither walks* denies each of the two.
    await check([said(ab("thahum blarl"), ab("zazozon thomam vowurol vul."))], { [ab("yel zahelan vehohel.")]: "yes", [ab("yel zazozon vowurol.")]: "unknown" });
    await check([said(ab("thahum blarl"), ab("zazozon vowurol vul theyomalazun."))], { [ab("yel zazozon vowurol.")]: "unknown", [ab("yel zazozon vowurol theyomalazun.")]: "no" });
    await check([said(ab("thahum blarl"), ab("zazozon abam zalazun vowurol vul."))], { [ab("yel zazozon vowurol.")]: "no", [ab("yel zalazun vowurol.")]: "no" });
    await check([ab("zalazun gebayol."), ab("zual gebayol vowurol thahum blarl zebayor vozuyel vul.")], { [ab("yel zalazun vowurol.")]: "yes", [ab("yel zalazun vozuyel.")]: "no", [ab("yel zahelan vozuyel.")]: "unknown" });
  });

  it("a denied one of the joined clauses of *because* is claimed as a denial (joins.md#clause-joins)", async () => {
    const [no, plain] = [said(ab("thahum blarl"), ab("zazozon vowurol xal zalazun vozuyel vul.")), said(ab("thahum blarl"), ab("zazozon vowurol xal zalazun vozuyel."))];
    await check([no], {
      [ab("yel zahelan vehohel.")]: "yes",
      [ab("yel zazozon vowurol.")]: "yes",
      [ab("yel zalazun vozuyel.")]: "no",
      [ab("yel zahelan vozuyel.")]: "unknown",
      [ab(`yel ${no}`)]: "yes",
      [ab(`yel ${plain}`)]: "no",
      [ab(`yel ${said(ab("thahum blarl"), A_WALKS)}`)]: "unknown",
    });
    await check([plain], { [ab(`yel ${no}`)]: "no", [ab("yel zalazun vozuyel.")]: "yes" });
    // The link is a claim too, and the closed join says that nothing else is the reason.
    await check([C_SITS, A_WALKS, ab("zalazun vozuyel vul.")], { [ab(`yel ${no}`)]: "unknown" });
    await check([no.replace(ab("xal"), ab("xam"))], { [ab(`yel ${no}`)]: "unknown" });
    await check([said(ab("thahum blarl"), ab("zazozon vowurol vul xam zalazun vozuyel."))], { [ab("yel zazozon vowurol.")]: "no", [ab("yel zalazun vozuyel.")]: "yes" });
    await check([said(ab("thahum blarl"), ab("zazozon vowurol vul xam zalazun vozuyel vul."))], { [ab("yel zazozon vowurol.")]: "no", [ab("yel zalazun vozuyel.")]: "no" });
    await check([said(ab("thahum thul blarl"), ab("zazozon vowurol xam zalazun vozuyel vul."))], { [ab("yel zahelan vehohel.")]: "yes", [ab("yel zalazun vozuyel.")]: "unknown" });
    await check([said(ab("thezem blarl"), ab("zazozon vowurol xal zalazun vozuyel vul."))], { [ab("yel zazozon vowurol.")]: "yes", [ab("yel zalazun vozuyel.")]: "no" });
    // A condition nothing claims has no row with a denied clause.
    assert.deepEqual(left(said(ab("thohem blarl"), ab("zazozon vowurol xam zalazun vozuyel vul."))), ["noRow overlay:clause_hinge:stance"]);
  });

  it("one denial of several under *because* and *although* is claimed of each (joins.md#negation-u)", async () => {
    const [sits, A, B, other] = [ab("yel zahelan vehohel."), ab("yel zazozon vowurol."), ab("yel zalazun vowurol."), ab("yel zalon vowurol.")];
    const because = (cond: string) => said(ab("thahum blarl"), cond);
    const [closed, open, neither, both] = [ab("zazozon zalazun zal vowurol vul."), ab("zazozon zalazun zam vowurol vul."), ab("zalazun zazozon zul vowurol."), ab("zazozon zalazun zal vowurol.")].map(because);
    await check([closed!], { [sits]: "yes", [A]: "no", [B]: "no", [other]: "yes", [ab(`yel ${closed}`)]: "yes", [ab(`yel ${open}`)]: "yes", [ab(`yel ${neither}`)]: "yes", [ab(`yel ${both}`)]: "no", [ab(`yel ${because(ab("zazozon vowurol vul."))}`)]: "unknown" });
    await check([open!], { [sits]: "yes", [A]: "no", [other]: "unknown", [ab(`yel ${closed}`)]: "unknown" });
    await check([neither!], { [A]: "no", [B]: "no", [ab(`yel ${open}`)]: "yes" });
    await check([said(ab("thezem blarl"), ab("zazozon zalazun zal vowurol vul."))], { [sits]: "yes", [A]: "no", [other]: "yes" });
    await check([both!], { [A]: "yes", [other]: "no", [ab(`yel ${closed}`)]: "no" });
    // An *if* claims nothing of its condition, and a new noun under a denial is nobody yet.
    assert.deepEqual(left(said(ab("thohem blarl"), ab("zazozon zalazun zam vowurol vul."))), ["noRow overlay:clause_hinge:stance"]);
    assert.deepEqual(left(because(ab("zodozel zogozel zam vowurol vul."))), ["noRow overlay:clause_hinge:stance"]);
  });

  it("a denied list in the outcome is denied of each member (joins.md#negation-u)", async () => {
    const outcome = (hinge: string) => ab(`zazozon zalazun zam vowurol vul ${hinge} zahelan vehohel.`);
    const [A, B] = [ab("yel zazozon vowurol."), ab("yel zalazun vowurol.")];
    await check([outcome(ab("thohem blarl")), C_SITS], { [A]: "no", [B]: "no" });
    await check([outcome(ab("thohem blarl")), A_WALKS], { [ab("yel zahelan vehohel.")]: "no", [B]: "unknown" });
    for (const hinge of [ab("thahum blarl"), ab("thezem blarl")]) await check([outcome(hinge)], { [A]: "no", [B]: "no", [ab("yel zahelan vehohel.")]: "yes" });
  });

  it("one act is enough for the word of a role compound as a condition (role-parts.md#reach)", async () => {
    const sits = ab("yel zahelan vehohel.");
    const walker = ab("zahelan vehohel thohem blarl. zalazun gwuzowurol.");
    await check([B_WALKS, walker], { [sits]: "yes" });
    await check([A_WALKS, walker], { [sits]: "unknown" });
    await check([ab("zalazun vowurol vul."), walker], { [sits]: "unknown" });
    await check([ab("zalazun thomam vowurol."), walker], { [sits]: "unknown" });
    // A denied act leaves the label open, and so the condition that denies it.
    const no = ab("zahelan vehohel thohem blarl. zalazun gwuzowurol gul.");
    await check([no], { [sits]: "unknown" });
    await check([ab("zalazun vowurol vul."), no], { [sits]: "unknown" });
    await check([ab("zalazun gwuzowurol gul."), no], { [sits]: "yes" });
    await check([ab("zazozon balazun vezuyol."), ab("zahelan vehohel thohem blarl. zalazun gwubezuyol.")], { [sits]: "yes" });
    await check([ab("zazozon balazun vezuyol."), ab("zahelan vehohel thohem blarl. zazozon gwubezuyol.")], { [sits]: "unknown" });
    const both = ab("zahelan vehohel thohem blarl. zalazun zazozon zam gwuzowurol.");
    await check([A_WALKS, B_WALKS, both], { [sits]: "yes" });
    await check([B_WALKS, both], { [sits]: "unknown" });
    // A new noun's own adjective meets one that says it is so.
    await check([ab("zodozel gadamul vowurol."), ab("zahelan vehohel thohem blarl. zodozer gadamul.")], { [sits]: "yes" });
  });
});
