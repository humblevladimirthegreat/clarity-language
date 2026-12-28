/** Unit worktrees for a tool that starts agents of its own. No CLI: `npm run unit-worktree` is the command. */

/** Makes one worktree per id from the checkout's HEAD, on the branch `unit/<id>`, and gives their absolute paths; throws when the checkout has a change that is not committed. */
export { addUnits } from "../unit-worktree.ts";
