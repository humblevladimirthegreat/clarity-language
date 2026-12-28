/** The types of runner/src/token-report.mjs's exports, for the tests that call the report in their own process. */
import type { Cli, CliSpec } from "./lib/define-cli.mjs";
import type { GitInputRun, GitRun } from "./lib/git-run.ts";

/** The report's command-line spec. */
export declare const cli: Cli<CliSpec>;

export declare function tokenReport(
  argv: string[],
  io?: {
    cwd?: string;
    env?: Record<string, string | undefined>;
    out?: (line: string) => void;
    err?: (line: string) => void;
    git?: GitRun;
    gitRaw?: GitRun;
    gitInput?: GitInputRun;
  },
): Promise<number>;
