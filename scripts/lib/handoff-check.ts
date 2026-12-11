/**
 * The scripted handoff check of `npm run run-queue` (docs/meta/procedures/queues.md, the handoff check): what a phase
 * owner's handoff must hold before the next phase starts, checked with no model.
 *
 * - Every section is there, as a `##` heading (`HANDOFF_SECTIONS`).
 * - Every Definition of Done item of the story is held or left: its id (`D1`, `D2`, … by the order of the story's
 *   top-level `## Definition of Done` bullets), or the id of one of its parts (`D1a`), appears under *Done items that
 *   hold* or *Clusters left*.
 * - Every repo path named in backticks under *Closed files* and *Open files* exists in the checkout, and no path is
 *   under both. A file the story deletes is named under *Facts*, not as closed.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineCli } from "../../src/define-cli.mjs";

/** The handoff's sections, each a `##` heading, in the order the handoff writes them. */
export const HANDOFF_SECTIONS = ["Work map", "Done items that hold", "Closed files", "Clusters left", "Open files", "Facts", "Decisions settled"] as const;

/** The section a parked handoff adds, after the others; the check does not require it. */
export const USER_DECISIONS_SECTION = "Decisions for the user";

/** The lines of each `##` section of `text`, by heading, outside fenced code; the text before the first is left out. */
export function h2Sections(text: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  let current: string[] | null = null;
  let fence: string | null = null;
  for (const line of text.split("\n")) {
    const mark = /^\s*(```|~~~)/.exec(line);
    if (mark) fence = fence === null ? mark[1]! : mark[1] === fence ? null : fence;
    const head = fence === null && !mark ? /^##\s+(.+?)\s*#*\s*$/.exec(line) : null;
    if (head) {
      current = [];
      out.set(head[1]!, current);
    } else current?.push(line);
  }
  return out;
}

/**
 * The Definition of Done items of a story, as ids `D1`, `D2`, … in the order of the top-level bullets of its
 * `## Definition of Done` section, each with its first line; none when the story has no such section.
 */
export function doneItems(storyText: string): { id: string; text: string }[] {
  const lines = h2Sections(storyText).get("Definition of Done") ?? [];
  return lines.filter((l) => /^[-*] \S/.test(l)).map((l, i) => ({ id: `D${i + 1}`, text: l.replace(/^[-*] /, "").trim() }));
}

/**
 * A standing epic's Done list for its refill stories: the bullets of the `### Definition of Done` under its `## Refill`
 * (up to the next heading), with `{story}` read as the story's `id`; none when the epic has no such list. The handoff
 * check reads them as a refill story's `## Definition of Done`, and readiness counts them as its Done section.
 */
export function refillDone(epicText: string, id: string): string[] {
  const refill = h2Sections(epicText).get("Refill") ?? [];
  const at = refill.findIndex((l) => /^###\s+Definition of Done\s*$/.test(l));
  if (at < 0) return [];
  const rest = refill.slice(at + 1);
  const end = rest.findIndex((l) => /^#{3,}\s/.test(l));
  return (end < 0 ? rest : rest.slice(0, end)).filter((l) => /^[-*] \S/.test(l)).map((l) => l.replaceAll("{story}", id));
}

/** The item ids a section names: `D1`, and `D1` for a part `D1a`. */
export function namedIds(lines: readonly string[]): Set<string> {
  const ids = new Set<string>();
  for (const line of lines) for (const m of line.matchAll(/\bD(\d+)[a-z]?\b/g)) ids.add(`D${m[1]}`);
  return ids;
}

/**
 * A backticked repo path: a path with a folder (no space, glob or placeholder), or a file at the repo's top level
 * (`AGENTS.md`, `package.json`); a `:LINE`, `:LINE-LINE` or `#id` after it is dropped.
 */
const PATH_SPAN = /`((?:[A-Za-z0-9_.-]+\/)+[A-Za-z0-9_.-]+|[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*\.(?:md|json|ts|mjs|cjs|js|yml|yaml|toml))(?::\d+(?:-\d+)?|#[^`\s]*)?`/g;

/** The repo paths a section names in backticks, once each, in the order written. */
export function sectionPaths(lines: readonly string[]): string[] {
  const out: string[] = [];
  for (const line of lines)
    for (const m of line.matchAll(PATH_SPAN)) {
      const path = m[1]!.replace(/\/$/, "");
      if (!out.includes(path)) out.push(path);
    }
  return out;
}

/** What the check finds in the handoff `handoffText` of the story `storyText`, in the checkout `root`; empty when it passes. */
export function handoffIssues(root: string, handoffText: string, storyText: string): string[] {
  const sections = h2Sections(handoffText);
  const issues: string[] = [];
  for (const name of HANDOFF_SECTIONS) if (!sections.has(name)) issues.push(`no \`## ${name}\` section`);
  const items = doneItems(storyText);
  if (!items.length) issues.push("the story has no `## Definition of Done` bullets to check against");
  const named = new Set([...namedIds(sections.get("Done items that hold") ?? []), ...namedIds(sections.get("Clusters left") ?? [])]);
  for (const item of items)
    if (!named.has(item.id)) issues.push(`Done item ${item.id} (${item.text.slice(0, 60)}${item.text.length > 60 ? "…" : ""}) is neither under *Done items that hold* nor in a cluster under *Clusters left*`);
  const closed = sectionPaths(sections.get("Closed files") ?? []);
  const open = sectionPaths(sections.get("Open files") ?? []);
  for (const [where, paths] of [["Closed files", closed], ["Open files", open]] as const)
    for (const path of paths) if (!existsSync(join(root, path))) issues.push(`\`${path}\` under *${where}* is not in the checkout`);
  for (const path of closed) if (open.includes(path)) issues.push(`\`${path}\` is under both *Closed files* and *Open files*`);
  return issues;
}

const cli = defineCli({
  summary:
    "Checks a phase owner's handoff against its story with no model: every section there, every Definition of\n" +
    "Done item held or left, every closed or open file in the checkout and none under both. Prints each issue, or `ok`.",
  args: [
    { name: "handoff", path: true, help: "the handoff, such as docs/plans/active/<id>.md" },
    { name: "story", path: true, help: "the story file, such as docs/backlog/stories/<id>.md; its id is the file name" },
  ],
  exits: {
    0: "the handoff passes (`ok` printed)",
    1: ["the handoff has an issue (each printed)", "the handoff or the story cannot be read"],
  },
});

/** The CLI: prints each issue of the handoff against the story, or `ok`; exits 1 on an issue. */
async function main(argv: readonly string[]): Promise<void> {
  const { args } = cli.parse(argv);
  // Loaded here, not at the top: `token-report` imports this file before it registers tsx, which the runner's modules
  // that `handoff-progress.ts` reaches need. Not awaited at the top level, since that module imports this one.
  const { cliIssues } = await import("./handoff-progress.ts");
  const issues = cliIssues(process.cwd(), args.handoff, args.story);
  for (const i of issues) console.log(`- ${i}`);
  if (!issues.length) console.log("ok");
  process.exitCode = issues.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) void main(process.argv.slice(2));
