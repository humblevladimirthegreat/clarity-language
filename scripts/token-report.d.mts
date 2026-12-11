/** The types of scripts/token-report.mjs's export, for the tests that call the report in their own process. */
export declare function tokenReport(
  argv: string[],
  io?: { cwd?: string; env?: Record<string, string | undefined>; out?: (line: string) => void; err?: (line: string) => void },
): Promise<number>;
