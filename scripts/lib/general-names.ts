/**
 * The `general-names` rule of the meta-docs lint: a page of the queue runner holds for any project, so it names no part
 * of this one (docs/meta/meta-docs.md, *A project's rules*). It reads the general procedure pages, the general agents'
 * sources (`runner/agents/`) and the general short rules (`runner/agent-rules.json`). What a page may name is the
 * runner's: its commands, its pages and the settings. Everything else goes to `.runner/rules/` or `.runner/agents/`.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";
import { GENERAL_DIR } from "../../runner/src/lib/project-rules.ts";

/** The runner's own commands, which its code and its pages may name. */
export const RUNNER_SCRIPTS: ReadonlySet<string> = new Set([
  "agent-rules", "backlog", "conduct", "fold-run-state", "handoff-check", "launch-driver", "optimization-ledger", "optimize",
  "outline", "procedure", "run-queue", "run-story", "runner-ui", "setup", "token-report",
]);

/** The runner's commands that a person or an agent runs, and its code does not name. */
const PAGE_SCRIPTS: ReadonlySet<string> = new Set([...RUNNER_SCRIPTS, "land", "machine-load", "record-runs", "run-queue-grants", "run-stats", "unit-cap", "unit-worktree", "usage-window"]);

/** The procedure pages that are the runner's, by name: each is for any project. The others are this project's own. */
export const GENERAL_PAGES: readonly string[] = [
  "backlog", "backlog-store", "cloud-runs", "conducting", "decisions", "driver-session", "final-phase", "ideas",
  "implementation-experiments", "optimizations", "planning", "queues", "refinement", "runner-ui", "runs", "session-builds",
  "slots", "standing-epics", "stops",
];

/** The editor notes outside the procedures that are the runner's. */
const GENERAL_NOTES: ReadonlySet<string> = new Set(["model-providers", "optimization-ledger", "project-settings", "run-recordings"]);

/** What a general page may not name of this project, each a word or a path. */
const NAMES: readonly RegExp[] = [
  /\bAgeben\b|\bClaritish\b/gi,
  /\bgrammar\b|\blexicon\b|\bround[- ]trip\b|\bretie\b/gi,
  /\b(?:parser|interpreter|solver|realizer)s?\b/gi,
  /### Practice|\bcheckpoint-writer\b|\bstyle-editor\b/g,
  /\b(?:parse|reading|find)\.mjs\b/g,
  /\bengine-diff\b|\bretie-docs\b|\bgrammar-rows\b|\bpage-readers\b|\bcheat-sheet[\w-]*|\bforms -- /g,
  /\bdesign-decisions\b|\bunassigned-reserved\b|\bdoc-style\b|\bdocs\/grammar\b|\bTODO\.md\b/g,
  /(?<![\w/.-])(?:src|data)\/[\w./*-]*/g,
];

/** An npm script a page names, by the name after `npm run`; `npm test` and `npm ci` are scripts of the project too. */
const SCRIPT = /\bnpm (?:run (?:-s |--silent )?([a-z][a-z:-]*)|(test|ci)\b)/g;

/** A link to a page, with the page's name. An agent definition is no page of the notes. */
const LINK = /\]\((?![^)]*\bagents\/)(?:[\w./-]*\/)?([a-z-]+)\.md(?:#[^)]*)?\)/g;

/** Every part of this project that `text` names, with its line. */
export function projectNames(text: string): { line: number; span: string }[] {
  return text.split("\n").flatMap((raw, i) => {
    const line = i + 1;
    const words = NAMES.flatMap((name) => [...raw.matchAll(name)].map((m) => m[0]));
    const scripts = [...raw.matchAll(SCRIPT)].filter((m) => !PAGE_SCRIPTS.has(m[1] ?? m[2]!)).map((m) => m[0]);
    const links = [...raw.matchAll(LINK)].filter((m) => !GENERAL_NOTES.has(m[1]!) && !GENERAL_PAGES.includes(m[1]!)).map((m) => m[0]);
    return [...new Set([...words, ...scripts, ...links])].map((span) => ({ line, span: span.trim() }));
  });
}

/** The runner's texts outside the scanned pages: the general agents' sources and the short rules. A root without them has none. */
function runnerTexts(root: string): MetaPage[] {
  const dir = "runner/agents";
  const agents = existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((name) => name.endsWith(".md")).sort().map((name) => `${dir}/${name}`) : [];
  return [...agents, "runner/agent-rules.json"].filter((file) => existsSync(join(root, file))).map((file) => ({ file, text: readFileSync(join(root, file), "utf8") }));
}

/** The `general-names` findings: each part of this project that a page of the runner names. */
export function generalNames(pages: readonly MetaPage[], root: string): MetaFinding[] {
  const general = new Set(GENERAL_PAGES.map((name) => `${GENERAL_DIR}/${name}.md`));
  return [...pages.filter((page) => general.has(page.file)), ...runnerTexts(root)].flatMap(({ file, text }) =>
    projectNames(text).map(({ line, span }) => ({ file, line, rule: "general-names", span, note: "a page of the runner names no part of this project" })),
  );
}
