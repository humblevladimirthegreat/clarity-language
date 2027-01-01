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
import { connectFilesystem, filesystemManifest, filesystemPolicy, type FilesystemAdapter } from "./filesystem.js";
import { createUiHost, type CallMade } from "./host.js";
import { loadManifest } from "./manifest.js";
import { MCP } from "./mcp.js";
import { stubApplications, tables } from "./test-apps.js";
import { ab } from "../ageben-marks.js";

const root = realpathSync(mkdtempSync(join(tmpdir(), "generic-ui-filesystem-")));
let server: FilesystemAdapter;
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

const POLICY = filesystemPolicy(ab("ezuyon"), tables);
/** Leave to list a folder when the person did not ask for the list. */
const GRANT: Turn = { speaker: "policy", at: POLICY.length, text: ab("zezuyon vovonal hwuval.") };

function ui(policy: readonly Turn[] = POLICY, silence?: "ask") {
  const session = createSession(createUiHost({ applications: [{ manifest: filesystemManifest(tables), adapters: { [MCP]: server } }], tables, name: ab("ezuyon"), person: ab("ahelan"), policy, ...(silence ? { silence } : {}) }), tables);
  return (text: string): Promise<TurnResult> => run(text, session);
}
const made = (r: TurnResult) => r.effects.map((e) => e.data as CallMade).map(({ tool, args, text }) => [tool, args["path"], ...(text === undefined ? [] : [text])]);
const english = (r: TurnResult): string[] => r.replies.map((x) => x.english);
const reasons = (r: TurnResult): string[] => r.steps.flatMap((s) => (s.refused === undefined ? [] : [s.refused]));

describe("the spellings of a path", () => {
  /** A path in the served folder, absolute and relative to it. */
  const both = (path: string) => [join(root, path), path];
  /** The paths given for `path`, and the folders but the served one and those over it. */
  const spelled = async (path: string) => {
    const { paths, folders } = await server.spellings(path);
    return { paths, folders: folders.filter((f) => !/^\.\/?$/.test(f) && !root.startsWith(f.replace(/\/$/, ""))) };
  };
  const expected = (paths: string[], folders: string[]) => ({ paths: paths.flatMap(both), folders: folders.flatMap(both).flatMap((f) => [f, `${f}/`]) });

  it("are the same however the path is written, and say each folder it sits in with and without a slash", async () => {
    for (const path of ["notes/today.txt", join(root, "notes/today.txt"), "plans/../notes/today.txt"]) assert.deepEqual(await spelled(path), expected(["notes/today.txt"], ["notes"]), path);
    for (const path of ["notes", "notes/", join(root, "notes")]) assert.deepEqual(await spelled(path), expected(["notes"], []), path);
  });

  it("say every folder over a file that is not there", async () => {
    assert.deepEqual(await spelled("notes/old/none.txt"), expected(["notes/old/none.txt"], ["notes/old", "notes"]));
  });

  it("give where a link leads, and the folders there, beside the link's own", async () => {
    for (const write of [(path: string) => path, (path: string) => join(root, path)]) {
      assert.deepEqual(await spelled(write("links/file.txt")), expected(["links/file.txt", "notes/today.txt"], ["links", "notes"]));
      assert.deepEqual(await spelled(write("links/folder/today.txt")), expected(["links/folder/today.txt", "notes/today.txt"], ["links/folder", "links", "notes"]));
      assert.deepEqual(await spelled(write("links/folder")), expected(["links/folder", "notes"], ["links"]));
    }
  });
});

describe("the filesystem server", () => {
  it("reads a file the person names", async () => {
    assert.deepEqual(made(await ui()(ab("yol d<notes/today.txt> vanalayebel."))), [["read_text_file", "notes/today.txt", "Walk the dog."]]);
  });

  it("gives the server's reason when it cannot read a file", async () => {
    const say = ui();
    assert.match(reasons(await say(ab("yol d<notes/none.txt> vanalayebel.")))[0]!, ab(/^ovonan read_text_file: /, "ovonan"));
    assert.match(reasons(await say(ab("yol d</etc/passwd> vanalayebel.")))[0]!, ab(/^ovonan read_text_file: Access denied/, "ovonan"));
  });

  it("lists what a folder holds, and says whether it holds one thing", async () => {
    const say = ui();
    // The server gives them in the order of the disk.
    const held = async (folder: string) => english(await say(ab(`yel dar z<${folder}> vovonal.`)))[0]!.replace(/\.$/, "").split(" and ").sort();
    assert.deepEqual(await held("notes/"), ["notes/old", "notes/today.txt"]);
    assert.equal(english(await say(ab("yel z<plans> d<plans/two.txt> vovonal.")))[0], "Yes.");
    assert.equal(english(await say(ab("yel z<plans> d<plans/six.txt> vovonal.")))[0], "No.");
  });

  it("answers nothing for an empty folder, and a file? or a folder? by the kinds of what it holds", async () => {
    const say = ui();
    const first = async (text: string) => (await say(text)).replies[0]!;
    const { ageben, english: nothing } = await first(ab("yel dar z<empty> vovonal."));
    assert.deepEqual([ageben, nothing], [ab("dal"), "nothing."]);
    const [FILE, FOLDER] = [ab("davonal"), ab("dovonal")];
    for (const [folder, noun, answer] of [["plans", FILE, "Yes."], ["plans", FOLDER, "No."], ["notes", FOLDER, "Yes."], ["empty", FILE, "No."]] as const) assert.equal((await first(ab(`yel z<${folder}> ${noun} vovonal.`))).english, answer, `${folder} ${noun}`);
    // A big file, files: the kinds do not say.
    for (const noun of [ab("davonal guzemel"), ab("davonalx")]) assert.equal((await say(ab(`yel z<plans> ${noun} vovonal.`))).outcome, "refused", noun);
  });

  it("finds a described file with a list, once the policy grants it, and passes over a folder", async () => {
    const NOTES = ab("z<notes> davonal vovonal.");
    const READ = ab("yol davonar vanalayebel.");
    const without = ui();
    await without(NOTES);
    assert.match(reasons(await without(READ))[0]!, /^not allowed/);
    const say = ui([...POLICY, GRANT]);
    await say(NOTES);
    assert.deepEqual(made(await say(READ)), [["list_directory", "notes"], ["read_text_file", "notes/today.txt", "Walk the dog."]]);
  });

  it("asks which one of several files, and the person's reply reads it", async () => {
    const say = ui([...POLICY, GRANT]);
    await say(ab("z<plans> davonal vovonal."));
    const r = await say(ab("yol davonar vanalayebel."));
    assert.equal(r.asked?.question.kind, "which");
    assert.deepEqual(made(await say("d<plans/two.txt>.")), [["list_directory", "plans"], ["read_text_file", "plans/two.txt", "Two."]]);
  });

  it("a ban over every file holds for a file the person names", async () => {
    const say = ui([...POLICY, { speaker: "policy", at: POLICY.length, text: ab("zezuyon dual gavonal vanalayebel hwuvul.") }]);
    assert.match(reasons(await say(ab("yol d<notes/today.txt> vanalayebel.")))[0]!, /^forbidden/);
  });
});

describe("every file that a folder holds", () => {
  /** Suppose you read every file that plans holds. */
  const SCENE = ab("theyul dual gavonal gwedovonal bl<plans> vanalayebel.");
  const EVERY = (folder: string) => ab(`yol dual gavonal gwedovonal bl<${folder}> vanalayebel.`);
  const PLANS = [["list_directory", "plans"], ["read_text_file", "plans/one.txt", "One."], ["read_text_file", "plans/two.txt", "Two."]];
  /** The calls of a turn, in the order of their paths: the server lists in the order of the disk. */
  const sorted = (r: TurnResult) => made(r).sort((a, b) => (String(a) < String(b) ? -1 : 1));

  it("is found with one list that a rule allows, and a folder in it is passed over", async () => {
    const say = ui(rules(GRANT.text));
    assert.deepEqual(made(await say(EVERY("notes"))), [["list_directory", "notes"], ["read_text_file", "notes/today.txt", "Walk the dog."]]);
    assert.deepEqual(made(await say(EVERY("empty"))), [["list_directory", "empty"]]);
  });

  it("is read beside a file the person names, and a folder that is not there gives the server's reason", async () => {
    const say = ui(rules(GRANT.text));
    assert.deepEqual(sorted(await say(ab("yol d<plans/one.txt> dual gavonal gwedovonal bl<plans> vanalayebel."))), [PLANS[0], PLANS[2]]);
    const none = await say(EVERY("none"));
    assert.match(none.readings[0]!.refused!, ab(/^ovonan list_directory: ENOENT/, "ovonan"));
  });

  it("is refused on silence, and asked for where silence asks", async () => {
    assert.match((await ui()(EVERY("plans"))).readings[0]!.refused!, ab(/^not allowed: zezuyon vovonal/, "zezuyon vovonal"));
    const yes = ui(POLICY, "ask");
    assert.equal((await yes(EVERY("plans"))).asked?.question.kind, "may");
    assert.deepEqual(sorted(await yes(ab("yaol."))), PLANS);
    const no = ui(POLICY, "ask");
    await no(EVERY("plans"));
    const told = await no(ab("yuol."));
    assert.deepEqual([made(told), told.effects.length], [[], 0]);
  });

  const FILES = ab("zezuyon dual gavonal vanalayebel hwuvul.");
  // Everything in the folder names no kind, so the list's answer says which of it is a file.
  const EVERYTHING = ab("yol dual gwedovonal bl<notes> vanalayebel.");
  for (const [over, ban, said] of [
    ["files", FILES, EVERY("notes")],
    ["files, when the person names no kind", FILES, EVERYTHING],
    ["what the folder holds", ab("zezuyon dual gwedovonal bl<notes> vanalayebel hwuvul."), EVERY("notes")],
    ["one of them", ab(`zezuyon d<${join(root, "notes/today.txt")}> vanalayebel hwuvul.`), EVERY("notes")],
  ] as const) {
    it(`is held to a ban over ${over}`, async () => {
      const r = await ui(rules(GRANT.text, ban))(said);
      assert.ok(!made(r).some(([tool, path]) => tool === "read_text_file" && path === "notes/today.txt"));
      // It may start with the folder in it, which the server refuses to read.
      assert.match(r.readings[0]!.refused!, said === EVERYTHING ? ab(/^forbidden: zezuyon |EISDIR/, "zezuyon") : FORBIDDEN);
    });
  }

  it("is beyond the host with a word no query takes, or in a scene, and then nothing is called", async () => {
    const say = ui(rules(GRANT.text));
    for (const text of [ab("yol dual gavonal guzemel gwedovonal bl<plans> vanalayebel."), ab("yol dual gavonal gwedanam bl<plans> vanalayebel."), SCENE]) {
      const r = await say(text);
      assert.deepEqual([r.outcome, made(r)], ["beyond", []], text);
    }
  });
});

/** A rule of the policy, after its own bans. */
const rules = (...texts: string[]): Turn[] => [...POLICY, ...texts.map((text, i) => ({ speaker: "policy", at: POLICY.length + i, text }))];

/** What is in a folder, as a rule names it. */
const inFolder = (folder: string): string => `bl<${folder}>`;

const FORBIDDEN = ab(/^forbidden: zezuyon /, "zezuyon");

describe("a rule over a folder or a path", () => {
  const READ = (path: string) => ab(`yol d<${path}> vanalayebel.`);
  const HELD = (folder: string) => ab(`zezuyon dual gwedovonal ${inFolder(folder)} vanalayebel hwuvul.`);

  it("holds back a read of a file in a banned folder that the rule spells another way, and no other read", async () => {
    const say = ui(rules(HELD("notes/")));
    assert.match(reasons(await say(READ(join(root, "notes/today.txt"))))[0] ?? "it ran", FORBIDDEN);
    assert.deepEqual(made(await say(READ("plans/one.txt"))), [["read_text_file", "plans/one.txt", "One."]]);
  });

  it("holds back a read of a file that a list found in a banned folder", async () => {
    const folder = join(root, "notes");
    const say = ui(rules(HELD("notes"), ab("zezuyon vovonal hwuval.")));
    await say(ab(`z<${folder}> davonal vovonal.`));
    const r = await say(ab("yol davonar vanalayebel."));
    assert.deepEqual([made(r), reasons(r)], [[], [ab(`forbidden: zezuyon d<${folder}/today.txt> vanalayebel.`, "zezuyon d<", "/today.txt> vanalayebel.")]]);
  });

  it("holds back a read through a link to the banned folder", async () => {
    assert.match(reasons(await ui(rules(HELD("notes")))(READ("links/folder/today.txt")))[0] ?? "it ran", FORBIDDEN);
  });

  it("holds back a read through a link to one banned file, and no read of it without the ban", async () => {
    assert.match(reasons(await ui(rules(ab("zezuyon d<notes/today.txt> vanalayebel hwuvul.")))(READ("links/file.txt")))[0] ?? "it ran", FORBIDDEN);
    assert.equal(made(await ui()(READ("links/file.txt"))).length, 1);
  });

  it("lets a later leave for one file through a ban over its folder, and a later ban over that leave", async () => {
    const leave = (path: string) => ab(`zezuyon d<${path}> vanalayebel hwuval.`);
    const own = leave(join(root, "notes/today.txt"));
    assert.equal(made(await ui(rules(HELD("notes"), own))(READ("notes/today.txt"))).length, 1);
    assert.match(reasons(await ui(rules(own, HELD("notes")))(READ("notes/today.txt")))[0] ?? "it ran", FORBIDDEN);
  });

  it("holds back one banned file in either spelling, and shows the act in the rule's", async () => {
    const [near, full] = ["notes/today.txt", join(root, "notes/today.txt")];
    for (const [rule, path] of [[near, full], [full, near]] as const) assert.deepEqual(reasons(await ui(rules(ab(`zezuyon d<${rule}> vanalayebel hwuvul.`)))(READ(path))), [ab(`forbidden: zezuyon d<${rule}> vanalayebel.`, "zezuyon d<", "> vanalayebel.")]);
  });
});

describe("a rule over listing a folder", () => {
  /** Why a question got no answer from its query. */
  const unanswered = (r: TurnResult): string[] => r.readings.flatMap((x) => x.refused ?? []);
  const LIST = (folder: string) => ab(`yel dar z<${folder}> vovonal.`);

  it("holds a list back under a ban on reading the folder, and under a ban on the query's own verb", async () => {
    const read = ui(rules(ab("zezuyon d<notes> vanalayebel hwuvul.")));
    assert.match(unanswered(await read(LIST("links/folder")))[0] ?? "it ran", ab(/^forbidden: zezuyon d<[^>]*notes> vanalayebel\.$/, "zezuyon d<[^>", "vanalayebel"));
    assert.match(unanswered(await read(ab("yel z<notes> d<notes/old> vovonal.")))[0] ?? "it ran", FORBIDDEN);
    assert.equal((await read(LIST("plans"))).outcome, "ok");
    assert.match(unanswered(await ui(rules(ab("zezuyon vovonal hwuvul.")))(LIST("plans")))[0] ?? "it ran", FORBIDDEN);
  });

  it("a ban on reading what a folder holds covers a folder in it, and not the folder itself", async () => {
    const say = ui(rules(ab(`zezuyon dual gwedovonal ${inFolder("notes")} vanalayebel hwuvul.`)));
    assert.match(unanswered(await say(LIST("notes/old")))[0] ?? "it ran", FORBIDDEN);
    assert.equal((await say(LIST("notes"))).outcome, "ok");
  });

  it("a leave to read the folder is enough for a list the person did not ask for", async () => {
    const say = ui(rules(ab("zezuyon d<notes> vanalayebel hwuval.")));
    await say(ab("z<notes> davonal vovonal."));
    assert.deepEqual(made(await say(ab("yol davonar vanalayebel.")))[0], ["list_directory", "notes"]);
  });
});

describe("a path given to an application that knows no paths", () => {
  it("is held to the folders that the filesystem server's adapter says", async () => {
    const { post, calls } = stubApplications();
    const send = async (...texts: string[]) => {
      const applications = [{ manifest: filesystemManifest(tables), adapters: { [MCP]: server } }, post];
      const session = createSession(createUiHost({ applications, tables, name: ab("ezuyon"), policy: [GRANT, ...texts.map((text) => ({ speaker: "policy", at: 1, text }))] }), tables);
      await run(ab("z<notes> davonal vovonal."), session);
      return run(ab("yol davonar vobohal balazun."), session);
    };
    assert.match(reasons(await send(ab(`zezuyon dual gwedovonal ${inFolder(join(root, "notes"))} vobohal hwuvul.`)))[0]!, /^forbidden/);
    assert.deepEqual([(await send()).outcome, calls], ["ok", [["post_text", { text: "notes/today.txt", to: ab("alazun") }]]]);
  });
});

describe("the policy ban", () => {
  it("forbids writing, sending and running, and not reading", async () => {
    const basis = async (action: "read" | "write" | "send" | "run") => (await checkPermission(POLICY, { action, payload: "notes/new.txt", agent: ab("ezuyon") }, { tables })).basis;
    assert.deepEqual([await basis("write"), await basis("send"), await basis("run"), await basis("read")], ["forbidden", "forbidden", "forbidden", "silence"]);
  });

  it("holds back a write that an application does offer, over a server that could do it", async () => {
    const manifest = loadManifest(
      ab("@ write.call\ntheyul zwal dwol varuyol bwel.\n= Suppose A writes O to E.\n\n@ write.gives\nzwel dwol vovonal thewom thohem blarl zwal dwor varuyol bwer.\n= If A writes O to E, that makes E hold O.\n", "theyul zwal dwol varuyol bwel", "zwel dwol vovonal thewom thohem blarl zwal dwor varuyol bwer"),
      { application: ab("aruyon"), functions: { write: { protocol: MCP, tool: "write_file", params: { content: { from: "d", as: "string" }, path: { from: "b", as: "string" } } } } },
      tables,
    );
    const writable = await connectFilesystem([root], { writes: true });
    try {
      const write = async (policy: readonly Turn[]) => run(ab("yol d<hello> varuyol b<new.txt>."), createSession(createUiHost({ applications: [{ manifest, adapters: { [MCP]: writable } }], tables, name: ab("ezuyon"), policy }), tables));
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
