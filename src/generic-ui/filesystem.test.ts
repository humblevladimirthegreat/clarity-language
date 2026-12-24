/** End to end over the MCP project's reference filesystem server, on a temporary folder. */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { checkPermission } from "../agent/permissions/check.js";
import type { Turn } from "../interpret/log.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { connectFilesystem, filesystemManifest, filesystemPolicy } from "./filesystem.js";
import { createUiHost, type CallMade } from "./host.js";
import { loadManifest } from "./manifest.js";
import { MCP, type McpAdapter } from "./mcp.js";
import { stubApplications, tables } from "./test-apps.js";

const root = realpathSync(mkdtempSync(join(tmpdir(), "generic-ui-filesystem-")));
let server: McpAdapter;
before(warmSolver);
before(async () => {
  for (const dir of ["notes/old", "plans", "empty"]) mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, "notes/today.txt"), "Walk the dog.");
  writeFileSync(join(root, "plans/one.txt"), "One.");
  writeFileSync(join(root, "plans/two.txt"), "Two.");
  mkdirSync(join(root, "links"));
  symlinkSync(join(root, "notes"), join(root, "links/folder"));
  symlinkSync(join(root, "notes/today.txt"), join(root, "links/file.txt"));
  server = await connectFilesystem([root]);
});
after(async () => {
  await server.close();
  rmSync(root, { recursive: true, force: true });
});

const POLICY = filesystemPolicy("ezuyon", tables);
/** Leave to list a folder when the person did not ask for the list. */
const GRANT: Turn = { speaker: "policy", at: POLICY.length, text: "zezuyon vovonal hwuval." };

function ui(policy: readonly Turn[] = POLICY) {
  const session = createSession(createUiHost({ applications: [{ manifest: filesystemManifest(tables), adapters: { [MCP]: server } }], tables, name: "ezuyon", person: "ahelan", policy }), tables);
  return (text: string): Promise<TurnResult> => run(text, session);
}
const made = (r: TurnResult) => r.effects.map((e) => e.data as CallMade).map(({ tool, args, text }) => [tool, args["path"], ...(text === undefined ? [] : [text])]);
const english = (r: TurnResult): string[] => r.replies.map((x) => x.english);
const reasons = (r: TurnResult): string[] => r.steps.flatMap((s) => (s.refused === undefined ? [] : [s.refused]));

describe("the filesystem server", () => {
  it("reads a file the person names, and gives the server's reason when it cannot", async () => {
    const say = ui();
    assert.deepEqual(made(await say("yol d<notes/today.txt> vanalayebel.")), [["read_text_file", "notes/today.txt", "Walk the dog."]]);
    assert.match(reasons(await say("yol d<notes/none.txt> vanalayebel."))[0]!, /^ovonan read_text_file: /);
    assert.match(reasons(await say("yol d</etc/passwd> vanalayebel."))[0]!, /^ovonan read_text_file: Access denied/);
  });

  it("lists what a folder holds, and says whether it holds one thing", async () => {
    const say = ui();
    // The server gives them in the order of the disk.
    const held = async (folder: string) => english(await say(`yel dar z<${folder}> vovonal.`))[0]!.replace(/\.$/, "").split(" and ").sort();
    assert.deepEqual(await held("plans"), ["plans/one.txt", "plans/two.txt"]);
    assert.deepEqual(await held("notes/"), ["notes/old", "notes/today.txt"]);
    assert.equal(english(await say("yel z<plans> d<plans/two.txt> vovonal."))[0], "Yes.");
    assert.equal(english(await say("yel z<plans> d<plans/six.txt> vovonal."))[0], "No.");
  });

  it("answers nothing for an empty folder, and a file? or a folder? by the kinds of what it holds", async () => {
    const say = ui();
    const first = async (text: string) => (await say(text)).replies[0]!;
    const { ageben, english: nothing } = await first("yel dar z<empty> vovonal.");
    assert.deepEqual([ageben, nothing], ["dal", "nothing."]);
    const [FILE, FOLDER] = ["davonal", "dovonal"];
    for (const [folder, noun, answer] of [["plans", FILE, "Yes."], ["plans", FOLDER, "No."], ["notes", FOLDER, "Yes."], ["empty", FILE, "No."]] as const) assert.equal((await first(`yel z<${folder}> ${noun} vovonal.`)).english, answer, `${folder} ${noun}`);
    // A big file, files: the kinds do not say.
    for (const noun of ["davonal guzemel", "davonalx"]) assert.equal((await say(`yel z<plans> ${noun} vovonal.`)).outcome, "refused", noun);
  });

  it("finds a described file with a list, once the policy grants it, and passes over a folder", async () => {
    const NOTES = "z<notes> davonal vovonal.";
    const READ = "yol davonar vanalayebel.";
    const without = ui();
    await without(NOTES);
    assert.match(reasons(await without(READ))[0]!, /^not allowed/);
    const say = ui([...POLICY, GRANT]);
    await say(NOTES);
    assert.deepEqual(made(await say(READ)), [["list_directory", "notes"], ["read_text_file", "notes/today.txt", "Walk the dog."]]);
  });

  it("asks which one of several files, and the person's reply reads it", async () => {
    const say = ui([...POLICY, GRANT]);
    await say("z<plans> davonal vovonal.");
    const r = await say("yol davonar vanalayebel.");
    assert.equal(r.asked?.question.kind, "which");
    assert.deepEqual(made(await say("d<plans/two.txt>.")), [["list_directory", "plans"], ["read_text_file", "plans/two.txt", "Two."]]);
  });

  it("a ban over every file holds for a file the person names", async () => {
    const say = ui([...POLICY, { speaker: "policy", at: POLICY.length, text: "zezuyon dual gavonal vanalayebel hwuvul." }]);
    assert.match(reasons(await say("yol d<notes/today.txt> vanalayebel."))[0]!, /^forbidden/);
  });
});

/** A rule of the policy, after its own bans. */
const rules = (...texts: string[]): Turn[] => [...POLICY, ...texts.map((text, i) => ({ speaker: "policy", at: POLICY.length + i, text }))];

describe("a rule over a folder or a path", () => {
  const READ = (path: string) => `yol d<${path}> vanalayebel.`;
  const HELD = (folder: string) => `zezuyon dual gwedovonal bl<${folder}> vanalayebel hwuvul.`;
  const FORBIDDEN = /^forbidden: zezuyon /;

  it("holds back a read of a file in a banned folder, however the file and the folder are written", async () => {
    for (const folder of ["notes", "notes/", join(root, "notes")]) {
      const say = ui(rules(HELD(folder)));
      for (const path of ["notes/today.txt", join(root, "notes/today.txt"), "plans/../notes/today.txt", "notes/old/none.txt"]) assert.match(reasons(await say(READ(path)))[0] ?? "it ran", FORBIDDEN, `${folder} ${path}`);
      assert.deepEqual(made(await say(READ("plans/one.txt"))), [["read_text_file", "plans/one.txt", "One."]]);
    }
  });

  it("holds back a read of a file that a list found in a banned folder", async () => {
    for (const folder of ["notes", join(root, "notes")]) {
      const say = ui(rules(HELD("notes"), "zezuyon vovonal hwuval."));
      await say(`z<${folder}> davonal vovonal.`);
      const r = await say("yol davonar vanalayebel.");
      assert.deepEqual([made(r), reasons(r)], [[], [`forbidden: zezuyon d<${folder}/today.txt> vanalayebel.`]]);
    }
  });

  it("holds back a read through a link to the folder, to a file in it, or to one banned file", async () => {
    const folder = ui(rules(HELD("notes")));
    const file = ui(rules("zezuyon d<notes/today.txt> vanalayebel hwuvul."));
    for (const path of ["links/folder/today.txt", "links/file.txt", join(root, "links/file.txt")]) {
      for (const say of [folder, file]) assert.match(reasons(await say(READ(path)))[0] ?? "it ran", FORBIDDEN, path);
      assert.equal(made(await ui()(READ(path))).length, 1, path);
    }
  });

  it("lets a later leave for one file through a ban over its folder, and a later ban over that leave", async () => {
    const leave = (path: string) => `zezuyon d<${path}> vanalayebel hwuval.`;
    for (const path of ["notes/today.txt", join(root, "notes/today.txt")]) {
      assert.equal(made(await ui(rules(HELD("notes"), leave(path)))(READ("notes/today.txt"))).length, 1, path);
      assert.match(reasons(await ui(rules(leave(path), HELD("notes")))(READ("notes/today.txt")))[0] ?? "it ran", FORBIDDEN, path);
    }
  });

  it("holds back one banned file in either spelling, and shows the act in the rule's", async () => {
    const [near, full] = ["notes/today.txt", join(root, "notes/today.txt")];
    for (const [rule, path] of [[near, full], [full, near]] as const) assert.deepEqual(reasons(await ui(rules(`zezuyon d<${rule}> vanalayebel hwuvul.`))(READ(path))), [`forbidden: zezuyon d<${rule}> vanalayebel.`]);
  });
});

describe("a path given to an application that knows no paths", () => {
  it("is held to the folders that the filesystem server's adapter says", async () => {
    const { post, calls } = stubApplications();
    const send = async (...texts: string[]) => {
      const applications = [{ manifest: filesystemManifest(tables), adapters: { [MCP]: server } }, post];
      const session = createSession(createUiHost({ applications, tables, name: "ezuyon", policy: [GRANT, ...texts.map((text) => ({ speaker: "policy", at: 1, text }))] }), tables);
      await run("z<notes> davonal vovonal.", session);
      return run("yol davonar vobohal balazun.", session);
    };
    assert.match(reasons(await send(`zezuyon dual gwedovonal bl<${join(root, "notes")}> vobohal hwuvul.`))[0]!, /^forbidden/);
    assert.deepEqual([(await send()).outcome, calls], ["ok", [["post_text", { text: "notes/today.txt", to: "alazun" }]]]);
  });
});

describe("the policy ban", () => {
  it("forbids writing, sending and running, and not reading", async () => {
    const basis = async (action: "read" | "write" | "send" | "run") => (await checkPermission(POLICY, { action, payload: "notes/new.txt", agent: "ezuyon" }, { tables })).basis;
    assert.deepEqual([await basis("write"), await basis("send"), await basis("run"), await basis("read")], ["forbidden", "forbidden", "forbidden", "silence"]);
  });

  it("holds back a write that an application does offer, over a server that could do it", async () => {
    const manifest = loadManifest(
      "@ write.call\ntheyul zwal dwol varuyol bwel.\n= Suppose A writes O to E.\n\n@ write.gives\nzwel dwol vovonal thewom thohem blarl zwal dwor varuyol bwer.\n= If A writes O to E, that makes E hold O.\n",
      { application: "aruyon", functions: { write: { protocol: MCP, tool: "write_file", params: { content: { from: "d", as: "string" }, path: { from: "b", as: "string" } } } } },
      tables,
    );
    const writable = await connectFilesystem([root], { writes: true });
    try {
      const write = async (policy: readonly Turn[]) => run("yol d<hello> varuyol b<new.txt>.", createSession(createUiHost({ applications: [{ manifest, adapters: { [MCP]: writable } }], tables, name: "ezuyon", policy }), tables));
      const r = await write(POLICY);
      assert.equal(r.outcome, "refused");
      assert.match(reasons(r)[0]!, /^forbidden/);
      assert.equal(existsSync(join(root, "new.txt")), false);
      assert.equal((await write([])).outcome, "ok");
      assert.equal(existsSync(join(root, "new.txt")), true);
    } finally {
      await writable.close();
    }
  });

  it("the server offers no writing tool", async () => {
    await assert.rejects(server.call("write_file", { path: "x.txt", content: "x" }), /has no tool write_file/);
  });
});
