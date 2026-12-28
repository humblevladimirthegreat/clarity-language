/** What the project's settings say of it (`.runner/project.json`), read once as the module loads. No CLI. */

/** The branch that stories merge into. */
export { MAIN_BRANCH } from "../lib/this-project.ts";
/** The names of the project's areas, in the settings' order. */
export { AREAS } from "../lib/story-areas.ts";
/** The area that owns a path, by the most specific pattern that matches it; null when none does. */
export { areaOf } from "../lib/story-areas.ts";
/** Whether a word is the name of an area. */
export { isArea } from "../lib/story-areas.ts";
