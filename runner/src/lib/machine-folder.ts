/**
 * The folder that the runners of every project on a machine share, and the limits in it
 * (runner/docs/slots.md#one-machine). Plain `node` loads this module too, through heavy-lock.mjs, so it imports node's
 * own modules and the project's root finder only, and reads the one setting it needs without the settings' schema.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, isAbsolute, join } from "node:path";

import { ADDED_SETTINGS_FILE, PROJECT_SETTINGS_FILE, withAdded } from "./checkout-root.ts";

/** The variable that names the machine's folder for one process, or for a container that sets it, before the project's settings do. */
export const MACHINE_ENV = "STORY_RUNNER_MACHINE";

/** The machine's limits, in its folder. */
export const LIMITS_FILE = "limits.json";

/** What a machine allows all its projects together; a limit its file leaves out has its default. */
export type MachineLimits = {
  /** Heavy runs at once. */
  heavySlots?: number;
  /** Runs of named test files at once. */
  testSlots?: number;
  /** The memory, in MB, that must be available before a heavy run starts. */
  minFreeMb?: number;
};

/** Each limit with the least it may be. */
const LEAST: Record<keyof MachineLimits, number> = { heavySlots: 1, testSlots: 1, minFreeMb: 0 };

/** The settings at `root` as they are written, those of the added file among them; none when it has no settings file. */
function rawSettings(root: string): Record<string, unknown> {
  const file = join(root, PROJECT_SETTINGS_FILE);
  if (!existsSync(file)) return {};
  const settings = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  const added = join(root, ADDED_SETTINGS_FILE);
  return existsSync(added) ? withAdded(settings, JSON.parse(readFileSync(added, "utf8")) as Record<string, unknown>) : settings;
}

/** The name of the project whose checkout is at `root`; undefined when it has no settings. */
export function projectName(root: string): string | undefined {
  const { name } = rawSettings(root);
  return typeof name === "string" ? name : undefined;
}

/**
 * The machine's folder for the clone whose main checkout is `mainRoot`: the one `STORY_RUNNER_MACHINE` names; else the
 * settings' `machine.folder`, read from the main checkout, so that every worktree of a clone agrees; else `story-runner`
 * in the user's state folder. A `~/` at its start is the user's home.
 */
export function machineFolder(mainRoot: string, env: NodeJS.ProcessEnv = process.env): string {
  const home = env["HOME"] || homedir();
  const set = env[MACHINE_ENV] || (rawSettings(mainRoot)["machine"] as { folder?: string } | undefined)?.folder;
  if (!set) return join(env["XDG_STATE_HOME"] || join(home, ".local", "state"), "story-runner");
  const folder = set.startsWith("~/") ? join(home, set.slice(2)) : set;
  if (!isAbsolute(folder)) throw new Error(`the machine's folder must be an absolute path or start with ~/, not ${set}`);
  return folder;
}

/**
 * What the machine's folder calls the clone whose main checkout is `mainRoot`, in the name of each file of the clone's
 * own there: its project, or its folder's name with no settings, and a hash of its path and its folder's inode. The
 * inode tells two clones apart that two containers each have at one path.
 */
export function cloneName(mainRoot: string): string {
  const inode = statSync(mainRoot, { throwIfNoEntry: false })?.ino ?? 0;
  const hash = createHash("sha256").update(`${mainRoot}\0${inode}`).digest("hex").slice(0, 8);
  return `${(projectName(mainRoot) ?? basename(mainRoot)).replace(/[^\w.-]+/g, "-")}-${hash}`;
}

/** The limits in the machine's folder; none when it has no file for them. A file that says anything else throws, naming what is wrong. */
export function machineLimits(folder: string): MachineLimits {
  const file = join(folder, LIMITS_FILE);
  if (!existsSync(file)) return {};
  let limits: unknown;
  try {
    limits = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`${file} is not JSON: ${(error as Error).message}`, { cause: error });
  }
  if (typeof limits !== "object" || limits === null || Array.isArray(limits)) throw new Error(`${file} must hold an object of limits`);
  for (const [name, value] of Object.entries(limits)) {
    const least = LEAST[name as keyof MachineLimits];
    if (least === undefined) throw new Error(`${file}: no limit is called \`${name}\` (${Object.keys(LEAST).join(", ")})`);
    if (!Number.isInteger(value) || (value as number) < least) throw new Error(`${file}: \`${name}\` must be a whole number of at least ${least}`);
  }
  return limits as MachineLimits;
}
