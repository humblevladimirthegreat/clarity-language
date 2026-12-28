/** The commands of the project's own that the reports and the runner's page know a kind of: `report` in the settings, as patterns. */
import { PROJECT } from "./this-project.ts";

const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/**
 * RegExp source for a call of one of `entries`: an npm script by its name (`deps`), or a script file by its path
 * (`tools/find.mjs`), each with the words that must follow it, when it has any (`query -- show`). It matches nothing
 * for an empty list.
 */
export function commandPattern(entries: readonly string[]): string {
  const one = (entry: string): string =>
    entry.split(" ")[0]!.includes("/")
      ? String.raw`(?:node|(?:npx(?: --no-install)? )?tsx) (?:\S*/)?${escaped(entry)}(?![\w:-])`
      : String.raw`npm run(?: -s| --silent)? ${escaped(entry)}(?![\w:-])`;
  return entries.length === 0 ? "(?!)" : `(?:${entries.map(one).join("|")})`;
}

const { report } = PROJECT;
/** A call that only looks something up. */
export const QUERIES: string = commandPattern(report.queries);
/** A call that tries one case. */
export const PROBES: string = commandPattern(report.probes);
/** A call that runs a check, beside the ones the reports know. */
export const CHECKS: string = commandPattern(report.checks);
/** A call whose second run with no edit between counts as a rerun, beside the ones the reports know. */
export const RERUNS: string = commandPattern(report.reruns);
