/** The permissions check (docs/meta/agent-permissions.md): each row of the verdict table, say precedence through it, and the turns it cannot read. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Turn } from "../../interpret/log.js";
import type { SayStanding } from "../../interpret/solve-say.js";
import { warmSolver } from "../../interpret/solve-warm.js";
import { loadDefaultTables } from "../../parse/default-tables.js";
import { checkPermission, verdictFor, type CheckOptions } from "./check.js";
import { type ActionClass, type ToolCall } from "./act.js";
import { ab } from "../../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const write: ToolCall = { action: "write", payload: "src/a.ts", agent: ab("azozon") };
/** The act's words after the agent: the payload and *write*. */
const ACT = ab("d<src/a.ts> varuyol");

/** The folder `src`, as the container of what a rule names. */
const IN_SRC = "bl<src>";

/** Turns by speaker, `at` in order. */
const turns = (...lines: [string, string][]): Turn[] => lines.map(([speaker, text], at) => ({ speaker, at, text }));

/** The check's verdict, basis, test, and each record as `speaker:answer.ending`, by job: `hwuval` is `open.concrete` (a withdrawing record as `speaker:withdrew`). */
async function verdict(log: Turn[], options: Partial<CheckOptions> = {}, call = write) {
  const r = await checkPermission(log, call, { tables, ...options });
  return { verdict: r.verdict, basis: r.basis, test: r.test, records: r.records.map((d) => `${d.speaker}:${d.say ? `${d.say.answer}.${d.say.ending}` : "withdrew"}`), unread: r.unread.map((u) => `${u.at}:${u.outcome}`) };
}

describe("checkPermission: the verdict table", () => {
  it("allowed, required and forbidden", async () => {
    assert.deepEqual(await verdict(turns(["policy", ab(`zazozon ${ACT} hwuval.`)])), { verdict: "allow", basis: "allowed", test: undefined, records: ["policy:open.concrete"], unread: [] });
    assert.deepEqual(await verdict(turns(["policy", ab(`zazozon ${ACT} hwuvol.`)])), { verdict: "allow", basis: "required", test: undefined, records: ["policy:back.concrete"], unread: [] });
    assert.deepEqual(await verdict(turns(["policy", ab(`zazozon ${ACT} hwuvul.`)])), { verdict: "deny", basis: "forbidden", test: undefined, records: ["policy:close.concrete"], unread: [] });
  });
  it("their call is the agent's choice on the rule and person endings, silence on the tacit one", async () => {
    assert.deepEqual(await verdict(turns(["policy", ab(`zazozon ${ACT} hwuvel.`)])), { verdict: "allow", basis: "choice", test: undefined, records: ["policy:front.concrete"], unread: [] });
    assert.deepEqual(await verdict(turns([ab("ahelan"), ab(`yazozon zawan ${ACT} hwuvem.`)])), { verdict: "allow", basis: "choice", test: undefined, records: [ab("ahelan:front.abstract", "ahelan")], unread: [] });
    const tacit = turns(["policy", ab(`zazozon ${ACT} hwuver.`)]);
    assert.deepEqual(await verdict(tacit), { verdict: "deny", basis: "silence", test: undefined, records: ["policy:front.resume"], unread: [] });
    assert.equal((await verdict(tacit, { silence: "ask" })).verdict, "ask");
  });
  it("none and unsettled take the silence setting, deny by default", async () => {
    assert.deepEqual(await verdict([]), { verdict: "deny", basis: "silence", test: undefined, records: [], unread: [] });
    assert.equal((await verdict([], { silence: "ask" })).verdict, "ask");
    const split = turns(["policy", ab(`zazozon ${ACT} hwovol.`)], ["policy", ab(`zazozon ${ACT} hwuvul.`)]);
    assert.deepEqual(await verdict(split, { silence: "ask" }), { verdict: "ask", basis: "silence", test: undefined, records: ["policy:back.concrete", "policy:close.concrete"], unread: [] });
  });
  it("an act the solver cannot ask about denies", () => {
    const beyond: SayStanding = { act: { roles: {}, predicate: [], details: [] }, fitting: [], withdrawn: [], holds: [], verdict: "beyond", readings: [], left: [] };
    assert.deepEqual(verdictFor(beyond, "ask"), { verdict: "deny", basis: "beyond" });
  });
});

describe("checkPermission: which say word holds", () => {
  it("a grant for this act beside a standing grant allows; a ban on this act beats the standing grant", async () => {
    assert.deepEqual((await verdict(turns(["policy", ab(`zazozon ${ACT} hwoval.`)], [ab("ahelan"), ab(`yazozon zawan ${ACT} hwuvam.`)]))).verdict, "allow");
    assert.deepEqual(await verdict(turns(["policy", ab(`zazozon ${ACT} hwoval.`)], [ab("ahelan"), ab(`yazozon zawan ${ACT} hwuvum.`)])), { verdict: "deny", basis: "forbidden", test: "ban", records: [ab("ahelan:close.abstract", "ahelan")], unread: [] });
  });
  it("a ban beats a grant from another source", async () => {
    assert.deepEqual(await verdict(turns(["policy", ab(`zazozon ${ACT} hwuvul.`)], [ab("ahelan"), ab(`yazozon zawan ${ACT} hwuvam.`)])), { verdict: "deny", basis: "forbidden", test: "ban", records: ["policy:close.concrete"], unread: [] });
  });
  it("a later say withdraws the same person's earlier one", async () => {
    assert.deepEqual(await verdict(turns([ab("ahelan"), ab(`yazozon zawan ${ACT} hwuvam.`)], [ab("ahelan"), ab(`zawan ${ACT} hwuvum.`)])), { verdict: "deny", basis: "forbidden", test: "withdrawn", records: [ab("ahelan:close.abstract", "ahelan")], unread: [] });
  });
  it("a tacit grant does not count under a stated ban", async () => {
    assert.deepEqual(await verdict(turns(["policy", ab(`zazozon ${ACT} hwuvul.`)], [ab("ahelan"), ab(`zazozon ${ACT} hwuvar.`)])), { verdict: "deny", basis: "forbidden", test: "stated-over-tacit", records: ["policy:close.concrete"], unread: [] });
  });
});

describe("checkPermission: the act", () => {
  it("each action class is a listed word's verb, the payload an opaque span", async () => {
    const acts: [ActionClass, string][] = [["read", ab("vanalayebel")], ["write", ab("varuyol")], ["run", ab("vebuyoluyugol")], ["send", ab("vobohal")]];
    for (const [action, verb] of acts) assert.equal((await checkPermission([], { ...write, action }, { tables })).act, ab(`zazozon d<src/a.ts> ${verb}.`));
  });
  it("a grant to read a file allows the read call, and one to see it does not", async () => {
    const read: ToolCall = { ...write, action: "read" };
    assert.equal((await verdict(turns(["policy", ab("zazozon d<src/a.ts> vanalayebel hwuval.")]), {}, read)).basis, "allowed");
    assert.equal((await verdict(turns(["policy", ab("zazozon d<src/a.ts> vayebel hwuval.")]), {}, read)).basis, "silence");
  });
  it("a command's kind is its own word: a ban on running every command reaches one the facts name", async () => {
    const log = turns(["policy", ab("zazozon dual guloweludahol vebuyoluyugol hwuvul.")]);
    const ls: ToolCall = { action: "run", payload: "ls", agent: ab("azozon"), kind: "command" };
    assert.equal((await verdict(log, {}, ls)).basis, "forbidden");
    assert.equal((await verdict(log, {}, { ...ls, kind: "file" })).basis, "silence");
  });
  it("the payload matches byte for byte, and one no span can hold denies", async () => {
    const granted = turns(["policy", ab(`zazozon ${ACT} hwuval.`)]);
    for (const payload of ["src/b.ts", "SRC/a.ts"]) assert.equal((await verdict(granted, {}, { ...write, payload })).basis, "silence", payload);
    // A `>` ends the span, and a span does not keep an edge space: neither reads back as the payload.
    for (const payload of ["a>b", "src/a.ts "]) assert.deepEqual(await verdict(granted, {}, { ...write, payload }), { verdict: "deny", basis: "payload", test: undefined, records: [], unread: [] });
  });
  it("a rule that names the file with @ covers the call as one with the plain span does", async () => {
    const file: ToolCall = { ...write, kind: "file", folders: ["src"] };
    // Each rule, or rules, with the span plain and by name; a later say in the other spelling still withdraws the earlier one.
    const rules: [string, string[], string][] = [
      ["a ban after a grant of all", [ab("yazozon varuyol hwuvam."), ab("yazozon varuyol d%<src/a.ts> hwuvum.")], "forbidden"],
      ["a ban", [ab("yazozon varuyol d%<src/a.ts> hwuvum.")], "forbidden"],
      ["a grant", [ab("yazozon varuyol d%<src/a.ts> hwuvam.")], "allowed"],
      ["everything but the file", [ab("zazozon d%<src/a.ts> dual varuyol hwuval.")], "silence"],
      ["everything its folder holds", [ab("zazozon varuyol hwuval."), ab("zazozon dual gwedovonal bl%<src> varuyol hwuvul.", "zazozon dual gwedovonal", "varuyol hwuvul")], "forbidden"],
      ["a grant, then a ban", [ab("zazozon d<src/a.ts> varuyol hwuvam."), ab("zazozon d%<src/a.ts> varuyol hwuvum.")], "forbidden"],
      ["a ban, then a grant", [ab("zazozon d%<src/a.ts> varuyol hwuvum."), ab("zazozon d<src/a.ts> varuyol hwuvam.")], "allowed"],
    ];
    for (const [what, lines, basis] of rules) for (const mark of ["", "@"]) {
      const said = lines.map((line): [string, string] => [ab("ahelan"), line.replace("%", mark)]);
      assert.equal((await verdict(turns(...said), {}, file)).basis, basis, `${what}, ${mark || "plain"}`);
    }
  });
  it("one bearer of a file's name is not the file", async () => {
    assert.equal((await verdict(turns(["policy", ab("zazozon d^@<src/a.ts> varuyol hwuvul.")]))).basis, "silence");
  });
  it("a ban that holds whatever the payload is forbids one no span can hold; any other rule leaves it unasked", async () => {
    const odd: ToolCall = { ...write, payload: "a>b" };
    const ban = turns(["policy", ab("zazozon varuyol hwuvul.")]);
    assert.deepEqual(await verdict(ban, {}, odd), { verdict: "deny", basis: "forbidden", test: undefined, records: ["policy:close.concrete"], unread: [] });
    assert.equal((await checkPermission(ban, odd, { tables })).act, ab("zazozon varuyol."));
    // Another verb, a set the value may be in, and a grant.
    for (const rule of [ab("zazozon vobohal hwuvul."), ab("zazozon dual gavonal varuyol hwuvul."), ab("zazozon varuyol hwuval.")]) assert.equal((await verdict(turns(["policy", rule]), {}, { ...odd, kind: "file" })).basis, "payload", rule);
  });
  it("an agent name that is no name word throws", async () => {
    await assert.rejects(checkPermission([], { ...write, agent: ab("dogozel") }, { tables }), /does not read as a name|is no name word/);
  });
});

describe("checkPermission: grants over sets", () => {
  const file: ToolCall = { ...write, kind: "file" };
  const quiet = { verdict: "deny", basis: "silence", test: undefined, records: [], unread: [] };
  it("a grant over every file reaches a file the facts name, and not a resource with no kind", async () => {
    const every = turns(["policy", ab("zazozon dual gavonal varuyol hwuval.")]);
    assert.deepEqual(await verdict(every, {}, file), { verdict: "allow", basis: "allowed", test: undefined, records: ["policy:open.concrete"], unread: [] });
    assert.deepEqual(await verdict(every), quiet);
  });
  it("a ban over every file beats a person's grant for one", async () => {
    const log = turns(["policy", ab("zazozon dual gavonal varuyol hwuvul.")], [ab("ahelan"), ab(`yazozon zawan ${ACT} hwuvam.`)]);
    assert.deepEqual(await verdict(log, {}, file), { verdict: "deny", basis: "forbidden", test: "ban", records: ["policy:close.concrete"], unread: [] });
  });
  it("everything but X leaves X out and reaches another resource with a kind", async () => {
    const but = turns(["policy", ab("zazozon d<src/a.ts> dual varuyol hwuval.")]);
    assert.deepEqual(await verdict(but, {}, file), quiet);
    assert.equal((await verdict(but, {}, { ...file, payload: "src/b.ts" })).basis, "allowed");
  });
  it("everything a folder holds reaches what sits in it at any depth, and nothing outside it", async () => {
    const held = turns(["policy", ab(`zazozon dual gwedovonal ${IN_SRC} varuyol hwuval.`)]);
    assert.equal((await verdict(held, {}, { ...write, folders: ["src"] })).basis, "allowed");
    assert.equal((await verdict(held, {}, { ...write, payload: "src/x/a.ts", folders: ["src", "src/x"] })).basis, "allowed");
    assert.deepEqual(await verdict(held, {}, { ...write, payload: "lib/b.ts", folders: ["lib"] }), quiet);
  });
  it("a folder no span can hold is left out of the facts: a ban that needs it not still forbids, and else the check denies", async () => {
    const odd: ToolCall = { ...file, folders: ["a>b", "src"] };
    for (const ban of [ab("zazozon varuyol hwuvul."), ab("zazozon dual gavonal varuyol hwuvul."), ab(`zazozon dual gwedovonal ${IN_SRC} varuyol hwuvul.`)]) assert.equal((await verdict(turns(["policy", ban]), {}, odd)).basis, "forbidden", ban);
    const r = await checkPermission(turns(["policy", ab("zazozon varuyol hwuval.")], ["policy", ab("zazozon vobohal hwuvul.")]), odd, { tables });
    assert.deepEqual([r.verdict, r.basis, r.reason], ["deny", "payload", 'the folder "a>b" cannot be written as an opaque span']);
  });
  it("a fact answers no question of the turns, whatever it asks", async () => {
    const [ban, grant] = [ab("zazozon dual gavonal varuyol hwuvul."), ab("zazozon dual gavonal varuyol hwuval.")];
    // Who gave? What is in the house? Who is happy? What is Azozon like? Where is the book?
    for (const question of [ab("yel zar vowurol."), ab("yel zar al blohahal."), ab("yel zar gelazem."), ab("yel zazozon gar."), ab("yel zanal el blar.")]) {
      assert.deepEqual(await verdict(turns(["policy", ban], [ab("ahelan"), question]), {}, file), { verdict: "deny", basis: "forbidden", test: undefined, records: ["policy:close.concrete"], unread: ["1:beyond"] }, question);
      assert.equal((await verdict(turns(["policy", grant], [ab("ahelan"), question]), {}, file)).basis, "allowed", question);
      assert.equal((await verdict(turns([ab("ahelan"), question]), {}, file)).basis, "silence", question);
    }
  });
  it("the facts are no record: an allowed set grant's records are its turn alone", async () => {
    const r = await checkPermission(turns(["policy", ab("zazozon dual gavonal varuyol hwuval.")]), { ...file, folders: ["src"] }, { tables });
    assert.deepEqual([r.verdict, r.records.map((d) => [d.at, d.text]), r.unread], ["allow", [[0, ab("zazozon dual gavonal varuyol hwuval.")]], []]);
  });
});

describe("checkPermission: turns it cannot read", () => {
  it("a turn that does not parse, or that the solver leaves out, changes nothing and is reported", async () => {
    const log = turns(["policy", ab(`zazozon ${ACT} hwuval.`)], [ab("ahelan"), ab(`zazozon g<src/a.ts> varuyol hwuvum.`)], [ab("ahelan"), ab("zazozon howr hwuvum.", "zazozon", "hwuvum")]);
    const r = await checkPermission(log, write, { tables });
    assert.deepEqual([r.verdict, r.basis], ["allow", "allowed"]);
    assert.deepEqual(r.unread.map((u) => [u.at, u.outcome]), [[2, "parse"], [1, "beyond"]]);
    assert.match(r.unread[1]!.why.join(), /writingSpan/);
  });

  it("a command or prohibition is no rule, a say word in it included, and is reported with that reason", async () => {
    const send = { action: "send", payload: "x.txt", agent: ab("azozon") } as const;
    for (const rule of [ab("yul yal zazozon davonal vobohal hwovul."), ab("yol yal zazozon davonal vobohal hwoval."), ab("yul zazozon davonal vobohal hwovul."), ab("yul yal zazozon davonal vobohal.")]) {
      const r = await checkPermission(turns(["policy", rule]), send, { tables });
      assert.deepEqual([r.verdict, r.basis, r.unread.map((u) => [u.text, u.why])], ["deny", "silence", [[rule, ["a command or prohibition states no say"]]]]);
    }
    const plain = await checkPermission(turns(["policy", ab("zazozon vobohal hwovul.")]), send, { tables });
    assert.deepEqual([plain.basis, plain.unread], ["forbidden", []]);
  });
});
