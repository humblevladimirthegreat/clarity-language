/**
 * The git scenes of `runner/src/token-report.mjs` (`git-scene.ts`): the report run in a repo with no commits, on transcript
 * folders built under the repo's `tmp`. Each scene runs every report of one test group and returns them by key.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { tokenReport } from "../../token-report.mjs";
import { phaseStep } from "../backlog-schemas.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneRunners } from "../git-scene.ts";
import { phaseName, storyId } from "../plan-paths.ts";

export type Call = { name: string; input: Record<string, unknown>; result: string };

const usage = (ctx: number) => ({ input_tokens: 10, cache_read_input_tokens: ctx, cache_creation_input_tokens: 100, output_tokens: 50 });

/** A transcript: one assistant message and one tool result per call, then a closing message. */
export function transcript(calls: Call[]): string {
  const out: object[] = [];
  const at = (n: number) => `2026-01-0${1 + (n % 2)}T10:00:0${n % 10}.000Z`;
  calls.forEach((c, i) => {
    const id = `toolu_${i}`;
    out.push({ type: "assistant", timestamp: at(i), message: { id: `msg_${i}`, usage: usage(1000 * (i + 1)), content: [{ type: "tool_use", id, name: c.name, input: c.input }] } });
    out.push({ type: "user", timestamp: at(i), message: { content: [{ type: "tool_result", tool_use_id: id, content: c.result }] } });
  });
  out.push({ type: "assistant", timestamp: at(9), message: { id: "msg_end", usage: usage(9000), content: [{ type: "text", text: "done" }] } });
  return out.map((o) => JSON.stringify(o)).join("\n") + "\n";
}

export const bash = (command: string, result = "ok"): Call => ({ name: "Bash", input: { command }, result });

/** A main session: one API call with text and two tool calls, then one that writes its whole context again (a cache expiry). */
function mainTranscript(): string {
  const at = "2026-01-01T10:00:00.000Z";
  const out = [
    { type: "assistant", timestamp: at, message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 2000, output_tokens: 100 }, content: [{ type: "text", text: "Looking at the docs folder first." }] } },
    { type: "assistant", timestamp: at, message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 2000, output_tokens: 100 }, content: [{ type: "tool_use", id: "t1", name: "Bash", input: { command: "ls docs" } }] } },
    { type: "assistant", timestamp: at, message: { id: "m1", usage: { input_tokens: 10, cache_read_input_tokens: 2000, output_tokens: 100 }, content: [{ type: "tool_use", id: "t2", name: "Bash", input: { command: "ls src" } }] } },
    { type: "user", timestamp: at, message: { content: [{ type: "tool_result", tool_use_id: "t1", content: "SECRET-BODY-1" }] } },
    { type: "user", timestamp: at, message: { content: [{ type: "tool_result", tool_use_id: "t2", content: "x".repeat(720) }] } },
    { type: "assistant", timestamp: at, message: { id: "m2", usage: { input_tokens: 10, cache_creation: { ephemeral_5m_input_tokens: 40000 }, cache_creation_input_tokens: 40000, output_tokens: 100 }, content: [{ type: "tool_use", id: "t3", name: "Read", input: { file_path: "docs/a.md" } }] } },
    { type: "user", timestamp: at, message: { content: [{ type: "tool_result", tool_use_id: "t3", content: "SECRET-BODY-3" }] } },
    { type: "assistant", timestamp: at, message: { id: "m3", usage: { input_tokens: 10, cache_read_input_tokens: 40000, output_tokens: 10 }, content: [{ type: "text", text: "done" }] } },
  ];
  return out.map((o) => JSON.stringify(o)).join("\n") + "\n";
}

/** A main session with gaps of 3, 1 and 4 minutes; a background build runs through the first and finishes in the second. */
function gappedTranscript(): string {
  const at = (min: number, sec = 0) => `2026-01-01T10:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.000Z`;
  const msg = (id: string, time: string, content: object[]) => ({ type: "assistant", timestamp: time, message: { id, usage: usage(1000), content } });
  const result = (id: string, time: string, content: string) => ({ type: "user", timestamp: time, message: { content: [{ type: "tool_result", tool_use_id: id, content }] } });
  const out = [
    msg("g1", at(0), [{ type: "tool_use", id: "tg1", name: "Bash", input: { command: "npm run build", run_in_background: true } }]),
    result("tg1", at(0, 1), "Command running in background with ID: b1."),
    msg("g2", at(3), [{ type: "tool_use", id: "tg2", name: "Read", input: { file_path: "docs/a.md" } }]),
    result("tg2", at(3, 1), "short"),
    { type: "user", timestamp: at(3, 30), message: { content: "<task-notification>\n<task-id>b1</task-id>\n<tool-use-id>tg1</tool-use-id>\n<status>completed</status>\n</task-notification>" } },
    msg("g3", at(4), [{ type: "text", text: "The build is done." }]),
    msg("g4", at(8), [{ type: "tool_use", id: "tg4", name: "Bash", input: { command: "ls docs" } }]),
    result("tg4", at(8, 1), "a.md"),
    msg("g5", at(8, 10), [{ type: "text", text: "done" }]),
  ];
  return out.map((o) => JSON.stringify(o)).join("\n") + "\n";
}

/** Writes `files` (path under `dir` to text), making their folders. */
function writeUnder(dir: string, files: Record<string, string>): void {
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(dir, rel, ".."), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
}

/** A subagent's two files in session `session`'s folder: its meta and its transcript. */
const subagent = (session: string, id: string, description: string, agentType: string, calls: Call[]): Record<string, string> => ({
  [`${session}/subagents/agent-${id}.meta.json`]: JSON.stringify({ description, agentType }),
  [`${session}/subagents/agent-${id}.jsonl`]: transcript(calls),
});

/** Main session `aaaa1111` and its units B1 (a lookup and a check besides), B2 and B3, each writing, running and grepping. */
function unitsFolder(): Record<string, string> {
  const unit = (id: string, desc: string, extra: Call[]) => {
    const stem = desc.toLowerCase().replace(" ", "-");
    return subagent("aaaa1111", id, desc, "general-purpose", [
      bash(`cat > tmp/scratch/${stem}-sweep.ts <<'EOF'\nconsole.log(1)\nEOF`),
      bash(`npx --no-install tsx tmp/scratch/${stem}-sweep.ts`),
      bash("grep -n 'zorp quux' src/a.ts | head"),
      ...extra,
    ]);
  };
  return {
    "aaaa1111.jsonl": mainTranscript(),
    ...unit("b1b1b1", "Unit B1", [bash("npm run -s backlog -- graph"), bash("npm run -s verify -- --fast", "verify: PASS")]),
    ...unit("b2b2b2", "Unit B2", []),
    ...unit("b3b3b3", "Unit B3", []),
  };
}

/** Main session `gggg7777` with its gaps, and session `ffff5555` whose worker W1 makes one call of each flagged kind. */
function flagsFolder(): Record<string, string> {
  const saved = "/tmp/claude/tool-results/abc.txt";
  return {
    "gggg7777.jsonl": gappedTranscript(),
    "ffff5555.jsonl": transcript([bash("ls")]),
    ...subagent("ffff5555", "w1w1w1", "Unit W1", "worker", [
      bash("npm run verify -- --changed", "verify: FAIL\nfailed: example rows"),
      bash("cd /repo && npm run verify -- --changed 2>&1 | tail -5", "verify: PASS"),
      bash("npm run verify -- --changed", "verify: PASS"),
      { name: "Edit", input: { file_path: "src/a.ts", old_string: "a", new_string: "b" }, result: "ok" },
      bash("npm run verify -- --changed", "verify: PASS"),
      bash("npm test", "ℹ pass 3"),
      { name: "Read", input: { file_path: "docs/big.md" }, result: "x".repeat(80_000) },
      bash("grep -rn foo src", `Output too large (80KB). Full output saved to: ${saved}\n\nPreview (first 2KB):`),
      { name: "Read", input: { file_path: saved }, result: "foo" },
      { name: "Read", input: { file_path: saved, offset: 1, limit: 10 }, result: "foo" },
      bash("sleep 999", "Command timed out after 2m 0.0s"),
      { name: "Agent", input: { description: "Unit W1 continuation", prompt: "Carry on." }, result: "done" },
    ]),
  };
}

/** A hook fire line of 2026-01-01 10:00. */
const fire = (hook: string, kind: string, session: string, agent: string | null, agentType: string | null) =>
  JSON.stringify({ t: "2026-01-01T10:00:00.000Z", hook, kind, session, agent, agentType });

/** The hook fire logs a units run reads: none, fires of session `aaaa1111` and one of another, or only the other's. */
export type FireLog = "none" | "fires" | "other";

const FIRE_LOGS: Record<Exclude<FireLog, "none">, string> = {
  fires:
    [
      fire("read-guard", "deny", "aaaa1111", "b1b1b1", "general-purpose"),
      fire("read-guard", "deny", "aaaa1111", "b1b1b1", "general-purpose"),
      fire("call-counter", "nudge", "aaaa1111", "b1b1b1", "general-purpose"),
      fire("call-counter", "nudge", "aaaa1111", null, null),
      fire("read-guard", "deny", "zzzz9999", "c9c9c9", "worker"),
    ].join("\n") + "\n",
  other: fire("read-guard", "deny", "zzzz9999", null, null) + "\n",
};

/** The key of a units or flags run: its fire log and the arguments after `--dir <folder> --since 2020-01-01`. */
export const runKey = (log: FireLog, args: readonly string[]): string => [log, ...args].join(" ");

/** Every run of the units folder its tests read. */
export const UNIT_RUNS: readonly (readonly [FireLog, readonly string[]])[] = [
  ["none", []],
  ["none", ["--agent", "unit b2"]],
  ["none", ["--agent", "b3b3"]],
  ["none", ["--agent", "nothing like it"]],
  ["none", ["--agent", "MAIN"]],
  ["none", ["--agent", "Unit B1", "--calls"]],
  ["none", ["--show", "b2b2:1-1"]],
  ["none", ["--session", "aaaa"]],
  ["none", ["--session", "zzzz"]],
  ["none", ["--session", "aaaa", "--agent", "B1"]],
  ["none", ["--session", "aaaa", "--agent", "nobody"]],
  ["none", ["--session", "aaaa", "--calls"]],
  ["none", ["--session", "aaaa", "--agent", "main", "--calls"]],
  ["none", ["--session", "aaaa", "--agent", "b1b1", "--calls"]],
  ["none", ["--session", "aaaa", "--calls", "--top", "2"]],
  ["none", ["--session", "aaaa", "--show", "main:1-2"]],
  ["fires", []],
  ["fires", ["--session", "aaaa"]],
  ["fires", ["--session", "aaaa", "--agent", "nothing like it"]],
  ["other", ["--session", "aaaa"]],
];

/** Every run of the flags folder its tests read. */
export const FLAG_RUNS: readonly (readonly string[])[] = [["--session", "gggg", "--gaps", "2"], ["--session", "gggg"], ["--session", "gggg", "--gaps", "5"], ["--session", "ffff"]];

/** A report's exit code, stdout and stderr. */
export type Report = { status: number; stdout: string; stderr: string };

/** The report for `args` in checkout `cwd`, with `env` over this process's environment and the scene's git. */
export async function report(args: string[], cwd: string, env: Record<string, string>, runners: Pick<SceneRunners, "git" | "gitRaw" | "gitInput">): Promise<Report> {
  const out: string[] = [];
  const err: string[] = [];
  const status = await tokenReport(args, { cwd, env: { ...process.env, ...env }, out: (l) => out.push(`${l}\n`), err: (l) => err.push(`${l}\n`), git: runners.git, gitRaw: runners.gitRaw, gitInput: runners.gitInput });
  return { status, stdout: out.join(""), stderr: err.join("") };
}

/** The projects folder name of checkout `root`, as Claude Code names it. */
export const projectSlug = (root: string): string => root.replace(/[^A-Za-z0-9]/g, "-");

const TMP = { path: "tmp", why: "the transcript folders and logs the run writes: their folder names hold the repo's path" };

export const SCENES = defineScenes("token-report", {
  /**
   * The units folder's runs (`UNIT_RUNS`, by `runKey`), then `meta`: `--meta-reads` on a folder whose main session reads
   * `docs/meta/code-layout.md` whole and whose worker reads a range of it.
   */
  units: {
    repo: {},
    ignore: [TMP],
    run: async (c) => {
      const dir = join(c.root, "tmp", "units");
      writeUnder(dir, unitsFolder());
      writeUnder(join(c.root, "tmp"), FIRE_LOGS);
      const reports: Record<string, Report> = {};
      for (const [log, args] of UNIT_RUNS) {
        reports[runKey(log, args)] = await report(["--dir", dir, "--since", "2020-01-01", ...args], c.root, { HOOK_FIRE_LOG: join(c.root, "tmp", log) }, c);
      }
      const page = "docs/meta/code-layout.md";
      writeUnder(c.root, { [page]: "# Code layout\n" });
      const meta = join(c.root, "tmp", "meta");
      writeUnder(meta, {
        "mmmm1111.jsonl": transcript([{ name: "Read", input: { file_path: join(c.root, page) }, result: "x".repeat(4000) }]),
        ...subagent("mmmm1111", "w1w1w1", "Unit W1", "worker", [bash(`sed -n '1,20p' ${page}`, "y".repeat(800))]),
      });
      reports["meta"] = await report(["--dir", meta, "--since", "2020-01-01", "--meta-reads"], c.root, {}, c);
      return reports;
    },
  },
  /** The flags folder's runs (`FLAG_RUNS`, by `runKey` with no fire log). */
  flags: {
    repo: {},
    ignore: [TMP],
    run: async (c) => {
      const dir = join(c.root, "tmp", "flags");
      writeUnder(dir, flagsFolder());
      const reports: Record<string, Report> = {};
      for (const args of FLAG_RUNS) {
        reports[runKey("none", args)] = await report(["--dir", dir, "--since", "2020-01-01", ...args], c.root, { HOOK_FIRE_LOG: join(c.root, "tmp", "none") }, c);
      }
      return reports;
    },
  },
  /**
   * Story `demo`, done, seeded in the store with sessions `c1000000-1` (a run line's, its transcript in the worktree
   * `demo`'s folder) and `gone0000-1` (none): `--story demo`, then with `--retro`.
   */
  story: {
    repo: {},
    ignore: [TMP],
    run: async (c) => {
      writeUnder(c.root, { "docs/backlog/done/demo.md": `---\n${JSON.stringify({ epic: null })}\n---\n\nBody.\n` });
      const demo = { id: storyId("demo"), status: "done" as const, epic: null, priority: 1, after: [], related: [], size: null, defer_until: null, body: "Body.\n" };
      seedRoot(mainCheckout(c.root), [demo], { demo: { phases: ["1"], spent: [{ step: phaseStep(phaseName("1")), points: 2 }], sessions: ["c1000000-1", "gone0000-1"] } });
      const line = { proposal: "demo.md", phase: "1", session: "c1000000-1", start: "2026-01-01T10:00:00.000Z", end: "2026-01-01T10:09:00.000Z", exit: 0, cost_usd: 1 };
      const projects = join(c.root, "tmp", "projects");
      writeUnder(c.root, { "tmp/state/full-runs.jsonl": JSON.stringify(line) + "\n" });
      writeUnder(projects, { [`${projectSlug(c.root)}--claude-worktrees-demo/c1000000-1.jsonl`]: transcript([bash("ls docs"), bash("ls src")]) });
      const env = { TOKEN_REPORT_PROJECTS: projects, HOOK_FIRE_LOG: join(c.root, "tmp", "none.jsonl") };
      try {
        return { story: await report(["--story", "demo"], c.root, env, c), retro: await report(["--story", "demo", "--retro"], c.root, env, c) };
      } finally {
        forgetStore(c.root);
      }
    },
  },
  /**
   * Story `drive`, done, whose phase owner `aowner01` ran as a subagent of driver session `d1000000-1` (the session
   * transport), its transcript under the driver's `subagents/` with that of its worker `aleaf01` and of another
   * launch's `aother01`; the fire log holds
   * a fire of the worker's and one of the driver's own: `--story drive`, then with `--retro`, then with
   * `--gaps 1` and `--agent` naming the owner by its id, by its role, and naming nobody.
   */
  driver: {
    repo: {},
    ignore: [TMP],
    run: async (c) => {
      writeUnder(c.root, { "docs/backlog/done/drive.md": `---\n${JSON.stringify({ epic: null })}\n---\n\nBody.\n` });
      const drive = { id: storyId("drive"), status: "done" as const, epic: null, priority: 1, after: [], related: [], size: null, defer_until: null, body: "Body.\n" };
      seedRoot(mainCheckout(c.root), [drive], { drive: { phases: ["1"], spent: [{ step: phaseStep(phaseName("1")), points: 2 }], sessions: ["aowner01"] } });
      const line = { proposal: "drive.md", phase: "1", session: "aowner01", transport: "session", driver_session: "d1000000-1", start: "2026-01-01T10:00:00.000Z", end: "2026-01-01T10:09:00.000Z", exit: 0, cost_usd: 1 };
      const projects = join(c.root, "tmp", "projects");
      const fire = (agent: string | null, agentType: string | null) => JSON.stringify({ t: "2026-01-01T10:01:00.000Z", hook: `fire-${agent ?? "driver"}`, kind: "nudge", session: "d1000000-1", agent, agentType });
      writeUnder(c.root, { "tmp/state/full-runs.jsonl": JSON.stringify(line) + "\n", "tmp/fires.jsonl": `${fire("aleaf01", "worker")}\n${fire(null, null)}\n` });
      writeUnder(join(projects, projectSlug(c.root)), {
        "d1000000-1.jsonl": transcript([bash("npm run -s launch-driver -- wait")]),
        ...subagent("d1000000-1", "aowner01", "Phase 1", "phase-owner", [bash("ls docs"), bash("ls src")]),
        "d1000000-1/subagents/agent-aleaf01.meta.json": JSON.stringify({ description: "Unit W1", agentType: "worker", parentAgentId: "aowner01", spawnDepth: 2 }),
        "d1000000-1/subagents/agent-aleaf01.jsonl": transcript([bash("ls docs")]),
        ...subagent("d1000000-1", "aother01", "Another story's phase", "phase-owner", [bash("ls other")]),
      });
      const env = { TOKEN_REPORT_PROJECTS: projects, HOOK_FIRE_LOG: join(c.root, "tmp", "fires.jsonl") };
      try {
        const drive = (...more: string[]) => report(["--story", "drive", ...more], c.root, env, c);
        return {
          story: await drive(),
          retro: await drive("--retro"),
          byId: await drive("--gaps", "1", "--agent", "aowner"),
          byRole: await drive("--gaps", "1", "--agent", "phase-owner"),
          nobody: await drive("--gaps", "1", "--agent", "aother01"),
        };
      } finally {
        forgetStore(c.root);
      }
    },
  },
  /**
   * `--session` with no `--dir`, over the checkout's folder (`r1000000-1`) and the worktree `demo`'s (`c1000000-1`):
   * `both`, then `unpriced` (`u1000000-1`, one API call with no usage, written for it alone), then `meta`
   * (`--meta-reads` since 2099, which finds no API call).
   */
  sessions: {
    repo: {},
    ignore: [TMP],
    run: async (c) => {
      const projects = join(c.root, "tmp", "projects");
      const slug = projectSlug(c.root);
      writeUnder(projects, { [`${slug}/r1000000-1.jsonl`]: transcript([bash("ls docs"), bash("ls src")]), [`${slug}--claude-worktrees-demo/c1000000-1.jsonl`]: transcript([bash("ls docs"), bash("ls src")]) });
      const env = { TOKEN_REPORT_PROJECTS: projects, HOOK_FIRE_LOG: join(c.root, "tmp", "none.jsonl") };
      const both = await report(["--session", "r1000000,c1000000"], c.root, env, c);
      const lines = [
        { type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id: "m1", usage: { input_tokens: 100 }, content: [] } },
        { type: "assistant", timestamp: "2026-01-01T10:00:01.000Z", message: { id: "m2", content: [] } },
      ];
      const unpricedFile = join(projects, slug, "u1000000-1.jsonl");
      writeFileSync(unpricedFile, lines.map((o) => JSON.stringify(o)).join("\n") + "\n");
      const unpriced = await report(["--session", "u1000000"], c.root, env, c);
      rmSync(unpricedFile);
      return { both, unpriced, meta: await report(["--meta-reads", "--since", "2099-01-01"], c.root, env, c) };
    },
  },
});
