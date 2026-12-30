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
    assert.deepEqual((await filled([], "yel zar vowurol.", {}, ["zuwen vowurol.", "zawan vowurol."])).terms, [["zuwen"], ["zawan"]]);
  });

  it("a person word fills once for each one who said it, and the reply names them to the asker (here-there.md#deixis)", async () => {
    const turns = [["azozon", "zuwen vowurol."], ["alazun", "zuwen vowurol."], ["azozon", "zuwen vowurol."], ["ahelan", "zazozon zalazun zal vehohel."]] as const;
    const said = buildLog(turns.map(([speaker, text], at) => ({ speaker, at, text })), tables);
    const a = await fill(said, readQuestion(said, "yel zar vowurol.", tables)[0]!, base);
    assert.deepEqual(a.fillers.map((f) => [f.term, f.because]), [[["zuwen"], ["t:0.0", "t:0.2"]], [["zuwen"], ["t:0.1"]]]);
    const reply = (asker: string) => fillAnswerReply(a, tables, { log: said, asker })?.english;
    assert.deepEqual([reply("azozon"), reply("alazun"), reply("ahelan")], ["you and Alazun.", "Azozon and you.", "Azozon and Alazun."]);
  });

  it("an open blank lists every filler, each with its reading; none is unknown, or nobody under closedWorld", async () => {
    assert.deepEqual(await filled(["f1", "f2"], "yel zar vowurol."), { verdict: "filled", terms: [["zazozon"], ["zalazun"]], because: [["t:0.0"], ["t:0.1"]] });
    assert.equal((await filled(["f1"], "yel zar vezuvel.")).verdict, "unknown");
    const closed = await fill(log("fill", ["f1"]), q("yel zar vezuvel."), { ...base, closedWorld: true });
    assert.deepEqual([closed.verdict, closed.switches], ["nobody", ["closedWorld"]]);
  });

  it("a listed blank fills only from its items; zarx and membership list every member", async () => {
    assert.deepEqual((await filled(["f1", "f2"], "yel zalazun zahelan zar vowurol.")).terms, [["zalazun"]]);
    assert.deepEqual((await filled(["f6"], "yel zar vowurol.")).terms, [["zazozon"], ["zalazun"]]);
    assert.deepEqual(await filled(["f6"], "yel zarx vowurol."), { verdict: "filled", terms: [["zazozon"], ["zalazun"]], because: [["t:0.0"], ["t:0.0"]] });
  });

  it("fill-all gives tuples in the blanks' order", async () => {
    const a = await fill(log("fill", ["f7", "f8"]), q("yel zar dar vayebel."), base);
    assert.deepEqual([a.verdict, a.fillers.map((f) => [f.at, f.term])], ["filled", [[["z", "d"], ["zazozon", "dodozel"]], [["z", "d"], ["zalazun", "dogozel"]]]]);
  });

  it("fillers ask cannot reach: a closed universal to its instance, a met hinge", async () => {
    assert.deepEqual(await filled(["f3", "f4"], "yel zar vezuvel."), { verdict: "filled", terms: [["zazozon"]], because: [["t:0.0", "t:0.1"]] });
    assert.deepEqual(await filled(["f1", "f5"], "yel zar vehohel."), { verdict: "filled", terms: [["zalazun"]], because: [["t:0.0", "t:0.1"]] });
  });

  it("…er asks whether any binding exists: yes with its readings, else unknown, no under closedWorld", async () => {
    const yes = await fill(log("fill", ["f1"]), q("yel zer vowurol."), base);
    assert.deepEqual([yes.verdict, yes.fillers, yes.because], ["yes", [], ["t:0.0"]]);
    assert.equal((await filled(["f1"], "yel zer vezuvel.")).verdict, "unknown");
    assert.equal((await filled(["f1"], "yel zer vezuvel.", { closedWorld: true })).verdict, "no");
    // R4c-11 on a predicate blank: ger asks whether it is like anything, existence over isa.
    const like = await fill(log("fill", ["f4"]), q("yel ger zazozon."), base);
    assert.deepEqual([like.verdict, like.fillers, like.because], ["yes", [], ["t:0.0"]]);
    assert.equal((await filled(["f1"], "yel ger zazozon.")).verdict, "unknown");
    assert.equal((await filled(["f1"], "yel ger zazozon.", { closedWorld: true })).verdict, "no");
  });

  it("someone nobody names answers …er, and no who", async () => {
    const asked = async (said: string, question: string) => (await fill(log("fill", [], [said]), q(question), base)).verdict;
    for (const someone of ["zar", "zor", "zer", "zexar blohahal", "zexer blohahal"]) {
      assert.equal(await asked(`${someone} vezuvel.`, "yel zer vezuvel."), "yes", someone);
      assert.equal(await asked(`${someone} vezuvel.`, "yel zar vezuvel."), "unknown", someone);
    }
    for (const nobody of ["zal", "zexal blohahal"]) assert.equal(await asked(`${nobody} vezuvel.`, "yel zer vezuvel."), "unknown", nobody);
  });

  it("cautious by default; possible fills from some world", async () => {
    assert.equal((await filled(["f10"], "yel zar vudurul.")).verdict, "unknown");
    assert.deepEqual((await filled(["f10"], "yel zar vudurul.", { possible: true })).terms, [["zalazun"]]);
  });

  it("gar asks what kind, from isa only (R4c-12)", async () => {
    assert.deepEqual(await filled(["f4"], "yel gar zazozon."), { verdict: "filled", terms: [["gogozel"]], because: [["t:0.0"]] });
    assert.equal((await filled(["f1"], "yel gar zazozon.")).verdict, "unknown");
  });

  it("a blank's own adjective holds of the filler, by the claim that fills it or by another one (interpreter.md#matching)", async () => {
    const who = async (extra: string[], question: string) => {
      const { verdict, fillers } = await fill(log("fill", [], extra), q(question), base);
      return { verdict, terms: fillers?.map((x) => x.term[0]) ?? [] };
    };
    const said = ["zalazun gwuzarul.", "zalazun vowurol.", "zazozon vowurol.", "zahelan gwuzarul gul.", "zahelan vowurol."];
    assert.deepEqual(await who(said, "yel zar gwuzarul."), { verdict: "filled", terms: ["zalazun"] });
    // *Which distributor walks?*: one claim says who walks, another who is one.
    assert.deepEqual(await who(said, "yel zar gwuzarul vowurol."), { verdict: "filled", terms: ["zalazun"] });
    assert.deepEqual(await who(said.slice(2), "yel zar gwuzarul vowurol."), { verdict: "unknown", terms: [] });
  });

  it("*who walks?* asked with a role compound names whoever does it (role-parts.md#reach)", async () => {
    const who = async (said: string[], question: string) => {
      const a = await fill(buildLog(said.map((text, at) => ({ speaker: "a", at, text })), tables), q(question), base);
      return [a.verdict, ...a.fillers.flatMap((f) => f.term), ...a.left];
    };
    const said = ["zalazun vowurol.", "zahelan gwuzowurol.", "zazozon vowurol vul.", "balazun gwuzowurol gul."];
    assert.deepEqual(await who(said, "yel zar gwuzowurol."), ["filled", "zalazun", "zahelan"]);
    assert.deepEqual(await who(said.slice(2), "yel zar gwuzowurol."), ["unknown"]);
    assert.deepEqual(await who([...said, "zalazun vezuvel."], "yel zar gwuzowurol vezuvel."), ["filled", "zalazun"]);
    assert.deepEqual(await who(["zazozon balazun vezuyol."], "yel zar gwubezuyol."), ["filled", "balazun"]);
    assert.deepEqual(await who(["zavonalx vagebelx."], "yel zar gwuzagebel."), ["unknown"]);
  });

  it("*who sees the big dog?* names someone once the dog is said to be big", async () => {
    const who = async (said: string[], question: string) => {
      const l = buildLog(said.map((text, at) => ({ speaker: "a", at, text })), tables);
      const a = await fill(l, readQuestion(l, question, tables)[0]!, base);
      return [a.verdict, ...a.fillers.flatMap((f) => f.term), ...a.because];
    };
    const asked = "yel zar dodozer gelazem vayebel.";
    assert.deepEqual(await who(["zodozel vowurol.", "zalazun dodozer vayebel.", "zodozer gelazem."], asked), ["filled", "zalazun", "t:0.1", "t:0.2"]);
    assert.deepEqual(await who(["zodozel gelazem vowurol.", "zalazun dodozer vayebel."], asked), ["filled", "zalazun", "t:0.0", "t:0.1"]);
    assert.deepEqual(await who(["zodozel vowurol.", "zalazun dodozer vayebel."], asked), ["unknown"]);
    assert.deepEqual(await who(["zodozel vowurol.", "zalazun dodozer vayebel.", "zodozer gelazem gul."], asked), ["unknown"]);
    assert.deepEqual(await who(["zalazun gadamul.", "zahelan dalazun vayebel."], "yel zar dalazun gadamul vayebel."), ["filled", "zahelan", "t:0.0", "t:0.1"]);
  });

  it("a pointer back at the blank fits only whoever fills it (pronouns.md#themself)", async () => {
    const who = async (extra: string[], question: string) => (await filled([], question, {}, extra)).terms.map((t) => t.join(" "));
    const self = "yel zar dwuzor vayebel.";
    assert.deepEqual(await who(["zazozon dwuzor vayebel."], self), ["zazozon"]);
    assert.deepEqual(await who(["zazozon dazozon vayebel.", "zuwen dwuzor vayebel."], self), ["zazozon", "zuwen"]);
    assert.deepEqual(await who(["zazozon dalazun vayebel.", "zodozel dodozel vayebel."], self), []);
    assert.deepEqual(await who(["zazozon dalazun vayebel.", "zahelan dwuzor vayebel."], self), ["zahelan"]);
    assert.deepEqual(await who(["zodozel dwuzor vayebel."], self), ["zodozel"]);
    assert.equal((await filled([], "yel zer dwuzor vayebel.", {}, ["zazozon dalazun vayebel."])).verdict, "unknown");
    assert.equal((await filled([], "yel zer dwuzor vayebel.", {}, ["zazozon dwuzor vayebel."])).verdict, "yes");
    // The pointer in another role, of a listed blank, and beside a second blank.
    assert.deepEqual(await who(["zazozon vezuyol bwuzor.", "zalazun vezuyol bahelan."], "yel zar vezuyol bwuzor."), ["zazozon"]);
    assert.deepEqual(await who(["zazozon dwuzor vayebel.", "zahelan dwuzor vayebel."], "yel zalazun zahelan zar dwuzor vayebel."), ["zahelan"]);
    assert.deepEqual(await who(["zazozon dwuzor bahelan vezuyol.", "zalazun dahelan bahelan vezuyol."], "yel zar dwuzor bar vezuyol."), ["zazozon bahelan"]);
    // Whoever knows who sees whom may not know who sees themself.
    const knows = async (said: string, asked: string) => (await follows(log("fill", [], [`zazozon vanam derl ${said}`]), q(`yel zazozon vanam derl ${asked}`), base)).verdict;
    assert.deepEqual([await knows("zar dwuzor vayebel.", "zar dwuzor vayebel."), await knows("zar dar vayebel.", "zar dwuzor vayebel."), await knows("zar dwuzor vayebel.", "zar dar vayebel.")], ["yes", "unknown", "unknown"]);
  });

  it("why binds a cause's condition, never a met if (R4c-13)", async () => {
    const why = await fill(log("fill", ["f9"]), q("yel thahum blar zazozon vowurol."), base);
    assert.deepEqual([why.verdict, why.fillers], ["filled", [{ at: ["bl"], term: ["zalazun vezuvel"], because: ["t:0.0"] }]]);
    assert.equal((await filled(["f1", "f5"], "yel thahum blar zalazun vehohel.")).verdict, "unknown");
  });

  it("follows and couldBe still answer a fill question beyond; a blank no fill row reads is beyond", async () => {
    assert.equal((await follows(log("fill", ["f1"]), q("yel zar vowurol."), base)).verdict, "beyond");
    assert.equal((await filled(["f1"], "yel zur vowurol.")).verdict, "beyond");
    assert.equal((await filled(["f1"], "yel zazozon zar vowurol.")).verdict, "beyond");
    // R4c decision 7 and R4c-13: …ur, a blank beside why, and other condition words with blar wait for their rows.
    assert.equal((await filled(["f4"], "yel gur zazozon.")).verdict, "beyond");
    assert.equal((await filled(["f9"], "yel thahum blar zar vowurol.")).verdict, "beyond");
    assert.equal((await filled(["f9"], "yel thovam blar zazozon vowurol.")).verdict, "beyond");
    assert.equal((await filled(["f1"], "yel el blar zazozon vowurol.")).verdict, "beyond");
    assert.equal((await filled(["f1"], "yel hewem blar zazozon vowurol.")).verdict, "beyond");
  });
});
