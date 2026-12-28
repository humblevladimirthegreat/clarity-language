/**
 * Where the runner finds the project it runs for. It imports node's own modules only: the hooks load it before every
 * Bash call.
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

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

/** The checkout that holds this module: the nearest folder above it with settings, or with a `.git` when it has none. */
export function checkoutRoot(): string {
  let dir = import.meta.dirname;
  while (![PROJECT_SETTINGS_FILE, ".git"].some((name) => existsSync(join(dir, name)))) {
    const parent = dirname(dir);
    if (parent === dir) throw new Error(`no folder above ${import.meta.dirname} has ${PROJECT_SETTINGS_FILE} or .git`);
    dir = parent;
  }
  return dir;
}
