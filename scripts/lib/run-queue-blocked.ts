/**
 * What `npm run run-queue` does with a phase that returned `BLOCKED` (docs/meta/procedures/queues.md#a-parked-story):
 * the open decisions taken from the phase report, the story body they are recorded in, the one commit on `main` that
 * holds the run state and that body, and the Status note the runner writes when it restarts the phase.
 */
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { parseStoryFile, writeStoryFile } from "./backlog-files.ts";
import { runStateDir, storyFile } from "./plan-paths.ts";
import type { GitResult } from "./run-queue-procs.ts";

/** Whether a section's content is empty or *none*, read the way `hasOpenDecision` in backlog.ts reads it. */
function isNone(content: string): boolean {
  const text = content.replace(/[*_.]/g, " ").trim().toLowerCase();
  return text === "" || text === "none";
}

/** The text of a report's `- Blocked:` field (also `- **Blocked:**`), with its indented continuation lines; null when it has none. */
function blockedField(report: string): string | null {
  const lines = report.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i]!.match(/^\s*[-*]\s+(?:\*\*Blocked:\*\*|Blocked:)\s*(.*)$/);
    if (!m) continue;
    const parts = [m[1]!.trim()];
    for (let j = i + 1; j < lines.length && /^\s+\S/.test(lines[j]!) && !/^\s*[-*]\s/.test(lines[j]!); j++) parts.push(lines[j]!.trim());
    const text = parts.join(" ").trim();
    return text || null;
  }
  return null;
}

/**
 * The open decisions of a phase report: the text under its `## Open decisions` heading, up to the next `## ` heading
 * or the end, trimmed. When the report has no such section, or it is empty or *none*, one decision built from the
 * report's `- Blocked:` field, so that a phase-parked story always has an open decision for the user to settle.
 */
export function reportDecisions(report: string): string {
  const lines = report.split("\n");
  const start = lines.findIndex((line) => /^##\s+Open decisions\s*$/i.test(line));
  if (start >= 0) {
    let end = start + 1;
    while (end < lines.length && !/^##\s/.test(lines[end]!)) end++;
    const content = lines.slice(start + 1, end).join("\n").trim();
    if (!isNone(content)) return content;
  }
  const blocked = blockedField(report) ?? "The phase returned BLOCKED and its report names no blocker";
  return `1. **${blocked}** (from the phase report, which gave no options).`;
}

/**
 * Story body `body` with `decisions` appended at the end of its **Open decisions** section (a `## Open decisions`
 * heading or a `**Open decisions:**` lead), in place of a content of *none*. A heading's section runs to the next
 * heading; a lead's also ends at the next bold lead, as `hasOpenDecision` in backlog.ts reads it. When the body has no
 * such section, a `## Open decisions` section is added at its end, after one blank line.
 */
export function withDecisions(body: string, decisions: string): string {
  const added = decisions.trim();
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const heading = /^#+\s+Open decisions\s*$/i.test(lines[i]!);
    const lead = lines[i]!.match(/^(\*\*Open decisions:?\*\*:?)\s*(.*)$/i);
    if (!heading && !lead) continue;
    let end = i + 1;
    while (end < lines.length && !/^#+\s/.test(lines[end]!) && !(lead && /^\*\*[^*]+:?\*\*/.test(lines[end]!))) end++;
    const inline = lead?.[2] ?? "";
    const content = [inline, ...lines.slice(i + 1, end)].join("\n");
    let last = end;
    while (last > i + 1 && lines[last - 1]!.trim() === "") last--;
    const after = lines.slice(end);
    const tail = after.length ? ["", ...after] : [""];
    if (isNone(content)) {
      const head = lead ? lead[1]! : lines[i]!;
      return [...lines.slice(0, i), head, "", added, ...tail].join("\n");
    }
    return [...lines.slice(0, last), "", added, ...tail].join("\n");
  }
  const kept = body.replace(/\s+$/, "");
  return `${kept}${kept ? "\n\n" : ""}## Open decisions\n\n${added}\n`;
}

/** Every file under `dir`, recursively, as paths relative to `dir`. */
function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) out.push(...filesUnder(join(dir, entry.name)).map((f) => join(entry.name, f)));
    else if (entry.isFile()) out.push(entry.name);
  }
  return out.sort();
}

/**
 * Records a phase's `BLOCKED` on `main`: copies every file of the run worktree's `docs/plans/run-state/<id>/` into the
 * same path of the main checkout `root`, byte for byte; reads the phase report `<id>-phase-<phase>.md` there; writes
 * the story file with the report's open decisions under its **Open decisions** and its `parked` flag set; and commits those paths alone with
 * `o.git`, which runs in `root`. Returns the committed paths, relative to `root`; throws when a git step fails.
 */
export function blockerOnMain(o: { git: (...args: string[]) => GitResult; root: string; worktree: string; id: string; phase: string }): string[] {
  const from = runStateDir(o.worktree, o.id);
  const to = runStateDir(o.root, o.id);
  const paths: string[] = [];
  for (const file of filesUnder(from)) {
    mkdirSync(dirname(join(to, file)), { recursive: true });
    copyFileSync(join(from, file), join(to, file));
    paths.push(relative(o.root, join(to, file)));
  }
  const report = readFileSync(join(to, `${o.id}-phase-${o.phase}.md`), "utf8");
  // The file alone is rewritten: the story's state is its record's.
  const at = storyFile(o.root, o.id);
  const story = parseStoryFile(o.id, readFileSync(at, "utf8"), false).file;
  writeStoryFile(o.root, { ...story, parked: true, body: withDecisions(story.body, reportDecisions(report)) });
  paths.push(relative(o.root, at));
  for (const args of [
    ["add", "--", ...paths],
    ["commit", "-m", `${o.id}: phase ${o.phase} BLOCKED, its open decisions and run state`, "--", ...paths],
  ]) {
    const r = o.git(...args);
    if (!r.ok) throw new Error(`git ${args[0]} in ${o.root} failed: ${r.out.trim()}`);
  }
  return paths;
}

/**
 * Plan text `plan` with the restart note appended to its **Status:** line (before a closing period): the user's
 * decisions are recorded in the story's body on main, and phase `phase` restarts with `--rest`. With `gone`, the
 * parked phase the plan no longer lists, `phase` is the next one and starts fresh instead. Throws when the plan has no
 * **Status:** line.
 */
export function settledStatusLine(plan: string, id: string, phase: string, date: string, gone?: string): string {
  const lines = plan.split("\n");
  const i = lines.findIndex((line) => line.startsWith("**Status:**"));
  if (i < 0) throw new Error(`plan of \`${id}\` has no **Status:** line`);
  const start = gone === undefined ? `phase ${phase} restarts with --rest at the point this line names` : `phase ${phase} starts, since the plan no longer lists ${gone}`;
  const clause = `; ${date}: the user's decisions are recorded under Open decisions in \`${id}.md\` on main, and ${start}`;
  const line = lines[i]!.replace(/\s+$/, "");
  lines[i] = line.endsWith(".") ? `${line.slice(0, -1)}${clause}.` : `${line}${clause}`;
  return lines.join("\n");
}
