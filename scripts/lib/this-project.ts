/**
 * The settings of the project this code runs for (`project-settings.ts`), read once, as a program loads. What names a
 * fact of the project at load time (an area, a folder, the main branch) reads it from here. A change to the file takes
 * effect in a new process, as a change to the code does; the runner reloads for either (`run-queue-reload.ts`).
 *
 * A program with settings that cannot be used ends as it loads, with one line that names each fault, since nothing it
 * would do then could be trusted. Plain `node` loads this module too (`scripts/test.mjs`), so it takes no root from
 * `src/repo-paths.ts`, whose `.js` imports only `tsx` resolves.
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { PROJECT_SETTINGS_FILE, type ProjectSettings, readProjectSettings, settingsRefusal } from "./project-settings.ts";

/** The checkout that holds this module: the nearest folder above it with settings, or with a `.git` when it has none. */
function checkoutRoot(): string {
  let dir = import.meta.dirname;
  while (![PROJECT_SETTINGS_FILE, ".git"].some((name) => existsSync(join(dir, name)))) {
    const parent = dirname(dir);
    if (parent === dir) throw new Error(`no folder above ${import.meta.dirname} has ${PROJECT_SETTINGS_FILE} or .git`);
    dir = parent;
  }
  return dir;
}

/** The settings at `root`; ends the program, with the reason on stderr, when they cannot be used. */
export function settingsOrEnd(root: string): ProjectSettings {
  const unusable = settingsRefusal(root);
  if (unusable !== null) {
    console.error(unusable);
    process.exit(2);
  }
  return readProjectSettings(root);
}

export const PROJECT: ProjectSettings = settingsOrEnd(checkoutRoot());

/** The branch that stories merge into. Comments call it `main`. */
export const MAIN_BRANCH: string = PROJECT.mainBranch;

/** The trailer that marks an agent's commit (`attribution`): its key, and how its value starts. */
export const ATTRIBUTION = { key: PROJECT.attribution.slice(0, PROJECT.attribution.indexOf(": ")), value: PROJECT.attribution.slice(PROJECT.attribution.indexOf(": ") + 2) };
