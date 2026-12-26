/**
 * What the host gives whoever runs a plan (docs/meta/generic-ui.md#unasked): calls that nobody asked for, the word before
 * each call, and what a call's results come to. On the wizard world, through the loop.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { worldApplication, worldManifest } from "../game/application.js";
import { buildApplicationData, buildGameData } from "../game/build.js";
import { createEngine, type EngineData } from "../game/engine.js";
import { askInTurn } from "../interpret/evaluate.js";
import type { Answer, Question, Session } from "../interpret/host.js";
import { appendTurn } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { CallResult } from "./adapter.js";
import type { Entity } from "./described.js";
import { createUiHost, type CallMade, type UiHost } from "./host.js";
import type { Manifest } from "./manifest.js";

const tables = loadDefaultTables();
let data: EngineData;
let manifest: Manifest;
before(warmSolver);
before(() => {
  data = buildGameData(tables);
  manifest = worldManifest(buildApplicationData(), tables);
});

const CARRY = "yol dumewel dwol velobal.";
const GIVE = "yol xan dwor vewal balazun.";
const MAY_CARRY = "zezuyon dual velobal hwuval.";
const MAY_HOLD = "zezuyon vohurol hwuval.";
const NEVER = "zezuyon dual velobal hwuvul.";

type Play = { session: Session<Entity> & { host: UiHost }; heard: string[] };

/** A session on a new game; `heard` has each tool call made, and what the session's watch heard. `fake` answers for a tool. */
function play(policy: readonly string[], { unasked = false, fake = {} }: { unasked?: boolean; fake?: Record<string, CallResult> } = {}): Play {
  const app = worldApplication(createEngine(tables, data), manifest, tables);
  const heard: string[] = [];
  const adapter = { ...app.adapter, call: (tool: string, ...rest: [Record<string, string | number>]) => (heard.push(`call ${tool}`), fake[tool] ?? app.adapter.call(tool, ...rest)) };
  const host = createUiHost({ applications: [{ manifest: app.manifest, self: app.self!, adapters: { game: adapter } }], tables, name: "ezuyon", person: "azozon", policy: policy.map((text, at) => ({ speaker: "policy", at, text })) });
  const name = (data: unknown): string => (data as CallMade).tool;
  const session = {
    ...createSession(host, tables),
    host,
    ...(unasked ? { unasked: true as const } : {}),
    watch: { before: async (call: { data?: unknown }) => void heard.push(`before ${name(call.data)}`), answered: (call: { data?: unknown }, answer: { ok: boolean }) => void heard.push(`${answer.ok ? "done" : "refused"} ${name(call.data)}`) },
  };
  return { session, heard };
}
const outcomes = (turn: TurnResult): (string | undefined)[] => turn.readings.map((r) => r.refused ?? r.outcome);
const madeIn = (turn: TurnResult): CallMade => turn.effects.findLast((e) => e.kind === "call")!.data as CallMade;

describe("a call that nobody asked for", () => {
  it("asks *may I?* on silence, runs on yes, and is refused on no", async () => {
    const yes = play([], { unasked: true });
    const asked = await run(CARRY, yes.session);
    assert.match(outcomes(asked)[0]!, /^not allowed yet/);
    assert.deepEqual(yes.heard, []);
    const told = await run("yaol.", yes.session);
    assert.equal(madeIn(told).basis, "agreed");
    assert.deepEqual(yes.heard, ["before take", "call take", "done take"]);
    const no = play([], { unasked: true });
    await run(CARRY, no.session);
    await run("yuol.", no.session);
    assert.deepEqual(no.heard, []);
  });

  it("runs on a permission, with no question, and never against a ban", async () => {
    const may = play([MAY_CARRY], { unasked: true });
    assert.deepEqual([outcomes(await run(CARRY, may.session)), may.heard.length], [["ok"], 3]);
    const never = play([NEVER], { unasked: true });
    assert.match(outcomes(await run(CARRY, never.session))[0]!, /^forbidden/);
    assert.deepEqual(never.heard, []);
  });

  it("a ban said while *may I?* waits holds, whatever the answer", async () => {
    const { session, heard } = play([], { unasked: true });
    const ask = await run(CARRY, session);
    assert.ok(ask.readings[0]!.refused);
    session.log.entries.push(...appendTurn(createSession(session.host, tables).log, { speaker: session.speaker, at: 90, text: NEVER }, tables).entries);
    await session.pending!.asked.resume({ kind: "may", yes: true });
    assert.deepEqual(heard, []);
  });

  it("holds a question to the same rule: *may I?*, then the answer", async () => {
    const { session, heard } = play([], { unasked: true });
    const question = readText("yel zalazun dumewel vohurol.", tables)[0]!;
    const put: Question<Entity>[] = [];
    const answering = (answer: Answer<Entity> | undefined) => askInTurn(question, { session, referred: new Map(), ask: async (q) => (put.push(q), answer) });
    assert.equal(await answering(undefined), undefined);
    const no = await answering({ kind: "may", yes: false });
    assert.ok(no?.kind === "refused" && /: no$/.test(no.reason));
    assert.equal(heard.length, 0);
    assert.equal((await answering({ kind: "may", yes: true }))?.kind, "no");
    assert.deepEqual([put.map((q) => q.kind), heard.map((h) => h.split(" ")[0])], [["may", "may", "may"], ["before", "call", "done"]]);
  });
});

describe("what a call's results come to", () => {
  /** The magnifier carried and given, and what is found of the gift. */
  async function given(policy: readonly string[], fake?: Record<string, CallResult>, earlier: readonly string[] = []): Promise<{ found: string[]; heard: string[]; why: (string | undefined)[] }> {
    const { session, heard } = play(policy, fake ? { fake } : {});
    for (const text of earlier) await run(text, session);
    await run(CARRY, session);
    const made = madeIn(await run(GIVE, session));
    heard.length = 0;
    const results = await session.host.resultsOf(made, session);
    return { found: results.map((r) => r.found), heard, why: results.map((r) => r.why) };
  }

  it("is seen in the application's own state", async () => {
    const { found, heard } = await given([MAY_HOLD]);
    assert.ok(found.includes("seen") && !found.includes("contradicted"), JSON.stringify(found));
    assert.ok(heard.length >= 3 && heard.every((h) => !/ (take|give)$/.test(h)), heard.join());
  });

  it("is contradicted when the tool says *done* and nothing changed, whatever was said", async () => {
    const said = "zalazun dumewel vohurol.";
    for (const earlier of [[], [said]]) assert.ok((await given([MAY_HOLD], { give: { ok: true, text: "done" } }, earlier)).found.includes("contradicted"));
  });

  it("is not confirmed when its query may not run, and nothing is called or asked", async () => {
    const { found, heard, why } = await given([], undefined, ["zalazun dumewel vohurol."]);
    assert.deepEqual([[...new Set(found)], heard], [["not confirmed"], []]);
    assert.match(why[0]!, /^not allowed/);
  });

  it("is not confirmed when no query looks it up", async () => {
    const { session } = play([MAY_HOLD]);
    const results = await session.host.resultsOf(madeIn(await run("yol dohel vohel.", session)), session);
    assert.deepEqual(results.map((r) => [r.found, r.why]), [["not confirmed", "no query looks it up"]]);
  });
});

it("a step is beyond when it says what no application takes, but for a thing the run found itself", () => {
  const { session } = play([]);
  const beyond = (text: string, later?: ReadonlySet<"object">) => {
    const reading = readText(text, tables)[0]!;
    return session.host.stepBeyond({ reading, sentence: reading, ...(later ? { later } : {}) }, session);
  };
  assert.deepEqual(beyond("yol dumewel velobal."), []);
  assert.equal(beyond("yol dumewel velobal balazun.").length, 1);
});
