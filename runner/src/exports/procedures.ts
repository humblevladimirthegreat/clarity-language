/** The procedure pages and the project's rules for them, as `npm run procedure` reads them: for a lint of the pages. No CLI. */

/** One call of `npm run procedure`: its lines, its error lines and its exit code, with nothing printed. */
export { runProcedure } from "../procedure.ts";
/** A page's sections, tasks and tags, with what is wrong with its tags; never throws. */
export { parsePage } from "../lib/procedure-sections.ts";
/** How many tokens a page costs to read: whole, its core alone, and each of its tasks. */
export { pageLoads } from "../lib/procedure-sections.ts";
/** A parsed page. */
export type { ProcedurePage } from "../lib/procedure-sections.ts";
/** A section's tag, with its line. */
export type { Tag } from "../lib/procedure-sections.ts";
/** The folder of the general pages. */
export { GENERAL_DIR } from "../lib/project-rules.ts";
/** The general page that a file of the project's rules belongs to; null for any other file. */
export { generalFileOf } from "../lib/project-rules.ts";
/** Pages parsed, each general page joined with the project's rules for it. */
export { parseTogether } from "../lib/project-rules.ts";
/** What is wrong with a page of rules: a general page or a section that is not there, or a key that a general page may not carry. */
export { rulesProblems } from "../lib/project-rules.ts";
/** The names of the npm scripts that are the runner's own, which its code and its pages may name. */
export { RUNNER_SCRIPTS } from "../lib/runner-scripts.ts";
/** Those, and the ones that only a person or an agent runs. */
export { PAGE_SCRIPTS } from "../lib/runner-scripts.ts";
