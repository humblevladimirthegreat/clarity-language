import assert from "node:assert/strict";
import { request } from "node:http";
import { rmSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { type BacklogStore, forgetStore, provideStore, storeFor } from "./lib/backlog-store-for.ts";
import { seedCloud, seedRoot } from "./lib/backlog-store-seed.ts";
import type { MainCheckout } from "./lib/checkouts.ts";
import type { GitRun } from "./lib/git-run.ts";
import { NOW } from "./lib/git-scenes/runner-ui.ts";
import { ACTIONS, statusBodySchema } from "./lib/runner-api.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import { createRunnerUi, parseArgs } from "./runner-ui.ts";

let root: MainCheckout;
/** Each call a server made to what it runs: the stubs' names with their story, and git's arguments. */
let calls: string[] = [];
let servers: Awaited<ReturnType<typeof createRunnerUi>>[] = [];
/** The unit cap before `setUp` set it: set, the status's workers line asks no git for the main checkout's `.env`. */
let unitCap: string | undefined;

/**
 * Not a git answer: a git that records each call and answers only the two reads of a status, as an empty clone would
 * (its git folder, and no snapshot ref of the backlog's backup), so a write that would commit fails its request.
 */
const recordingGit: GitRun = (_cwd, ...args) => {
  const call = args.join(" ");
  calls.push(`git ${call}`);
  if (call === "rev-parse --path-format=absolute --git-common-dir") return { ok: true, out: `${root}/.git` };
  if (args[0] === "for-each-ref") return { ok: true, out: "" };
  throw new Error(`no git call expected, got git ${call}`);
};

/** The calls but git's reads. */
const runs = (): string[] => calls.filter((call) => !call.startsWith("git "));

function setUp(): void {
  unitCap = process.env["MAX_WORKERS"];
  process.env["MAX_WORKERS"] = "4";
  root = tempCheckout("runner-ui-read-only-");
  seedRoot(root, []);
  calls = [];
  servers = [];
}

async function tearDown(): Promise<void> {
  for (const server of servers) await server.close();
  if (unitCap === undefined) delete process.env["MAX_WORKERS"];
  else process.env["MAX_WORKERS"] = unitCap;
  forgetStore(root);
  rmSync(root, { recursive: true, force: true });
}

/** A server on the test's folder whose every dependency records its call; `o` lays the mode and the hooks over it. */
async function serve(o: { readOnly: boolean; seen?: () => void; end?: (reason: string, code: 1) => void; restart?: (mark: string) => void }): Promise<number> {
  const ui = await createRunnerUi({
    root,
    runsRoot: root,
    port: 0,
    launch: (_root, l) => (calls.push(`launch ${l.resume ? "resume" : "start"}`), { ok: true, message: "stub launched" }),
    cloudLaunch: async (_root, id) => (calls.push(`cloudLaunch ${id}`), { code: 0, out: "" }),
    cloudCancel: async (_root, id) => (calls.push(`cloudCancel ${id}`), { code: 0, out: "" }),
    release: async (_root, id) => (calls.push(`release ${id}`), { code: 0, out: "" }),
    startWatcher: (_root, id) => (calls.push(`startWatcher ${id}`), null),
    git: recordingGit,
    now: () => NOW,
    doctor: async () => [],
    ...o,
  });
  servers.push(ui);
  return ui.port;
}

type Reply = { status: number; allow: string | null; text: string };

/** A request to the server on `port`: the Host a page sends, `headers` laid over it, and `body` when given. */
function ask(port: number, method: string, path: string, headers: Record<string, string> = {}, body?: string): Promise<Reply> {
  return new Promise((done, fail) => {
    const req = request({ host: "127.0.0.1", port, method, path, headers: { Host: `127.0.0.1:${port}`, ...headers } }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => done({ status: res.statusCode ?? 0, allow: res.headers.allow ?? null, text: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", fail);
    req.end(body);
  });
}

/** A store whose every call throws as a clone's store at `stored` does under code at `expected`. */
function otherVersion(stored: number, expected: number): BacklogStore {
  const cause = Object.assign(new Error(`the store is at version ${stored} and this code is at version ${expected}`), { name: "StoreVersionError", stored, expected });
  const thrown = new Error(`the backlog store is at version ${stored} and this code is at version ${expected}: the runner upgrades the store at its next reload`, { cause });
  return new Proxy({}, {
    get: () => () => {
      throw thrown;
    },
  }) as BacklogStore;
}

const REFUSAL = JSON.stringify({ ok: false, message: "this runner UI is read-only (--read-only): it answers GET and HEAD only" });

describe("runner-ui --read-only", () => {
  beforeEach(setUp);
  afterEach(tearDown);

  it("answers 405 with Allow: GET, HEAD to every other method on any path, before the body, the guards and the routes, and runs nothing", async () => {
    let seen = 0;
    const port = await serve({ readOnly: true, seen: () => void (seen += 1) });
    const events = storeFor(root).events();
    const page = { Origin: `http://127.0.0.1:${port}`, "Content-Type": "application/json" };
    const tries: [string, string, Record<string, string>][] = [
      ...ACTIONS.map((action): [string, string, Record<string, string>] => ["POST", `/api/control/${action}`, page]),
      // Each refused before the guard that would answer it otherwise: no Origin (403), no JSON type (415), no route (404).
      ["POST", "/api/control/start", {}],
      ["POST", "/api/control/start", { Origin: page.Origin, "Content-Type": "text/plain" }],
      ["PUT", "/api/status", page],
      ["DELETE", "/", {}],
      ["PATCH", "/api/control/settings", page],
      ["OPTIONS", "/api/control/stop", page],
    ];
    const got: string[] = [];
    for (const [method, path, headers] of tries) {
      const reply = await ask(port, method, path, headers, "{}");
      got.push(`${method} ${path}: ${reply.status} ${reply.allow} ${reply.text}`);
    }
    assert.deepEqual(got, tries.map(([method, path]) => `${method} ${path}: 405 GET, HEAD ${REFUSAL}`));
    assert.deepEqual(calls, [], "no launch, cloud launch, cancel, release, watcher or git");
    assert.deepEqual(storeFor(root).events(), events, "no store event");
    assert.equal(seen, tries.length, "each request is seen as it arrives");
    // The Host guard still comes first.
    assert.equal((await ask(port, "POST", "/api/control/start", { ...page, Host: "evil.example" }, "{}")).status, 403);
  });

  it("serves a HEAD as a GET, with no body", async () => {
    const port = await serve({ readOnly: true });
    const head = await ask(port, "HEAD", "/api/status");
    assert.deepEqual({ ...head, allow: null }, { status: 200, allow: null, text: "" });
  });

  it("says readOnly in /api/status and starts no watcher for a cloud story with none live, where the plain mode starts one", async () => {
    seedCloud(root, "w");
    const readOnly = statusBodySchema.parse(JSON.parse((await ask(await serve({ readOnly: true }), "GET", "/api/status")).text));
    assert.deepEqual([readOnly.readOnly, runs()], [true, []]);
    const plain = statusBodySchema.parse(JSON.parse((await ask(await serve({ readOnly: false }), "GET", "/api/status")).text));
    assert.deepEqual([plain.readOnly, runs()], [false, ["startWatcher w"]]);
  });

  it("ends with exit 1 on a store at another version, once, and never starts again", async () => {
    provideStore(root, otherVersion(3, 4));
    const ends: string[] = [];
    const restarts: string[] = [];
    const port = await serve({ readOnly: true, end: (reason, code) => void ends.push(`${code} ${reason}`), restart: (mark) => void restarts.push(mark) });
    const statuses = [(await ask(port, "GET", "/api/status")).status, (await ask(port, "GET", "/api/status")).status];
    // The ending is asked for once the answer is on its way.
    await new Promise((done) => setImmediate(done));
    assert.deepEqual({ statuses, ends, restarts }, {
      statuses: [500, 500],
      ends: ["1 the backlog store: the backlog store is at version 3 and this code is at version 4: the runner upgrades the store at its next reload; a read-only server does not start again"],
      restarts: [],
    });
  });
});

describe("runner-ui --read-only arguments", () => {
  it("default the port to one the system picks and the idle exit to 15 minutes, and keep a given port, idle exit and root", () => {
    assert.deepEqual(parseArgs(["--read-only"]), { port: 0, readOnly: true, idleMs: 15 * 60_000, root: parseArgs([]).root, verbose: false });
    assert.deepEqual(parseArgs(["--read-only", "--port", "5000", "--idle-exit", "0.5", "--root", "elsewhere"]), { port: 5000, readOnly: true, idleMs: 30_000, root: resolve(process.env["INIT_CWD"] || process.cwd(), "elsewhere"), verbose: false });
  });
});
