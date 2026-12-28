/** A run record's file (plan-record-file.ts): what it holds after a crash, and who may hold it, with a second program that is a real process. */
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it, mock } from "node:test";
import { fileURLToPath } from "node:url";

import { writeLine, type RecordLine } from "../../src/plan/record.js";
import { fakeMachine } from "../../runner/src/lib/live-process-fake.ts";
import { newRecord, openRecord, RecordRefused, writeWhole } from "./plan-record-file.ts";
import { tsxChild } from "../../runner/src/lib/tsx-child.ts";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const MODULE = new URL("./plan-record-file.ts", import.meta.url).href;

const START: RecordLine = { kind: "run", plan: "yol dumewel velobal.", zone: "UTC" };
const ASKED: RecordLine = { kind: "reply", at: "plan:0", text: "a café, or none" };
const ENDED: RecordLine = { kind: "ended", at: "plan:0", why: "no reply" };
const textOf = (...lines: RecordLine[]): string => lines.map((l) => `${writeLine(l)}\n`).join("");

const folders: string[] = [];
function folder(): string {
  const dir = mkdtempSync(join(tmpdir(), "plan-record-"));
  folders.push(dir);
  return dir;
}
/** A record on disk that nobody holds. */
function recordOf(text: string): string {
  const path = join(folder(), "run.jsonl");
  writeFileSync(path, text);
  return path;
}
/** Every file beside a record, with its text. */
const beside = (path: string): Record<string, string> => Object.fromEntries(readdirSync(join(path, "..")).map((name) => [name, readFileSync(join(path, "..", name), "utf8")]));
/** The lock that this process leaves on `path`, as text, made to look like another holder's by `change`. */
function leaveLock(path: string, change: (claim: Record<string, unknown>) => void): void {
  const record = openRecord(path);
  const claim = JSON.parse(readFileSync(`${path}.lock`, "utf8").trim()) as Record<string, unknown>;
  record.close();
  change(claim);
  writeFileSync(`${path}.lock`, `\n${JSON.stringify(claim)}\n`);
}
/** More than a process id can be. */
const NO_PID = 2 ** 30;
after(() => folders.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

describe("a record's file", () => {
  it("keeps every line, over a close and an open, in the order they were written", () => {
    const path = join(folder(), "runs", "run.jsonl");
    const first = newRecord(path);
    first.write(START);
    assert.equal(readFileSync(path, "utf8"), textOf(START));
    first.write(ASKED);
    first.close();
    const second = openRecord(path);
    assert.deepEqual(second.lines, [START, ASKED]);
    second.write(ENDED);
    second.close();
    second.close();
    assert.throws(() => second.write(ENDED), /it is closed/);
    assert.deepEqual(beside(path), { "run.jsonl": textOf(START, ASKED, ENDED) });
  });

  it("drops a last line that a crash cut off, and goes on after the lines before it", () => {
    const line = textOf(ASKED);
    const cut = Buffer.from(line).subarray(0, Buffer.from(line).indexOf("é") + 1);
    for (const tail of ['{"kind":"re', line.trimEnd(), cut, "\0\0\0", `${line.slice(0, 9)}\0\0`, `\0\0\0${line.slice(3)}`]) {
      const path = recordOf(textOf(START));
      writeFileSync(path, tail, { flag: "a" });
      const record = openRecord(path);
      assert.deepEqual(record.lines, [START], JSON.stringify(tail));
      assert.equal(readFileSync(path, "utf8"), textOf(START));
      record.write(ENDED);
      record.close();
      assert.equal(readFileSync(path, "utf8"), textOf(START, ENDED));
    }
  });

  it("throws on a line that is broken anywhere else, and changes nothing", () => {
    for (const text of [`${textOf(START)}{"kind":"re\n${textOf(ENDED)}`, `${textOf(START)}\0\0\n${textOf(ENDED)}`, `${textOf(START)}{"kind":"other"}\n`, `${textOf(START)}{"kind":"re\n{"ki`]) {
      const path = recordOf(text);
      assert.throws(() => openRecord(path), /run\.jsonl is broken: /);
      assert.deepEqual(beside(path), { "run.jsonl": text });
    }
  });

  it("refuses a new record where a file is, and to go on with one that is not there, and leaves all as it was", () => {
    const path = recordOf("anything");
    assert.throws(() => newRecord(path), (e) => e instanceof RecordRefused && /run\.jsonl is there already, and a record is for one run$/.test(e.message));
    assert.throws(() => openRecord(join(path, "..", "none.jsonl")), (e) => e instanceof RecordRefused && /^there is no record at .*none\.jsonl$/.test(e.message));
    assert.deepEqual(beside(path), { "run.jsonl": "anything" });
  });

  it("a new record with nothing written leaves no file, and is held from the start", () => {
    const path = join(folder(), "run.jsonl");
    const record = newRecord(path);
    assert.throws(() => newRecord(path), RecordRefused);
    record.close();
    assert.deepEqual(beside(path), {});
  });
});

describe("a record's lock", () => {
  it("holds against this program too, and when the record is reached by a link", () => {
    const path = recordOf(textOf(START));
    const link = join(folder(), "link.jsonl");
    symlinkSync(path, link);
    const record = openRecord(path);
    const held = beside(path);
    for (const way of [path, link]) assert.throws(() => openRecord(way), new RegExp(`run\\.jsonl is held by process ${process.pid}, which is still running`));
    assert.deepEqual(beside(path), held);
    record.close();
    openRecord(link).close();
  });

  it("of another machine counts as held, and the message says which file to delete", () => {
    const path = recordOf(textOf(START));
    leaveLock(path, (claim) => Object.assign(claim, { host: "elsewhere", pid: NO_PID }));
    const held = beside(path);
    assert.throws(() => openRecord(path), (e) => e instanceof RecordRefused && /held by process \d+ on the machine elsewhere.* delete .*run\.jsonl\.lock$/.test(e.message));
    assert.deepEqual(beside(path), held);
    rmSync(`${path}.lock`);
    openRecord(path).close();
  });

  it("of a program that is gone holds nobody up: its process id is free or another's, or it died while it took the lock", () => {
    const path = recordOf(textOf(START));
    const leftovers = [
      () => leaveLock(path, (claim) => (claim["pid"] = NO_PID)),
      () => leaveLock(path, (claim) => (claim["start"] = Number(claim["start"]) + 1)),
      () => writeFileSync(`${path}.lock`, ""),
      () => writeFileSync(`${path}.lock`, '\n{"id":"a","pi'),
    ];
    for (const leave of leftovers) {
      leave();
      openRecord(path).close();
      assert.deepEqual(beside(path), { "run.jsonl": textOf(START) });
    }
  });
});

describe("a record's holder", () => {
  const there = fakeMachine({ [process.pid]: { start: 500 } });
  it("is named by its start, the boot and the host", () => {
    const path = recordOf(textOf(START));
    const record = openRecord(path, there);
    const { id, ...claim } = JSON.parse(readFileSync(`${path}.lock`, "utf8").trim()) as Record<string, unknown>;
    record.close();
    assert.equal(typeof id, "string");
    assert.deepEqual(claim, { pid: process.pid, start: 500, boot: "boot-1", host: "here" });
  });

  it("holds the record while it lives or is on another host, whatever the date does, and not as a zombie, with a reused pid or from before a restart", () => {
    const claim = { id: "a", pid: 4242, start: 500, boot: "boot-1", host: "here" };
    const me = { [process.pid]: { start: 1 } };
    for (const [what, machine, held] of [
      ["alive", fakeMachine({ ...me, 4242: { start: 500 } }), true],
      ["another host", fakeMachine(me, { host: "there" }), true],
      ["a zombie", fakeMachine({ ...me, 4242: { start: 500, state: "Z" } }), false],
      ["a reused pid", fakeMachine({ ...me, 4242: { start: 900 } }), false],
      ["a restart", fakeMachine({ ...me, 4242: { start: 500 } }, { boot: "boot-2" }), false],
    ] as const) {
      const path = recordOf(textOf(START));
      const lock = `\n${JSON.stringify(claim)}\n`;
      writeFileSync(`${path}.lock`, lock);
      for (const days of held ? [-1, 1] : [-1]) {
        utimesSync(`${path}.lock`, Date.now() / 1000 + days * 86_400, Date.now() / 1000 + days * 86_400);
        if (held) assert.throws(() => openRecord(path, machine), RecordRefused, `${what}, ${days} d`);
        else openRecord(path, machine).close();
      }
      assert.deepEqual(beside(path), { "run.jsonl": textOf(START), ...(held ? { "run.jsonl.lock": lock } : {}) }, what);
    }
  });
});

describe("a lock that changes hands while it is read", () => {
  it("is looked at again: the one read was deleted by its holder, and another program has made a new one", () => {
    const path = recordOf(textOf(START));
    leaveLock(path, (claim) => (claim["pid"] = NO_PID));
    const old = readFileSync(`${path}.lock`, "utf8");
    const other = old.replace(/"host":"[^"]*"/, '"host":"elsewhere"');
    // The holder closes and ends just before it is asked after, so it is dead in the file that is open here.
    const kill = mock.method(process, "kill", () => {
      rmSync(`${path}.lock`);
      writeFileSync(`${path}.lock`, other);
      throw Object.assign(new Error("kill ESRCH"), { code: "ESRCH" });
    });
    try {
      assert.throws(() => openRecord(path), /on the machine elsewhere/);
    } finally {
      kill.mock.restore();
    }
    assert.deepEqual(beside(path), { "run.jsonl": textOf(START), "run.jsonl.lock": other });
  });
});

/**
 * What each program of a race runs. `open` waits for its moment and then takes the record or not; `turns` takes it and
 * gives it back, again and again, and says from when to when it had it, on the clock that all processes share.
 */
const PROGRAM = `
import { openRecord } from ${JSON.stringify(MODULE)};
// Milliseconds of the one clock that all processes share: a wall clock is set as each starts, and they drift apart.
const now = () => Number(process.hrtime.bigint()) / 1e6;
const open = (path, from) => {
  while (now() < from);
  try {
    return openRecord(path);
  } catch (error) {
    if (error.name !== "RecordRefused") throw error;
    return error.message;
  }
};
let record;
const DO = {
  open: ({ path, from }) => {
    record = open(path, from);
    return typeof record === "string" ? record : "taken";
  },
  close: () => {
    if (typeof record === "object") record.close();
    return "closed";
  },
  turns: ({ path, from, to }) => {
    const had = [];
    while (now() < to) {
      const mine = open(path, from);
      if (typeof mine === "string") continue;
      had.push([String(process.hrtime.bigint()), String(process.hrtime.bigint())]);
      mine.close();
    }
    return had;
  },
};
process.on("message", (ask) => process.send(DO[ask.do](ask)));
process.send("ready");
`;
type Ask = { do: "open"; path: string; from: number } | { do: "close" } | { do: "turns"; path: string; from: number; to: number };

describe("a record that two programs want", () => {
  // Two real processes, since the lock is between processes; they start once, for all the tests here.
  const programs: ChildProcess[] = [];
  before(async () => {
    const file = join(folder(), "program.mjs");
    writeFileSync(file, PROGRAM);
    const { command, args } = tsxChild(file);
    for (let i = 0; i < 2; i++) programs.push(spawn(command, args, { cwd: ROOT, stdio: ["ignore", "inherit", "inherit", "ipc"] }));
    // A program that crashes answers with that, so no test waits for it.
    for (const program of programs) program.once("exit", () => program.emit("message", "it has ended"));
    await Promise.all(programs.map((program) => once(program, "message")));
  });
  after(() => programs.forEach((program) => program.kill("SIGKILL")));

  const answerOf = async <T>(program: ChildProcess, ask: Ask): Promise<T> => {
    const answer = once(program, "message");
    program.send(ask);
    return ((await answer) as [T])[0];
  };
  const now = (): number => Number(process.hrtime.bigint()) / 1e6;

  it("goes to one of two that find the same dead lock at once, every time", async () => {
    const path = recordOf(textOf(START));
    leaveLock(path, (claim) => (claim["pid"] = NO_PID));
    const dead = readFileSync(`${path}.lock`, "utf8");
    const wins = [0, 0];
    for (let round = 0; round < 80; round++) {
      writeFileSync(`${path}.lock`, dead);
      const from = now() + 1.5;
      // The second starts up to 0.2 ms before or after the first, so that their steps meet in many ways.
      const answers = await Promise.all(programs.map((program, i) => answerOf<string>(program, { do: "open", path, from: from + (i * ((round % 21) - 10)) / 50 })));
      const winner = answers.indexOf("taken");
      assert.ok(winner >= 0 && answers[1 - winner]!.includes(`is held by process ${programs[winner]!.pid},`), `round ${round}: ${answers.join("; ")}`);
      wins[winner]!++;
      await Promise.all(programs.map((program) => answerOf(program, { do: "close" })));
      assert.deepEqual(readdirSync(join(path, "..")), ["run.jsonl"]);
    }
    assert.ok(wins[0] && wins[1], `no race: ${wins.join(" to ")}`);
  });

  it("is never held by both while each takes it and gives it back", async () => {
    const path = recordOf(textOf(START));
    const [from, to] = [now() + 5, now() + 155];
    const had = await Promise.all(programs.map((program) => answerOf<[string, string][]>(program, { do: "turns", path, from, to })));
    assert.ok(had.every((turns) => turns.length), "each had it");
    const all = had.flat().map(([since, till]) => [BigInt(since), BigInt(till)] as const).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    assert.deepEqual(all.filter(([since], i) => i > 0 && since < all[i - 1]![1]), []);
  });

  it("is refused while the other runs, and taken once that one was killed", async () => {
    const [holder] = programs as [ChildProcess];
    const path = recordOf(textOf(START));
    assert.equal(await answerOf(holder, { do: "open", path, from: 0 }), "taken");
    const held = beside(path);
    assert.throws(() => openRecord(path), (e) => e instanceof RecordRefused && e.message.includes(`run.jsonl is held by process ${holder.pid}, `));
    assert.deepEqual(beside(path), held);
    const exit = once(holder, "exit");
    holder.kill("SIGKILL");
    await exit;
    assert.deepEqual(beside(path), held);
    const record = openRecord(path);
    assert.deepEqual(record.lines, [START]);
    record.close();
    assert.deepEqual(beside(path), { "run.jsonl": textOf(START) });
  });
});

describe("a file written whole", () => {
  it("has the new text, and a write that fails leaves nothing behind", () => {
    const dir = folder();
    const path = join(dir, "world.json");
    writeWhole(path, "old");
    writeWhole(path, "new");
    mkdirSync(join(dir, "taken"));
    assert.throws(() => writeWhole(join(dir, "taken"), "text"), /EISDIR|EEXIST|ENOTEMPTY/);
    assert.deepEqual([readdirSync(dir), readFileSync(path, "utf8"), existsSync(join(dir, "taken"))], [["taken", "world.json"], "new", true]);
  });
});
