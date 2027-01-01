/** The permissions check on a command's own claim (docs/meta/agent-permissions.md#the-command): grants and bans that name roles, and the roles it cannot ask about. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Turn } from "../../interpret/log.js";
import { readText } from "../../interpret/read.js";
import { warmSolver } from "../../interpret/solve-warm.js";
import type { Claim } from "../../interpret/types.js";
import { loadDefaultTables } from "../../parse/default-tables.js";
import { checkPermission, type CheckOptions } from "./check.js";
import type { CommandCall } from "./command.js";
import { ab } from "../../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
/** The claim of a text's last sentence, as a host's step holds it. */
const claimOf = (text: string): Claim => readText(text, tables).at(-1)!.claim;
/** *Send the file to Alazun*, the file resolved to `src/a.ts`: its kind comes from the command's noun. */
const send: CommandCall = { claim: claimOf(ab("yol davonar vobohal balazun.")), agent: ab("azozon"), roles: { object: { payload: "src/a.ts" } } };
/** The folder `src`, as the container of what a rule names. */
const IN_SRC = "bl<src>";
const toAhelan: CommandCall = { ...send, claim: claimOf(ab("yol davonar vobohal bahelan.")) };

/** Turns by speaker, `at` in order. */
const turns = (...lines: [string, string][]): Turn[] => lines.map(([speaker, text], at) => ({ speaker, at, text }));
const policy = (...texts: string[]): Turn[] => turns(...texts.map((t): [string, string] => ["policy", t]));

/** `verdict basis`, with the turns behind it. */
async function verdict(log: Turn[], call = send, options: Partial<CheckOptions> = {}) {
  const r = await checkPermission(log, call, { tables, ...options });
  return [`${r.verdict} ${r.basis}`, ...r.records.map((d) => d.at)];
}

describe("checkPermission on a command: grants and bans that name roles", () => {
  const FILES_TO_ALAZUN = ab("zazozon dual gavonal vobohal balazun hwoval.");
  it(ab("*you may send files to Alazun* allows a file to Alazun, and leaves one to Ahelan to silence", "Alazun", "Ahelan"), async () => {
    const said = turns([ab("ahelan"), ab("yazozon zawan dual gavonal vobohal balazun hwovam.")]);
    for (const log of [policy(FILES_TO_ALAZUN), said]) {
      assert.deepEqual(await verdict(log), ["allow allowed", 0]);
      assert.deepEqual(await verdict(log, toAhelan), ["deny silence"]);
      assert.deepEqual(await verdict(log, toAhelan, { silence: "ask" }), ["ask silence"]);
    }
  });
  it("a ban with a recipient holds for that one alone, and beats a wider grant", async () => {
    const log = policy(ab("zazozon dual gavonal vobohal hwoval."), ab("zazozon dual gavonal vobohal balazun hwuvul."));
    assert.deepEqual(await verdict(log), ["deny forbidden", 1]);
    assert.deepEqual(await verdict(log, toAhelan), ["allow allowed", 0]);
  });
  it("a ban that names fewer roles than the command holds on it", async () => {
    for (const text of [ab("zazozon dual gavonal vobohal hwovul."), ab("zazozon d<src/a.ts> vobohal hwovul."), ab("zazozon vobohal hwovul.")]) assert.deepEqual(await verdict(policy(text)), ["deny forbidden", 0], text);
    // The noun was a folder, so a ban on files does not reach it.
    const folder: CommandCall = { ...send, claim: claimOf(ab("yol dovonar vobohal balazun.")) };
    assert.deepEqual(await verdict(policy(ab("zazozon dual gavonal vobohal hwovul.")), folder), ["deny silence"]);
  });
  it("a noun whose adjective is a function word (*door*, *enough*) states no kind: other bans hold, and one over the kind is reported unread", async () => {
    const open: CommandCall = { claim: claimOf(ab("yol dohel vohel.")), agent: ab("azozon"), roles: { object: { payload: "the door" } } };
    assert.deepEqual(await verdict(policy(ab("zazozon d<the door> vohel hwovul.")), open), ["deny forbidden", 0]);
    const { basis, unread } = await checkPermission(policy(ab("zazozon dual gohel vohel hwovul.")), open, { tables });
    assert.deepEqual([basis, unread.map((u) => [u.at, u.why])], ["silence", [[0, ["a kind said with a function word"]]]]);
  });
  it("a person the command describes is in the set its noun names", async () => {
    const call: CommandCall = { claim: claimOf(ab("yol d<src/a.ts> vobohal beyel.")), agent: ab("azozon"), roles: { extraNoun: { name: ab("alazun") } } };
    assert.deepEqual(await verdict(policy(ab("zazozon d<src/a.ts> vobohal bual geyel hwoval.")), call), ["allow allowed", 0]);
  });
  it("required and *their call* map as for a tool call, and an adverb on the command leaves a plain grant standing", async () => {
    assert.deepEqual(await verdict(policy(ab("zazozon dual gavonal vobohal balazun hwovol."))), ["allow required", 0]);
    assert.deepEqual(await verdict(policy(ab("zazozon dual gavonal vobohal balazun hwovel."))), ["allow choice", 0]);
    assert.deepEqual(await verdict(policy(FILES_TO_ALAZUN), { ...send, claim: claimOf(ab("yol davonar vobohal balazun haruyol.")) }), ["allow allowed", 0]);
  });
});

describe("checkPermission on a command: the act", () => {
  it("a file the command itself names, with @ or not, is the one a rule names", async () => {
    for (const [said, rule] of [["d@<src/a.ts>", "d<src/a.ts>"], ["d<src/a.ts>", "d@<src/a.ts>"]]) {
      const call: CommandCall = { claim: claimOf(ab(`yol ${said} vobohal balazun.`)), agent: ab("azozon") };
      assert.deepEqual(await verdict(policy(ab("zazozon vobohal hwoval."), ab(`zazozon ${rule} vobohal hwovul.`)), call), ["deny forbidden", 1], said);
    }
  });
  it("shows the act and asks its question with every role", async () => {
    const r = await checkPermission([], send, { tables, silence: "ask" });
    assert.equal(r.act, ab("zazozon d<src/a.ts> vobohal balazun."));
    assert.equal(r.question && "ageben" in r.question ? r.question.ageben : r.question, ab("yem zuwen vobohal balazun d<src/a.ts> hwuvam."));
  });
  it("a folder grant reads the value's folders", async () => {
    const log = policy(ab(`zazozon dual gwedovonal ${IN_SRC} vobohal balazun hwuval.`));
    assert.deepEqual(await verdict(log, { ...send, roles: { object: { payload: "src/a.ts", folders: ["src"] } } }), ["allow allowed", 0]);
    assert.deepEqual(await verdict(log), ["deny silence"]);
  });
  it("a role that names no one thing, or a doer that is not the agent, is beyond by name, never silence", async () => {
    const asked = async (call: CommandCall) => {
      const r = await checkPermission(policy(ab("zazozon dual gavonal vobohal hwovul.")), call, { tables, silence: "ask" });
      return [r.verdict, r.basis, r.reason];
    };
    const open = "names no one thing, and the call gives it no value";
    for (const text of [ab("yol davonar vobohal balazun."), ab("yol davonal vobohal balazun.")]) assert.deepEqual(await asked({ claim: claimOf(text), agent: ab("azozon") }), ["deny", "beyond", `the /d/ ${open}`]);
    assert.deepEqual(await asked({ ...send, claim: claimOf(ab("yol davonar vobohal buwen.")) }), ["deny", "beyond", `the /b/ ${open}`]);
    assert.deepEqual(await asked({ ...send, claim: claimOf(ab("yol zalazun davonar vobohal bahelan.")) }), ["deny", "beyond", "the command's /z/ is not the agent"]);
  });
  it("a payload no span holds denies, and a name that is no name word throws", async () => {
    assert.deepEqual(await verdict([], { ...send, roles: { object: { payload: "a>b" } } }), ["deny payload"]);
    // A ban on the verb, or on who it is sent to, holds whatever the file is; one on another verb or recipient does not.
    const odd = { ...send, roles: { object: { payload: "a>b" } } };
    for (const ban of [ab("zazozon vobohal hwuvul."), ab("zazozon vobohal balazun hwuvul.")]) assert.deepEqual(await verdict(policy(ban), odd), ["deny forbidden", 0], ban);
    for (const ban of [ab("zazozon varuyol hwuvul."), ab("zazozon vobohal bahelan hwuvul."), ab("zazozon dual gavonal vobohal hwuvul.")]) assert.deepEqual(await verdict(policy(ban), odd), ["deny payload"], ban);
    await assert.rejects(checkPermission([], { ...send, agent: ab("dogozel") }, { tables }), /is no name word|does not read as a name/);
  });
});

describe("checkPermission: a say word the solver reads and an act can miss", () => {
  it("a set beside one list gives each member its say; two lists change no verdict and are reported", async () => {
    const ban = await checkPermission(policy(ab("zazozon dual gavonal vobohal balazun bahelan bal hwovul."), ab("zazozon dual gavonal vobohal hwoval.")), send, { tables });
    assert.deepEqual([ban.verdict, ban.basis, ban.unread], ["deny", "forbidden", []]);
    const r = await checkPermission(policy(ab("zazozon danal davonal dal vobohal balazun bahelan bal hwovul."), ab("zazozon dual gavonal vobohal hwoval.")), send, { tables });
    assert.deepEqual([r.verdict, r.unread.map((u) => [u.at, u.outcome, u.why])], ["allow", [[0, "beyond", ["two lists under one say word"]]]]);
    const grant = await checkPermission(policy(ab("zazozon dual gavonal vobohal balazun bahelan bal hwoval.")), send, { tables });
    assert.deepEqual([grant.verdict, grant.unread], ["allow", []]);
    // One list is read to each member.
    const one = await checkPermission(policy(ab("zazozon d<src/a.ts> vobohal balazun bahelan bal hwovul.")), send, { tables });
    assert.deepEqual([one.verdict, one.basis, one.unread], ["deny", "forbidden", []]);
  });
  it("two sets allow any file to any person the call describes", async () => {
    const log = policy(ab("zazozon dual gavonal vobohal bual geyel hwoval."));
    const toPerson: CommandCall = { claim: claimOf(ab("yol davonar vobohal beyel.")), agent: ab("azozon"), roles: { ...send.roles, extraNoun: { name: ab("alazun") } } };
    assert.deepEqual(await verdict(log, toPerson), ["allow allowed", 0]);
  });
  it("a condition or ground after the say word bans nothing and is reported; before it, it bans once it holds", async () => {
    const grant = ab("zazozon d<src/a.ts> vobohal hwoval.");
    const rain = ab("zerulal vuzuvem.");
    const tool = { action: "send", payload: "src/a.ts", agent: ab("azozon") } as const;
    for (const hinge of [ab("thohem"), ab("thahum"), ab("thebem")]) {
      const r = await checkPermission(policy(grant, ab(`zazozon d<src/a.ts> vobohal hwovul ${hinge} blerulal.`), rain), tool, { tables });
      assert.deepEqual([r.verdict, r.basis, r.unread.map((u) => [u.at, u.why])], ["allow", "allowed", [[1, ["a condition or ground under a say word"]]]], hinge);
    }
    const first = await checkPermission(policy(grant, ab("zazozon d<src/a.ts> vobohal thohem blerulal hwovul."), rain), tool, { tables });
    assert.deepEqual([first.verdict, first.basis, first.unread], ["deny", "forbidden", []]);
    // Over a set too, and only once the rain is said.
    const set = [grant, ab("zazozon dual gavonal vobohal balazun thohem blerulal hwovul.")];
    assert.deepEqual(await verdict(policy(...set, rain)), ["deny forbidden", 1]);
    assert.deepEqual(await verdict(policy(...set)), ["allow allowed", 0]);
  });
  it("*me* in a ban is the speaker by name, and *us* in a command's role is reported", async () => {
    const log = turns([ab("ahelan"), ab("yazozon zawan dual gavonal vobohal buwen hwubum.")]);
    const command = { ...send, claim: claimOf(ab("yol davonar vobohal buwen.")), roles: { ...send.roles, extraNoun: { name: ab("ahelan") } } };
    const r = await checkPermission(log, command, { tables });
    assert.deepEqual([r.verdict, r.basis, r.unread], ["deny", "forbidden", []]);
    // Another person's name is not the speaker, and a label that spells no name word names no one.
    const other = await checkPermission(log, { ...command, roles: { ...send.roles, extraNoun: { name: ab("alazun") } } }, { tables });
    assert.deepEqual([other.verdict, other.basis, other.unread], ["deny", "silence", []]);
    const us = await checkPermission(turns([ab("ahelan"), ab("yazozon zawan dual gavonal vobohal bayan hwubum.")]), command, { tables });
    assert.deepEqual(us.unread.map((u) => u.why), [["*us* in a role under a say word"]]);
    // A tool call names no one but the agent, so nothing is missed.
    assert.deepEqual((await checkPermission(log, { action: "send", payload: "src/a.ts", agent: ab("azozon") }, { tables })).unread, []);
  });
});
