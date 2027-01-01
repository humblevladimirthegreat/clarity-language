/** The plan reader (docs/meta/ageben-plan.md): each form a plan may hold, each refusal, and the trial's plans. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { SERIES } from "../grammar/jobs.generated.js";
import { buildLog } from "../interpret/log.js";
import { parseEntries } from "../knowledge/entries.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { rootOf } from "../realize/words.js";
import { readPlanGloss, readPlanText } from "./read-gloss.js";
import { PLAN_RULES, readPlan, refusalText, type PlanSentence } from "./read-plan.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const root = (sense: string): string => rootOf({ sense }, tables)!;
const trial = new Map(parseEntries("trial.gloss", readFileSync(new URL("./fixtures/trial.gloss", import.meta.url), "utf8")).entries.map((e) => [e.id, e.gloss]));

function plan(gloss: string): PlanSentence[] {
  const read = readPlanGloss(gloss, tables, "p");
  assert.ok("sentences" in read, JSON.stringify(read));
  return read.sentences;
}
const trialPlan = (name: string): PlanSentence[] => plan(trial.get(`${name}.plan`)!);
const paths = (sentences: PlanSentence[]): string[][] => sentences.map((s) => s.steps.map((step) => step.path));
/** Each refusal of a text, as the place of its sentence and its rule. */
function rules(gloss: string): string[] {
  const read = readPlanGloss(gloss, tables, "p");
  assert.ok("refusals" in read, JSON.stringify(read));
  return read.refusals.map((r) => `${r.at} ${r.rule}`);
}
const IF = "[th-if | bl-that-clause] | z-{hibiscus} | v-west";
const UNTIL = "[h-until | bl-that-clause] | z-{hibiscus} | v-west";

describe("what a plan may hold", () => {
  it("reads every plan of the trial with no refusal", () => {
    assert.equal(trial.size, 11);
    for (const [id, gloss] of trial) assert.ok("sentences" in readPlanGloss(gloss, tables), id);
  });

  it("a step is a command, with its act", () => {
    const [only] = plan("y-command | d-door | v-open");
    assert.deepEqual([only!.id, only!.asks, only!.steps.map((s) => [s.path, s.verb, s.prohibition])], ["p:0.0", false, [["", root("door"), false]]]);
  });

  it("the next step comes in the sentence, or starts the next one", () => {
    assert.deepEqual(paths(trialPlan("send")), [["m0", "m1"]]);
    const two = trialPlan("send-or-tell");
    assert.deepEqual(two.map((s) => s.after), [undefined, "p:0.0"]);
    assert.equal(trialPlan("if-else")[1]!.after, undefined);
  });

  it("steps in either order, and a step not to take after another", () => {
    assert.deepEqual(paths(plan("y-command | [v-walk | x-and.open | v-stop]")), [["m0", "m1"]]);
    assert.deepEqual(plan("y-command | [v-walk | x-and-then-not | v-stop]")[0]!.steps.map((s) => s.prohibition), [false, true]);
  });

  it("a backup, one in braces after the first step, and a retry as long as its text", () => {
    assert.deepEqual(paths(trialPlan("find-or-make")), [["m0/m0", "m0/m1", "m1"]]);
    assert.deepEqual(paths(trialPlan("send-or-tell-one")), [["m0", "m1/m0", "m1/m1"]]);
    assert.deepEqual(paths(trialPlan("retry")), [["m0", "m1", "m2", "m3"]]);
  });

  it("a set reaches each step to the end of its sentence, and none after it", () => {
    const [each, once] = trialPlan("each-then-once");
    assert.deepEqual(each!.steps.map((s) => [s.path, s.repeats.map((t) => t.kind === "list" && t.values["series"])]), [["m0/e", [SERIES.everythingBut]], ["m1", [SERIES.everythingBut]]]);
    assert.deepEqual(once!.steps.map((s) => s.repeats), [[]]);
  });

  it("each of two sets reaches the steps after it, the later one inside the earlier", () => {
    const EVERY_FILE = "[[d-everything | g-file-box] | d-tag.O]";
    const EVERY_PERSON = "[[b-everything | g-person] | b-tag.E]";
    const reach = (gloss: string): string[][] => plan(gloss)[0]!.steps.map((s) => s.repeats.map((t) => (t.kind === "list" ? t.join!.raw[0]! : "")));
    assert.deepEqual(reach(`y-command | [${EVERY_FILE} | v-post-box | ${EVERY_PERSON} | x-and-then | d-←tag.O | v-monkey]`), [["d", "b"], ["d", "b"]]);
    assert.deepEqual(reach(`y-command | [v-walk | x-and-then | ${EVERY_FILE} | v-monkey | x-and-then | v-tell | ${EVERY_PERSON} | x-and-then | d-←tag.O | v-post-box | b-←tag.E]`), [[], ["d"], ["d", "b"], ["d", "b"]]);
  });

  it("a condition, with what a clause under it recalls", () => {
    assert.deepEqual(trialPlan("if-else").map((s) => s.steps.map((step) => [step.path, step.conditions.length])), [[["if", 1]], [["if", 1]]]);
    assert.deepEqual(trialPlan("send-check")[2]!.recalls.map((r) => [r.tag, r.from]), [["back", "p:0.0"]]);
  });

  it("a wait for a time, and one for an event with its deadline", () => {
    const [time] = trialPlan("wait-send");
    assert.deepEqual(time!.steps.map((s) => [!!s.wait, !!s.wait?.by]), [[true, false], [false, false]]);
    const [event] = trialPlan("wait-answer");
    assert.deepEqual([event!.steps[0]!.wait?.until.hosted?.kind, event!.steps[0]!.wait?.by?.hosted?.kind], ["clause", "thing"]);
    for (const time of ["morning", "sunrise"]) assert.equal(plan(`y-command | v-wait | [h-until | bl-${time}]`)[0]!.steps[0]!.wait!.event, false);
  });

  it("making sure of a step is a step", () => assert.equal(trialPlan("send-check")[1]!.steps[0]!.verb, root("eye")));

  it("a thing handed on by its tag, and a hole whose answer a later step uses", () => {
    const [find, who, send] = trialPlan("ask-who");
    assert.deepEqual(find!.tags.map((t) => t.tag), ["back"]);
    assert.deepEqual([who!.asks, who!.steps, who!.tags.map((t) => t.tag)], [true, [], ["front"]]);
    assert.deepEqual(send!.recalls.map((r) => [r.tag, r.from, r.answer]), [["back", "p:0.0", false], ["front", "p:1.0", true]]);
  });
});

describe("what a plan is refused for", () => {
  const cases: [string, string, string[]][] = [
    ["a statement", "y-command | v-stop . z-{lion} | v-walk", ["2 statement"]],
    ["a standing order", `y-command | v-walk | h-always | ${IF}`, ["1 standing-order"]],
    ["a rule for good", "y-command | y-statement | v-open", ["1 standing-order"]],
    ["a yes / no question", "y-question | z-{hibiscus} | v-west . y-command | v-stop", ["1 yes-no"]],
    ["a *don't*", "y-prohibition | v-open", ["1 prohibition"]],
    ["a question whose blank has no tag", "y-question | b-wh | z-speaker | v-post-box . y-command | v-stop", ["1 hole"]],
    ["a plan with no command", "y-question | [b-wh | b-tag.E] | z-speaker | v-post-box", ["1 no-step"]],
    ["*until* on an act", `y-command | v-walk | ${UNTIL}`, ["1 until"]],
    ["*until* on an act, with a time", "y-command | v-walk | [h-until | [bl-day | g-one]]", ["1 until"]],
    ["a wait for an event with no deadline", `y-command | [v-walk | x-and-then | v-wait | ${UNTIL}]`, ["1 deadline"]],
    ["a wait for an event said as a noun", "y-command | v-wait | [h-until | bl-rain]", ["1 deadline"]],
    ["a wait for nothing", "y-command | v-wait", ["1 wait-end"]],
    ["a condition that is no claim", "y-command | v-walk | [th-if | bl-rain]", ["1 beyond"]],
    ["a deadline on an act", "y-command | v-walk | [h-by | [bl-day | g-one]]", ["1 beyond"]],
    ["a tag nothing was given", "y-command | d-door | v-open . y-command | x-and-then | d-←tag.O | v-find", ["2 tag"]],
    ["an answer used before its question", "y-command | [d-file-box | d-tag.O] | v-find . y-command | d-←tag.O | v-post-box | b-←tag.E . y-question | [b-wh | b-tag.E] | z-speaker | d-←tag.O | v-post-box", ["2 answer"]],
    ["two faults at once", "y-command | v-wait . z-{lion} | v-walk", ["1 wait-end", "2 statement"]],
  ];
  for (const [name, gloss, expected] of cases) it(name, () => assert.deepEqual(rules(gloss), expected));

  it("a number or a unit that says no time is no end of a wait by itself", () => {
    const none = {
      "a count, a percent, a rank": ["bl+3", "bl+3%", "bl#3"],
      "a label with no digits, a plural one, one with a letter": [ab("blrel"), ab("blroel"), "bl_90x", "bl_b12"],
      "no hour, minute or year": ["bl_24", "bl_9,75", "bl_930"],
      "no day of any year, and a year of two digits": ["bl_#32", "bl_#22,13", "bl_#31,2", "bl_#29,2,2027", "bl_#22,7,27"],
      "a unit with a rank, a label, a percent or no digits": [ab("blugorum grogel"), ab("blazurom g_3"), ab("blamalom g#13"), ab("blazurom g+30%"), ab("blazurom g+")],
      "part of a day, a range, and an amount too big": [ab("blazurom g+1.5"), ab("blugorum w+-1 g+3"), ab("blovuvam g+1e6")],
      "a time with more said of it": [ab("blugorum gragel gonumul"), ab("blugorum grabal gradol"), ab("blomurol grogel"), ab("blomurolx")],
    };
    for (const [name, times] of Object.entries(none))
      for (const time of times) {
        const read = readPlanText(ab(`yol vabahom harum ${time}.`), tables);
        assert.deepEqual("refusals" in read && read.refusals.map((r) => r.rule), ["deadline"], `${name}: ${time}`);
      }
  });

  it("a wait says nothing that nobody would read, and the refusal names it", () => {
    const beside = {
      [ab("yol vabahom harum bl_#22,7 h_15,30.", "yol vabahom harum")]: "h_15,30",
      [ab("yol vabahom harum bl_#22,7 harum bl_15,30.", "yol vabahom harum", "harum")]: ab("harum bl_15,30", "harum"),
      [ab("yol vabahom harum blazurom grabal huvahum bl_#22,7 huvahum bl_#23,7.", "yol vabahom harum blazurom grabal huvahum", "huvahum")]: ab("huvahum bl_#23,7", "huvahum"),
      [ab("yol dalazun vabahom harum blazurom grabal.")]: ab("dalazun"),
    };
    for (const [text, word] of Object.entries(beside)) {
      const read = readPlanText(text, tables);
      assert.deepEqual("refusals" in read && read.refusals.map((r) => r.why), [`${PLAN_RULES.beyond} (${word})`], text);
    }
  });

  it("names the sentence by its own id and in words", () => {
    const read = readPlanGloss("y-command | v-stop . y-command | d-←tag.O | v-find", tables, "p");
    assert.ok("refusals" in read);
    assert.equal(read.refusals[0]!.sentence, "p:1.0");
    assert.match(refusalText(read.refusals[0]!), /^sentence 2: it recalls a tag/);
  });

  it("keeps the grammar's reason for a text that is no Ageben", () => assert.ok("why" in readPlanGloss("y-command | v-nosuchword", tables)));

  it("refuses a tag that only the talk before the plan gave", () => {
    const text = (gloss: string): string => (spellGloss(gloss, tables) as { text: string }).text;
    const [before, said] = [text("[z-dog | z-tag.O] | v-walk"), text("y-command | [d-door | d-tag.O] | v-find . y-command | d-←tag.O | v-open")];
    const own = said.slice(said.indexOf(".") + 1).trim();
    const log = buildLog([{ speaker: "a", at: 0, text: before }, { speaker: "a", at: 1, text: own }], tables);
    const read = readPlan(log.entries[1]!.readings, tables);
    assert.deepEqual("refusals" in read && read.refusals.map((r) => r.rule), ["tag"]);
  });
});
