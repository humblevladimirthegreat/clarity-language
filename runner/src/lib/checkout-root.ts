/**
 * Where the runner finds the project it runs for. It imports node's own modules only: the hooks load it before every
 * Bash call.
 */
import { existsSync } from "node:fs";
import { dirname, join, sep } from "node:path";

/** The project's settings, from its root. */
export const PROJECT_SETTINGS_FILE = ".runner/project.json";

/**
 * The settings that a runner launched before they existed would refuse in `PROJECT_SETTINGS_FILE`, which it reads again
 * until its reload: they stand in this file beside it, which such a runner does not read, and go back once none is left.
 */
export const ADDED_SETTINGS_FILE = ".runner/project-added.json";

/** Whether `value` holds settings of its own, one a key. */
const isGroup = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** `settings` with those of `added`, a group of both (`hooks`) joined key by key; throws on a setting that both name. */
export function withAdded(settings: Record<string, unknown>, added: Record<string, unknown>, group = ""): Record<string, unknown> {
  const joined = { ...settings };
  for (const [key, value] of Object.entries(added)) {
    const own = settings[key];
    if (own === undefined) joined[key] = value;
    else if (group === "" && isGroup(own) && isGroup(value)) joined[key] = withAdded(own, value, `${key}.`);
    else throw new Error(`\`${group}${key}\` is in both ${PROJECT_SETTINGS_FILE} and ${ADDED_SETTINGS_FILE}`);
  }
  return joined;
}

/** Where a project that installs the runner as a package has it, from its root. */
export const INSTALLED_DIR = ".runner/node_modules/story-runner";

/** The files that say which version an installed runner is, from the project's root. */
export const PIN_FILES: readonly string[] = [".runner/package.json", ".runner/package-lock.json"];

/** Whether this runner is an installed package, not a folder of the project's own. */
export const INSTALLED: boolean = import.meta.dirname.split(sep).includes("node_modules");

/** The runner's folder, from the project's root. */
export const RUNNER_DIR: string = INSTALLED ? INSTALLED_DIR : "runner";

/** The variable that names the project to an installed runner's hook, whose working folder may lie outside it. */
export const PROJECT_ENV = "STORY_RUNNER_PROJECT";

/** The nearest folder from `start` up with settings, or with a `.git` when it has none. */
export function rootFrom(start: string): string {
  let dir = start;
  while (![PROJECT_SETTINGS_FILE, ".git"].some((name) => existsSync(join(dir, name)))) {
    const parent = dirname(dir);
    if (parent === dir) throw new Error(`neither ${start} nor a folder above it has ${PROJECT_SETTINGS_FILE} or .git`);
    dir = parent;
  }
  return dir;
}

/**
 * The checkout this code runs for. A runner in the project's own `runner/` runs for the checkout that holds it. An
 * installed one is shared by the main checkout and every worktree, which reach it through a link, so its own place says
 * nothing: it runs for the checkout it was started in.
 */
export const checkoutRoot = (): string => rootFrom(startOfSearch());

/** The folder from which up the project is looked for. */
const startOfSearch = (): string => (INSTALLED ? (process.env[PROJECT_ENV] ?? process.cwd()) : import.meta.dirname);

/** The nearest folder with a `.git` from where this runner was started up, or null: the root of a project that may have no settings yet. */
export function repositoryRoot(): string | null {
  for (let dir = startOfSearch(); ; dir = dirname(dir)) {
    if (existsSync(join(dir, ".git"))) return dir;
    if (dir === dirname(dir)) return null;
  }
}
