/** End to end over the stub MCP servers: the wizard's game and a file store, which share the root of *burn*. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Silence } from "../agent/permissions/check.js";
import { SANDBOX } from "../game/scene.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { createUiHost, type CallMade, type RehearsedStep } from "./host.js";
import { filesManifest, filesServer, gameData, over, wizardManifest, wizardServer } from "./stub-apps.js";
import { stubServer, text, type StubSpec } from "./stub-server.js";
import { tables } from "./test-apps.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);
before(() => void gameData());

/** The host is Ezuyon, the person Ahelan. The policy lets the host use the file store's *give* query, unless a test says otherwise. */
const GRANT = ab("zezuyon vewal hwuval.");
/** *Azozon gave me a file. Burn the file.* */
const GAVE = ab("zazozon davonal vewal buwen.");
const BURN = ab("yol davonar vavulul.");
const GIFTS = ["list_gifts", { from: ab("azozon"), to: ab("ahelan") }];
const DELETED = ["delete_file", { file: "file:///notes" }];
/** The hall with a file box in it, so that *the file* may be a thing of the game too. */
const WITH_FILE = { ...SANDBOX, things: [...SANDBOX.things, { id: "papers", thing: "file-box", place: { room: "hall" } }] };

async function ui(options: { scene?: typeof SANDBOX; policy?: string[]; silence?: Silence; tools?: StubSpec["tools"]; timeout?: number } = {}) {
  const wizard = wizardServer(options.scene);
  const files = filesServer(options.tools);
  const applications = [await over(wizardManifest(), wizard), await over(filesManifest(), files, options.timeout)];
  const policy = (options.policy ?? [GRANT]).map((text, at) => ({ speaker: "policy", at, text }));
  const session = createSession(createUiHost({ applications, tables, name: ab("ezuyon"), person: ab("ahelan"), policy, ...(options.silence ? { silence: options.silence } : {}) }), tables);
  return { wizard, files, say: (text: string): Promise<TurnResult> => run(text, session) };
}
const made = (r: TurnResult): CallMade[] => r.effects.map((e) => e.data as CallMade);
const english = (r: TurnResult): string[] => r.replies.map((x) => x.english);
const reasons = (r: TurnResult): string[] => r.steps.flatMap((s) => (s.refused === undefined ? [] : [s.refused]));

describe("the wizard over MCP", () => {
  it("each of the ten verbs runs its tool, and the game says what came of it", async () => {
    const t = await ui();
    const said: string[] = [];
    for (const text of [
      ab("yol vayebel."),
      ab("yol dubogal vohel."),
      // The cookie is in the box: the server says that its resources changed once the box is open.
      ab("yol dugedel vozedal."),
      ab("yol vezuyol balazun."),
      ab("yol daral varal balazun."),
      ab("yol dumewel velobal."),
      ab("yol dumewel vumewel."),
      ab("yol dumewel vewal balazun."),
      ab("yol dohel vohel."),
      ab("yol vavobol oel blurahal."),
      ab("yol dulol vavulul."),
    ])
      said.push(...made(await t.say(text)).map((c) => `${c.tool}: ${c.text!.split("\n")[0]}`));
    assert.deepEqual(said, [
      "look: You are in a school.",
      "open: You open the box.",
      "eat: You eat the cookie.",
      ab("talk: You talk to Alazun.", "Alazun"),
      ab("pay: You pay Alazun.", "Alazun"),
      "take: You pick up the magnifier.",
      "find: You find the magnifier.",
      ab("give: You give the magnifier to Alazun.", "Alazun"),
      "open: You open the door.",
      "go: You go into a room.",
      "burn: You set fire to the wood.",
    ]);
    assert.deepEqual([t.wizard.calls.at(-1), t.files.calls], [["burn", { what: "wizard:wood" }], []]);
  });

  it("each of the other eleven runs its tool too", async () => {
    const t = await ui();
    const said: string[] = [];
    for (const text of [
      ab("yol vehohel."),
      ab("yol dedohel varuyol."),
      ab("yol dubogal vebumol."),
      ab("yol vezuvel."),
      ab("yol dubogal velol."),
      // What is made has no handle yet, so its kind is said as a string.
      ab("yol d<bell> voguyol."),
      ab("yol dududal vobuvul balazun."),
      ab("yol dodozel verewul."),
      ab("yol dohel vohel."),
      ab("yol vowurol oel blurahal."),
      ab("yol veruvol oel bluzahal."),
    ])
      said.push(...made(await t.say(text)).map((c) => `${c.tool}: ${c.text!.split("\n")[0]}`));
    assert.deepEqual(said, [
      "sit: You sit down.",
      "write: You write on a table.",
      "peek: You peek at a box.",
      "sleep: You doze for a moment and wake refreshed.",
      "grow: You make the box grow.",
      "make: You make a bell.",
      ab("pour: You pour out a drink on Alazun.", "Alazun"),
      "unmake: You unmake a dog.",
      "open: You open a door.",
      "walk: You walk into a room.",
      "run: You run into a school.",
    ]);
  });

  it("what the game refuses, it refuses with its own reason", async () => {
    const t = await ui();
    const r = await t.say(ab("yol vavobol oel blurahal."));
    assert.deepEqual([r.outcome, reasons(r)], ["refused", [ab("eguyen go: A door is closed.", "eguyen")]]);
  });

  it("a composed command runs its steps in order, and a refused one stops the rest", async () => {
    const t = await ui();
    assert.equal((await t.say(ab("yol dubogal vohel xan vezuyol balazun."))).outcome, "ok");
    assert.deepEqual(t.wizard.calls, [["open", { what: "wizard:box" }], ["talk", { to: "wizard:guard" }]]);
    assert.equal((await t.say(ab("yol dubogar vohel xan vayebel."))).outcome, "refused");
    assert.deepEqual(t.wizard.calls.slice(2), [["open", { what: "wizard:box" }]]);
  });

  it("a scenario shows its steps and calls no tool", async () => {
    const t = await ui();
    const r = await t.say(ab("theyul dubogal vohel xan theyul vezuyol balazun."));
    assert.deepEqual((r.effects[0]!.data as { steps: RehearsedStep[] }).steps.map((s) => [s.application, s.tool]), [[ab("eguyen"), "open"], [ab("eguyen"), "talk"]]);
    assert.deepEqual([t.wizard.calls, t.files.calls, t.wizard.world.entities["box"]!.state], [[], [], ["closed"]]);
  });
});

it("a server's hint that a tool may be called twice counts for nothing: only the binding says so", async () => {
  const listed = { delete_file: { annotations: { idempotentHint: true } }, list_gifts: { annotations: { readOnlyHint: true } } };
  const manifest = filesManifest();
  const mayRepeat = async (functions: typeof manifest.functions): Promise<boolean[]> => {
    const server = stubServer({ tools: { delete_file: () => text(), list_gifts: () => text() }, listed });
    const host = createUiHost({ applications: [await over({ ...manifest, functions }, server)], tables, name: ab("ezuyon") });
    return ["burn", "give"].map((name) => host.mayRepeat({ application: ab("avonan"), name }));
  };
  assert.deepEqual(await mayRepeat(manifest.functions), [false, false]);
  assert.deepEqual(await mayRepeat(manifest.functions.map((f) => (f.query ? { ...f, binding: { ...f.binding, repeat: true } } : f))), [false, true]);
});

describe("the file store over MCP, beside the wizard", () => {
  it("a fill question and a yes / no question are answered by its query", async () => {
    const t = await ui();
    assert.equal(english(await t.say(ab("yel dar zazozon vewal buwen.")))[0], "notes.");
    assert.equal(english(await t.say(ab("yel zazozon davonal vewal buwen.")))[0], "Yes.");
    // Alazun is in both applications: the one that the query can take is asked about.
    assert.equal(english(await t.say(ab("yel zalazun davonal vewal buwen.")))[0], "No.");
    assert.deepEqual(t.files.calls, [GIFTS, GIFTS, ["list_gifts", { from: ab("alazun"), to: ab("ahelan") }]]);
  });

  it("a described role is found by its query, and the handle it gives goes back to its own application", async () => {
    const t = await ui({ scene: WITH_FILE });
    await t.say(GAVE);
    assert.deepEqual(made(await t.say(BURN)).map((c) => [c.application, c.tool, c.basis]), [[ab("avonan"), "list_gifts", "allowed"], [ab("avonan"), "delete_file", "silence"]]);
    assert.deepEqual([t.files.calls, t.wizard.calls], [[GIFTS, DELETED], []]);
  });

  it("a description's input that both applications know is the one its query can take", async () => {
    const t = await ui();
    await t.say(ab("zalazun davonal vewal buwen."));
    assert.deepEqual(reasons(await t.say(BURN)), [ab("nothing fits «zalazun davonal vewal buwen»", "zalazun davonal vewal buwen")]);
    assert.deepEqual(t.files.calls, [["list_gifts", { from: ab("alazun"), to: ab("ahelan") }]]);
  });

  it("the gate's may I? is asked before the query runs, and the person's yes resumes the command", async () => {
    const t = await ui({ policy: [], silence: "ask" });
    await t.say(GAVE);
    const r = await t.say(BURN);
    assert.deepEqual([r.outcome, r.asked?.question.kind, english(r), t.files.calls], ["refused", "may", [ab("May I use give of avonan?", "avonan")], []]);
    assert.deepEqual(made(await t.say(ab("yaol."))).map((c) => c.basis), ["agreed", "silence"]);
    assert.deepEqual(t.files.calls, [GIFTS, DELETED]);
  });

  it("an act both have is asked about, and only the one the person names is called", async () => {
    for (const [answer, calls] of [[ab("gwedovonal blavonan."), [[], [DELETED]]], [ab("gwedovonal bleguyen."), [[["burn", { what: "wizard:papers" }]], []]]] as const) {
      const t = await ui({ scene: WITH_FILE });
      const r = await t.say(ab("yol davonal vavulul."));
      assert.deepEqual([english(r), t.wizard.calls, t.files.calls], [[ab("Which application: eguyen or avonan?", "eguyen or avonan")], [], []]);
      await t.say(answer);
      assert.deepEqual([t.wizard.calls, t.files.calls], calls);
    }
  });

  it("a call with no answer in time is refused, naming the tool", async () => {
    const t = await ui({ timeout: 20, tools: { delete_file: () => new Promise(() => {}) } });
    const r = await t.say(ab("yol davonal vavulul."));
    assert.deepEqual([r.outcome, reasons(r)], ["refused", [ab("avonan delete_file: no answer in 0.02 seconds; it may still have happened", "avonan")]]);
  });
});
