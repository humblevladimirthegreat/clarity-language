import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
/** The place hook, as a program holds it. */
const el = onEnding("e", ENDING.concrete);
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
/** The program's `holds` rules of the reading `t:0.<at>`: each head and body as written. */
const rules = (program: string, at: number) => [...program.matchAll(new RegExp(`^holds\\((.*)\\) :- (.*), on\\("t:0\\.${at}"\\)\\.$`, "gm"))].map((m) => `${m[1]} :- ${m[2]}`);
/** The left-out keys of a translation. */
const left = (...texts: string[]) => tr(...texts).left.map((l) => `${l.reason} ${l.key ?? l.construction}`);

describe(ab("translate: a closed `zual` bounded by a hook's landmark (row 92, hooked-joins.md#hooked-joins)"), () => {
  it("covers the members in the hook's relation to a written landmark, `B[X]` written as the verbless place claim is", async () => {
    assert.deepEqual(rules(tr(ab("zexual blohahal vezuvel.")).program, 0), [`ezuve(z(X)) :- holds(be(z(X),w(dt("hookJob:extraNoun","${el}",ohaha,w))))`]);
    assert.equal(await ask([ab("zalazun el bluzahal."), ab("zexual bluzahal vezuvel.")], ab("zalazun vezuvel.")), "yes");
    assert.equal(await ask([ab("zalazun el bluzahal."), ab("zexual blohahal vezuvel.")], ab("zalazun vezuvel.")), "unknown");
    assert.equal(await ask([ab("zalazun em blohahal."), ab("zemxual blohahal vezuvel.")], ab("zalazun vezuvel.")), "yes");
    assert.equal(await ask([ab("zalazun el bluzahal."), ab("zexual bluzahal vezuvel vul.")], ab("zalazun vezuvel.")), "no");
  });

  it(ab("a point-back hook takes the latest landmark in play, its relation on `-l` (hooked-joins.md#hooked-joins-point-back)", "-l"), async () => {
    const story = [ab("zazozon vehohel el blohahal."), ab("zalazun vehohel el bluzahal."), ab("zerxual vezuvel.")];
    const t = tr(...story);
    assert.deepEqual(t.left, []);
    assert.deepEqual(rules(t.program, 2), [`ezuve(z(X)) :- holds(be(z(X),w(dt("hookJob:extraNoun","${el}",uzaha,w))))`]);
    // Alazun sits at the school, so she is one of the ones there, and Azozon, at the house, is not.
    assert.equal(await ask(story, ab("zalazun vezuvel.")), "yes");
    assert.equal(await ask(story, ab("zazozon vezuvel.")), "unknown");
    const placed = [ab("zazozon el blohahal."), ab("zalazun el bluzahal."), ab("zerxual vezuvel.")];
    assert.equal(await ask(placed, ab("zalazun vezuvel.")), "yes");
    assert.equal(await ask(placed, ab("zazozon vezuvel.")), "unknown");
    assert.equal(await ask([ab("zazozon al blohahal."), ab("zarxual vezuvel.")], ab("zazozon vezuvel.")), "yes");
  });

  it("whoever does something at the place is there (in-clause-hooks.md#hook-resume)", async () => {
    const at = async (said: string, asked: string = ab("zalazun vowurol.")) => ask([ab("zexual blohahal vowurol."), said], asked);
    assert.equal(await at(ab("zazozon vowurol el blohahal. zalazun vozuyel er.")), "yes");
    assert.equal(await at(ab("zalazun zazozon zal huzugom vozuyel el blohahal.")), "yes");
    assert.equal(await at(ab("zazozon abam zalazun vozuyel el blohahal.")), "yes");
    assert.equal(await ask([ab("zexual blohahal vowurol el blohahal."), ab("zalazun vozuyel er.")], ab("zalazun vowurol.")), "yes");
    assert.equal(await ask([ab("zexual blohahal vowurol vul."), ab("zalazun vozuyel el blohahal.")], ab("zalazun vowurol.")), "no");
    // Not one who is elsewhere or near it, nor one whose act there is denied, someone's view, only possible, almost done or at another time.
    for (const said of [ab("zalazun vozuyel el bluzahal."), ab("zalazun vozuyel em blohahal."), ab("zalazun vozuyel vul el blohahal."), ab("zalazun vozuyel el blohahal theyomazahel."), ab("zalazun vozuyexal el blohahal."), ab("zalazun hruwul vozuyel el blohahal."), ab("zalazun hal vozuyel el blohahal."), ab("zalazun h_-1 vozuyel el blohahal.")]) assert.equal(await at(said), "unknown", said);
    // A path's landmark is no place the act is done at, and with no such set the program says nothing of who is there.
    assert.equal(await ask([ab("zuxual blohahal vowurol."), ab("zalazun vozuyel ul blohahal.")], ab("zalazun vowurol.")), "unknown");
    assert.doesNotMatch(tr(ab("zalazun vozuyel el blohahal.")).program, /placed/);
  });

  it("a resumed place is where a list's acts are done, as one said in the sentence is (hooked-joins.md#hooked-joins)", async () => {
    const said = ab("zazozon vowurol el blohahal.");
    for (const list of [ab("vozuyel val"), ab("vozuyel vezuvel val"), ab("vozuyel vezuvel vel")]) {
      assert.equal(await ask([said, ab(`zalazun ${list} er.`)], ab("zalazun vowurol.")), "unknown", list);
      assert.equal(await ask([said, ab(`zalazun ${list} er.`)], ab("zalazun vowurol el blohahal.")), "no", list);
    }
    assert.equal(await ask([said, ab("zalazun vozuyel val er.")], ab("zalazun vozuyel el blohahal.")), "yes");
  });

  it("nobody as far as I know is not nobody, and nobody is (hooked-joins.md#hooked-joins-endings)", async () => {
    assert.equal(await ask([ab("zexam blohahal vowurol.")], ab("zexal blohahal vowurol.")), "unknown");
    assert.equal(await ask([ab("zexam blohahal vowurol.")], ab("zexam blohahal vowurol.")), "yes");
    assert.equal(await ask([ab("zexal blohahal vowurol.")], ab("zexam blohahal vowurol.")), "yes");
  });

  it("someone at the house is someone, and whoever ranks highest there need not rank highest of all (hooked-joins.md#hooked-joins-endings)", async () => {
    assert.equal(await ask([ab("zexar blohahal vezuvel.")], ab("zar vezuvel.")), "yes");
    assert.equal(await ask([ab("zexor blohahal vezuvel.")], ab("zor vezuvel.")), "unknown");
    assert.equal(await ask([ab("zexor blohahal vezuvel.")], ab("zexor blohahal vezuvel.")), "yes");
    // Whatever ranks highest is something, and its join is no part left out.
    assert.equal(await ask([ab("zor vezuvel.")], ab("zar vezuvel.")), "yes");
    assert.equal(await ask([ab("zar vezuvel.")], ab("zor vezuvel.")), "unknown");
    assert.deepEqual(left(ab("zexor blohahal vezuvel."), ab("zor vezuvel.")), []);
  });

  it("any one of those at the house is someone, and not any one at all (hooked-joins.md#hooked-joins-endings)", async () => {
    const there = [ab("zexer blohahal vezuvel.")];
    assert.equal(await ask(there, ab("zer vezuvel.")), "unknown");
    assert.equal(await ask(there, ab("zar vezuvel.")), "yes");
    assert.equal(await ask(there, ab("zexer blohahal vezuvel.")), "yes");
    assert.equal(await ask([ab("zar vezuvel.")], ab("zer vezuvel.")), "unknown");
    assert.deepEqual(left(...there, ab("zer vezuvel.")), []);
  });

  it("an open hooked join, a SHARED kind after the landmark and items before the join have no row yet", () => {
    for (const text of [ab("zexuam blohahal vezuvel."), ab("zexual blohahal gogozel vezuvel.")]) assert.deepEqual(left(text), ["noRow joinSeries:everythingBut"], text);
  });
});
