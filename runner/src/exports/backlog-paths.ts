/** Where the backlog and the plans are in a checkout, as the project's settings name their folders: for a lint or a tool that reads these files or passes over them. No CLI. */

/** The backlog's folder, from the checkout's root. */
export { BACKLOG_ROOT } from "../lib/plan-paths.ts";
/** The folder of the plans and the stories' run state. */
export { PLANS_ROOT } from "../lib/plan-paths.ts";
/** The folder of the handoffs of the stories under way. */
export { PLANS_ACTIVE_DIR } from "../lib/plan-paths.ts";
/** The folder of the epics. */
export { EPICS_DIR } from "../lib/plan-paths.ts";
/** The folder of the ideas, their subfolders included. */
export { IDEAS_DIR } from "../lib/plan-paths.ts";
/** The folder of what was turned down. */
export { REJECTED_DIR } from "../lib/plan-paths.ts";
/** The folder of the stories that are not done. */
export { STORIES_DIR } from "../lib/plan-paths.ts";
/** The folder of the done stories. */
export { DONE_STORIES_DIR } from "../lib/plan-paths.ts";
/** The file of the open follow-ups. */
export { FOLLOW_UPS_FILE } from "../lib/plan-paths.ts";
/** The folder of a done story's file, or of one that is not done. */
export { storyDir } from "../lib/plan-paths.ts";
/** An epic's file name from what a person typed, with or without `.md`; throws on a name with a folder in it. */
export { epicFile } from "../lib/plan-paths.ts";
/** An epic file's path from the checkout's root. */
export { epicRel } from "../lib/plan-paths.ts";
/** Every epic file of a checkout, by name, with its path from the root. */
export { epicFiles } from "../lib/plan-paths.ts";
/** The folders whose files move, so that no page may link to one. */
export { NO_LINK_ROOTS } from "../lib/plan-paths.ts";
/** Whether a path is in one of {@link NO_LINK_ROOTS}. */
export { isNoLinkPath } from "../lib/plan-paths.ts";
/** Whether a path is an editor's note: a page for the people and agents who work on the project, or a file of the backlog or the plans. */
export { isEditorNote } from "../lib/plan-paths.ts";
/** The branch a story is built on. */
export { runBranch } from "../lib/plan-paths.ts";
