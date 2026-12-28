/** The content of the backlog's files, for the project's checks of them. It reads files alone, never the store: a story's status and priority are what `npm run backlog -- show` prints. No CLI. */

/** Every story, epic and standing epic of a checkout, parsed; a file that does not parse is in the answer with its fault, and nothing throws on content. */
export { loadFiles } from "../lib/backlog-files.ts";
/** What is wrong with the files that {@link loadFiles} gave, a message for each; empty when nothing is. */
export { validateFiles } from "../lib/backlog-files.ts";
/** Each item of a follow-ups text that says `urgent` in another shape than the tag the runner reads. */
export { urgentTagProblems } from "../lib/backlog-standing.ts";
/** What a standing epic's text says of its refills: the cap on its stories and the files it draws on; null for an epic that is not standing. */
export { epicStanding } from "../lib/backlog-standing.ts";
/** The open decisions of a story or an epic, numbered in the file's order, as `npm run backlog -- decide` numbers them. */
export { fileDecisions } from "../lib/backlog-decisions.ts";
/** Each way that a file's open decisions depart from the shape the runner parses. */
export { fileDepartures } from "../lib/backlog-decisions.ts";
/** A file's text with its open decisions blanked and every other line in its place. */
export { outsideDecisions } from "../lib/backlog-decisions.ts";
