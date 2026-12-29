/**
 * What the project's settings say of the hooks (`hooks` in .runner/project.json), its own rules about Bash, which
 * `hooks.bash` names, each a file that exports `rule` (rules.mjs says what a rule gives), and its advice for the
 * edit-time hook (`hooks.advice`). No CLI.
 */
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

import { ADDED_SETTINGS_FILE, checkoutRoot, PROJECT_SETTINGS_FILE, withAdded } from "../lib/checkout-root.ts";
import { FOLDER_DEFAULTS } from "../lib/settings-defaults.ts";

/** The settings written at `root`, those of `ADDED_SETTINGS_FILE` among them. */
function settingsAt(root) {
  const read = (name) => JSON.parse(readFileSync(join(root, name), "utf8"));
  return existsSync(join(root, ADDED_SETTINGS_FILE)) ? withAdded(read(PROJECT_SETTINGS_FILE), read(ADDED_SETTINGS_FILE)) : read(PROJECT_SETTINGS_FILE);
}

/** The `hooks` of the settings at `root`, as they are written: a setting left out is missing. */
export const hookSettings = (root = checkoutRoot()) => settingsAt(root).hooks ?? {};

/** The npm scripts that the project's `quick` and `full` checks run (`checks`), none for a check of another kind. */
export const checkScripts = (root = checkoutRoot()) => {
  const { quick, full } = settingsAt(root).checks ?? {};
  return [quick, full].flatMap((check) => {
    const [program, run, ...words] = check?.command ?? [];
    return program === "npm" && run === "run" ? words.filter((word) => !word.startsWith("-")).slice(0, 1) : [];
  });
};

/** The project's folders (`folders`), each that the settings leave out at its default. */
export const projectFolders = (root = checkoutRoot()) => ({ ...FOLDER_DEFAULTS, ...settingsAt(root).folders });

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

/**
 * The project's advice for the edit-time hook, from each file of `hooks.advice` in the settings' order: `warnings`, the
 * joined `WARNINGS` (procedure-at-edit.mjs says what one holds), and `notes(call, input)`, the lines the files' `notes`
 * have for a call, given at every such call. Throws on a file that exports neither, and the launcher then blocks the call.
 */
export async function projectAdvice(root = checkoutRoot()) {
  const files = hookSettings(root).advice ?? [];
  const loaded = await Promise.all(files.map((file) => import(pathToFileURL(join(root, file)).href)));
  const bad = files.find((_, i) => !Array.isArray(loaded[i].WARNINGS) && typeof loaded[i].notes !== "function");
  if (bad) throw new Error(`${bad}: exports neither \`WARNINGS\` nor \`notes\``);
  return { warnings: loaded.flatMap((m) => m.WARNINGS ?? []), notes: (call, input) => loaded.flatMap((m) => m.notes?.(call, input) ?? []) };
}
