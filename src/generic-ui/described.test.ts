import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Silence } from "../agent/permissions/check.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { inProcessAdapter } from "./adapter.js";
import { createUiHost, type CallMade, type RehearsedStep } from "./host.js";
import { loadManifest } from "./manifest.js";
import { bindingOf, fixture, stubApplications, tables, type StubOptions } from "./test-apps.js";
import { ab } from "../ageben-marks.js";

/** The host is Ezuyon, the person Ahelan. The policy lets the host use the files' *give* query, unless a test says otherwise. */
const GRANT = ab("zezuyon vewal hwuval.");
const NOTES = { value: "f1", label: "notes" };
const PLAN = { value: "f2", label: "plan" };
/** *Azozon gave me a file*, and the same seen by the speaker yesterday. */
const GAVE = ab("zazozon davonal vewal buwen.");
const SAW = ab("zazozon thevum blazurom grubal davonal vewal buwen.");
const SEND = ab("yol davonar vobohal balazun.");
const BURN = ab("yol davonar vavulul.");
const listed = ["list_gifts", { from: ab("azozon"), to: ab("ahelan") }];
const posted = (text: string) => ["post_text", { text, to: ab("alazun") }];
const burned = (file: string) => ["delete_file", { file }];

function ui(options: StubOptions & { policy?: string[]; silence?: Silence } = {}) {
  const { files, post, calls } = stubApplications(options);
  const policy = (options.policy ?? [GRANT]).map((text, at) => ({ speaker: "policy", at, text }));
  const session = createSession(createUiHost({ applications: [files, post], tables, name: ab("ezuyon"), person: ab("ahelan"), policy, ...(options.silence ? { silence: options.silence } : {}) }), tables);
  return { calls, say: (text: string): Promise<TurnResult> => run(text, session) };
}
const texts = (...from: { value: string; label: string }[]): StubOptions => ({ giftsAs: "string", gifts: { [ab("azozon")]: from } });
const handles = (...from: { value: string; label: string }[]): StubOptions => ({ gifts: { [ab("azozon")]: from } });
const refusals = (r: TurnResult) => r.readings.flatMap((x) => x.refused ?? []);
const names = (r: TurnResult) => r.beyond.map((b) => b.name);
const made = (r: TurnResult) => r.effects.map((e) => [(e.data as CallMade).tool, (e.data as CallMade).basis]);

describe("the generic UI host: a described role", () => {
  it("one candidate is the referent, and the command runs, in one turn or two", async () => {
    const one = ui(texts(NOTES));
    const r = await one.say(`${SAW} ${SEND}`);
    assert.deepEqual([r.outcome, one.calls, made(r)], ["ok", [listed, posted("f1")], [["list_gifts", "allowed"], ["post_text", "silence"]]]);
    const two = ui(texts(NOTES));
    await two.say(SAW);
    assert.deepEqual(two.calls, []);
    assert.equal((await two.say(SEND)).outcome, "ok");
    assert.deepEqual(two.calls, [listed, posted("f1")]);
  });

  it("the description says which one, not the noun: the store's one file by that noun is another", async () => {
    const t = ui(handles(PLAN));
    await t.say(`${GAVE} ${BURN}`);
    assert.deepEqual(t.calls, [listed, burned("f2")]);
  });

  it("one query serves every step that points back to the noun", async () => {
    const t = ui(handles(NOTES));
    await t.say(ab(`${GAVE} yol davonar vavulul xan davonar vavulul.`));
    assert.deepEqual(t.calls, [listed, burned("f1"), burned("f1")]);
  });

  it("several candidates ask which one?, the date narrowing nothing, and a short reply picks one", async () => {
    for (const [options, command, done] of [[texts(NOTES, PLAN), SEND, posted("f2")], [handles(NOTES, PLAN), BURN, burned("f2")]] as const) {
      const t = ui(options);
      const r = await t.say(`${SAW} ${command}`);
      assert.deepEqual([r.outcome, r.asked?.question.kind, r.replies.map((x) => x.english), t.calls], ["refused", "which", ["Which one?"], [listed]]);
      assert.equal((await t.say("d<plan>.")).outcome, "ok");
      assert.deepEqual(t.calls, [listed, done]);
    }
  });

  it("which one? in a clause join; a reply that names no candidate drops the command", async () => {
    const t = ui(texts(NOTES, PLAN));
    const turn = ab(`${GAVE} yol danal vobohal balazun xan davonar vobohal balazun.`);
    await t.say(turn);
    await t.say("d<plan>.");
    assert.deepEqual(t.calls.slice(1), [listed, posted("f2")]);
    await t.say(turn);
    assert.ok((await t.say("d<other>.")).dropped);
    assert.equal(t.calls.length, 5);
  });

  it("no candidate is refused, naming the description, and a backup runs", async () => {
    const t = ui({ gifts: {} });
    assert.deepEqual(refusals(await t.say(`${GAVE} ${BURN}`)), [`nothing fits «${GAVE.slice(0, -1)}»`]);
    assert.equal((await t.say(ab(`${GAVE} yol davonar vavulul xen danal vobohal balazun.`))).outcome, "ok");
    assert.deepEqual(t.calls.at(-1), posted("the book's text"));
  });

  it("with no fitting query the turn is beyond, naming what nothing yields, and nothing is called", async () => {
    const said: [string, string][] = [
      [ab("zalazun davonal vohurol. yol davonar vavulul."), ab("nothing yields /d/ of «zalazun davonal vohurol»", "zalazun davonal vohurol")],
      [ab("zodozel davonal vewal buwen. yol dodozer vobohal balazun."), ab("nothing yields /z/ of «zodozel davonal vewal buwen»", "zodozel davonal vewal buwen")],
      [ab("zazozon davonal vewal buwen oel blurahal. yol davonar vavulul."), ab("nothing yields /d/ of «zazozon davonal vewal buwen oel blurahal»", "zazozon davonal vewal buwen oel blurahal")],
      [ab("zazozon davonal vewal buwen oel blurahal. yol durahar vobohal balazun."), ab("nothing yields what «zazozon davonal vewal buwen oel blurahal» describes", "zazozon davonal vewal buwen oel blurahal")],
      [ab("zazozon davonal gowurol vewal buwen. yol davonar vavulul."), ab("no query takes gowurol in «zazozon davonal gowurol vewal buwen»", "gowurol", "zazozon davonal gowurol vewal buwen")],
      [ab("zazozon davonal vewal vul buwen. yol davonar vavulul."), ab("«zazozon davonal vewal vul buwen» does not say it is so", "zazozon davonal vewal vul buwen")],
      [ab(`${GAVE} yol davonar dual gavonal vavulul.`), "a described item left out of an *every*"],
      [`${GAVE} ${SEND}`, ab("/d/ from give is a handle of avonan: a step that turns it into a string for send is missing", "avonan")],
    ];
    for (const [text, why] of said) {
      const t = ui();
      const r = await t.say(text);
      assert.deepEqual([r.outcome, names(r), t.calls], ["beyond", [why], []]);
    }
  });

  it("inputs resolve by themselves: one that would need a second query is beyond, and several or none are refused", async () => {
    const t = ui();
    const second = await t.say(ab("zodozel vowurol. zodozer davonal vewal buwen. yol davonar vavulul."));
    assert.deepEqual([second.outcome, names(second)], ["beyond", [ab("/z/ of «zodozer davonal vewal buwen» is described too, and would need a query of its own", "zodozer davonal vewal buwen")]]);
    assert.deepEqual(refusals(await t.say(ab(`zodozel davonal vewal buwen. ${BURN}`))), [ab("/z/ of «zodozel davonal vewal buwen»: several referents", "zodozel davonal vewal buwen")]);
    assert.deepEqual(refusals(await t.say(ab(`zezudan davonal vewal buwen. ${BURN}`))), [ab("/z/ of «zezudan davonal vewal buwen»: no referent", "zezudan davonal vewal buwen")]);
    assert.deepEqual(t.calls, []);
  });

  it("a query fits only the kind its call names", async () => {
    const manifest = loadManifest(fixture("files.txt").replace(ab("theyul zwal dwol vewal bwel."), ab("theyul zwal danal dwol vewal bwel.")), bindingOf("files"), tables);
    const calls: unknown[] = [];
    const tools = inProcessAdapter({ list_gifts: (args) => (calls.push(args), { ok: true, values: [NOTES] }), delete_file: () => ({ ok: true }) }, (look) => ("name" in look ? [{ value: look.name, name: look.name }] : []));
    const policy = [{ speaker: "policy", at: 0, text: GRANT }];
    const session = createSession(createUiHost({ applications: [{ manifest, adapters: { stub: tools } }], tables, name: ab("ezuyon"), person: ab("ahelan"), policy }), tables);
    assert.deepEqual(names(await run(`${GAVE} ${BURN}`, session)), [`nothing yields /d/ of «${GAVE.slice(0, -1)}»`]);
    assert.deepEqual(calls, []);
    assert.equal((await run(ab("zazozon danal vewal buwen. yol danar vavulul."), session)).outcome, "ok");
    assert.deepEqual(calls, [listed[1]]);
  });

  it("a noun first said in a command, a scenario or a wish describes nothing, and is looked up by itself", async () => {
    for (const first of [ab("theyul davonal vavulul."), ab("thalom zuwen davonal vavulul."), ab("yol davonal vavulul.")]) {
      const t = ui();
      await t.say(first);
      assert.equal((await t.say(BURN)).outcome, "ok");
      assert.deepEqual(t.calls.at(-1), burned("f1"));
      assert.ok(!t.calls.some(([tool]) => tool === "list_gifts"));
    }
  });

  it("a scenario shows the query as a step before its act, and a question with a described role is the log's alone", async () => {
    const t = ui(texts(NOTES));
    const r = await t.say(ab(`${GAVE} theyul davonar vobohal balazun.`));
    assert.deepEqual((r.effects[0]!.data as { steps: RehearsedStep[] }).steps.map((s) => [s.path, s.application, s.tool]), [["", ab("avonan"), "list_gifts"], ["", ab("obohan"), "post_text"]]);
    assert.equal((await t.say(ab("yel zalazun davonar vewal buwen."))).replies[0]!.english, "I can't say.");
    assert.equal((await t.say(ab("yel zazozon davonar vewal buwen."))).replies[0]!.shape, "yes");
    assert.deepEqual(t.calls, []);
  });
});

describe("the generic UI host: the gate on a query the person did not name", () => {
  const ACT = ab("zezuyon vewal bahelan.");

  it("silence and a ban refuse it, though the person's own question runs on the same silence", async () => {
    const t = ui({ ...texts(NOTES), policy: [] });
    assert.deepEqual([refusals(await t.say(`${GAVE} ${SEND}`)), t.calls], [[`not allowed: ${ACT}`], []]);
    await t.say(ab("yel dar zazozon vewal buwen."));
    assert.deepEqual(t.calls, [listed]);
    const banned = ui({ ...texts(NOTES), policy: [ab("zezuyon vewal hwuvul.")], silence: "ask" });
    assert.deepEqual([refusals(await banned.say(`${GAVE} ${SEND}`)), banned.calls], [[`forbidden: ${ACT}`], []]);
  });

  it("a ban on the verb holds back a person's own command over a value no span can hold, and silence does not", async () => {
    const odd = { value: "f1", label: "a>b.txt" };
    const banned = ui({ ...texts(odd), policy: [GRANT, ab("zezuyon vobohal hwuvul.")] });
    assert.deepEqual([refusals(await banned.say(`${GAVE} ${SEND}`)), banned.calls], [[ab("forbidden: zezuyon vobohal balazun.", "zezuyon vobohal balazun")], [listed]]);
    const t = ui(texts(odd));
    assert.deepEqual([made(await t.say(`${GAVE} ${SEND}`)), t.calls], [[["list_gifts", "allowed"], ["post_text", "payload"]], [listed, posted("f1")]]);
  });

  it("under the ask setting it asks may I?: yes runs it, then which one?, and no refuses the step", async () => {
    const t = ui({ ...texts(NOTES, PLAN), policy: [], silence: "ask" });
    const r = await t.say(`${GAVE} ${SEND}`);
    assert.deepEqual([r.asked?.question.kind, r.replies.map((x) => x.ageben), t.calls], ["may", [ab("yem zuwen vewal bahelan hwuvam.")], []]);
    assert.equal((await t.say(ab("yaol."))).asked?.question.kind, "which");
    assert.deepEqual(made(await t.say("d<notes>.")), [["list_gifts", "agreed"], ["post_text", "silence"]]);
    assert.deepEqual(t.calls, [listed, posted("f1")]);
    const no = ui({ ...texts(NOTES), policy: [], silence: "ask" });
    await no.say(`${GAVE} ${SEND}`);
    assert.deepEqual([refusals(await no.say(ab("yuol."))), no.calls], [[`not allowed yet: ${ACT}: no`], []]);
  });

  it("a standing order's query is gated the same way at each firing", async () => {
    for (const [policy, fired, calls] of [[[GRANT], undefined, [listed, posted("f1")]], [[], `not allowed: ${ACT}`, []]] as const) {
      const t = ui({ ...texts(NOTES), policy: [...policy] });
      await t.say(GAVE);
      await t.say(ab("yol davonar hual vobohal balazun."));
      assert.deepEqual([(await t.say(ab("zalazun vowurol."))).firings.map((f) => f.refused), t.calls], [[fired], calls]);
    }
  });
});
