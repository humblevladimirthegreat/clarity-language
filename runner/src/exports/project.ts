/** What the project's settings say of it (`.runner/project.json`), read once as the module loads. No CLI. */

/** The branch that stories merge into. */
export { MAIN_BRANCH } from "../lib/this-project.ts";
/** The names of the project's areas, in the settings' order. */
export { AREAS } from "../lib/story-areas.ts";
/** The area that owns a path, by the most specific pattern that matches it; null when none does. */
export { areaOf } from "../lib/story-areas.ts";
/** Whether a word is the name of an area. */
export { isArea } from "../lib/story-areas.ts";
/** The notes that are records and not guidance: the optimization ledger, then those the settings name (`notes.records`). */
export { RECORD_FILES } from "../lib/meta-docs-pages.ts";
/** The folders a project has when its settings name no other, by setting. */
export { FOLDER_DEFAULTS } from "../lib/settings-defaults.ts";
/** The optimization ledger's file when the settings name no other. */
export { LEDGER_DEFAULT } from "../lib/settings-defaults.ts";
