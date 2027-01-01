/** Plans that are made for goals over a folder of files (docs/meta/plan-planner.md#files), and run from start to end. */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { turnsOf } from "../src/agent/permissions/cli.js";
import { connectFilesystem, type FilesystemAdapter } from "../src/generic-ui/filesystem.js";
import { warmSolver } from "../src/interpret/solve-warm.js";
import { approvalCode } from "../src/plan/approval.js";
import { readLines } from "../src/plan/record.js";
import { make, startRun, warmPlans, type Left } from "./plan.js";
import { ab } from "../src/ageben-marks.js";

const root = realpathSync(mkdtempSync(join(tmpdir(), "plan-make-files-")));
const folder = join(root, "work");
/** One server for every command here; that a command starts its own is plan-files.test.ts's. */
let server: FilesystemAdapter;
before(warmSolver);
before(() => warmPlans("files"));
before(async () => {
  for (const dir of ["notes/old", "drafts", "empty", "links"]) mkdirSync(join(folder, dir), { recursive: true });
  writeFileSync(join(folder, "top.txt"), "Top.");
  writeFileSync(join(folder, "notes/today.txt"), "Walk the dog.");
  writeFileSync(join(folder, "drafts/one.txt"), "One.");
  writeFileSync(join(folder, "drafts/two.txt"), "Two.");
  symlinkSync(join(folder, "notes"), join(folder, "links/notes"));
  server = await connectFilesystem([folder]);
  // A process's first search takes half a second more than the next ones, so it is setup.
  await planFor(HAVE_READ(PATH("top.txt")), MAY_LIST);
});
after(() => server.close());
after(() => rmSync(root, { recursive: true, force: true }));

/** That you have read something, by the words for it. */
const HAVE_READ = (what: string): string => ab(`zezuyon havem ${what} vanalayebel.`);
const PATH = (path: string): string => `d<${path}>`;
/** A file that a folder holds. */
const ONE_OF = (path: string): string => ab(`davonal gwedovonal bl<${path}>`);
/** Every file that a folder holds. */
const EVERY_OF = (path: string): string => ab(`dual gavonal gwedovonal bl<${path}>`);
const MAY_LIST = ab("zezuyon vovonal hwuval.");

let made = 0;
type Made = Left & { file: string; plan: string };
/** The planner's answer, and the plan that it wrote, if any. */
async function planFor(goal: string, ...rules: string[]): Promise<Made> {
  const file = join(root, `plan-${made++}.txt`);
  const left = await make(goal, { app: "files", folder, server, policy: turnsOf(`${rules.join("\n")}\n`), out: file });
  return { ...left, file, plan: left.exit === 0 ? left.lines[0]! : "" };
}
/** Each file that an approved run of a plan read, with its text, in the order of the paths. */
async function readBy({ file, exit, lines }: Made, ...rules: string[]): Promise<{ exit: number; read: [unknown, string | undefined][] }> {
  assert.equal(exit, 0, lines.join("\n"));
  writeFileSync(`${file}.rules`, `${rules.join("\n")}\n`);
  const text = readFileSync(file, "utf8");
  const ran = await startRun(text, { app: "files", folder, server, policy: `${file}.rules`, record: `${file}.jsonl`, approve: await approvalCode(lines[0]!), env: {}, tell: () => {}, ask: async () => undefined, clock: { now: () => 0, sleep: async () => assert.fail("nothing here waits") } });
  const had = readLines(readFileSync(`${file}.jsonl`, "utf8"));
  const read = had.flatMap((l, i): [unknown, string | undefined][] => {
    const answer = had[i + 1];
    return l.kind === "call" && l.call.name === "read" ? [[l.call.args["path"], answer?.kind === "answer" ? answer.text : undefined]] : [];
  });
  return { exit: ran.exit, read: read.sort(([a], [b]) => (String(a) < String(b) ? -1 : 1)) };
}

describe("a plan that is made for a folder of files", () => {
  it("has a plan for a file whose place is given, however its path is written", async () => {
    for (const path of ["./notes/today.txt", join(folder, "notes/today.txt"), "top.txt"]) {
      const plan = await planFor(HAVE_READ(PATH(path)), MAY_LIST);
      assert.equal(plan.plan, ab(`yol d<${path}> vanalayebel.`), plan.lines.join("\n"));
    }
  });

  it("reads a file through a link to its folder", async () => {
    const plan = await planFor(HAVE_READ(PATH("links/notes/today.txt")), MAY_LIST);
    assert.equal(plan.plan, ab("yol d<links/notes/today.txt> vanalayebel."), plan.lines.join("\n"));
    assert.deepEqual(await readBy(plan, MAY_LIST), { exit: 0, read: [["links/notes/today.txt", "Walk the dog."]] });
  });

  it("looks up the one file that a folder holds, and passes over a folder in it", async () => {
    const plan = await planFor(HAVE_READ(ONE_OF("notes")), MAY_LIST);
    assert.equal(plan.plan, ab("yol d<notes/today.txt> vanalayebel."), plan.lines.join("\n"));
    assert.deepEqual(await readBy(plan, MAY_LIST), { exit: 0, read: [["notes/today.txt", "Walk the dog."]] });
  });

  it("doesn't pick one of several files, nor one where there is none", async () => {
    const [several, none] = [await planFor(HAVE_READ(ONE_OF("drafts")), MAY_LIST), await planFor(HAVE_READ(ONE_OF("empty")), MAY_LIST)];
    assert.deepEqual([several.exit, none.exit], [1, 1]);
    assert.match(several.lines.join("\n"), /may be any of these: drafts\/one\.txt .*, drafts\/two\.txt/);
    assert.match(none.lines.join("\n"), ab(/nothing here is «davonal gwedovonal bl<empty>»/, "davonal gwedovonal bl<empty>"));
  });

  it("has no plan that changes a file, reads a folder, or reads a file that isn't there", async () => {
    const changed = await planFor(ab("zezuyon havem d<notes/today.txt> varuyol."), MAY_LIST);
    assert.equal(changed.exit, 3);
    assert.match(changed.lines.join("\n"), /^No plan of any length reaches the goal[^]*No tool brings this about/);
    for (const path of ["notes/old", "notes/tomorrow.txt", "nowhere.txt"]) {
      const { exit, lines } = await planFor(HAVE_READ(PATH(path)), MAY_LIST);
      assert.equal(exit, 3);
      assert.match(lines.join("\n"), new RegExp(`^No plan of any length[^]*only if ${path} is a file`));
    }
  });

  it("says which list it had no leave for, and doesn't guess", async () => {
    const { exit, lines } = await planFor(HAVE_READ(PATH("notes/today.txt")));
    assert.equal(exit, 3);
    assert.match(lines.join("\n"), ab(/^No plan: nobody can tell[^]*whether notes\/today\.txt is a file[^]*ovonan list \(notes\): not allowed: zezuyon vovonal\.\nA rule that allows one/, "ovonan", "zezuyon vovonal"));
  });

  it("keeps out a file that is banned, or whose folder is, by another spelling than the goal's", async () => {
    // Every spelling of a path is tried in src/generic-ui/filesystem.test.ts.
    for (const ban of [ab(`zezuyon d<${join(folder, "notes/today.txt")}> vanalayebel hwuvul.`), ab("zezuyon dual gwedovonal bl<notes> vanalayebel hwuvul.")]) {
      const { exit, lines } = await planFor(HAVE_READ(PATH("links/notes/today.txt")), MAY_LIST, ban);
      assert.equal(exit, 3, `${ban}\n${lines.join("\n")}`);
      assert.match(lines.join("\n"), /No plan: every way to the goal takes a step that a rule bans/);
    }
  });

  it("reads every file of a folder by one step, whatever is in it when it runs", async () => {
    const plan = await planFor(HAVE_READ(EVERY_OF("drafts")), MAY_LIST);
    assert.equal(plan.plan, ab("yol dual gavonal gwedovonal bl<drafts> vanalayebel."), plan.lines.join("\n"));
    assert.match(plan.lines.join("\n"), /At most 1 call for each of .* \(2 now\)[^]*gives 2 now: drafts\/one\.txt and drafts\/two\.txt/);
    writeFileSync(join(folder, "drafts/three.txt"), "Three.");
    try {
      assert.deepEqual(await readBy(plan, MAY_LIST), { exit: 0, read: [["drafts/one.txt", "One."], ["drafts/three.txt", "Three."], ["drafts/two.txt", "Two."]] });
    } finally {
      rmSync(join(folder, "drafts/three.txt"));
    }
  });

  it("says what a plan does for a folder with no file, and does that", async () => {
    const plan = await planFor(HAVE_READ(EVERY_OF("empty")), MAY_LIST);
    assert.match(plan.lines.join("\n"), /gives none now[^]*nothing is done for it, and the goal holds/);
    assert.deepEqual(await readBy(plan, MAY_LIST), { exit: 0, read: [] });
  });

  it("makes a set's plan without the list too, and says that nobody knows how many there are", async () => {
    const { exit, lines } = await planFor(HAVE_READ(EVERY_OF("drafts")));
    assert.equal(exit, 0);
    assert.match(lines.join("\n"), ab(/how many isn't known now[^]*not allowed: zezuyon vovonal\. The run needs a rule that allows it/, "zezuyon vovonal"));
  });

  it("has no plan for every file where a rule bans one of them, their folder or the list, nor for all that a folder with a folder in it holds", async () => {
    for (const ban of [ab(`zezuyon d<${join(folder, "drafts/two.txt")}> vanalayebel hwuvul.`), ab("zezuyon dual gwedovonal bl<drafts> vanalayebel hwuvul.")]) {
      const { exit, lines } = await planFor(HAVE_READ(EVERY_OF("drafts")), MAY_LIST, ban);
      assert.equal(exit, 3, lines.join("\n"));
      assert.match(lines.join("\n"), /every way to the goal takes a step that a rule bans/);
    }
    const unlisted = await planFor(HAVE_READ(EVERY_OF("drafts")), ab("zezuyon vovonal hwuvul."));
    assert.equal(unlisted.exit, 1);
    assert.match(unlisted.lines.join("\n"), /gave no answer: forbidden/);
    const all = await planFor(HAVE_READ(ab("dual gwedovonal bl<notes>")), MAY_LIST);
    assert.equal(all.exit, 3);
    assert.match(all.lines.join("\n"), /^No plan: nobody can tell[^]*only if every thing .* is a file/);
  });

  it("says that it can't be held to an instruction about a file that may be one of the set", async () => {
    const readToo = ab("hwuvol zezuyon d<notes/today.txt> vanalayebel halam blarl zezuyon d<drafts/one.txt> vanalayebel.");
    const one = await planFor(HAVE_READ(PATH("drafts/one.txt")), MAY_LIST, readToo);
    assert.match(one.lines.join("\n"), /reads notes\/today\.txt/);
    const { exit, lines } = await planFor(HAVE_READ(EVERY_OF("drafts")), MAY_LIST, readToo);
    assert.equal(exit, 0);
    assert.match(lines.join("\n"), /can't be read, so a plan may break them:\n.*it names .*, which may be one of those/);
  });
});
