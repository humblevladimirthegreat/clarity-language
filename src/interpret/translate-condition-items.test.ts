import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { couldBe, follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { wholeQuestion } from "./translate-next-sentence.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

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

const [A_WALKS, B_WALKS, C_SITS] = ["zazozon vowurol.", "zalazun vowurol.", "zahelan vehohel."];
const said = (hinge: string, cond = "zazozon zalazun zam vowurol.") => `zahelan vehohel ${hinge} ${cond}`;

describe("translate: an *and* list in a hinge's condition (row 98, joins.md#and-lists-a)", () => {
  it("*if A and B walk* needs both, and with the outcome denied and one held denies the other", async () => {
    const hinge = said("thohem blarl");
    await check([hinge, A_WALKS, B_WALKS], { "yel zahelan vehohel.": "yes" });
    await check([hinge, "zazozon zalazun zam vowurol."], { "yel zahelan vehohel.": "yes" });
    await check([hinge, A_WALKS], { "yel zahelan vehohel.": "unknown" });
    await check([hinge, "zahelan vehohel vul."], { "yel zazozon vowurol.": "unknown", "yel zazozon zalazun zam vowurol.": "no" });
    await check([hinge, "zahelan vehohel vul.", A_WALKS], { "yel zalazun vowurol.": "no" });
  });

  it("*only if*, *iff* and *unless* give and deny each item", async () => {
    await check([said("thebem blarl"), C_SITS], { "yel zazozon vowurol.": "yes", "yel zazozon zalazun zam vowurol.": "yes" });
    await check([said("thebem blarl"), "zazozon vowurol vul."], { "yel zahelan vehohel.": "no" });
    await check([said("thewum blarl"), C_SITS], { "yel zalazun vowurol.": "yes" });
    await check([said("thohem blurl"), "zalazun vowurol vul."], { "yel zahelan vehohel.": "yes" });
    await check([said("thohem blurl"), A_WALKS], { "yel zahelan vehohel.": "unknown" });
  });

  it("takes a list in another role, an adjective said of each, and a member of the hinge's set beside a name", async () => {
    await check([said("thohem blarl", "zazozon dalazun dogozel dam vayebel."), "zazozon dalazun vayebel.", "zazozon dogozel vayebel."], { "yel zahelan vehohel.": "yes" });
    await check([said("thohem blarl", "zazozon zalazun zam guzemel."), "zazozon guzemel.", "zalazun guzemel."], { "yel zahelan vehohel.": "yes" });
    const each = ["zual gogozel zwal vezuvel thohem blarl zwar zazozon zam vowurol.", "zalazun gogozel.", B_WALKS];
    await check(each, { "yel zalazun vezuvel.": "unknown" });
    await check([...each, A_WALKS], { "yel zalazun vezuvel.": "yes" });
  });

  it("a question's conditional is met by one that needs no more, whatever the order of the items", async () => {
    const asked = { one: "yel zahelan vehohel thohem blarl zalazun vowurol.", both: "yel zahelan vehohel thohem blarl zalazun zazozon zam vowurol." };
    await check([said("thohem blarl")], { [asked.both]: "yes", [asked.one]: "unknown" });
    await check([said("thohem blarl", B_WALKS)], { [asked.both]: "yes", [asked.one]: "yes" });
    await check([said("thebem blarl")], { "yel zahelan vehohel thebem blarl zalazun vowurol.": "yes" });
  });

  it("*because* claims each item, a closed list's too", async () => {
    await check([said("thahum blarl")], { "yel zazozon vowurol.": "yes", "yel zahelan vehohel.": "yes" });
    await check([said("thahum blarl", "zazozon zalazun zal vowurol.")], { "yel zalazun vowurol.": "yes" });
  });

  it("leaves a closed list (*and nobody else*) and MAY over a list whole", () => {
    assert.deepEqual(left(said("thohem blarl", "zazozon zalazun zal vowurol.")), ["dropped joinSeries:and"]);
    assert.deepEqual(left(said("thohem blarl", "zazozon zalazun zam thomam vowurol.")), ["dropped joinSeries:and"]);
  });
});

describe("translate: a pair of tags in the condition of a hinge over two sets (rows 22 and 98, tag-pronouns.md#tag-pairs)", () => {
  const people = ["zazozon godozel.", "zalazun gogozel."];
  const sees = (hinge: string) => `zual godozel zwal dual gogozel dwol vayebel ${hinge} zwaor vowurol.`;

  it("*every dog A sees every cat O if A and O walk* holds for the pairs where both walk", async () => {
    const hinge = sees("thohem blarl");
    await check([hinge], { [`yel ${hinge}`]: "yes", [`yel ${hinge.replace("zwaor", "zwar")}`]: "unknown" });
    await check([...people, hinge, A_WALKS], { "yel zazozon dalazun vayebel.": "unknown" });
    await check([...people, "zahelan gogozel.", hinge, A_WALKS, B_WALKS], { "yel zazozon dalazun vayebel.": "yes", "yel zalazun dazozon vayebel.": "unknown", "yel zazozon dahelan vayebel.": "unknown" });
    await check([...people, hinge, A_WALKS, "zazozon dalazun vayebel vul."], { "yel zalazun vowurol.": "no" });
  });

  it("*only if* gives each of the two, and one that does not walk denies the outcome", async () => {
    await check([...people, sees("thebem blarl"), "zazozon dalazun vayebel."], { "yel zazozon vowurol.": "yes", "yel zalazun vowurol.": "yes" });
    await check([...people, sees("thebem blarl"), "zalazun vowurol vul."], { "yel zazozon dalazun vayebel.": "no" });
    await check([...people, sees("thohem blurl"), "zalazun vowurol vul."], { "yel zazozon dalazun vayebel.": "yes" });
  });

  it("two joined clauses in the condition are its items, in any order", async () => {
    const hinge = "zahelan vehohel thohem blarl. zazozon vowurol xam zalazun vozuyel.";
    await check([hinge, A_WALKS], { "yel zahelan vehohel.": "unknown" });
    await check([hinge, A_WALKS, "zalazun vozuyel."], { "yel zahelan vehohel.": "yes" });
    await check([hinge, A_WALKS, "zahelan vehohel vul."], { "yel zalazun vozuyel.": "no" });
    await check([hinge], { "yel zahelan vehohel thohem blarl. zalazun vozuyel xam zazozon vowurol.": "yes", "yel zahelan vehohel thohem blarl. zazozon vowurol.": "unknown" });
    // The same act of each is the list's own condition.
    await check(["zahelan vehohel thohem blarl zazozon vowurol xam zalazun vowurol."], { "yel zahelan vehohel thohem blarl zazozon zalazun zam vowurol.": "yes" });
    await check(["zahelan vehohel thebem blarl. zazozon vowurol xam zalazun vozuyel.", C_SITS], { "yel zazozon vowurol.": "yes", "yel zalazun vozuyel.": "yes" });
    await check(["zahelan vehohel thohem blurl. zazozon vowurol xam zalazun vozuyel.", "zazozon vowurol vul."], { "yel zahelan vehohel.": "yes" });
    for (const claimed of ["thahum", "thezem"]) await check([`zahelan vehohel ${claimed} blarl. zazozon vowurol xam zalazun vozuyel.`], { "yel zahelan vehohel.": "yes", "yel zazozon vowurol.": "yes", "yel zalazun vozuyel.": "yes" });
    // The closed join, *and nothing else happened*, is part of what is asked.
    const closed = "zahelan vehohel thahum blarl. zazozon vowurol xal zalazun vozuyel.";
    await check([closed], { [`yel ${closed}`]: "yes", "yel zazozon vowurol.": "yes" });
    await check([closed.replace("xal", "xam")], { [`yel ${closed}`]: "unknown" });
    assert.deepEqual(left("zahelan vehohel thohem blarl. zazozon vowurol xem zalazun vozuyel."), ["noRow overlay:clause_hinge:stance", "noRow slot:grounds"]);
  });

  it("a list in the outcome is what the hinge says of each member, or of each verb", async () => {
    const both = "zazozon zalazun zam vehohel thohem blarl zahelan vowurol.";
    await check([both], { "yel zazozon vehohel.": "unknown", "yel zazozon vehohel thohem blarl zahelan vowurol.": "yes", [`yel ${both}`]: "yes" });
    await check([both, "zahelan vowurol."], { "yel zazozon vehohel.": "yes", "yel zazozon zalazun zam vehohel.": "yes" });
    await check([both, "zazozon vehohel vul."], { "yel zahelan vowurol.": "no" });
    await check(["zazozon vehohel thohem blarl zahelan vowurol.", "zalazun vehohel thohem blarl zahelan vowurol."], { [`yel ${both}`]: "yes" });
    await check(["zazozon vehohel thohem blarl zahelan vowurol."], { [`yel ${both}`]: "unknown" });
    await check(["zazozon vehohel vowurol vam thohem blarl zahelan vozuyel.", "zahelan vozuyel."], { "yel zazozon vowurol.": "yes", "yel zazozon vehohel vowurol vam.": "yes" });
    for (const claimed of ["thahum", "thezem"]) await check([`zazozon zalazun zam vehohel ${claimed} blarl zahelan vowurol.`], { "yel zazozon vehohel.": "yes", "yel zahelan vowurol.": "yes" });
    // A closed list says of everyone else that they don't, which no hinge on one member does.
    assert.deepEqual(left("zazozon zalazun zal vehohel thohem blarl zahelan vowurol.")[0], "unused joinSeries:and");
    assert.deepEqual(left("zazozon vowurol val thahum blarl zalazun vozuyel."), ["unused joinSeries:and"]);
  });

  it("a denied condition is what must not hold, as after *unless*", async () => {
    const hinge = "zazozon veruvol thohem blarl zalazun vowurol vul.";
    await check([hinge], { [`yel ${hinge}`]: "yes", "yel zazozon veruvol thohem blurl zalazun vowurol.": "yes", "yel zazozon veruvol thohem blarl zalazun vowurol.": "unknown" });
    await check(["zazozon veruvol thohem blarl zalazun vowurol."], { [`yel ${hinge}`]: "unknown" });
    await check([hinge, "zalazun vowurol vul."], { "yel zazozon veruvol.": "yes" });
    await check([hinge, B_WALKS], { "yel zazozon veruvol.": "unknown" });
    await check([hinge, "zazozon veruvol vul."], { "yel zalazun vowurol.": "yes" });
    await check(["zazozon veruvol thebem blarl zalazun vowurol vul.", "zazozon veruvol."], { "yel zalazun vowurol.": "no" });
    await check(["zazozon veruvol thohem blurl zalazun vowurol vul.", B_WALKS], { "yel zazozon veruvol.": "yes" });
  });

  it("two hinges on the two cases of something nobody has said give what both say, and leave it open", async () => {
    const [sings, not] = ["zazozon vowurol thohem blarl zalazun vozuyel.", "zazozon vowurol thohem blurl zalazun vozuyel."];
    const [walks, open] = ["yel zazozon vowurol.", "yel zalazun vozuyel."];
    for (const other of [not, "zazozon vowurol thohem blarl zalazun vozuyel vul."]) await check([sings, other], { [walks]: "yes", [open]: "unknown" });
    await check([sings], { [walks]: "unknown" });
    await check([sings, "zazozon vowurol thohem blurl zahelan vozuyel."], { [walks]: "unknown" });
    await check([sings, "zazozon vowurol vul thohem blurl zalazun vozuyel."], { [walks]: "unknown" });
    await check([sings, not, "zahelan vehohel thohem blarl zazozon vowurol."], { "yel zahelan vehohel.": "yes" });
    // *Only if* and *if and only if* step from the outcome too, so the open claim may be the one that both give.
    await check(["zazozon vowurol thebem blarl zalazun vozuyel.", not], { [walks]: "unknown", [open]: "yes" });
    await check(["zazozon vowurol thewum blarl zalazun vozuyel.", not], { [walks]: "yes", [open]: "yes" });
    // A list both ways, one case narrower than the other's denial, and each member of a set.
    await check(["zazozon vowurol thohem blarl zalazun zahelan zam vozuyel.", "zazozon vowurol thohem blurl zalazun zahelan zam vozuyel."], { [walks]: "yes" });
    await check([sings, "zazozon vowurol thohem blurl zalazun zahelan zam vozuyel."], { [walks]: "yes" });
    await check(["zazozon vowurol thohem blarl zalazun zahelan zam vozuyel.", not], { [walks]: "unknown" });
    await check(["zahelan gebayol.", "zual gebayol vowurol thohem blarl zalazun vozuyel.", "zual gebayol vowurol thohem blurl zalazun vozuyel."], { "yel zahelan vowurol.": "yes", [walks]: "unknown" });
    // MAY over one of them leaves a world without it.
    await check([`thomam ${sings}`, not], { [walks]: "unknown" });
  });

  it("two hinges on the two cases add no world, no clash and no line where there is no such pair", async () => {
    const [sings, not] = ["zazozon vowurol thohem blarl zalazun vozuyel.", "zazozon vowurol thohem blurl zalazun vozuyel."];
    const could = async (question: string) => (await couldBe(logOf([sings, not]), readText(question, tables)[0]!, { lexicon: tables })).verdict;
    assert.deepEqual([await could("zalazun vozuyel."), await could("zazozon vowurol.")], ["unknown", "yes"]);
    const program = (...texts: string[]) => translate(logOf(texts), { lexicon: tables }).program;
    assert.match(program(sings, not), /% Cases/);
    for (const other of ["zazozon vowurol thohem blurl zahelan vozuyel.", "zazozon vowurol vul thohem blurl zalazun vozuyel."]) assert.doesNotMatch(program(sings, other), /% Cases/);
    // Two that can't both be so clash no more than before.
    assert.doesNotMatch(program("zazozon vowurol thewum blarl zalazun vozuyel.", "zazozon vowurol thewum blarl zalazun vozuyel vul."), /% Cases/);
  });

  it("a denied reason of *because* is claimed as a denial, and so is one with a denied outcome", async () => {
    const [plain, no] = [said("thahum blarl", A_WALKS), said("thahum blarl", "zazozon vowurol vul.")];
    await check([no], { "yel zahelan vehohel.": "yes", "yel zazozon vowurol.": "no", [`yel ${no}`]: "yes", [`yel ${plain}`]: "no", [`yel ${said("thahum blarl", "zalazun vowurol vul.")}`]: "unknown" });
    await check([plain], { [`yel ${no}`]: "no" });
    await check([C_SITS, "zazozon vowurol vul."], { [`yel ${no}`]: "unknown" });
    await check(["zahelan vehohel vul thahum blarl zazozon vowurol vul."], { "yel zahelan vehohel.": "no", "yel zazozon vowurol.": "no", [`yel ${no}`]: "no" });
    // *Sort of because* holds back the link alone, and *not because* leaves the reason unstated.
    await check([said("waburom thahum blarl", "zazozon vowurol vul.")], { "yel zahelan vehohel.": "yes", "yel zazozon vowurol.": "no", [`yel ${no}`]: "unknown" });
    await check([said("thahum thul blarl", "zazozon vowurol vul.")], { "yel zahelan vehohel.": "yes", "yel zazozon vowurol.": "unknown", [`yel ${no}`]: "no" });
    // MAY or a holder in the reason covers the denial there, and *neither walks* denies each of the two.
    await check([said("thahum blarl", "zazozon thomam vowurol vul.")], { "yel zahelan vehohel.": "yes", "yel zazozon vowurol.": "unknown" });
    await check([said("thahum blarl", "zazozon vowurol vul theyomalazun.")], { "yel zazozon vowurol.": "unknown", "yel zazozon vowurol theyomalazun.": "no" });
    await check([said("thahum blarl", "zazozon abam zalazun vowurol vul.")], { "yel zazozon vowurol.": "no", "yel zalazun vowurol.": "no" });
    await check(["zalazun gebayol.", "zual gebayol vowurol thahum blarl zebayor vozuyel vul."], { "yel zalazun vowurol.": "yes", "yel zalazun vozuyel.": "no", "yel zahelan vozuyel.": "unknown" });
  });

  it("one act is enough for the word of a role compound as a condition (role-parts.md#reach)", async () => {
    const sits = "yel zahelan vehohel.";
    const walker = "zahelan vehohel thohem blarl. zalazun gwuzowurol.";
    await check([B_WALKS, walker], { [sits]: "yes" });
    await check([A_WALKS, walker], { [sits]: "unknown" });
    await check(["zalazun vowurol vul.", walker], { [sits]: "unknown" });
    await check(["zalazun thomam vowurol.", walker], { [sits]: "unknown" });
    // A denied act leaves the label open, and so the condition that denies it.
    const no = "zahelan vehohel thohem blarl. zalazun gwuzowurol gul.";
    await check([no], { [sits]: "unknown" });
    await check(["zalazun vowurol vul.", no], { [sits]: "unknown" });
    await check(["zalazun gwuzowurol gul.", no], { [sits]: "yes" });
    await check(["zazozon balazun vezuyol.", "zahelan vehohel thohem blarl. zalazun gwubezuyol."], { [sits]: "yes" });
    await check(["zazozon balazun vezuyol.", "zahelan vehohel thohem blarl. zazozon gwubezuyol."], { [sits]: "unknown" });
    const both = "zahelan vehohel thohem blarl. zalazun zazozon zam gwuzowurol.";
    await check([A_WALKS, B_WALKS, both], { [sits]: "yes" });
    await check([B_WALKS, both], { [sits]: "unknown" });
    // A new noun's own adjective meets one that says it is so.
    await check(["zodozel gadamul vowurol.", "zahelan vehohel thohem blarl. zodozer gadamul."], { [sits]: "yes" });
  });
});
