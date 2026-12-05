/**
 * One-off migration of the proposal folders into the product backlog (plan
 * `backlog-tracker.md`, unit B3). Deleted once the plan lands.
 *
 * Run: npx --no-install tsx scripts/backlog-migrate.ts [--dry-run]
 *
 * (a) `git mv` docs/proposals/ideas/ → docs/backlog/ideas/, docs/proposals/rejected/ →
 *     docs/backlog/rejected/, docs/proposals/accepted/*.md → docs/backlog/epics/ready/,
 *     docs/proposals/draft/*.md → docs/backlog/epics/refining/ (Status DRAFT → REFINING).
 * (b) In each moved epic, every relative link out (`](../`) gains one `../`, since the
 *     epic folders sit one level deeper; the count per file is asserted before and after.
 * (c) `git rm` every file under docs/plans/queues/, after asserting that every ticket in
 *     each is `done`; a queue with an open ticket stops the script before any change.
 * (d) Every plan in docs/plans/ready/ and docs/plans/active/ but backlog-tracker.md: its
 *     **Proposal:** line becomes **Epic:**.
 *
 * Paths are literal on purpose: the script runs once, against the folders as they were.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo-paths.js";

const dryRun = process.argv.includes("--dry-run");
const abs = (rel: string): string => join(REPO_ROOT, rel);

function git(...args: string[]): void {
  if (dryRun) return;
  execFileSync("git", args, { cwd: REPO_ROOT, stdio: ["ignore", "ignore", "inherit"] });
}

function fail(message: string): never {
  console.error(`backlog-migrate: ${message}`);
  process.exit(1);
}

function mdFiles(rel: string): string[] {
  if (!existsSync(abs(rel))) return [];
  return readdirSync(abs(rel))
    .filter((name) => name.endsWith(".md"))
    .sort();
}

function countFiles(rel: string): number {
  if (!existsSync(abs(rel))) return 0;
  let n = 0;
  for (const entry of readdirSync(abs(rel), { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(rel, entry.name)) : 1;
  }
  return n;
}

const LINK_OUT = /\]\(\.\.\//g;
const countLinksOut = (text: string): number => (text.match(LINK_OUT) ?? []).length;

// ---- Checks first: nothing changes unless every one passes. ----

for (const target of ["docs/backlog"]) {
  if (existsSync(abs(target))) fail(`${target}/ already exists; the migration has run`);
}
if (!existsSync(abs("docs/proposals"))) fail("docs/proposals/ is missing");

// (c) queues: every ticket done.
const QUEUES = "docs/plans/queues";
const queueFiles = existsSync(abs(QUEUES)) ? readdirSync(abs(QUEUES)).sort() : [];
for (const name of queueFiles) {
  if (!name.endsWith(".json")) continue;
  const queue = JSON.parse(readFileSync(abs(join(QUEUES, name)), "utf8")) as {
    tickets?: { id?: string; status?: string }[];
  };
  if (!Array.isArray(queue.tickets)) fail(`${QUEUES}/${name} has no tickets array`);
  const open = queue.tickets.filter((t) => t.status !== "done");
  if (open.length > 0) {
    const ids = open.map((t) => `${t.id} (${t.status})`).join(", ");
    fail(`${QUEUES}/${name} has open tickets: ${ids}. Order was not met; nothing changed.`);
  }
}

// (d) plans: each has exactly one **Proposal:** line.
const PLAN_DIRS = ["docs/plans/ready", "docs/plans/active"];
const plans = PLAN_DIRS.flatMap((dir) =>
  mdFiles(dir)
    .filter((name) => name !== "backlog-tracker.md")
    .map((name) => join(dir, name)),
);
const PROPOSAL_LINE = /^\*\*Proposal:\*\*/gm;
for (const plan of plans) {
  const n = (readFileSync(abs(plan), "utf8").match(PROPOSAL_LINE) ?? []).length;
  if (n !== 1) fail(`${plan} has ${n} **Proposal:** lines, expected 1`);
}

// (a) drafts: each has a DRAFT Status line.
const STATUS_DRAFT = /^\*\*Status:\*\* DRAFT\b/m;
const drafts = mdFiles("docs/proposals/draft");
for (const name of drafts) {
  const text = readFileSync(abs(join("docs/proposals/draft", name)), "utf8");
  if (!STATUS_DRAFT.test(text)) fail(`docs/proposals/draft/${name} has no **Status:** DRAFT line`);
}

// ---- (a) Moves. ----

const counts = { ideas: 0, rejected: 0, ready: 0, refining: 0, links: 0, queues: 0, plans: 0 };

counts.ideas = countFiles("docs/proposals/ideas");
counts.rejected = countFiles("docs/proposals/rejected");
if (!dryRun) execFileSync("mkdir", ["-p", abs("docs/backlog/epics")]);
git("mv", "docs/proposals/ideas", "docs/backlog/ideas");
git("mv", "docs/proposals/rejected", "docs/backlog/rejected");

const epics: { from: string; to: string; draft: boolean }[] = [
  ...mdFiles("docs/proposals/accepted").map((name) => ({
    from: join("docs/proposals/accepted", name),
    to: join("docs/backlog/epics/ready", name),
    draft: false,
  })),
  ...drafts.map((name) => ({
    from: join("docs/proposals/draft", name),
    to: join("docs/backlog/epics/refining", name),
    draft: true,
  })),
];
counts.ready = epics.filter((e) => !e.draft).length;
counts.refining = epics.filter((e) => e.draft).length;
if (!dryRun && counts.ready > 0) execFileSync("mkdir", ["-p", abs("docs/backlog/epics/ready")]);
if (!dryRun && counts.refining > 0) execFileSync("mkdir", ["-p", abs("docs/backlog/epics/refining")]);

for (const epic of epics) {
  const before = readFileSync(abs(epic.from), "utf8");
  const n = countLinksOut(before);
  // ---- (b) Link depth: one more `../` on every relative link out. ----
  let after = before.replace(LINK_OUT, "](../../");
  if (countLinksOut(after) !== n) fail(`${epic.from}: link count changed (${n} → ${countLinksOut(after)})`);
  if ((after.match(/\]\(\.\.\/\.\.\//g) ?? []).length < n) fail(`${epic.from}: a link was not shifted`);
  if (epic.draft) after = after.replace(STATUS_DRAFT, "**Status:** REFINING");
  counts.links += n;
  console.log(`${epic.from} → ${epic.to}: ${n} links shifted${epic.draft ? ", DRAFT → REFINING" : ""}`);
  git("mv", epic.from, epic.to);
  if (!dryRun) writeFileSync(abs(epic.to), after);
}

// ---- (c) Queues. ----

if (queueFiles.length === 0) {
  console.log(`${QUEUES}/: no queue to remove (folder ${existsSync(abs(QUEUES)) ? "empty" : "absent"})`);
}
for (const name of queueFiles) {
  console.log(`git rm ${QUEUES}/${name}`);
  git("rm", "-q", join(QUEUES, name));
  counts.queues++;
}

// ---- (d) Plans: **Proposal:** → **Epic:**. ----

for (const plan of plans) {
  const text = readFileSync(abs(plan), "utf8").replace(PROPOSAL_LINE, "**Epic:**");
  console.log(`${plan}: **Proposal:** → **Epic:**`);
  if (!dryRun) writeFileSync(abs(plan), text);
  counts.plans++;
}

// Empty folders left by the moves.
if (!dryRun) {
  for (const dir of ["docs/proposals/accepted", "docs/proposals/draft", "docs/proposals", QUEUES]) {
    if (existsSync(abs(dir)) && readdirSync(abs(dir)).length === 0) rmdirSync(abs(dir));
  }
  if (existsSync(abs("docs/proposals"))) fail("docs/proposals/ still holds files after the moves");
}

console.log(
  `${dryRun ? "dry run: " : ""}ideas ${counts.ideas} files, rejected ${counts.rejected}, ` +
    `epics ready ${counts.ready}, refining ${counts.refining}, links shifted ${counts.links}, ` +
    `queue files removed ${counts.queues}, plans relabelled ${counts.plans}`,
);
