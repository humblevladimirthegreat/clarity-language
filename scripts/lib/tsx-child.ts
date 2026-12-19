/**
 * A TypeScript script as a child process: one `node` (`process.execPath`) with the tsx loader inside it (`--import tsx`),
 * which maps the `.js` imports to `.ts` as the `tsx` launcher does, with no launcher process above it.
 */

/** The loader flags: `tsx` resolves from the child's working directory, which holds the repo's `node_modules` or sits under it. */
export const TSX_IMPORT: readonly string[] = ["--import", "tsx"];

/** The command and its arguments that run `script` (from the child's working directory, or absolute) with `args`. */
export function tsxChild(script: string, args: readonly string[] = []): { command: string; args: string[] } {
  return { command: process.execPath, args: [...TSX_IMPORT, script, ...args] };
}
