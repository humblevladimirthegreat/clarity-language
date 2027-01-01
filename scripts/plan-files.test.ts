/** Plans over the first real application, the file server held to its reading tools (docs/meta/plan-executor.md#files): the command on a folder of files. */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { connectFilesystem, type FilesystemAdapter } from "../src/generic-ui/filesystem.js";
import { warmSolver } from "../src/interpret/solve-warm.js";
import { approvalCode } from "../src/plan/approval.js";
import { readLines, type RecordLine } from "../src/plan/record.js";
import { turnsOf } from "../src/agent/permissions/cli.js";
import { check, resumeRun, startRun, warmPlans, type Left, type Starter } from "./plan.js";
import { ab } from "../src/ageben-marks.js";

const root = realpathSync(mkdtempSync(join(tmpdir(), "plan-files-")));
/** The one folder that the server is given; the records and the rules are beside it. */
const folder = join(root, "work");
/** One server for every command here but the one whose own server is the subject. */
let server: FilesystemAdapter;
before(warmSolver);
before(() => warmPlans("files"));
before(async () => {
  for (const dir of ["notes", "drafts/old", "links"]) mkdirSync(join(folder, dir), { recursive: true });
  writeFileSync(join(folder, "notes/today.txt"), "Walk the dog.");
  writeFileSync(join(folder, "drafts/one.txt"), "One.");
  writeFileSync(join(folder, "drafts/two.txt"), "Two.");
  symlinkSync(join(folder, "notes"), join(folder, "links/notes"));
  writeFileSync(join(root, "secret.txt"), "Not yours.");
  server = await connectFilesystem([folder]);
});
after(() => server.close());
after(() => rmSync(root, { recursive: true, force: true }));

/** What, call it O, does notes hold? Then read O. */
const LOOKED_UP = ab("yel dar dwol z<notes> vovonal. yol xan dwor vanalayebel.");
/** Read notes/tomorrow.txt, or failing that notes/today.txt. */
const BACKUP = ab("yol d<notes/tomorrow.txt> vanalayebel xen d<notes/today.txt> vanalayebel.");
/** Read every file that drafts holds. */
const EVERY = ab("yol dual gavonal gwedovonal bl<drafts> vanalayebel.");
const READ = (path: string): string => ab(`yol d<${path}> vanalayebel.`);
const MAY_LIST = ab("zezuyon vovonal hwuval.");
const FILES = { app: "files", folder };

const starter = (): Starter & { told: string[]; asked: string[][] } => {
  const [told, asked] = [[] as string[], [] as string[][]];
  return { told, asked, env: {}, tell: (l) => void told.push(l), ask: async (l) => (asked.push(l), undefined), clock: { now: () => 0, sleep: async () => assert.fail("nothing here waits") } };
};
let runs = 0;
type Ran = Left & { record: string; lines: string[]; told: string[]; asked: string[][]; had: RecordLine[] };
const linesOf = (record: string): RecordLine[] => readLines(readFileSync(record, "utf8"));

/** An approved run of a plan on the folder, on a record of its own. */
const ran = (plan: string, ...rules: string[]): Promise<Ran> => ranBy({ server }, plan, ...rules);
/** The same, with no `server` by one that the command starts and ends. */
async function ranBy(on: { server?: FilesystemAdapter }, plan: string, ...rules: string[]): Promise<Ran> {
  const name = join(root, `run-${runs++}`);
  writeFileSync(`${name}.rules`, `${rules.join("\n")}\n`);
  const by = starter();
  const left = await startRun(plan, { ...FILES, ...on, ...by, policy: `${name}.rules`, record: `${name}.jsonl`, approve: await approvalCode(plan) });
  return { ...left, ...by, record: `${name}.jsonl`, had: linesOf(`${name}.jsonl`) };
}
const of = <K extends RecordLine["kind"]>(lines: readonly RecordLine[], kind: K) => lines.filter((l): l is Extract<RecordLine, { kind: K }> => l.kind === kind);
/** Each file read, with the text that the server gave or why it gave none, in the order of the paths: the server lists in the order of the disk. */
const read = (lines: readonly RecordLine[]): [unknown, string | undefined][] =>
  lines.flatMap((l, i): [unknown, string | undefined][] => {
    const answer = lines[i + 1];
    return l.kind === "call" && l.call.name === "read" ? [[l.call.args["path"], answer?.kind === "answer" ? answer.text : undefined]] : [];
  }).sort(([a], [b]) => (String(a) < String(b) ? -1 : 1));

describe("a plan over a folder of files", () => {
  it("reads a file that it had to look up", async () => {
    const r = await ran(LOOKED_UP);
    assert.deepEqual([r.exit, r.asked, read(r.had)], [0, [], [["notes/today.txt", "Walk the dog."]]], r.lines.join("\n"));
  });

  it("reads the backup when the file is not there", async () => {
    const r = await ran(BACKUP);
    assert.deepEqual([r.exit, read(r.had).map(([path]) => path)], [0, ["notes/today.txt", "notes/tomorrow.txt"]], r.lines.join("\n"));
    assert.deepEqual(read(r.had)[0], ["notes/today.txt", "Walk the dog."]);
    assert.match(read(r.had)[1]![1]!, /ENOENT/);
  });

  it("reads every file that a folder holds, and no folder in it, with leave to list", async () => {
    const r = await ran(EVERY, MAY_LIST);
    assert.deepEqual([r.exit, read(r.had)], [0, [["drafts/one.txt", "One."], ["drafts/two.txt", "Two."]]], r.lines.join("\n"));
    const silent = await ran(EVERY);
    assert.deepEqual([silent.exit, of(silent.had, "call")], [3, []]);
    assert.match(silent.lines.join("\n"), ab(/not allowed: zezuyon vovonal/, "zezuyon vovonal"));
  });

  it("is rehearsed by the paths that it writes out, a banned one with its rule", async () => {
    const out = await check(BACKUP, "files", turnsOf(ab("zezuyon d<notes/today.txt> vanalayebel hwuvul.\n")), { folder, server });
    assert.ok("lines" in out, JSON.stringify(out));
    assert.deepEqual(out.lines.filter((l) => ab(/ovonan|allowed|banned|only when/, "ovonan").test(l)).map((l) => l.trim()), [
      ab("1  ovonan read (path: notes/tomorrow.txt)", "ovonan"),
      "allowed if you approve",
      ab("2  ovonan read (path: notes/today.txt)", "ovonan"),
      "only when step 1 can't be done",
      ab("banned by «zezuyon d<notes/today.txt> vanalayebel hwuvul.»", "zezuyon d<notes/today.txt> vanalayebel hwuvul"),
    ]);
  });

  it("is rehearsed with no file read, and the files of a folder nobody may list are not known", async () => {
    const known = await check(EVERY, "files", turnsOf(`${MAY_LIST}\n`), { folder, server });
    assert.ok("lines" in known, JSON.stringify(known));
    assert.ok(known.lines.includes("At most 2 calls.") && known.lines.includes(ab("Looked up with your permission: ovonan list_directory.", "ovonan")), known.lines.join("\n"));
    const unknown = await check(EVERY, "files", [], { folder, server });
    assert.ok("lines" in unknown && ab(/not known until it runs: not allowed: zezuyon vovonal\.[^]*how many isn't known now/, "zezuyon vovonal").test(unknown.lines.join("\n")), JSON.stringify(unknown));
  });

  it("every result is not confirmed, since the server says nothing that could confirm one, and the log claims none", async () => {
    for (const plan of [LOOKED_UP, BACKUP, EVERY]) {
      const r = await ran(plan, MAY_LIST);
      const results = of(r.had, "result");
      assert.ok(results.length && results.every((l) => l.found === "not confirmed" && l.why === "no query looks it up"), JSON.stringify(results));
      assert.ok(r.lines.includes(`Results not confirmed: ${results.length}.`), r.lines.join("\n"));
      assert.doesNotMatch(readFileSync(r.record.replace(/\.jsonl$/, ".log.gloss"), "utf8"), /today|one\.txt|two\.txt/);
    }
  });
});

describe("a ban on a file or on its folder", () => {
  const onFile = ab(`zezuyon d<${join(folder, "notes/today.txt")}> vanalayebel hwuvul.`);
  const onFolder = ab("zezuyon dual gwedovonal bl<notes/> vanalayebel hwuvul.");

  it("stops the read of an approved plan, by another spelling than the plan's", async () => {
    // Every spelling of a path is tried in src/generic-ui/filesystem.test.ts.
    for (const [ban, path] of [[onFile, "links/notes/today.txt"], [onFolder, "drafts/../notes/today.txt"]] as const) {
      const r = await ran(READ(path), ban);
      assert.deepEqual([r.exit, of(r.had, "call")], [3, []], `${ban} ${path}`);
      assert.match(r.lines.join("\n"), ab(/forbidden: zezuyon /, "zezuyon"));
    }
  });

  it("stops the read of a file that the plan looked up, and one that comes up in a set", async () => {
    // Leave to list, so what stops the run is the ban on the file.
    for (const plan of [LOOKED_UP, EVERY.replace("drafts", "notes")]) {
      const r = await ran(plan, MAY_LIST, onFile);
      assert.deepEqual([r.exit, read(r.had)], [3, []], plan);
      assert.match(r.lines.join("\n"), ab(/forbidden: zezuyon /, "zezuyon"));
    }
  });
});

describe("the server of a run", () => {
  it("is the command's own, and reads nothing outside its folder", async () => {
    const r = await ranBy({}, READ(join(root, "secret.txt")));
    assert.equal(r.exit, 3);
    assert.match(read(r.had)[0]![1]!, /^Access denied/);
  });

  it("is asked again, with no word from the person, when a program died before its answer", async () => {
    for (const tool of ["read", "list"]) {
      const r = await ran(LOOKED_UP);
      const at = r.had.findIndex((l) => l.kind === "call" && l.call.name === tool);
      const cut = join(root, `cut-${tool}.jsonl`);
      writeFileSync(cut, `${readFileSync(r.record, "utf8").split("\n").slice(0, at + 1).join("\n")}\n`);
      const by = starter();
      const left = await resumeRun(cut, { ...by, ...FILES, server });
      assert.deepEqual([left.exit, by.asked], [0, []], left.lines.join("\n"));
      assert.deepEqual(of(linesOf(cut), "call").map((l) => l.call.name), tool === "read" ? ["list", "read", "read"] : ["list", "list", "read"]);
      assert.equal(read(linesOf(cut)).at(-1)![1], "Walk the dog.");
    }
  });
});

describe("--folder", () => {
  it("is needed by the file server alone, and must be a folder", async () => {
    const refused = async (app: string, on?: string): Promise<string> => {
      const out = await check(BACKUP, app, [], on === undefined ? {} : { folder: on });
      const run = await startRun(BACKUP, { app, ...(on === undefined ? {} : { folder: on }), ...starter(), record: join(root, "never.jsonl") });
      assert.ok("refused" in out && run.exit === 1, JSON.stringify(out));
      assert.deepEqual(run.lines.slice(1), out.refused.map((l) => `  ${l}`));
      return out.refused.join();
    };
    assert.match(await refused("files"), /takes --folder/);
    assert.match(await refused("files", join(folder, "none")), /is no folder/);
    assert.match(await refused("wizard", folder), /not for --app wizard/);
  });

  it("is the record's when a run goes on: another one, or another application, is refused", async () => {
    const { record } = await ran(BACKUP);
    const lines = async (more: { app?: string; folder?: string }) => (await resumeRun(record, { ...starter(), ...more })).lines.join("\n");
    assert.match(await lines({ folder: root }), /Nothing was done:[^]*the run is on the folder/);
    assert.match(await lines({ app: "wizard" }), /the run is for --app files, not wizard/);
    for (const same of [{}, FILES]) assert.match(await lines(same), /^The run was over already\./);
  });
});
