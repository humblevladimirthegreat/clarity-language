// The hygiene checks (docs/meta/hygiene-checks.md): findings that block nothing, reported only when someone asks, so they are
// fixed in bulk by the stories of a standing epic's refill rather than in passing. No build, verify, test or hook runs
// this script.
import { existsSync, globSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.ts";
import { clip } from "./lib/clip.ts";
import { runsCommand, shownName } from "./lib/command-names.ts";
import { COMMAND_OWNERS, type CommandPlace, commandPlaces } from "./lib/command-readers.ts";
import {
  aliasTargets,
  analyze,
  exportLines,
  filesOver,
  importsOf,
  projectSourceFiles,
  readProject,
  readSiteAliases,
  resolveSpecifier,
  type ExportLine,
} from "./lib/deps.ts";
import { loadMetaPages } from "./lib/meta-docs-pages.ts";
import { gitRaw } from "./lib/git-run.ts";
import { copies, smells } from "./lib/hygiene-linters.ts";
import { costHygiene, timeAlone } from "./lib/test-cost.ts";
import type { MetaFinding } from "./lib/meta-docs-types.ts";
import { CONTENT_RULES, failsBuild, runLint, SIZE_RULES } from "./lint-meta-docs.ts";

/** Lines a hand-written source file may reach (docs/meta/code-layout.md#limits). */
export const CEILING = 1500;
/** Lines past which a source file marks its sections with banners (docs/meta/code-layout.md#limits). */
export const SOFT_TARGET = 800;
/** A section banner: a line comment `// ── Title ──`, its closing rule any length. */
const BANNER = /^\s*\/\/ ── \S.*? ──/m;
/** Findings printed per check on stdout; the rest are in the list file. */
const SHOWN = 5;

export interface HygieneFinding {
  check: string;
  /** Repo-relative, forward slashes. */
  file: string;
  line: number;
  message: string;
  /** What of the finding stays when lines move, for its row in {@link ALLOW_FILE}; a finding with none takes no row. */
  key?: string;
}

export interface HygieneCheck {
  name: string;
  /** What a finding of the check is, for `--help` and the summary. */
  finds: string;
  run: (root: string, note: (text: string) => void) => HygieneFinding[] | Promise<HygieneFinding[]>;
}

/** Whether `text` holds a `// ── Title ──` section banner. */
export function hasBanner(text: string): boolean {
  return BANNER.test(text);
}

/** A `source-size` finding per file over {@link CEILING} lines. */
export function sourceSize(root: string): HygieneFinding[] {
  return filesOver(CEILING, ["src", "scripts", "runner/src"], root).map(({ file, lines }) => ({
    check: "source-size",
    file,
    line: CEILING + 1,
    message: `${lines} lines, over the ${CEILING}-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`,
  }));
}

/** A `soft-target` finding per file over {@link SOFT_TARGET} lines (and within the ceiling) with no section banner. */
export function softTarget(root: string): HygieneFinding[] {
  return filesOver(SOFT_TARGET, ["src", "scripts", "runner/src"], root)
    .filter(({ lines }) => lines <= CEILING)
    .filter(({ file }) => !hasBanner(readFileSync(join(root, file), "utf8")))
    .map(({ file, lines }) => ({
      check: "soft-target",
      file,
      line: 1,
      message: `${lines} lines, over the ${SOFT_TARGET}-line soft target with no \`// ── Title ──\` banner (docs/meta/code-layout.md#limits)`,
    }));
}

/**
 * A hand-written source file whose exports `dead-exports` reports: `.ts` / `.mjs` under src/ or scripts/, not
 * generated (`src/generated/`, `*.generated.ts`), not a test, not a test's fixture (read as text).
 */
const EXPORTING_FILE = /^(?:src|scripts|runner\/src)\/(?!generated\/)(?!.*\/fixtures\/).*(?<!\.test|\.d|\.generated)\.(?:ts|mjs)$/;

/**
 * A `dead-exports` finding per export of a hand-written `.ts` / `.mjs` file under src/ or scripts/ that no file the
 * project holds imports and its own file never uses. A namespace import, a dynamic `import()` or a `typeof import()`
 * type uses every export; a re-export uses the name it takes only while something uses the name it gives, followed
 * through chains. Left out as used from outside: every export of a browser entry (a site alias's file), and a default
 * export, which a config file's is.
 */
export function deadExports(root: string): HygieneFinding[] {
  const { options } = readProject(join(root, "tsconfig.json"));
  const aliases = readSiteAliases(root);
  const used = new Map<string, Set<string>>();
  const use = (file: string, name: string): boolean => {
    const names = used.get(file) ?? new Set<string>();
    used.set(file, names);
    if (names.has(name)) return false;
    names.add(name);
    return true;
  };
  for (const entry of aliasTargets(aliases).values()) use(entry, "*");
  const exportsBy = new Map<string, { text: string; lines: ExportLine[] }>();
  const reexports: { file: string; name: string; target: string; takes: string }[] = [];
  for (const file of projectSourceFiles(root).map((f) => resolve(f))) {
    const text = readFileSync(file, "utf8");
    for (const imp of importsOf(file, text)) {
      if (imp.reexport) continue;
      const target = resolveSpecifier(imp.spec, file, options, aliases);
      if (target) for (const name of imp.names) use(resolve(target), name);
    }
    if (/\.vue$/.test(file)) continue;
    const lines = exportLines(file, text);
    exportsBy.set(file, { text, lines });
    for (const e of lines) {
      const target = e.from && resolveSpecifier(e.from.spec, file, options, aliases);
      if (e.from && target) reexports.push({ file, name: e.name, target: resolve(target), takes: e.from.name });
    }
  }
  for (let changed = true; changed; ) {
    changed = false;
    for (const r of reexports) {
      const names = used.get(r.file);
      if (!names) continue;
      // `export *` passes on each name its file's importers use; a namespace import of its file uses them all.
      const takes = r.name === "*" ? (names.has("*") ? ["*"] : [...names]) : names.has(r.name) || names.has("*") ? [r.takes] : [];
      for (const name of takes) if (use(r.target, name)) changed = true;
    }
  }
  const out: HygieneFinding[] = [];
  for (const [file, { text, lines }] of exportsBy) {
    const rel = relative(root, file);
    if (!EXPORTING_FILE.test(rel)) continue;
    const names = used.get(file) ?? new Set<string>();
    if (names.has("*")) continue;
    const dead = lines.filter((e) => !e.from && e.name !== "default" && e.name !== "*" && !names.has(e.name));
    if (!dead.length) continue;
    const ownUses = new Set(analyze(file, text).refs.map((r) => r.to.key));
    for (const e of dead) {
      if (ownUses.has(e.name)) continue;
      out.push({ check: "dead-exports", file: rel, line: e.line, message: `${e.name} is exported but nothing imports or uses it`, key: e.name });
    }
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

/** A meta-docs lint finding as a hygiene finding of `check`. */
function fromMeta(check: string, finding: MetaFinding): HygieneFinding {
  const note = finding.note ? ` (${finding.note})` : "";
  return { check, file: finding.file, line: finding.line, message: `${finding.rule}: ${finding.span.replace(/\s+/g, " ").trim()}${note}` };
}

/** A `meta-size` finding per finding of the meta-docs lint's size group: a page, section or task load past its record or cap. */
export function metaSize(root: string): HygieneFinding[] {
  return runLint(SIZE_RULES, { root, pages: loadMetaPages(root) }).map((finding) => fromMeta("meta-size", finding));
}

/** A `meta-content` finding per content finding of the meta-docs lint that does not fail it: one on a page no cap holds. */
export function metaContent(root: string): HygieneFinding[] {
  return runLint(CONTENT_RULES, { root, pages: loadMetaPages(root) })
    .filter((finding) => !failsBuild(finding, "content"))
    .map((finding) => fromMeta("meta-content", finding));
}

/**
 * A `test-cost` finding per test file, test or allow row of the last full `npm test` run in this checkout that breaks
 * the test cost budget (docs/meta/testing.md#test-cost), or that started more processes than its row allows, each
 * likely new file timed again alone. A finding on a file that is gone is dropped. One finding says so when no full run left times here, and one leads when that run is older
 * than HEAD's commit, since its times may then be stale.
 */
export function testCost(root: string): HygieneFinding[] {
  const finding = (file: string, message: string): HygieneFinding => ({ check: "test-cost", file, line: 1, message });
  const reporter = join(root, "scripts", "lib", "test-times-reporter.mjs");
  const found = costHygiene(root, tmpPath("logs"), (file) => timeAlone(root, reporter, tmpPath("logs", "test-cost-alone.json"), file));
  if (!found) return [finding(tmpRel("logs"), "no full `npm test` run left times in this checkout: run one, then this check")];
  const ranAt = Math.max(...globSync("test-times-*.json", { cwd: tmpPath("logs") }).map((log) => statSync(tmpPath("logs", log)).mtimeMs));
  const head = gitRaw(root, "log", "-1", "--format=%ct");
  if (!head.ok) throw new Error(`test-cost: git log: ${head.out}`);
  const committed = Number(head.out.trim()) * 1000;
  const stale =
    ranAt < committed
      ? [finding(tmpRel("logs"), `the last full npm test ran ${new Date(ranAt).toISOString().slice(0, 16)} UTC, before HEAD's commit: run one for current times`)]
      : [];
  return [...stale, ...found.filter((f) => existsSync(join(root, f.file))).map((f) => ({ check: "test-cost", ...f }))];
}

/** How many files may take one command's output apart before it is a finding. */
const MANY_READERS = 3;
/** The commands that print a file of the repo as it is: what is taken apart is that file's own format, not git's. */
const PRINTS_A_FILE: ReadonlySet<string> = new Set(["git show", "git cat-file"]);

/** A `many-readers` finding per command with no owner whose output {@link MANY_READERS} or more files take apart, naming each place. */
export function manyReaders(places: readonly CommandPlace[]): HygieneFinding[] {
  const byCommand = new Map<string, CommandPlace[]>();
  for (const place of places) {
    const command = place.command === null ? null : shownName(place.command);
    if (command === null || !place.apart || PRINTS_A_FILE.has(command) || Object.keys(COMMAND_OWNERS).some((owned) => runsCommand(command, owned))) continue;
    byCommand.set(command, [...(byCommand.get(command) ?? []), place]);
  }
  const out: { files: number; finding: HygieneFinding }[] = [];
  for (const [command, [first, ...others]] of byCommand) {
    const files = new Set([first!, ...others].map((place) => place.file)).size;
    if (files < MANY_READERS) continue;
    const at = others.map((place) => `${place.file}:${place.line}`).join(", ");
    out.push({ files, finding: { check: "many-readers", file: first!.file, line: first!.line, message: `\`${command}\` is taken apart in ${files} files (${at}): give it one reader` } });
  }
  return out.sort((a, b) => b.files - a.files).map(({ finding }) => finding);
}

/** Every check, in the order the summary prints them. */
export const CHECKS: readonly HygieneCheck[] = [
  { name: "source-size", finds: `a hand-written .ts or .mjs file under src/ or scripts/ over ${CEILING} lines`, run: sourceSize },
  { name: "soft-target", finds: `one over ${SOFT_TARGET} lines with no section banner`, run: softTarget },
  { name: "dead-exports", finds: "an export of a hand-written .ts or .mjs file under src/ or scripts/ that nothing imports and its own file never uses", run: deadExports },
  {
    name: "meta-size",
    finds: "a meta page, a section of one or a procedure task's load past its size record, or AGENTS.md or an agent definition past its cap",
    run: metaSize,
  },
  { name: "meta-content", finds: "a history, tool-output or restated finding of the meta-docs lint on a page other than AGENTS.md and an agent definition", run: metaContent },
  {
    name: "many-readers",
    finds: "an outside command whose output three or more files take apart, each in its own way",
    run: (root, note) => {
      const places = commandPlaces(root);
      const unnamed = places.filter((place) => place.command === null).length;
      note(`${unnamed} of ${places.length} calls run a command it cannot name: \`npm run lint:command-readers -- --list\` marks them \`?\``);
      return manyReaders(places);
    },
  },
  { name: "copies", finds: "a stretch of code repeated elsewhere, found by jscpd (test files and grammar rows left out)", run: copies },
  {
    name: "test-cost",
    finds:
      "in the last full npm test, a test file over 5 s or a test over half a second with no allow row, a run over the suite record, an allow row no longer needed, or a test file that started more processes than its row allows",
    run: testCost,
  },
  { name: "smells", finds: "a code smell or likely bug of the sonarjs rules the check runs, a function too complex to follow among them", run: smells },
];

/** The findings somebody read and found to be none (docs/meta/hygiene-checks.md#allowed), a `check<TAB>file<TAB>key<TAB>reason` row each. */
export const ALLOW_FILE = "scripts/lib/hygiene-allow.tsv";

/**
 * `findings` of the checks named in `ran` less those the rows of `allowText` allow, and how many each check had allowed.
 * A row allows one finding of its check, file and key. When a key has more findings than rows they all stay, since
 * which of them was read is not known. A row with no reason allows nothing and is a finding of its check, as is a row
 * left with nothing to allow. A row of a check that is none of {@link CHECKS} throws.
 */
export function applyAllow(findings: readonly HygieneFinding[], allowText: string, ran: readonly string[]): { findings: HygieneFinding[]; allowed: Map<string, number> } {
  const idOf = (check: string, file: string, key: string): string => [check, file, key].join("\t");
  const rows = new Map<string, number[]>();
  const rowFindings: HygieneFinding[] = [];
  allowText.split("\n").forEach((text, i) => {
    if (!text.trim() || text.startsWith("#")) return;
    const line = i + 1;
    const [check = "", file = "", key = "", reason = ""] = text.split("\t").map((cell) => cell.trim());
    if (!CHECKS.some((c) => c.name === check)) throw new Error(`${ALLOW_FILE}:${line}: no hygiene check is named \`${check}\``);
    if (!ran.includes(check)) return;
    if (!reason) rowFindings.push({ check, file: ALLOW_FILE, line, message: `the row for ${file} (${key}) gives no reason: say why its finding is none` });
    else rows.set(idOf(check, file, key), [...(rows.get(idOf(check, file, key)) ?? []), line]);
  });
  const matches = new Map<string, number>();
  const id = (f: HygieneFinding): string | undefined => (f.key === undefined ? undefined : idOf(f.check, f.file, f.key));
  for (const f of findings) {
    const own = id(f);
    if (own !== undefined) matches.set(own, (matches.get(own) ?? 0) + 1);
  }
  const allowed = new Map<string, number>();
  const kept = findings.filter((f) => {
    const own = id(f);
    if (own === undefined || matches.get(own)! > (rows.get(own)?.length ?? 0)) return true;
    allowed.set(f.check, (allowed.get(f.check) ?? 0) + 1);
    return false;
  });
  for (const [own, lines] of rows) {
    const [check = "", file, key] = own.split("\t");
    for (const line of lines.slice(matches.get(own) ?? 0)) rowFindings.push({ check, file: ALLOW_FILE, line, message: `the row for ${file} (${key}) matches no finding: remove it` });
  }
  return { findings: [...kept, ...rowFindings], allowed };
}

/** One finding as a list line: `check: file:line: message`. */
export function findingLine(f: HygieneFinding): string {
  return `${f.check}: ${f.file}:${f.line}: ${f.message}`;
}

/** The stdout summary: per check, its count, its note in `notes` and its first {@link SHOWN} findings, then the total and where the list is. */
export function summaryLines(ran: readonly HygieneCheck[], findings: readonly HygieneFinding[], listRel: string, notes: ReadonlyMap<string, string> = new Map()): string[] {
  const out: string[] = [];
  for (const check of ran) {
    const own = findings.filter((f) => f.check === check.name);
    const note = notes.get(check.name);
    out.push(`${check.name}: ${own.length} finding(s)${note === undefined ? "" : `; ${note}`}`);
    for (const f of own.slice(0, SHOWN)) out.push(`  ${clip(`${f.file}:${f.line}: ${f.message}`)}`);
    if (own.length > SHOWN) out.push(`  … ${own.length - SHOWN} more`);
  }
  out.push(`hygiene: ${findings.length} finding(s)${findings.length ? `, every one in ${listRel}` : ""}`);
  return out;
}

const cli = defineCli({
  summary: [
    "Runs the hygiene checks, whose findings block nothing (docs/meta/hygiene-checks.md), and prints a count per check with",
    `its first few findings. Every finding goes to ${tmpRel("logs", "hygiene.txt")}, one \`check: file:line: message\` line each.`,
    `A finding with a row in ${ALLOW_FILE} is left out and counted.`,
    "The checks:",
    ...CHECKS.map((c) => `  ${c.name.padEnd(13)} ${c.finds}`),
  ].join("\n"),
  flags: {
    check: { type: "string", value: "NAME", help: "run one check only" },
    json: { type: "boolean", help: `also write the findings as JSON to ${tmpRel("logs", "hygiene.json")}, for a hygiene refill` },
  },
  exits: { 0: "always: a finding is never a failure", 2: ["a bad argument", "an unknown --check name"] },
});

async function main(): Promise<void> {
  const { flags } = cli.parse(process.argv.slice(2));
  const ran = flags.check === undefined ? CHECKS : CHECKS.filter((c) => c.name === flags.check);
  if (!ran.length) cli.refuse(`unknown check: ${flags.check}; checks: ${CHECKS.map((c) => c.name).join(", ")}`);
  const found: HygieneFinding[] = [];
  const notes = new Map<string, string>();
  for (const check of ran) found.push(...(await check.run(REPO_ROOT, (note) => notes.set(check.name, note))));
  const { findings, allowed } = applyAllow(found, readFileSync(join(REPO_ROOT, ALLOW_FILE), "utf8"), ran.map((c) => c.name));
  for (const [check, count] of allowed) notes.set(check, [...(notes.has(check) ? [notes.get(check)!] : []), `${count} allowed in ${ALLOW_FILE}`].join("; "));
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(tmpPath("logs", "hygiene.txt"), findings.map((f) => `${findingLine(f)}\n`).join(""));
  if (flags.json) writeFileSync(tmpPath("logs", "hygiene.json"), `${JSON.stringify(findings, null, 2)}\n`);
  for (const line of summaryLines(ran, findings, tmpRel("logs", "hygiene.txt"), notes)) console.log(line);
  if (flags.json) console.log(`json: ${tmpRel("logs", "hygiene.json")}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
