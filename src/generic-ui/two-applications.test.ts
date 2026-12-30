import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Silence } from "../agent/permissions/check.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { inProcessAdapter, type Found, type RawValue } from "./adapter.js";
import { createUiHost, type Application, type RehearsedStep } from "./host.js";
import { loadManifest, type BindingFile } from "./manifest.js";
import { bindingOf, fixture, tables } from "./test-apps.js";

/** Obohan and Ovonan, two applications that each send, or that each list gifts; the host is Ezuyon, the person Ahelan. */
const SEND = "yol danal vobohal balazun.";
const ASK = "yel gwedovonal blobohan blovonan blel.";
const OBOHAN = "gwedovonal blobohan.";
const OVONAN = "gwedovonal blovonan.";
const GAVE = "zazozon davonal vewal buwen.";
const GRANT = "zezuyon vewal hwuval.";

type Stub = {
  /** The manifest's texts by application file, each with one spelling put in for another. */
  text?: [string, string];
  /** Lines added to the manifest. */
  more?: string;
  binding?: Partial<BindingFile["functions"][string]>;
  /** What it knows by a noun's root. */
  things?: Record<string, Found[]>;
  gifts?: RawValue[];
};
type Kind = "post" | "files" | "both";
const TOOLS = ["post_text", "delete_file", "list_gifts"] as const;

function ui(apps: [name: string, kind: Kind, stub?: Stub][], options: { policy?: string[]; silence?: Silence } = {}) {
  const calls: [string, ...unknown[]][] = [];
  const applications = apps.map(([name, kind, stub = {}]): Application => {
    const files = kind === "both" ? ["files", "post"] : [kind];
    const [from, to] = stub.text ?? ["", ""];
    const functions = Object.fromEntries(files.flatMap((f) => Object.entries(bindingOf(f).functions)).map(([fn, b]) => [fn, fn === "burn" ? b : { ...b, ...stub.binding }]));
    if (kind === "both") delete functions["send"]!.returns;
    const manifest = loadManifest(`${files.map((f) => fixture(`${f}.txt`)).join("\n").replace(from, to)}\n${stub.more ?? ""}`, { application: name, functions }, tables);
    const tools = Object.fromEntries(TOOLS.map((tool) => [tool, (args: object) => (calls.push([name, tool, ...Object.values(args)]), { ok: true as const, ...(tool === "list_gifts" ? { values: stub.gifts ?? [{ value: `${name} gift` }] } : {}) })]));
    const things = new Map(Object.entries(stub.things ?? { ana: [{ value: "text" }], odoze: [{ value: "toy" }], avona: [{ value: "a file" }] }));
    // fallback: a noun the stub does not know finds nothing
    return { manifest, adapters: { stub: inProcessAdapter(tools, (look) => ("name" in look ? [{ value: look.name, name: look.name }] : (things.get(look.noun) ?? []))) } };
  });
  const policy = (options.policy ?? [GRANT]).map((text, at) => ({ speaker: "policy", at, text }));
  const session = createSession(createUiHost({ applications, tables, name: "ezuyon", person: "ahelan", policy, ...(options.silence ? { silence: options.silence } : {}) }), tables);
  const say = async (...texts: string[]): Promise<TurnResult> => {
    let last: TurnResult | undefined;
    for (const text of texts) last = await run(text, session);
    return last!;
  };
  return { calls, say };
}
const posts = (obohan: Stub = {}, ovonan: Stub = {}) => ui([["obohan", "post", obohan], ["ovonan", "post", ovonan]]);
const sent = (app: string, text = "text", to = "alazun") => [app, "post_text", text, to];
const asks = (r: TurnResult) => [r.outcome, r.asked?.question.kind, r.replies.map((x) => x.ageben ?? x.english)];
const TIED = ["refused", "which", [ASK]];

describe("two applications: a tie", () => {
  it("asks which application, naming each, and calls neither; the answer runs the one named", async () => {
    for (const [answer, app] of [[OBOHAN, "obohan"], [OVONAN, "ovonan"], ["danar gwedovonal blovonan.", "ovonan"]] as const) {
      const t = posts();
      const r = await t.say(SEND);
      assert.deepEqual([asks(r), r.replies[0]!.english, t.calls], [TIED, "Which application: obohan or ovonan?", []]);
      assert.equal((await t.say(answer)).outcome, "ok");
      assert.deepEqual(t.calls, [sent(app)]);
    }
  });

  it("a reply that names neither drops the command, and the next command asks again", async () => {
    const t = posts();
    assert.ok((await t.say(SEND, "gwedovonal blalazun.")).dropped);
    assert.deepEqual([asks(await t.say(SEND)), t.calls], [TIED, []]);
  });

  it("one answer serves a whole command, and not the next one", async () => {
    const t = posts();
    await t.say("yol danal vobohal balazun xan danar vobohal bazozon.", OBOHAN);
    assert.deepEqual(t.calls, [sent("obohan"), sent("obohan", "text", "azozon")]);
    assert.deepEqual(asks(await t.say(SEND)), TIED);
  });

  it("things that differ by application wait for the application, not for which one?", async () => {
    const own = (id: string): Stub => ({ binding: { params: { text: { from: "d", as: "handle" }, to: { from: "b", as: "string" } } }, things: { ana: [{ value: id, own: true }] } });
    const t = posts(own("o1"), own("v1"));
    assert.deepEqual(asks(await t.say(SEND)), TIED);
    await t.say(OVONAN);
    assert.deepEqual(t.calls, [sent("ovonan", "v1")]);
    const texts = posts({ things: { ana: [{ value: "one" }, { value: "two" }] } }, { things: { ana: [{ value: "three" }] } });
    await texts.say(SEND);
    assert.deepEqual((await texts.say(OBOHAN)).replies.map((x) => x.english), ["Which one?"]);
    await texts.say("d<two>.");
    assert.deepEqual(texts.calls, [sent("obohan", "two")]);
  });

  it("a scenario shows both and runs neither; a standing order's firing, which nobody can answer, is refused", async () => {
    const t = posts();
    const r = await t.say("theyul danal vobohal balazun.");
    assert.deepEqual((r.effects[0]!.data as { steps: RehearsedStep[] }).steps.map((s) => [s.tool, s.tied]), [[undefined, ["obohan", "ovonan"]]]);
    const fired = await t.say("yol danal hual vobohal balazun.", "zahelan vowurol.");
    assert.deepEqual([fired.firings.map((f) => f.outcome), t.calls], [["refused"], []]);
  });
});

describe("two applications: narrowing by the records", () => {
  it("the kind a call takes, and a role it does not take", async () => {
    const t = posts({}, { text: ["theyul zwal dwol vobohal bwel.", "theyul zwal danal dwol vobohal bwel."] });
    await t.say("yol dodozel vobohal balazun.");
    assert.deepEqual([t.calls, asks(await t.say(SEND))], [[sent("obohan", "toy")], TIED]);
    const noTo = posts({}, { text: ["theyul zwal dwol vobohal bwel.", "theyul zwal dwol vobohal."], binding: { params: { text: { from: "d", as: "string" } } } });
    await noTo.say(SEND, "yol danal vobohal.");
    assert.deepEqual(noTo.calls, [sent("obohan"), ["ovonan", "post_text", "text"]]);
  });

  it("another application's handle, which only one of them takes", async () => {
    const t = ui([["obohan", "files", { things: { avona: [{ value: "f1", own: true }] } }], ["ovonan", "files", { things: {} }]]);
    await t.say("yol davonal vavulul.");
    assert.deepEqual(t.calls, [["obohan", "delete_file", "f1"]]);
  });

  it("a need that the log denies, and not one it says nothing of", async () => {
    const needs = (condition: string): Stub => ({ more: `@ send.needs\nzwal dwol vobohal bwel thebem blarl ${condition}\n` });
    for (const [condition, said] of [["zwer ganozal.", "zalazun ganozal gul."], ["zwer ganozal gul.", "zalazun ganozal."], ["zwar davonal vohurol.", "zezuyon davonal vohurol vul."]] as const) {
      const t = posts(needs(condition));
      assert.deepEqual(asks(await t.say(SEND)), TIED);
      await t.say(said, SEND);
      assert.deepEqual(t.calls, [sent("ovonan")], said);
    }
    const back = posts(needs("zwer ganozal."));
    assert.deepEqual(asks(await back.say("zalazun ganozal gul.", "zalazun ganozal.", SEND)), TIED);
    // What the person denies in so many words counts; what they pass on from someone else does not (interpreter.md#standing).
    const own = posts(needs("zwer ganozal."));
    await own.say("zuwen vuorn zalazun ganozal.", SEND);
    assert.deepEqual(own.calls, [sent("ovonan")]);
    for (const passedOn of ["zazozon vuorn zalazun ganozal.", "zazozon vezuyol darl zalazun ganozal gul."]) assert.deepEqual(asks(await posts(needs("zwer ganozal.")).say(passedOn, SEND)), TIED, passedOn);
    // A span is the text sent, so what is said of it by name is said of it.
    for (const said of ["z<two> ganozal gul.", "z@<two> ganozal gul."]) {
      const text = posts(needs("zwol ganozal."));
      await text.say(said, "yol d<two> vobohal balazun.");
      assert.deepEqual(text.calls, [sent("ovonan", "two")], said);
    }
  });

  it("a query in the application of the act that uses its result comes first", async () => {
    const t = ui([["ovonan", "files", { binding: { returns: "string" } }], ["obohan", "both", { binding: { returns: "string" } }]]);
    assert.equal((await t.say(`${GAVE} yol davonar vobohal balazun.`)).outcome, "ok");
    assert.deepEqual(t.calls.map(([app, tool]) => [app, tool]), [["obohan", "list_gifts"], ["obohan", "post_text"]]);
  });
});

describe("two applications: narrowing by what the person said they want", () => {
  it("a wish or a decision about the act, the application its doer or what holds the thing; the latest stands", async () => {
    for (const said of ["thalom zobohan vobohal.", "thogel zobohan vobohal.", "thalom zuwen dual gwedovonal blobohan vobohal.", "thalom zovonan vobohal. thogel zobohan vobohal."]) {
      const t = posts();
      assert.equal((await t.say(said, SEND)).outcome, "ok", said);
      assert.deepEqual(t.calls, [sent("obohan")], said);
    }
  });

  it("not one about another act, someone else's, or one taken back", async () => {
    for (const said of ["thalom zobohan vavulul.", "thalom zazozon danal gwedovonal blobohan vobohal.", "thalom zobohan vobohal vul.", "thalom zobohan vobohal. thalom zobohan vobohal vul.", "zobohan vobohal."]) {
      const t = posts();
      assert.deepEqual([asks(await t.say(said, SEND)), t.calls], [TIED, []], said);
    }
  });
});

describe("two applications: narrowing by the person", () => {
  it("a command that names what holds the thing, over a stated preference", async () => {
    const t = posts();
    await t.say("thalom zobohan vobohal.", "yol danal gwedovonal blovonan vobohal balazun.");
    assert.deepEqual(t.calls, [sent("ovonan")]);
  });

  it("the thing itself is looked for only where the command says it is held", async () => {
    const t = posts({ things: { ana: [{ value: "one" }] } }, { things: { ana: [{ value: "two" }] } });
    await t.say("yol danal gwedovonal blobohan vobohal balazun.");
    assert.deepEqual(t.calls, [sent("obohan", "one")]);
  });

  it("a holder that is no application stays beyond", async () => {
    const r = await posts().say("yol danal gwedovonal blalazun vobohal balazun.");
    assert.deepEqual([r.outcome, r.beyond.map((b) => b.name)], ["beyond", ["/d/: adjective (gwedovonal) on a noun"]]);
  });
});

describe("two applications: a query", () => {
  const TEXT: Stub = { binding: { returns: "string" } };
  const three = (options = {}) => ui([["obohan", "files", TEXT], ["ovonan", "files", TEXT], ["avonan", "post"]], options);
  const tools = (calls: readonly unknown[][]) => calls.map(([app, tool]) => [app, tool]);

  it("a question that two answer asks which, and is asked again in short", async () => {
    const said: [string, string][] = [
      ["yel dar zazozon vewal buwen.", "yel dar gwedovonal blovonan."],
      ["yel dar zazozon vewal buwen.", "yel gwedovonal blovonan."],
      ["yel zazozon davonal vewal buwen.", "yel gwedovonal blovonan."],
    ];
    for (const [question, again] of said) {
      const t = three();
      const r = await t.say(question);
      assert.deepEqual([r.outcome, r.readings[0]!.refused, r.replies.map((x) => x.ageben), t.calls], ["refused", "two applications have this question: obohan give, ovonan give", [ASK], []]);
      const done = await t.say(again);
      assert.deepEqual([done.outcome, done.readings.map((x) => x.refused)], ["ok", [undefined]], `${question} ${again}`);
      assert.deepEqual(tools(t.calls), [["ovonan", "list_gifts"]], again);
    }
  });

  it("a question that names one, or that a preference settles, calls that one", async () => {
    const t = three();
    await t.say("yel dar gwedovonal blobohan zazozon vewal buwen.", "thalom zovonan vewal.", "yel dar zazozon vewal buwen.");
    assert.deepEqual(tools(t.calls), [["obohan", "list_gifts"], ["ovonan", "list_gifts"]]);
  });

  it("the query for a described role: named by the description or the command, else asked for, before may I?", async () => {
    const command = "yol davonar vobohal balazun.";
    for (const text of [`zazozon davonal gwedovonal blovonan vewal buwen. ${command}`, `${GAVE} yol davonar gwedovonal blovonan vobohal balazun.`]) {
      const t = three();
      assert.equal((await t.say(text)).outcome, "ok", text);
      assert.deepEqual(tools(t.calls), [["ovonan", "list_gifts"], ["avonan", "post_text"]], text);
    }
    const t = three({ policy: [], silence: "ask" });
    assert.deepEqual([asks(await t.say(`${GAVE} ${command}`)), t.calls], [TIED, []]);
    assert.equal((await t.say(OVONAN)).asked?.question.kind, "may");
    assert.deepEqual(t.calls, []);
    await t.say("yaol.");
    assert.deepEqual(tools(t.calls), [["ovonan", "list_gifts"], ["avonan", "post_text"]]);
  });

  it("the act's application is asked for before the query runs, and the query follows it", async () => {
    const t = ui([["obohan", "both", TEXT], ["ovonan", "both", TEXT]]);
    assert.deepEqual([asks(await t.say(`${GAVE} yol davonar vobohal balazun.`)), t.calls], [TIED, []]);
    await t.say(OVONAN);
    assert.deepEqual(tools(t.calls), [["ovonan", "list_gifts"], ["ovonan", "post_text"]]);
  });
});
