import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Turn } from "../interpret/log.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { inProcessAdapter, PURE } from "./adapter.js";
import { createUiHost, type CallMade, type RehearsedStep } from "./host.js";
import { loadManifest } from "./manifest.js";
import { stubApplications, tables, type StubOptions } from "./test-apps.js";

/** The host is Ezuyon, the person Azozon; *the book* is the post's text, *the file* the file store's own handle. */
const NAME = "ezuyon";
const BOOK = "the book's text";
const sent = (to: string, text = BOOK) => ["post_text", { text, to }];

function ui(options: StubOptions & { policy?: Turn[]; only?: "post" } = {}) {
  const { files, post, calls } = stubApplications(options);
  const host = createUiHost({ applications: options.only ? [post] : [files, post], tables, name: NAME, person: "azozon", ...(options.policy ? { policy: options.policy } : {}) });
  const session = createSession(host, tables);
  const say = async (...texts: string[]): Promise<TurnResult> => {
    let last: TurnResult | undefined;
    for (const text of texts) last = await run(text, session);
    return last!;
  };
  return { calls, session, say };
}
const refusals = (r: TurnResult) => r.readings.map((x) => x.refused);
const names = (r: TurnResult) => r.beyond.map((b) => b.name);
const lines = (r: TurnResult) => r.replies.map((x) => x.ageben ?? x.english);

describe("the generic UI host: each statement kind", () => {
  it("task: runs the action its manifest binds, with the values of its roles", async () => {
    const t = ui();
    const r = await t.say("yol danal vobohal balazun.");
    assert.deepEqual([r.outcome, t.calls], ["ok", [sent("alazun")]]);
    assert.deepEqual(r.effects.map((e) => [e.kind, e.data]), [["call", { application: "obohan", name: "send", tool: "post_text", args: { text: BOOK, to: "alazun" }, basis: "silence" }]]);
  });

  it("task: a composed command runs as its steps; a tool's refusal starts the backup", async () => {
    const t = ui({ refuse: "alazun" });
    assert.equal((await t.say("yol danal vobohal balazun xen danar vobohal bahelan.")).outcome, "ok");
    assert.deepEqual(t.calls, [sent("alazun"), sent("ahelan")]);
    assert.deepEqual(refusals(await t.say("yol d<hi> vobohal balazun.")), ["obohan post_text: no such box"]);
  });

  it("task: several referents ask which one?, and the reply runs it; a missing role is refused, and a prohibition calls nothing", async () => {
    const t = ui();
    assert.equal((await t.say("yol dodozel vobohal balazun.")).asked?.question.kind, "which");
    assert.deepEqual(refusals(await t.say("yol danal vobohal.")), ["send needs /b/"]);
    assert.equal((await t.say("yul danal vobohal balazun.")).outcome, "ok");
    assert.deepEqual(t.calls, []);
  });

  it("question with a blank: runs the query, and its values are the answer", async () => {
    const t = ui();
    const r = await t.say("yel dar zalazun vewal buwen.");
    assert.deepEqual([r.outcome, lines(r)[0], t.calls], ["ok", "d<notes>", [["list_gifts", { from: "alazun", to: "azozon" }]]]);
  });

  it("question with a blank: anything? is answered as what?; what else? and which first? are the log's", async () => {
    const t = ui();
    assert.equal(lines(await t.say("yel der zalazun vewal buwen."))[0], "d<notes>");
    assert.equal(t.calls.length, 1);
    for (const q of ["yel dur zalazun vewal buwen.", "yel dor zalazun vewal buwen."]) assert.deepEqual([(await t.say(q)).replies[0]!.shape, t.calls.length], ["cannotSay", 1], q);
  });

  it("question with a blank: no values answer nothing, unless the log holds an answer", async () => {
    const t = ui({ gifts: {} });
    const r = await t.say("yel dar zahelan vewal buwen.");
    assert.deepEqual([r.outcome, lines(r)[0], r.replies[0]!.english], ["ok", "dal", "nothing."]);
    await t.say("zahelan danal vewal buwen.");
    assert.equal(lines(await t.say("yel dar zahelan vewal buwen."))[0], "danal");
  });

  it("question with a blank: an input that several fit asks which one?", async () => {
    const t = ui();
    const r = await t.say("yel dar zodozel vewal buwen.");
    assert.deepEqual([r.outcome, refusals(r), r.replies.map((x) => x.shape), t.calls], ["refused", ["subject: several referents"], ["whichOne"], []]);
    assert.equal(lines(await t.say("yel zalazun."))[0], "d<notes>");
  });

  it("yes / no question: yes or no by the query that lists it, and can't say with no query", async () => {
    const t = ui();
    const answers = [];
    for (const q of ["yel zalazun davonal vewal buwen.", "yel zahelan davonal vewal buwen.", "yel zazozon davonal vobohal balazun."]) answers.push((await t.say(q)).replies[0]!.shape);
    assert.deepEqual(answers, ["yes", "no", "cannotSay"]);
    const denied = [];
    for (const q of ["yel zalazun davonal vewal vul buwen.", "yel zahelan davonal vewal vul buwen.", "yel zazozon davonal vobohal vul balazun."]) denied.push((await t.say(q)).replies[0]!.shape);
    assert.deepEqual(denied, ["no", "yes", "cannotSay"], "a question that denies gets the other answer");
  });

  it("norm and requirement: logged, and run nothing; a rule the check cannot read is named on the call it did not hold back", async () => {
    for (const rule of ["yul yal danal vobohal balazun hwovul.", `z${NAME} dual vobohal balazun hwovul.`]) {
      const t = ui();
      const r = await t.say(rule);
      assert.deepEqual([r.outcome, r.effects, r.steps, t.session.log.entries.length], ["ok", [], [], 1]);
    }
    const t = ui();
    const rules = ["yol yal danal vobohal balazun.", "yul yal danal vobohal balazun hwovul.", "yul yal zazozon davonal vobohal hwovul."];
    // With one act word it is the person's own turn, refused at once and never logged.
    assert.deepEqual([(await ui().say("yul danal vobohal bahelan hwovul.")).outcome], ["beyond"]);
    const r = await t.say(...rules, "yol danal vobohal balazun.");
    assert.deepEqual([(r.effects[0]!.data as CallMade).unreadRules, t.calls], [rules.map((text) => ({ text, why: ["a command or prohibition states no say"] })), [sent("alazun")]]);
  });

  it("fact, decision, wish: logged, and run nothing", async () => {
    const t = ui();
    for (const text of ["zalazun vowurol.", "thogel zuwen danal vobohal balazun.", "thalom zuwen danal vobohal balazun."]) assert.deepEqual([(await t.say(text)).outcome], ["ok"]);
    assert.deepEqual([t.session.log.entries.length, t.calls], [3, []]);
    assert.equal((await t.say("yel zalazun vowurol.")).replies[0]!.shape, "yes");
  });

  it("scenario: its steps by the evaluator's plan, none of them run", async () => {
    const t = ui();
    const r = await t.say("theyul danal vobohal balazun xan theyul danar vobohal bahelan.");
    const steps = (r.effects[0]!.data as { steps: RehearsedStep[] }).steps;
    assert.deepEqual([r.outcome, r.effects[0]!.kind, steps.map((s) => [s.path, s.application, s.tool])], ["ok", "plan", [["m0", "obohan", "post_text"], ["m1", "obohan", "post_text"]]]);
    assert.deepEqual([t.calls, r.steps], [[], []]);
    // Someone else's scene rehearses nothing of the host's.
    assert.deepEqual((await t.say("theyul zazozon danal vobohal balazun.")).effects, []);
  });
});

describe("the generic UI host: a place, and a tool run in process", () => {
  it("passes the landmark of the call's own hook, asks which one?, and takes no other hook", async () => {
    const text = "@ go.call\ntheyul zwal vavobol oel blurahal bwel.\n\n@ go.gives\nzwal al blwel thewom thohem blarl zwar vavobol oel blwer.\n";
    const manifest = loadManifest(text, { application: "ovonan", functions: { go: { protocol: PURE, tool: "go", params: { where: { from: "place", as: "string" } } } } }, tables);
    const calls: unknown[] = [];
    const tools = inProcessAdapter({ go: (args) => (calls.push(args), { ok: true }) }, (look) => ("name" in look ? [{ value: look.name, name: look.name }] : [{ value: "hall" }, { value: "attic" }]));
    const session = createSession(createUiHost({ applications: [{ manifest, adapters: { [PURE]: tools } }], tables, name: NAME }), tables);
    assert.equal((await run("yol vavobol oel blalazun.", session)).outcome, "ok");
    assert.deepEqual(names(await run("yol vavobol al blalazun.", session)), ["the place: go takes none"]);
    assert.equal((await run("yol vavobol oel blurahal.", session)).asked?.question.kind, "which");
    assert.deepEqual(calls, [{ where: "alazun" }]);
  });

  it("may be called twice, and a function no application has may not", () => {
    const text = "@ go.call\ntheyul zwal vavobol.\n";
    const manifest = loadManifest(text, { application: "ovonan", functions: { go: { protocol: PURE, tool: "go", params: {} } } }, tables);
    const host = createUiHost({ applications: [{ manifest, adapters: { [PURE]: inProcessAdapter({}) } }], tables, name: NAME });
    assert.deepEqual(["go", "come"].map((name) => host.mayRepeat({ application: "ovonan", name })), [true, false]);
  });
});

describe("the generic UI host: handles", () => {
  const MISSING = "/d/ notes is a handle of avonan: a step that turns it into a string for send is missing";

  it("passes a handle to its own application", async () => {
    const t = ui();
    assert.equal((await t.say("yol davonal vavulul.")).outcome, "ok");
    assert.deepEqual(t.calls, [["delete_file", { file: "f1" }]]);
  });

  it("keeps the turn beyond for another application's, naming the missing step, before any step runs", async () => {
    const t = ui();
    for (const text of ["yol davonal vobohal balazun.", "yol danal vobohal balazun xan davonar vobohal balazun.", "theyul davonal vobohal balazun."]) {
      const r = await t.say(text);
      assert.deepEqual([r.outcome, names(r)], ["beyond", [MISSING]]);
    }
    assert.deepEqual([t.calls, t.session.log.entries.length], [[], 0]);
  });
});

describe("the generic UI host: what no function takes is beyond, by name", () => {
  it("another doer, another addressee, a query commanded, a role and a verb no call gives", async () => {
    const t = ui();
    const said: [string, string][] = [
      ["yol zalazun danal vobohal bahelan.", "/z/ is not the host"],
      ["yalazun yol danal vobohal bahelan.", "the call is to someone else"],
      ["yol danal vewal bahelan.", "avonan give only answers: ask it as a question"],
      ["yol davonal vavulul balazun.", "/b/: burn takes none"],
      ["yol vowurol.", "owuro"],
    ];
    for (const [text, why] of said) assert.equal(names(await t.say(text))[0], why);
    assert.deepEqual(t.calls, []);
  });
});

describe("the generic UI host: the gate", () => {
  const BAN = `z${NAME} dual vobohal balazun hwovul.`;
  const FORBIDDEN = `forbidden: z${NAME} d<${BOOK}> vobohal balazun.`;

  it("a person's command runs on silence, and not on a ban, which names the host as the agent", async () => {
    const t = ui({ only: "post" });
    await t.say(BAN);
    assert.deepEqual(refusals(await t.say("yol danal vobohal balazun.")), [FORBIDDEN]);
    assert.equal((await t.say("yol danal vobohal bahelan.")).outcome, "ok");
    assert.deepEqual(t.calls, [sent("ahelan")]);
  });

  it("a ban on another agent holds nothing back; the policy's turns count with the conversation's", async () => {
    const other = ui({ only: "post", policy: [{ speaker: "policy", at: 0, text: "zalazun dual vobohal balazun hwovul." }] });
    assert.equal((await other.say("yol danal vobohal balazun.")).effects.length, 1);
    const own = ui({ only: "post", policy: [{ speaker: "policy", at: 0, text: BAN }] });
    assert.deepEqual(refusals(await own.say("yol danal vobohal balazun.")), [FORBIDDEN]);
  });

  it("a standing order's body runs as the person's command, until it is forbidden", async () => {
    const t = ui({ only: "post" });
    const fired = await t.say("yol danal hual vobohal balazun.", "zahelan vowurol.");
    assert.deepEqual([fired.firings.map((f) => f.outcome), t.calls], [["ok"], [sent("alazun")]]);
    assert.deepEqual((await t.say(BAN)).firings.map((f) => f.refused), [FORBIDDEN]);
    assert.equal(t.calls.length, 1);
  });

  it("a host's name that is no name word is refused", () => {
    assert.throws(() => createUiHost({ applications: [], tables, name: "host" }), /no name word/);
  });
});
