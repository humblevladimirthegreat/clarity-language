/**
 * The store's step from version 7 (`settingsInStore`, `backlog-store.ts`) reads the runner's old settings file
 * through here: the file the runner kept its settings in before the store held them. Nothing else reads the file. No CLI.
 */
import { existsSync, readFileSync } from "node:fs";

import { parseSettings, type RunnerSettings } from "./run-queue-settings.ts";

/**
 * The settings the old settings file at `file` held, parsed, with the line the upgrade logs: null settings, and why,
 * when no file is named, there is none, or it does not parse; the defaults then stand, and a file that does not parse
 * is left where it is for the user to read.
 */
export function importSettingsFile(file: string | null): { settings: RunnerSettings | null; line: string } {
  const defaults = "the runner's settings start at their defaults";
  if (file === null) return { settings: null, line: `no runner settings file to import; ${defaults}` };
  if (!existsSync(file)) return { settings: null, line: `there is no runner settings file at ${file}; ${defaults}` };
  const read = parseSettings(readFileSync(file, "utf8"));
  if (typeof read === "string") return { settings: null, line: `the runner settings file at ${file} does not parse (${read}); ${defaults}, and the file is left as it is` };
  return { settings: read, line: `imported the runner's settings from ${file} into the store, and removed the file` };
}
