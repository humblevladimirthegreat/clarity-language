// The runner UI's table of what a phase owner is doing now, read from its open tool call (the last tool call of its
// transcript with no result yet). Browser-safe (no `node:` import), so the page may use it too. A new pattern is one row
// of `BASH_ROWS`.

/** The activity words, in the order the UI lists them. */
export const ACTIVITIES = ["reading", "editing", "scoped verify", "full verify", "tests", "build", "parsing Ageben", "committing", "rebasing", "subagent", "shell", "thinking"] as const;

/** One activity word. */
export type Activity = (typeof ACTIVITIES)[number];

/** A tool call: its tool name and its input. */
export type ToolCall = { name: string; input?: unknown };

/** A command's prefixes that run the command after them: `VAR=value` and `timeout [flags] <duration>`, in any order. */
const RUNNER_PREFIX = /^(?:[A-Za-z_]\w*=\S*\s+|timeout\s+(?:-[ks]\s+\S+\s+|-\S+\s+)*\d+(?:\.\d+)?[smhd]?\s+)+/;

/**
 * The first command of a shell command line, after any `cd` and `git add`, and with its `VAR=value` and `timeout`
 * prefixes taken off (`timeout 90 npm test -- FILE` is `npm test -- FILE`); empty when none is left.
 */
export function firstCommand(command: string): string {
  const segments = command.split(/&&|\|\||[;|]/).map((s) => s.trim().replace(/^\(\s*/, ""));
  const rest = segments.find((s) => s !== "" && !/^cd(\s|$)/.test(s) && !/^git add(\s|$)/.test(s));
  if (rest === undefined) return "";
  return rest.replace(RUNNER_PREFIX, "").trim();
}

/** The Bash rows, tried in order against the first command; the first match wins. */
export const BASH_ROWS: readonly { activity: Activity; test: RegExp }[] = [
  { activity: "scoped verify", test: /^npm run (-s )?verify(\s.*)?\s--(changed|since)(\s|=|$)/ },
  { activity: "reading", test: /^npm run (-s )?verify(\s.*)?\s--last(\s|$)/ },
  { activity: "full verify", test: /^npm run (-s )?verify(\s|$)/ },
  { activity: "tests", test: /^npm (run (-s )?)?test(\s|$)/ },
  { activity: "build", test: /^npm run (-s )?build(\s|$)/ },
  { activity: "parsing Ageben", test: /^(node|npx --no-install tsx)\s+(\S*\/)?scripts\/(parse|reading|find)\.mjs(\s|$)/ },
  { activity: "committing", test: /^git (-C \S+ )?commit(\s|$)/ },
  { activity: "rebasing", test: /^git (-C \S+ )?rebase(\s|$)/ },
  { activity: "reading", test: /^(cat|head|tail|grep|rg|ls|wc)(\s|$)/ },
  { activity: "reading", test: /^sed -n(\s|$)/ },
  { activity: "reading", test: /^npm run (-s )?(outline|procedure)(\s|$)/ },
  { activity: "reading", test: /^git (-C \S+ )?(log|show|diff|status)(\s|$)/ },
];

/** The activity word of an open tool call; `thinking` when no call is open. */
export function activityOf(call: ToolCall | null): Activity {
  if (call === null) return "thinking";
  if (["Read", "Grep", "Glob"].includes(call.name)) return "reading";
  if (["Edit", "Write", "MultiEdit", "NotebookEdit"].includes(call.name)) return "editing";
  if (call.name === "Agent" || call.name === "Task") return "subagent";
  if (call.name === "Bash") {
    const command = (call.input as { command?: unknown } | null | undefined)?.command;
    if (typeof command !== "string") return "shell";
    const first = firstCommand(command);
    return BASH_ROWS.find((row) => row.test.test(first))?.activity ?? "shell";
  }
  return "shell";
}

/** A call input's string field `key`, or null. */
function field(input: unknown, key: string): string | null {
  const value = input && typeof input === "object" ? (input as Record<string, unknown>)[key] : undefined;
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

/** An Agent call's title: its agent type and description (`worker: C1`); null with neither. */
export function agentTitle(input: unknown): string | null {
  return [field(input, "subagent_type"), field(input, "description")].filter(Boolean).join(": ") || null;
}

/** The first line of `text`, trimmed. */
function firstLine(text: string): string {
  return text.trim().split("\n")[0]!.trim();
}

/**
 * What a call works on, for the runner UI's `now` row: a Bash call's `description` when it has one, else its
 * `firstCommand` on one line; the file's base name for Read, Edit, Write, MultiEdit and NotebookEdit; the pattern for
 * Grep and Glob; the type and description for Agent (`agentTitle`). Null when the call gives none.
 */
export function callLabel(call: ToolCall): string | null {
  const input = call.input;
  switch (call.name) {
    case "Bash": {
      const description = field(input, "description");
      if (description) return firstLine(description);
      const command = field(input, "command");
      return command ? firstLine(firstCommand(command)) || null : null;
    }
    case "Read":
    case "Edit":
    case "Write":
    case "MultiEdit":
    case "NotebookEdit": {
      const path = field(input, "file_path") ?? field(input, "notebook_path");
      return path ? (path.replace(/\/+$/, "").split("/").at(-1) ?? null) : null;
    }
    case "Grep":
    case "Glob":
      return field(input, "pattern");
    case "Agent":
    case "Task":
      return agentTitle(input);
    default:
      return null;
  }
}

/** The activities that are a check run. */
export const CHECKS: readonly Activity[] = ["scoped verify", "full verify", "tests", "build"];

/** Whether an activity is a check run. */
export function isCheck(a: Activity): boolean {
  return CHECKS.includes(a);
}

/** Lines a check prints when it failed: verify's verdict, the memory guard's stop, the build's close and a `✗` job, the test footer. */
const FAILED = [/^verify\b[^\n]*?: FAIL\b/m, /^mem-guard: stopped /m, /^build FAILED/m, /^✗ /m, /^\d+ failing tests? in /m, /^\d+ shards? failed with no test parsed/m];
/** Lines a check prints when it passed: verify's verdict, the build's close, the test summary. */
const PASSED = [/^verify\b[^\n]*?: PASS\b/m, /^build ok\b/m, /✓ all [\d,]+ tests passed/];

/**
 * Whether a finished check passed, from its tool result: failed when the call failed or its text holds a failure line,
 * passed when it holds a pass line, else null (unknown). The text decides, not the exit code: a check piped into
 * `tail` exits 0 whatever it printed.
 */
export function checkVerdict(text: string, isError: boolean): boolean | null {
  if (isError || FAILED.some((re) => re.test(text))) return false;
  return PASSED.some((re) => re.test(text)) ? true : null;
}
