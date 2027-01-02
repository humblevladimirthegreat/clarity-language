/** The fill job (docs/meta/solver-jobs.md, R4c-9 to R4c-13, D10): fill() over the solve-fill fixture, read as solve.test.ts reads one. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { fillAnswerReply } from "./reply.js";
import { fill, type FillOptions, type SolveOptions } from "./solve.js";
import { follows } from "./solve-questions.js";
import type { Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();

/** A solver fixture's Ageben lines by label. */
function fixture(name: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const block of readFileSync(join(here, "fixtures", `solve-${name}.txt`), "utf8").split(/\n\s*\n/)) {
    const lines = block.split("\n").filter((l) => l && !l.startsWith("#"));
    if (lines.length) out.set(lines[0]!.replace(/^@ /, ""), lines[1]!);
  }
  return out;
}

/** A log of the named fixture entries, then any extra lines, in order; reading `i` has id `t:0.i`. */
function log(name: string, labels: string[], extra: string[] = []) {
  const f = fixture(name);
  return buildLog([...labels.map((l) => f.get(l)!), ...extra].map((text, at) => ({ speaker: "a", at, text })), tables);
}

const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };

describe("solve: the fill job (R4c-9 to R4c-13, D10)", () => {
  const filled = async (labels: string[], question: string, options: FillOptions = {}, extra: string[] = []) => {
    const a = await fill(log("fill", labels, extra), q(question), { ...base, ...options });
    return { verdict: a.verdict, terms: a.fillers.map((f) => f.term), because: a.fillers.map((f) => f.because) };
  };

  it("a person filler is spelled by its word, never by its kind", async () => {
    assert.deepEqual((await filled([], ab("yel zar vowurol."), {}, [ab("zuwen vowurol."), ab("zawan vowurol.")])).terms, [[ab("zuwen")], [ab("zawan")]]);
  });

  it("a person word fills once for each one who said it, and the reply names them to the asker (here-there.md#deixis)", async () => {
    const turns = [[ab("azozon"), ab("zuwen vowurol.")], [ab("alazun"), ab("zuwen vowurol.")], [ab("azozon"), ab("zuwen vowurol.")], [ab("ahelan"), ab("zazozon zalazun zal vehohel.")]] as const;
    const said = buildLog(turns.map(([speaker, text], at) => ({ speaker, at, text })), tables);
    const a = await fill(said, readQuestion(said, ab("yel zar vowurol."), tables)[0]!, base);
    assert.deepEqual(a.fillers.map((f) => [f.term, f.because]), [[[ab("zuwen")], ["t:0.0", "t:0.2"]], [[ab("zuwen")], ["t:0.1"]]]);
    const reply = (asker: string) => fillAnswerReply(a, tables, { log: said, asker })?.english;
    assert.deepEqual([reply(ab("azozon")), reply(ab("alazun")), reply(ab("ahelan"))], [ab("you and Alazun.", "Alazun"), ab("Azozon and you.", "Azozon"), ab("Azozon and Alazun.", "Azozon", "Alazun")]);
  });

  it("an open blank lists every filler, each with its reading; none is unknown, or nobody under closedWorld", async () => {
    assert.deepEqual(await filled(["f1", "f2"], ab("yel zar vowurol.")), { verdict: "filled", terms: [[ab("zazozon")], [ab("zalazun")]], because: [["t:0.0"], ["t:0.1"]] });
    assert.equal((await filled(["f1"], ab("yel zar vezuvel."))).verdict, "unknown");
    const closed = await fill(log("fill", ["f1"]), q(ab("yel zar vezuvel.")), { ...base, closedWorld: true });
    assert.deepEqual([closed.verdict, closed.switches], ["nobody", ["closedWorld"]]);
  });

  it(ab("a listed blank fills only from its items; zarx and membership list every member", "zarx"), async () => {
    assert.deepEqual((await filled(["f1", "f2"], ab("yel zalazun zahelan zar vowurol."))).terms, [[ab("zalazun")]]);
    assert.deepEqual((await filled(["f6"], ab("yel zar vowurol."))).terms, [[ab("zazozon")], [ab("zalazun")]]);
    assert.deepEqual(await filled(["f6"], ab("yel zarx vowurol.")), { verdict: "filled", terms: [[ab("zazozon")], [ab("zalazun")]], because: [["t:0.0"], ["t:0.0"]] });
  });

  it("fill-all gives tuples in the blanks' order", async () => {
    const a = await fill(log("fill", ["f7", "f8"]), q(ab("yel zar dar vayebel.")), base);
    assert.deepEqual([a.verdict, a.fillers.map((f) => [f.at, f.term])], ["filled", [[["z", "d"], [ab("zazozon"), ab("dodozel")]], [["z", "d"], [ab("zalazun"), ab("dogozel")]]]]);
  });

  it("fillers ask cannot reach: a closed universal to its instance, a met hinge", async () => {
    assert.deepEqual(await filled(["f3", "f4"], ab("yel zar vezuvel.")), { verdict: "filled", terms: [[ab("zazozon")]], because: [["t:0.0", "t:0.1"]] });
    assert.deepEqual(await filled(["f1", "f5"], ab("yel zar vehohel.")), { verdict: "filled", terms: [[ab("zalazun")]], because: [["t:0.0", "t:0.1"]] });
  });

  it("…er asks whether any binding exists: yes with its readings, else unknown, no under closedWorld", async () => {
    const yes = await fill(log("fill", ["f1"]), q(ab("yel zer vowurol.")), base);
    assert.deepEqual([yes.verdict, yes.fillers, yes.because], ["yes", [], ["t:0.0"]]);
    assert.equal((await filled(["f1"], ab("yel zer vezuvel."))).verdict, "unknown");
    assert.equal((await filled(["f1"], ab("yel zer vezuvel."), { closedWorld: true })).verdict, "no");
    // R4c-11 on a predicate blank: ger asks whether it is like anything, existence over isa.
    const like = await fill(log("fill", ["f4"]), q(ab("yel ger zazozon.")), base);
    assert.deepEqual([like.verdict, like.fillers, like.because], ["yes", [], ["t:0.0"]]);
    assert.equal((await filled(["f1"], ab("yel ger zazozon."))).verdict, "unknown");
    assert.equal((await filled(["f1"], ab("yel ger zazozon."), { closedWorld: true })).verdict, "no");
  });

  it("someone nobody names answers …er, and no who", async () => {
    const asked = async (said: string, question: string) => (await fill(log("fill", [], [said]), q(question), base)).verdict;
    for (const someone of [ab("zar"), ab("zor"), ab("zer"), ab("zexar blohahal"), ab("zexer blohahal")]) {
      assert.equal(await asked(ab(`${someone} vezuvel.`), ab("yel zer vezuvel.")), "yes", someone);
      assert.equal(await asked(ab(`${someone} vezuvel.`), ab("yel zar vezuvel.")), "unknown", someone);
    }
    for (const nobody of [ab("zal"), ab("zexal blohahal")]) assert.equal(await asked(ab(`${nobody} vezuvel.`), ab("yel zer vezuvel.")), "unknown", nobody);
  });

  it("cautious by default; possible fills from some world", async () => {
    assert.equal((await filled(["f10"], ab("yel zar vudurul."))).verdict, "unknown");
    assert.deepEqual((await filled(["f10"], ab("yel zar vudurul."), { possible: true })).terms, [[ab("zalazun")]]);
  });

  it(ab("gar asks what kind, from isa only (R4c-12)", "gar"), async () => {
    assert.deepEqual(await filled(["f4"], ab("yel gar zazozon.")), { verdict: "filled", terms: [[ab("gogozel")]], because: [["t:0.0"]] });
    assert.equal((await filled(["f1"], ab("yel gar zazozon."))).verdict, "unknown");
  });

  it("a blank's own adjective holds of the filler, by the claim that fills it or by another one (interpreter.md#matching)", async () => {
    const who = async (extra: string[], question: string) => {
      const { verdict, fillers } = await fill(log("fill", [], extra), q(question), base);
      return { verdict, terms: fillers?.map((x) => x.term[0]) ?? [] };
    };
    const said = [ab("zalazun gwuzarul."), ab("zalazun vowurol."), ab("zazozon vowurol."), ab("zahelan gwuzarul gul."), ab("zahelan vowurol.")];
    assert.deepEqual(await who(said, ab("yel zar gwuzarul.")), { verdict: "filled", terms: [ab("zalazun")] });
    // *Which distributor walks?*: one claim says who walks, another who is one.
    assert.deepEqual(await who(said, ab("yel zar gwuzarul vowurol.")), { verdict: "filled", terms: [ab("zalazun")] });
    assert.deepEqual(await who(said.slice(2), ab("yel zar gwuzarul vowurol.")), { verdict: "unknown", terms: [] });
  });

  it("*who walks?* asked with a role compound names whoever does it (role-parts.md#reach)", async () => {
    const who = async (said: string[], question: string) => {
      const a = await fill(buildLog(said.map((text, at) => ({ speaker: "a", at, text })), tables), q(question), base);
      return [a.verdict, ...a.fillers.flatMap((f) => f.term), ...a.left];
    };
    const said = [ab("zalazun vowurol."), ab("zahelan gwuzowurol."), ab("zazozon vowurol vul."), ab("balazun gwuzowurol gul.")];
    assert.deepEqual(await who(said, ab("yel zar gwuzowurol.")), ["filled", ab("zalazun"), ab("zahelan")]);
    assert.deepEqual(await who(said.slice(2), ab("yel zar gwuzowurol.")), ["unknown"]);
    assert.deepEqual(await who([...said, ab("zalazun vezuvel.")], ab("yel zar gwuzowurol vezuvel.")), ["filled", ab("zalazun")]);
    assert.deepEqual(await who([ab("zazozon balazun vezuyol.")], ab("yel zar gwubezuyol.")), ["filled", ab("balazun")]);
    assert.deepEqual(await who([ab("zavonalx vagebelx.")], ab("yel zar gwuzagebel.")), ["unknown"]);
  });

  it("*who sees the big dog?* names someone once the dog is said to be big", async () => {
    const who = async (said: string[], question: string) => {
      const l = buildLog(said.map((text, at) => ({ speaker: "a", at, text })), tables);
      const a = await fill(l, readQuestion(l, question, tables)[0]!, base);
      return [a.verdict, ...a.fillers.flatMap((f) => f.term), ...a.because];
    };
    const asked = ab("yel zar dodozer gelazem vayebel.");
    assert.deepEqual(await who([ab("zodozel vowurol."), ab("zalazun dodozer vayebel."), ab("zodozer gelazem.")], asked), ["filled", ab("zalazun"), "t:0.1", "t:0.2"]);
    assert.deepEqual(await who([ab("zodozel gelazem vowurol."), ab("zalazun dodozer vayebel.")], asked), ["filled", ab("zalazun"), "t:0.0", "t:0.1"]);
    assert.deepEqual(await who([ab("zodozel vowurol."), ab("zalazun dodozer vayebel.")], asked), ["unknown"]);
    assert.deepEqual(await who([ab("zodozel vowurol."), ab("zalazun dodozer vayebel."), ab("zodozer gelazem gul.")], asked), ["unknown"]);
    assert.deepEqual(await who([ab("zalazun gadamul."), ab("zahelan dalazun vayebel.")], ab("yel zar dalazun gadamul vayebel.")), ["filled", ab("zahelan"), "t:0.0", "t:0.1"]);
  });

  it("a pointer back at the blank fits only whoever fills it (pronouns.md#themself)", async () => {
    const who = async (extra: string[], question: string) => (await filled([], question, {}, extra)).terms.map((t) => t.join(" "));
    const self = ab("yel zar dwuzor vayebel.");
    assert.deepEqual(await who([ab("zazozon dwuzor vayebel.")], self), [ab("zazozon")]);
    assert.deepEqual(await who([ab("zazozon dazozon vayebel."), ab("zuwen dwuzor vayebel.")], self), [ab("zazozon"), ab("zuwen")]);
    assert.deepEqual(await who([ab("zazozon dalazun vayebel."), ab("zodozel dodozel vayebel.")], self), []);
    assert.deepEqual(await who([ab("zazozon dalazun vayebel."), ab("zahelan dwuzor vayebel.")], self), [ab("zahelan")]);
    assert.deepEqual(await who([ab("zodozel dwuzor vayebel.")], self), [ab("zodozel")]);
    assert.equal((await filled([], ab("yel zer dwuzor vayebel."), {}, [ab("zazozon dalazun vayebel.")])).verdict, "unknown");
    assert.equal((await filled([], ab("yel zer dwuzor vayebel."), {}, [ab("zazozon dwuzor vayebel.")])).verdict, "yes");
    // The pointer in another role, of a listed blank, and beside a second blank.
    assert.deepEqual(await who([ab("zazozon vezuyol bwuzor."), ab("zalazun vezuyol bahelan.")], ab("yel zar vezuyol bwuzor.")), [ab("zazozon")]);
    assert.deepEqual(await who([ab("zazozon dwuzor vayebel."), ab("zahelan dwuzor vayebel.")], ab("yel zalazun zahelan zar dwuzor vayebel.")), [ab("zahelan")]);
    assert.deepEqual(await who([ab("zazozon dwuzor bahelan vezuyol."), ab("zalazun dahelan bahelan vezuyol.")], ab("yel zar dwuzor bar vezuyol.")), [ab("zazozon bahelan")]);
    // Whoever knows who sees whom may not know who sees themself.
    const knows = async (said: string, asked: string) => (await follows(log("fill", [], [ab(`zazozon vanam derl ${said}`)]), q(ab(`yel zazozon vanam derl ${asked}`)), base)).verdict;
    assert.deepEqual([await knows(ab("zar dwuzor vayebel."), ab("zar dwuzor vayebel.")), await knows(ab("zar dar vayebel."), ab("zar dwuzor vayebel.")), await knows(ab("zar dwuzor vayebel."), ab("zar dar vayebel."))], ["yes", "unknown", "unknown"]);
  });

  it("one of two with a word of the whole list fills *who?* only once the other is not so (list-structure.md#a-word-for-the-whole-list)", async () => {
    const who = async (...said: string[]) => (await filled([], ab("yel zar gadamul."), {}, said)).terms.map((t) => t.join(" "));
    assert.deepEqual(await who(ab("zalazun zazozon zael gadamul.")), []);
    assert.deepEqual(await who(ab("zalazun zazozon zael gadamul."), ab("zalazun gadamul gul.")), [ab("zazozon")]);
    assert.deepEqual(await who(ab("zalazun zazozon zel gadamul."), ab("zalazun gadamul.")), [ab("zalazun")]);
  });

  it("why binds a cause's condition, never a met if (R4c-13)", async () => {
    const why = await fill(log("fill", ["f9"]), q(ab("yel thahum blar zazozon vowurol.")), base);
    assert.deepEqual([why.verdict, why.fillers], ["filled", [{ at: ["bl"], term: [ab("zalazun vezuvel")], because: ["t:0.0"] }]]);
    assert.equal((await filled(["f1", "f5"], ab("yel thahum blar zalazun vehohel."))).verdict, "unknown");
  });

  it("a denied question takes whoever a denial is of, and in a closed world whoever nothing says it of (joins.md#negation-u)", async () => {
    const cases: [said: string[], question: string, fillers: string[], closed?: true][] = [
      [[ab("zazozon vowurol vul."), ab("zalazun vowurol.")], ab("yel zar vowurol vul."), [ab("zazozon")]],
      [[ab("zazozon vowurol vul."), ab("zalazun vowurol.")], ab("yel zar vowurol."), [ab("zalazun")]],
      [[ab("zazozon zul vowurol.")], ab("yel zar vowurol vul."), [ab("zazozon")]],
      // Nobody, only Azozon, and a list nobody else is on; of someone nothing was said of, nothing follows.
      [[ab("zalazun gadamul."), ab("zal vowurol.")], ab("yel zar vowurol vul."), [ab("zalazun")]],
      [[ab("zalazun gadamul."), ab("zazozon zal vowurol.")], ab("yel zar vowurol vul."), [ab("zalazun")]],
      [[ab("zalazun gadamul."), ab("zazozon zahelan zal vowurol.")], ab("yel zar vowurol vul."), [ab("zalazun")]],
      [[ab("zalazun gadamul."), ab("zual vowurol vul.")], ab("yel zar vowurol vul."), [ab("zalazun")]],
      [[ab("zalazun gadamul."), ab("zual vowurol.")], ab("yel zar vowurol vul."), []],
      [[ab("zalazun gadamul."), ab("zazozon vowurol.")], ab("yel zar vowurol vul."), []],
      // Who doesn't walk doesn't walk hastily, and not the other way round.
      [[ab("zazozon vowurol vul.")], ab("yel zar hadurom vowurol vul."), [ab("zazozon")]],
      [[ab("zazozon hadurom vowurol vul.")], ab("yel zar vowurol vul."), []],
      [[ab("zalazun gwuzarul vowurol vul."), ab("zahelan vowurol vul.")], ab("yel zar gwuzarul vowurol vul."), [ab("zalazun")]],
      [[ab("zazozon dwuzor vayebel vul."), ab("zahelan dalazun vayebel vul.")], ab("yel zar dwuzor vayebel vul."), [ab("zazozon")]],
      [[ab("zazozon dalazun vayebel vul.")], ab("yel zar dar vayebel vul."), [ab("zazozon dalazun")]],
      [[ab("zalazun gadamul."), ab("zazozon hadurom vowurol.")], ab("yel zar vowurol vul."), [ab("zalazun")], true],
      [[ab("zalazun dazozon vayebel.")], ab("yel zalazun dar vayebel vul."), [ab("zalazun")], true],
      [[ab("zalazun vowurol.")], ab("yel zar vowurol vul."), [], true],
    ];
    for (const [said, question, fillers, closedWorld] of cases) {
      const a = await filled([], question, { closedWorld: !!closedWorld }, said);
      assert.deepEqual([a.verdict, a.terms.map((t) => t.join(" "))], [fillers.length ? "filled" : closedWorld ? "nobody" : "unknown", fillers], [...said, question].join(" "));
    }
    // No dog walks, whether or not there is a dog.
    assert.equal((await filled([], ab("yel zer vowurol vul."), {}, [ab("zodozel zul vowurol.")])).verdict, "unknown");
    assert.equal((await filled([], ab("yel zer vowurol vul."), {}, [ab("zodozel gadamul."), ab("zodozer vowurol vul.")])).verdict, "yes");
  });

  it("a why filler says that its reason is denied, and closes its lists (fill-ask-jobs.md#why)", async () => {
    const why = async (said: string, question: string) => (await filled([], question, {}, [said])).terms.map((t) => t.join(" "));
    const sits = ab("yel thahum blar zahelan vehohel.");
    assert.deepEqual(await why(ab("zahelan vehohel thahum blarl zazozon vowurol vul."), sits), [ab("zazozon vowurol vul")]);
    assert.deepEqual(await why(ab("zahelan vehohel thahum blarl zazozon vowurol."), sits), [ab("zazozon vowurol")]);
    assert.deepEqual(await why(ab("zahelan vehohel thahum blarl zazozon gadamul gul."), sits), [ab("zazozon gadamul gul")]);
    assert.deepEqual(await why(ab("zahelan vehohel thahum blarl zazozon zalazun zal vowurol."), sits), [ab("zazozon zalazun zal vowurol")]);
    assert.deepEqual(await why(ab("zahelan vehohel thahum blarl zazozon vowurol xal zalazun vozuyel."), sits), [ab("zazozon vowurol xal zalazun vozuyel")]);
    for (const no of [ab("zazozon zalazun zal vowurol vul"), ab("zazozon zalazun zul vowurol"), ab("zazozon vowurol vozuyel vul")]) assert.deepEqual(await why(ab(`zahelan vehohel thahum blarl ${no}.`), sits), [no]);
    assert.deepEqual(await why(ab("zahelan vehohel thahum blarl zazozon vowurol xal zalazun vozuyel vul."), sits), [ab("zazozon vowurol xal zalazun vozuyel vul")]);
    assert.deepEqual(await why(ab("zahelan vehohel vul thahum blarl zazozon vowurol vul."), ab("yel thahum blar zahelan vehohel vul.")), [ab("zazozon vowurol vul")]);
    assert.deepEqual(await why(ab("zahelan vehohel vul thahum blarl zazozon vowurol vul."), sits), []);
  });

  it("follows and couldBe still answer a fill question beyond; a blank no fill row reads is beyond", async () => {
    assert.equal((await follows(log("fill", ["f1"]), q(ab("yel zar vowurol.")), base)).verdict, "beyond");
    assert.equal((await filled(["f1"], ab("yel zur vowurol."))).verdict, "beyond");
    assert.equal((await filled(["f1"], ab("yel zazozon zar vowurol."))).verdict, "beyond");
    // R4c decision 7 and R4c-13: …ur, a blank beside why, and other condition words with blar wait for their rows.
    assert.equal((await filled(["f4"], ab("yel gur zazozon."))).verdict, "beyond");
    assert.equal((await filled(["f9"], ab("yel thahum blar zar vowurol."))).verdict, "beyond");
    assert.equal((await filled(["f9"], ab("yel thovam blar zazozon vowurol."))).verdict, "beyond");
    assert.equal((await filled(["f1"], ab("yel el blar zazozon vowurol."))).verdict, "beyond");
    assert.equal((await filled(["f1"], ab("yel hewem blar zazozon vowurol."))).verdict, "beyond");
  });
});
