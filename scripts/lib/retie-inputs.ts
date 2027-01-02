/**
 * What a retie walks: the Markdown pages, the solver, Spec and agent permissions fixtures, and the source files whose literals hold Ageben.
 * `retie-docs` reads them for a lexicon map and for a forms map, and the design search's dossier (landing.ts) to count
 * what a forms map would respell.
 */
import { existsSync, readdirSync, statSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { listMarkdown } from "../../src/markdown-files.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import { listFixtures } from "../../src/retie/fixtures.js";
import { BACKLOG_ROOT, PLANS_ROOT, REJECTED_DIR } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";

/** The backlog and plan folders: retied like the docs, but a collision only they see is theirs to fix. */
export const NOTE_DIRS = [BACKLOG_ROOT, PLANS_ROOT].map((root) => join(REPO_ROOT, root.slice(0, -1)));

const markdownDirs = [
  join(REPO_ROOT, "docs", "grammar"),
  join(REPO_ROOT, "docs", "examples"),
  join(REPO_ROOT, "docs", "meta"),
  // The pages the tests of the doc finder read.
  join(REPO_ROOT, "src", "find", "fixtures"),
  ...NOTE_DIRS,
];

/** Rejected ideas and epics record a past design, spelled as it was. */
const SKIP_DIRS = [join(REPO_ROOT, REJECTED_DIR)];

/** TODO.md is planning notes and is never retied. */
const topLevelMarkdown = ["AGENTS.md", "README.md"].map((name) => join(REPO_ROOT, name));

/** Page-level opt-out for records of past spellings and tooling notes (the marker on a line of its own, not quoted in prose). */
const RETIE_SKIP_RE = /^<!--\s*retie:\s*skip\s*-->\s*$/m;

export const grammarDir = join(REPO_ROOT, "docs", "grammar");

/** Source whose string literals hold Ageben. The retie tool's own tests use their own maps. */
export const sourceDirs = [join(REPO_ROOT, "src"), join(REPO_ROOT, "scripts"), join(grammarDir, ".vitepress")];

/** Skipped by the source scan. `closed-roots.ts` is resynced by emoji in `convert-word --lexicon`. */
const SOURCE_SKIP = [
  join(REPO_ROOT, "src", "retie"),
  join(REPO_ROOT, "src", "generated"),
  join(REPO_ROOT, "scripts", "retie-docs.ts"),
  join(REPO_ROOT, "src", "closed-roots.ts"),
  join(REPO_ROOT, "src", "closed-roots.test.ts"),
];

/** Solver fixtures: Ageben one sentence to a line, retied as Markdown (src/retie/fixtures.ts). */
const fixtureDir = join(REPO_ROOT, "src", "interpret", "fixtures");

/** Spec fixtures: the same line format (parseProbe's), retied the same way. */
const specFixtureDir = join(REPO_ROOT, "src", "spec", "fixtures");

/** Agent permissions fixtures: a policy and a conversation in the solver fixtures' line format. */
const permissionsFixtureDir = join(REPO_ROOT, "src", "agent", "permissions", "fixtures");

/** Every fixture a retie respells, each read as a page (src/retie/fixtures.ts). */
export function fixtureInputs(): string[] {
  return [...listFixtures(fixtureDir), ...listFixtures(specFixtureDir, ".spec.ab"), ...listFixtures(permissionsFixtureDir)];
}

export function listSource(dir: string): string[] {
  if (!existsSync(dir) || SOURCE_SKIP.some((skip) => dir === skip)) {
    return [];
  }
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (name === "node_modules" || name === "cache" || name === "dist" || SOURCE_SKIP.includes(full)) {
      continue;
    }
    if (statSync(full).isDirectory()) {
      out.push(...listSource(full));
    } else if (/\.(ts|mts|mjs|vue)$/.test(name) && !name.endsWith(".d.ts")) {
      out.push(full);
    }
  }
  return out.sort();
}

/**
 * The pages a retie walks, a dated log of past spellings (`<!-- retie: skip -->`) left out: retieing it would rewrite
 * history, and a tooling note keeps its illustrative Ageben as written.
 */
export function markdownInputs(say: (line: string) => void = console.log): string[] {
  return [...markdownDirs.filter(existsSync).flatMap((dir) => listMarkdown(dir)), ...topLevelMarkdown.filter(existsSync)].filter((file) => {
    if (SKIP_DIRS.some((dir) => file.startsWith(`${dir}/`))) return false;
    if (!RETIE_SKIP_RE.test(readFileSync(file, "utf8"))) return true;
    say(`${relative(REPO_ROOT, file)}  skipped (retie: skip)`);
    return false;
  });
}

/** Where the closed-form retie looks for JSON and text files: the data, the source, the site's sidebar titles, and the guess test's items, whose sentences the audit reports beside them hold too. */
const DATA_DIRS = [join(REPO_ROOT, "data"), join(REPO_ROOT, "src"), join(grammarDir, ".vitepress", "lib"), join(REPO_ROOT, "docs", "backlog", "ideas", "unassigned-audit")];

/** Data the closed-form retie leaves: what a tool writes from the tree (it is written again after the retie), the ratchets and the append-only rulings. */
const DATA_SKIP = [
  join(REPO_ROOT, "src", "generated"),
  join(REPO_ROOT, "src", "forms"),
  join(REPO_ROOT, "src", "round-trip"),
  join(REPO_ROOT, "src", "grammar"),
  join(REPO_ROOT, "data", "packs", "hashes.json"),
];

/** The JSON and the text files under `data/` and `src/` that spell a form or a name: manifests, a pack's `.gloss` files, an engine's cases and fixtures. */
export function dataInputs(): { jsonFiles: string[]; textFiles: string[] } {
  const read = new Set(fixtureInputs());
  const files = DATA_DIRS
    .flatMap((dir) => readdirSync(dir, { recursive: true, encoding: "utf8" }).map((name) => join(dir, name)))
    .filter((file) => !read.has(file) && !DATA_SKIP.some((skip) => file === skip || file.startsWith(`${skip}/`)))
    .sort();
  return { jsonFiles: files.filter((file) => file.endsWith(".json")), textFiles: files.filter((file) => /\.(?:gloss|tsv|txt)$/.test(file)) };
}

/** The source files a retie walks. */
export function sourceInputs(): string[] {
  return sourceDirs.flatMap((dir) => listSource(dir));
}

/** The walk of the closed-form retie (retie-forms.ts): the pages, the fixtures read as pages, the source files with the JSON, and the other text files. */
export function formsRetieInputs(say?: (line: string) => void): { markdownFiles: string[]; fixtureFiles: string[]; sourceFiles: string[]; textFiles: string[] } {
  const fixtureFiles = fixtureInputs();
  const { jsonFiles, textFiles } = dataInputs();
  return { markdownFiles: [...markdownInputs(say), ...fixtureFiles], fixtureFiles, sourceFiles: [...sourceInputs(), ...jsonFiles], textFiles };
}
