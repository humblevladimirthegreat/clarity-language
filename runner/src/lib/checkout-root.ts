/**
 * Where the runner finds the project it runs for. It imports node's own modules only: the hooks load it before every
 * Bash call.
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

/** The project's settings, from its root. */
export const PROJECT_SETTINGS_FILE = ".runner/project.json";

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
