/** What a plan would do, before anything runs (docs/meta/plan-executor.md#rehearsal): on the wizard world, and on two stub applications. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, describe, it } from "node:test";

import { worldApplication, worldManifest } from "../game/application.js";
import { buildApplicationData, buildGameData } from "../game/build.js";
import { createEngine, type EngineData } from "../game/engine.js";
import { createUiHost, type Application, type UiHostOptions } from "../generic-ui/host.js";
import type { Manifest } from "../generic-ui/manifest.js";
import { stubApplications } from "../generic-ui/test-apps.js";
import { appendTurn } from "../interpret/log.js";
import { createSession, run } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { formatRehearsal } from "./format-rehearsal.js";
import { planText, readPlanText } from "./read-gloss.js";
import { readPlan, type PlanRead, type PlanSentence } from "./read-plan.js";
import { rehearse, type Rehearsal } from "./rehearse.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** The moment and the time zone of every rehearsal here: noon on Saturday 26 December 2026. */
const WHEN = { now: Date.UTC(2026, 11, 26, 17), zone: "America/New_York" };
const HOLD = ab("zezuyon vohurol hwuval.");
let data: EngineData;
let manifest: Manifest;
before(warmSolver);
before(() => {
  data = buildGameData(tables);
  manifest = worldManifest(buildApplicationData(), tables);
});

const sentencesOf = (read: PlanRead | { why: string }): PlanSentence[] => {
  assert.ok("sentences" in read, JSON.stringify(read));
  return read.sentences;
};
function plan(text: string): PlanSentence[] {
  const spelled = planText(text, tables);
  assert.ok("text" in spelled, JSON.stringify(spelled));
  return sentencesOf(readPlanText(spelled.text, tables));
}
const turns = (policy: readonly string[]) => policy.map((text, at) => ({ speaker: "policy", at, text }));
const sessionOf = (applications: Application[], policy: readonly string[], more: Partial<UiHostOptions> = {}) => {
  const host = createUiHost({ applications, tables, name: ab("ezuyon"), person: ab("azozon"), policy: turns(policy), ...more });
  return { ...createSession(host, tables), host };
};

/** A rehearsal in the wizard world, every tool call it made, and whether the world is as it was. */
async function wizard(text: string, ...policy: string[]): Promise<{ r: Rehearsal; calls: string[]; same: boolean }> {
  const engine = createEngine(tables, data);
  const app = worldApplication(engine, manifest, tables);
  const calls: string[] = [];
  const world = () => JSON.stringify([engine.world, app.things()], (_, v: unknown) => (v instanceof Map || v instanceof Set ? [...v] : v));
  const was = world();
  const watched: Application = { manifest: app.manifest, self: app.self!, adapters: { game: { ...app.adapter, call: (tool, ...rest) => (calls.push(tool), app.adapter.call(tool, ...rest)) } } };
  const r = await rehearse(plan(text), sessionOf([watched], policy), WHEN);
  return { r, calls, same: world() === was };
}
const kinds = (r: Rehearsal) => r.steps.map((s) => s.ahead.kind);
const lines = async (text: string, ...policy: string[]): Promise<string[]> => formatRehearsal((await wizard(text, ...policy)).r).map((l) => l.trim());

const CARRY_GIVE = ab("yol dumewel dwol velobal xan dwor vewal balazun.");

describe("the rehearsal on the wizard world", () => {
  it("prints each step's call, ruling and result, then what will be asked and the most calls", async () => {
    assert.deepEqual(await lines(CARRY_GIVE, HOLD), [
      ab("1  eguyen carry (what: a magnifier)", "eguyen"), "allowed if you approve", "result can be checked",
      ab("2  eguyen give (what: a magnifier, to: alazun)", "eguyen", "alazun"), "allowed if you approve", "result can be checked",
      "Nothing will be asked.", "At most 2 calls.",
    ]);
  });

  it("names the query a result needs, and says when no query can check it", async () => {
    const all = await lines(ab(`${CARRY_GIVE} yol dohel vohel.`));
    assert.deepEqual(all.filter((l) => l.startsWith("result")), [ab("result could be checked if hold of eguyen were allowed", "eguyen"), ab("result could be checked if hold of eguyen were allowed", "eguyen"), "result can't be checked: no query looks it up"]);
  });

  it("a ban names its rule, and a permission needs no approval", async () => {
    const ban = ab("zezuyon dual vewal hwuvul.");
    const all = await lines(CARRY_GIVE, ban, ab("zezuyon dual velobal hwuval."));
    assert.deepEqual([all[1], all[4]], ["allowed", `banned by «${ban}»`]);
  });

  it("a thing nobody finds yet waits for the step before it, and is neither allowed nor banned", async () => {
    const { r } = await wizard(ab("yol dohel vohel. yol xan danal velobal xan danar vewal balazun."), ab("zezuyon dual vewal hwuvul."));
    const at = r.steps.map((s) => s.at);
    assert.deepEqual(r.steps.slice(1).map((s) => s.ahead), [{ kind: "later", sites: ["object"], until: [at[0]] }, { kind: "later", sites: ["object"], until: [at[1]] }]);
    const said = formatRehearsal(r).join("\n");
    assert.match(said, ab(/«danal» waits for step 1\n[^]*«danar» waits for step 2/, "danal", "danar"));
    assert.doesNotMatch(said, /banned/);
  });

  it("a step that can't be done, or is banned, makes nothing known", async () => {
    assert.deepEqual(kinds((await wizard(ab("yol danal velobal."))).r), ["nothing"]);
    assert.deepEqual(kinds((await wizard(ab("yol dohel vohel. yol xan danal velobal."), ab("zezuyon dual vohel hwuvul."))).r), ["call", "nothing"]);
  });

  it("the answer to a question is named by the question, which is listed", async () => {
    const all = await lines(ab("yol dumewel dwol velobal. yel bar bwel zuwen dwor vewal. yol xan dwor vewal bwer."));
    assert.ok(all.includes(ab("not known until it runs: «bwer» waits for the question in sentence 2", "bwer")), all.join("\n"));
    assert.ok(all.includes(ab("Will be asked: «yel bar bwel zuwen dwor vewal».", "yel bar bwel zuwen dwor vewal")), all.join("\n"));
  });

  it("a listed set has a row for each member; a step not to take calls nothing; a backup and a condition are said", async () => {
    const set = await wizard(ab("yol dohel dumewel dal velobal."));
    assert.deepEqual(set.r.steps.map((s) => [s.number, s.members]), [[1, ["a door"]], [1, ["a magnifier"]]]);
    assert.deepEqual(kinds((await wizard(ab("yol dumewel velobal xun dohel vohel."))).r), ["call", "keeps"]);
    const all = await lines(ab("yol dumewel velobal xen dohel vohel xen vezuyol balazun thohem blarl zalazun gezuvel."));
    assert.ok(all.includes("only when step 1 and step 2 can't be done"), all.join("\n"));
    assert.ok(all.includes(ab("if «zalazun gezuvel»", "zalazun gezuvel")), all.join("\n"));
  });

  it("a wait is listed with its deadline, and the clock time of what is sure to come", async () => {
    const all = await lines(ab("yol vabahom huvahum blazurom grabal harum blarl zahelan vewuhol. yol xan dohel vohel."));
    assert.ok(all.includes(ab("Waits until «zahelan vewuhol», and gives up at «blazurom grabal»: Sun 27 Dec 2026, 00:00 (America/New_York).", "zahelan vewuhol", "blazurom grabal")), all.join("\n"));
  });
});

describe("the clock times of waits, from noon in New York", () => {
  const TOMORROW = "Sun 27 Dec 2026, 00:00 (America/New_York)";
  const waits = async (text: string): Promise<string[]> => (await lines(text)).filter((l) => /aits until/.test(l));

  it("a wait after another is counted from the latest end of that one, over a sentence and within one", async () => {
    const next = ab(`Waits until «blugorum gragel»: Sun 27 Dec 2026, 03:00 (America/New_York). This is counted from ${TOMORROW}, when the wait in sentence 1 ends at the latest.`, "blugorum gragel");
    assert.deepEqual(await waits(ab("yol vabahom harum blazurom grabal. yol xan vabahom harum blugorum gragel.")), [ab(`Waits until «blazurom grabal»: ${TOMORROW}.`, "blazurom grabal"), next]);
    assert.equal((await waits(ab("yol vabahom harum blazurom grabal xan vabahom harum blugorum gragel.")))[1], next);
    assert.equal((await waits(ab("yol vabahom huvahum blazurom grabal harum blarl zahelan vewuhol. yol xan vabahom harum blugorum gragel.")))[1], next);
  });

  it("two waits in either order start together, and the next step waits for the longer", async () => {
    const all = await waits(ab("yol vabahom harum blugorum gragel xam vabahom harum blugorum gradol. yol xan vabahom harum blugorum grabal."));
    assert.deepEqual(all.map((l) => l.match(/\d\d:\d\d/g)), [["15:00"], ["14:00"], ["16:00", "15:00"]]);
  });

  it("a time that is over is said to be, and the next wait is counted from now", async () => {
    assert.deepEqual(await waits(ab("yol vabahom harum blazurom grubal. yol xan vabahom harum blugorum gragel.")), [
      ab("Waits until «blazurom grubal»: Fri 25 Dec 2026, 00:00 (America/New_York), already past.", "blazurom grubal"),
      ab("Waits until «blugorum gragel»: Sat 26 Dec 2026, 15:00 (America/New_York).", "blugorum gragel"),
    ]);
  });
});

describe("a rehearsal does nothing", () => {
  const fixtures = ["trial", "machine"].flatMap((f) => readFileSync(new URL(`./fixtures/${f}.gloss`, import.meta.url), "utf8").split(/^@ /m).slice(1).map((e) => e.split("\n")));
  for (const [name, gloss] of fixtures) {
    it(`${name}: the world is as it was, no tool is called, and each step of the machine has a row`, async () => {
      const { r, calls, same } = await wizard(gloss!, HOLD);
      assert.deepEqual([calls, same], [[], true]);
      const most = JSON.stringify(r.machine.states).match(/"kind":"call"/g)!.length;
      assert.equal(new Set(r.steps.map((s) => s.at)).size, most);
      assert.ok(formatRehearsal(r).at(-1)!.startsWith("At most "));
    });
  }
});

describe("the rehearsal on two stub applications", () => {
  const GAVE = ab("zazozon davonal vewal buwen.");

  it("a thing the talk describes is looked up only when its query is allowed", async () => {
    for (const [policy, kind, made] of [[[ab("zezuyon vewal hwuval.")], "call", ["list_gifts"]], [[], "unfound", []]] as const) {
      const { files, post, calls } = stubApplications({ giftsAs: "string", gifts: { [ab("azozon")]: [{ value: "f1", label: "notes" }] } });
      const session = sessionOf([files, post], policy, { person: ab("ahelan") });
      await run(GAVE, session);
      const said = appendTurn(session.log, { speaker: session.speaker, at: 1, text: ab("yol davonar vobohal balazun.") }, tables).entries.at(-1)!.readings;
      const r = await rehearse(sentencesOf(readPlan(said, tables)), session, WHEN);
      assert.deepEqual([kinds(r), calls.map(([tool]) => tool), r.lookups.map((l) => l.tool)], [[kind], made, made]);
    }
  });

  it("a set the text doesn't list has a row for each member there is, and a count for each once a step comes before it", async () => {
    const stub = () => sessionOf([stubApplications().files, stubApplications().post], []);
    const last = async (text: string) => formatRehearsal(await rehearse(plan(text), stub(), WHEN)).at(-1);
    const toys = await rehearse(plan(ab("yol dual godozel vobohal balazun.")), stub(), WHEN);
    assert.deepEqual(toys.steps.map((s) => s.members), [["toy one"], ["toy two"]]);
    assert.equal(await last(ab("yol dual godozel vobohal balazun.")), "At most 2 calls.");
    assert.equal(await last(ab("yol danal vobohal balazun. yol dual godozel vobohal balazun.")), ab("At most 1 call, and 1 call for each of «dual godozel» (2 now).", "dual godozel"));
  });

  it("a wait in a set has a line for each member, and starts when the one before is over", async () => {
    const r = await rehearse(plan(ab("yol dual godozel dwol vobohal balazun xan vabahom harum blugorum grabal xan dwor vobohal balazun. yol xan vabahom harum blugorum grabal.")), sessionOf([stubApplications().files, stubApplications().post], []), WHEN);
    const all = formatRehearsal(r).filter((l) => /aits until/.test(l));
    assert.deepEqual(all.map((l) => l.match(/\d\d:\d\d/g)), [["13:00"], ["14:00", "13:00"], ["15:00", "14:00"]]);
    assert.match(all[1]!, ab(/^For toy two, waits until «blugorum grabal»: /, "blugorum grabal"));
  });

  it("a step two applications could take, or whose tool can't take the value, gives the generic UI's reason", async () => {
    const { files, post } = stubApplications();
    const other: Application = { ...post, manifest: { ...post.manifest, application: ab("ovonan"), functions: post.manifest.functions.map((f) => ({ ...f, application: ab("ovonan") })) } };
    const said = async (text: string, ...apps: Application[]) => formatRehearsal(await rehearse(plan(text), sessionOf(apps, []), WHEN)).map((l) => l.trim());
    assert.deepEqual((await said(ab("yol danal vobohal balazun."), files, post, other)).slice(1), [ab("will ask which application: two applications have this act: obohan send, ovonan send", "obohan", "ovonan"), "Will be asked: which application for step 1.", "At most 1 call."]);
    assert.equal((await said(ab("yol davonal vobohal balazun."), files, post))[1], ab("can't be done: /d/ notes is a handle of avonan: a step that turns it into a string for send is missing", "avonan"));
  });
});
