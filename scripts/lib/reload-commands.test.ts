import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { replayAsync } from "./git-replay.ts";
import { SCENES } from "./git-scenes/reload-commands.ts";
import { lockDrift } from "./lock-drift.ts";
import { npmCiLog } from "./node-modules-sync.ts";
import { type AtReload, beforeReload, commandEnv, removeWaitingCommand, runWaitingCommands, setWaitingCommand, waitingCommands, waitingFolder, waitingLine } from "./reload-commands.ts";
import { RELOAD_EXIT } from "./run-queue-modes.ts";
import type { StoryStanding } from "./run-queue-settings.ts";
import { limitsOf, world, type World } from "./run-queue-world.ts";
import { tempCheckout } from "./temp-checkout.ts";

const USER = {};
const session = (id: string): NodeJS.ProcessEnv => ({ CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: id });

let root = "";
let lines: string[] = [];
let stories: Record<string, StoryStanding> = {};

/** Gives each test of a describe a checkout of its own, an empty log and story `foo` open. */
function freshCheckout(): void {
  beforeEach(() => {
    root = tempCheckout("reload-commands-");
    lines = [];
    stories = { foo: "open" };
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));
}

const standing = (id: string): StoryStanding => stories[id] ?? "missing";

/** Sets `command` as the caller `env`, past the hooks. */
const set = (command: string, env: NodeJS.ProcessEnv = USER, after: string | null = null) =>
  setWaitingCommand(root, { command, reason: "a test", after }, { env, standing, denial: async () => null });

/** The reload's reach over `at`: its log and output in `lines`. */
const reach = (at: string, over: Partial<AtReload> = {}): AtReload => ({
  root: at,
  log: (line) => void lines.push(line),
  emit: (chunk) => void lines.push(String(chunk).trim()),
  standing,
  stopAsked: () => false,
  doing: () => {},
  shell: "sh",
  ...over,
});

const read = (file: string): string => (existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8") : "");

describe("commands at reload", () => {
  freshCheckout();

  it("are set, listed and taken back by a session from the main checkout and from a worktree", async () => {
    const { result } = await replayAsync(SCENES, "checkouts");
    for (const [from, n] of [["main", 1], ["worktree", 2]] as const) {
      const got = result[from];
      assert.equal(got.set, true, from);
      assert.deepEqual(got.listed.map((c) => ({ ...c, setAt: "" })), [{ n, command: "echo hi", session: "me", reason: "to greet", after: null, setAt: "" }], from);
      assert.equal(got.taken, `run-queue: took back command ${n}: echo hi`);
      assert.equal(got.left, 0, from);
    }
  });

  it("run in the order set, each once, a failed one not stopping the reload", async () => {
    await set("echo one >> ran.txt; exit 3", session("s1"));
    await set("echo two >> ran.txt && echo said");
    await runWaitingCommands(reach(root));
    assert.equal(read("ran.txt"), "one\ntwo\n");
    assert.deepEqual(lines, [
      "run-queue: command 1 at reload, set by session s1 (a test): echo one >> ran.txt; exit 3",
      "run-queue: command 1 at reload, set by session s1, exited 3; the reload goes on",
      "run-queue: command 2 at reload, set by the user (a test): echo two >> ran.txt && echo said",
      "said",
      "run-queue: command 2 at reload, set by the user, exited 0",
    ]);
    await runWaitingCommands(reach(root));
    assert.equal(read("ran.txt"), "one\ntwo\n", "each runs once");
  });

  it("set with --after wait until the first reload after the story has merged, and run once", async () => {
    await set("echo x >> ran.txt", session("s1"), "foo");
    await runWaitingCommands(reach(root));
    assert.equal(read("ran.txt"), "");
    assert.equal(waitingCommands(root).length, 1);
    stories["foo"] = "done";
    await runWaitingCommands(reach(root));
    await runWaitingCommands(reach(root));
    assert.equal(read("ran.txt"), "x\n");
  });

  it("are ended at their limit, with the processes they started", async () => {
    await set("sleep 30 & sleep 30");
    await runWaitingCommands(reach(root, { limitMs: 50 }));
    assert.match(lines.at(-1)!, /set by the user, ran out of its 0 minutes and was ended; the reload goes on$/);
  });

  it("stop once the runner is asked to stop, the rest left waiting", async () => {
    let stop = false;
    await set("true");
    await set("true");
    const ended = await beforeReload({ ...reach(root, { stopAsked: () => stop, doing: () => void (stop = true) }), sync: { log: () => {}, npmCi: async () => true }, builds: () => [] });
    assert.deepEqual(ended, { code: 0, why: null });
    assert.deepEqual(waitingCommands(root).map((c) => c.n), [2]);
  });

  it("run a session's command as an agent's and the user's as the user's, neither as a runner's child", () => {
    const env = { PATH: "/bin", CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "x", RUN_QUEUE_CHILD: "1" };
    assert.deepEqual(commandEnv(null, env), { PATH: "/bin" });
    assert.deepEqual(commandEnv("s1", env), { PATH: "/bin", CLAUDECODE: "1" });
  });

  it("refuse an agent's release, runner stop and grant with the hook's reason, by the hooks' own functions", async () => {
    const ask = (command: string, env = session("s1")) => setWaitingCommand(root, { command, reason: "a test", after: null }, { env, standing });
    for (const [command, reason] of [
      ["npm run release", /Releasing the site is the user's to do/],
      ["npm run run-queue -- --stop", /Starting, resuming, stopping or reloading the runner is the user's to do/],
      ["echo '{}' > tmp/state/queues/run-queue-grants/g1.json", /The grants folder .* holds the runner commands the user granted/],
    ] as const) {
      const asked = await ask(command);
      assert.equal(asked.ok, false, command);
      assert.match(asked.message, reason);
    }
    assert.deepEqual(waitingCommands(root), []);
    assert.equal((await ask("npm run release", USER)).ok, true, "the user's own command is not checked");
    assert.equal((await ask("npm run hygiene")).ok, true);
  });

  it("are taken back by a session only when it set them, and by the user always", async () => {
    await set("echo user");
    await set("echo other", session("s2"));
    assert.deepEqual(removeWaitingCommand(root, 1, "s1"), { ok: false, message: "run-queue: command 1 was set by the user; a session takes back only a command it set itself" });
    assert.deepEqual(removeWaitingCommand(root, 2, "s1"), { ok: false, message: "run-queue: command 2 was set by session s2; a session takes back only a command it set itself" });
    assert.equal(waitingCommands(root).length, 2);
    assert.equal(removeWaitingCommand(root, 2, null).ok, true);
    assert.deepEqual(removeWaitingCommand(root, 2, null), { ok: false, message: "run-queue: no command 2 waits for a reload" });
    await set("echo next");
    assert.deepEqual(waitingCommands(root).map((c) => c.n), [1, 3], "a number does not come back");
  });

  it("refuse a session with no id, a command that is blank or many lines, a blank reason and an unknown story", async () => {
    assert.match((await set("true", { CLAUDECODE: "1" })).message, /CLAUDE_CODE_SESSION_ID is not set/);
    assert.match((await set("  ")).message, /wants a shell command/);
    assert.match((await set("a\nb")).message, /one line/);
    assert.match((await set("true", USER, "nope")).message, /no story nope to wait for/);
    assert.match((await setWaitingCommand(root, { command: "true", reason: " ", after: null }, { env: USER, standing })).message, /--reason wants why/);
  });

  it("show their writer, reason and story in --status", async () => {
    await set("echo a", session("s1"), "foo");
    await set("echo b");
    assert.deepEqual(waitingCommands(root).map(waitingLine), [
      "command 1 at the first reload after foo merges: echo a (set by session s1: a test)",
      "command 2 at the next reload: echo b (set by the user: a test)",
    ]);
  });
});

describe("the packages at a reload", () => {
  freshCheckout();

  const PACKAGES = { "node_modules/a": { version: "1.0.0" } };
  const GAINED = { ...PACKAGES, "node_modules/b": { version: "2.0.0" } };

  /** `packages` installed in `at`, each with its folder and npm's record of them, as `npm ci` leaves it. */
  function install(at: string, packages: object): void {
    for (const key of Object.keys(packages)) mkdirSync(join(at, key), { recursive: true });
    writeFileSync(join(at, "node_modules", ".package-lock.json"), JSON.stringify({ packages }));
  }

  const lock = (at: string, packages: object): void => writeFileSync(join(at, "package-lock.json"), JSON.stringify({ packages: { "": { name: "x" }, ...packages } }));

  /** A world whose main checkout is in step, whose run ends for a reload; `during` changes it while the run is under way. */
  async function reloading(during: (w: World) => void): Promise<{ w: World; end: () => ReturnType<typeof beforeReload> }> {
    const w = world(["alpha"]);
    lock(w.root, PACKAGES);
    install(w.root, PACKAGES);
    w.limits = limitsOf({ ceiling: 98, reload: true });
    during(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    return { w, end: () => beforeReload({ ...reach(w.root), log: w.deps.log, sync: { log: w.deps.log, npmCi: w.deps.npmCi }, builds: () => ["built-here"] }) };
  }

  it("are installed before the new child starts when the lockfile gained one", async () => {
    const { w, end } = await reloading((at) => lock(at.root, GAINED));
    w.npmCiHook = (checkout) => (install(checkout, GAINED), true);
    assert.deepEqual(await end(), { code: RELOAD_EXIT, why: null });
    assert.deepEqual(w.npmCis, [{ checkout: w.root, log: npmCiLog(w.root, null) }]);
    assert.ok(w.lines.includes("run-queue: session builds under way lose the main checkout's packages while npm ci runs: built-here"));
    assert.deepEqual(lockDrift(w.root), { stale: false, changed: [], missing: [] }, "the new child finds the package");
  });

  it("run no npm ci when they are in step", async () => {
    const { w, end } = await reloading(() => {});
    assert.deepEqual(await end(), { code: RELOAD_EXIT, why: null });
    assert.deepEqual(w.npmCis, []);
  });

  it("are tried once more after a failed npm ci, which ends the run with the reason when it fails again, no command run", async () => {
    const { w, end } = await reloading((at) => lock(at.root, GAINED));
    await setWaitingCommand(w.root, { command: "true", reason: "a test", after: null }, { env: USER, standing });
    let tries = 0;
    w.npmCiHook = () => (tries++, false);
    const why = `npm ci failed in ${w.root} (package.json and package-lock.json may disagree); see ${npmCiLog(w.root, null)}`;
    assert.deepEqual(await end(), { code: 2, why });
    assert.equal(tries, 2);
    assert.equal(waitingCommands(w.root).length, 1);
    w.npmCiHook = (checkout) => tries++ % 2 === 1 && (install(checkout, GAINED), true);
    assert.deepEqual(await end(), { code: RELOAD_EXIT, why: null }, "a second try that passes goes on");
    assert.equal(tries, 4);
    assert.ok(existsSync(join(waitingFolder(w.root), "done", "1.json")));
  });
});
