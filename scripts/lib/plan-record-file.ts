/**
 * The file of a plan run's record (docs/meta/plan-executor.md#record): one program holds it at a time, each line is on
 * the disk before the run goes on, and a run that died can be taken up again from what it wrote. No CLI.
 */
import { randomUUID } from "node:crypto";
import { closeSync, existsSync, fstatSync, fsyncSync, ftruncateSync, mkdirSync, openSync, readFileSync, readSync, realpathSync, renameSync, rmSync, statSync, writeFileSync, constants } from "node:fs";
import { dirname, relative, resolve } from "node:path";

import { invariant } from "../../src/assert.js";
import { hasErrnoCode } from "../../src/fs-required.js";
import { readLines, writeLine, type RecordLine } from "../../src/plan/record.js";
import { type Holder, holderOf, holderState, type Machine, realMachine, stillHeld } from "../../runner/src/lib/live-process.mjs";

/** A record's file, held by this program alone until it is closed. */
export type RecordFile = { lines: readonly RecordLine[]; write: (line: RecordLine) => void; close: () => void };

/** The record can't be taken; the message says why, for the person. */
export class RecordRefused extends Error {
  override name = "RecordRefused";
}

/** A path as a message shows it. */
const shown = (path: string): string => relative(process.cwd(), path);

/** A new record at `path`; refused when a file is there already. No file is left when nothing is written. */
export function newRecord(path: string, machine: Machine = realMachine): RecordFile {
  const file = resolve(path);
  mkdirSync(dirname(file), { recursive: true });
  const release = takeLock(file, machine);
  try {
    if (existsSync(file)) throw new RecordRefused(`${shown(file)} is there already, and a record is for one run`);
  } catch (error) {
    release();
    throw error;
  }
  return heldFile(file, [], release);
}

/** The record at `path`, to go on with; refused when there is none, or when a program that still runs holds it. */
export function openRecord(path: string, machine: Machine = realMachine): RecordFile {
  let file: string;
  try {
    // One record has one lock, also when it is reached by a link.
    file = realpathSync(path);
  } catch (error) {
    if (!hasErrnoCode(error, "ENOENT")) throw error;
    throw new RecordRefused(`there is no record at ${shown(resolve(path))}`);
  }
  const release = takeLock(file, machine);
  let fd: number | undefined;
  try {
    fd = openSync(file, constants.O_RDWR | constants.O_APPEND);
    const bytes = readFileSync(fd);
    const whole = wholeLines(bytes);
    const lines = linesOf(bytes.toString("utf8", 0, whole), file);
    if (whole < bytes.length) {
      ftruncateSync(fd, whole);
      fsyncSync(fd);
    }
    return heldFile(file, lines, release, fd);
  } catch (error) {
    if (fd !== undefined) closeSync(fd);
    release();
    throw error;
  }
}

/**
 * How many of a record's bytes are lines that were written to their end. Only the last line can be unfinished, since
 * each is on the disk before the next. A crash leaves such a line with no newline, or with NUL bytes where the file
 * grew and its text never came; a written line has none, since JSON escapes them.
 */
function wholeLines(bytes: Buffer): number {
  const end = bytes.lastIndexOf("\n") + 1;
  if (end < bytes.length || end === 0) return end;
  const last = bytes.subarray(0, end - 1).lastIndexOf("\n") + 1;
  return bytes.subarray(last).includes(0) ? last : end;
}

function linesOf(text: string, file: string): RecordLine[] {
  try {
    return readLines(text);
  } catch (error) {
    throw new Error(`${shown(file)} is broken: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

/** The record at `file`, whose lock is taken, written through `fd`; with none, the first line makes the file. */
function heldFile(file: string, lines: readonly RecordLine[], release: () => void, fd?: number): RecordFile {
  let state: "open" | "failed" | "closed" = "open";
  return {
    lines,
    write(line) {
      invariant(state === "open", () => `${shown(file)} takes no line: ${state === "closed" ? "it is closed" : "the line before was not written"}`);
      // A line that fails may be there in part, and one after it would make it a broken line in the middle.
      state = "failed";
      const made = fd === undefined;
      fd ??= openSync(file, "ax");
      writeFileSync(fd, `${writeLine(line)}\n`);
      fsyncSync(fd);
      if (made) syncFolder(dirname(file));
      state = "open";
    },
    close() {
      if (state === "closed") return;
      state = "closed";
      if (fd !== undefined) closeSync(fd);
      release();
    },
  };
}

/** Puts a folder's names on the disk: a new or renamed file can be lost in a power cut until then. */
function syncFolder(folder: string): void {
  const fd = openSync(folder, "r");
  try {
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

/** A line of a lock file: a program that wants the record, or one that gave way. */
type Claim = Holder & { id: string };
type LockLine = Claim | { gone: string };

/**
 * Takes the lock of the record `file`, the file `<file>.lock`, and returns what gives it back; throws `RecordRefused`
 * while another program has it.
 *
 * A dead program's lock is never deleted and made again: between one program's look and its delete, another could have
 * taken the lock over, and both would go on. Instead each program adds a line, its claim, to the end of the one lock
 * file and then reads the file. The holder is the first claim whose program still runs and has not given way. That lets
 * no two in:
 *
 * - The system puts appended lines one after another (`O_APPEND` on a local disk). Of two claims in one file, the later
 *   program reads the earlier claim, so it goes on only if the earlier program is dead or gave way, and neither is undone.
 * - Only the holder deletes the file, when it closes. A program that had the old file open by then could find its own
 *   claim first there, while a third takes a new lock file. So after it has read the claims, a program looks whether the
 *   path still leads to the file it read, and starts again if not. If it does, nobody deletes the file from then on, as
 *   everyone before it in the file is gone.
 *
 * A program that dies between any two steps leaves a dead claim at most, which holds nobody up.
 */
function takeLock(file: string, machine: Machine): () => void {
  const path = `${file}.lock`;
  const mine: Claim = { id: randomUUID(), ...holderOf(process.pid, machine) };
  for (;;) {
    const fd = openSync(path, "a+");
    let taken = false;
    try {
      // A lock that is plainly held is refused without a line of ours in it.
      let holder = holderIn(fd, machine);
      const claimed = !holder;
      if (claimed) {
        addLine(fd, mine);
        holder = holderIn(fd, machine);
      }
      if (!leadsTo(path, fd)) continue;
      invariant(holder, () => `${shown(path)} does not have the claim that was just added to it`);
      if (holder.id !== mine.id) {
        if (claimed) addLine(fd, { gone: mine.id });
        throw new RecordRefused(heldBy(holder, file, path, machine));
      }
      taken = true;
    } finally {
      if (!taken) closeSync(fd);
    }
    return () => {
      // A person may have deleted the lock by hand, and another program made its own since.
      if (leadsTo(path, fd)) rmSync(path);
      closeSync(fd);
    };
  }
}

/** Why the record is refused, for the person. */
function heldBy(claim: Claim, file: string, lock: string, machine: Machine): string {
  const { pid, host } = claim;
  if (holderState(claim, machine) === "elsewhere") return `${shown(file)} is held by process ${pid} on the machine ${host}, which can't be checked from here; if no program runs it there, delete ${shown(lock)}`;
  return `${shown(file)} is held by process ${pid}, which is still running`;
}

/** Adds a line in one write. It starts on a line of its own, whatever a crash left before it. */
function addLine(fd: number, line: LockLine): void {
  writeFileSync(fd, `\n${JSON.stringify(line)}\n`);
}

/** The first claim in a lock file whose program still runs and has not given way; one on another machine counts as running. */
function holderIn(fd: number, machine: Machine): Claim | undefined {
  const bytes = Buffer.alloc(fstatSync(fd).size);
  const read = readSync(fd, bytes, 0, bytes.length, 0);
  const lines = bytes.toString("utf8", 0, read).split("\n").flatMap(lockLine);
  const gone = new Set(lines.flatMap((l) => ("gone" in l ? [l.gone] : [])));
  return lines.find((l): l is Claim => "id" in l && !gone.has(l.id) && stillHeld(l, machine));
}

function lockLine(text: string): LockLine[] {
  if (!text) return [];
  try {
    return [JSON.parse(text) as LockLine];
  } catch (error) {
    // fallback: a line that is there in part holds nothing: its program died before it had read the claims, or adds it after ours
    if (error instanceof SyntaxError) return [];
    throw error;
  }
}

/** Whether `path` names the very file that is open as `fd`. */
function leadsTo(path: string, fd: number): boolean {
  const [there, open] = [statSync(path, { bigint: true, throwIfNoEntry: false }), fstatSync(fd, { bigint: true })];
  return there !== undefined && there.ino === open.ino && there.dev === open.dev;
}

/** Write a whole file so that a reader finds the old text or the new one, never a part, and it is on the disk when this returns. */
export function writeWhole(path: string, text: string): void {
  const temp = `${path}.${process.pid}.tmp`;
  try {
    const fd = openSync(temp, "w");
    try {
      writeFileSync(fd, text);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    renameSync(temp, path);
  } catch (error) {
    rmSync(temp, { force: true });
    throw error;
  }
  syncFolder(dirname(path));
}
