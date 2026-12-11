/** The types of scripts/token-report.mjs's exports, for the tests that call the report in their own process. */
import type { Cli, CliSpec } from "../src/define-cli.mjs";

/** The report's command-line spec. */
export declare const cli: Cli<CliSpec>;

export declare function tokenReport(
  argv: string[],
  io?: { cwd?: string; env?: Record<string, string | undefined>; out?: (line: string) => void; err?: (line: string) => void },
): Promise<number>;
