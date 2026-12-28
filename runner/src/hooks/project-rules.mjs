/**
 * What the project's settings say of the hooks (`hooks` in .runner/project.json), and its own rules about Bash, which
 * `hooks.bash` names, each a file that exports `rule` (rules.mjs says what a rule gives). No CLI.
 */
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

import { checkoutRoot, PROJECT_SETTINGS_FILE } from "../lib/checkout-root.ts";

/** The `hooks` of the settings at `root`, as they are written: a setting left out is missing. */
export const hookSettings = (root = checkoutRoot()) => JSON.parse(readFileSync(join(root, PROJECT_SETTINGS_FILE), "utf8")).hooks ?? {};

/** Each rule of the project's with its file's name, in the settings' order. Throws on one that cannot be read, and the launcher then blocks the call. */
export async function projectRules(root = checkoutRoot()) {
  const files = hookSettings(root).bash ?? [];
  return Promise.all(
    files.map(async (file) => {
      const { rule } = await import(pathToFileURL(join(root, file)).href);
      if (typeof rule !== "function") throw new Error(`${file}: exports no \`rule\``);
      return [basename(file, ".mjs"), rule];
    }),
  );
}
