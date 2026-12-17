/**
 * Dependencies inside and between source files, for splitting large files. Logic in scripts/lib/deps.ts.
 */
import { readFileSync } from "node:fs";
import { relative } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import {
  bannerGroups,
  checkMove,
  exportsOf,
  filesOver,
  findUses,
  gitShow,
  groupEdges,
  importersOf,
  languageService,
  parseGroups,
  projectSourceFiles,
  readProject,
  readSiteAliases,
  splitReport,
  type Group,
} from "./lib/deps.ts";

const cli = defineCli({
  summary:
    "Dependencies inside and between source files, for splitting large files (docs/meta/code-layout.md#splitting-a-file).\n" +
    "Alone with one FILE: the edges between groups of the file, which top-level names and class members\n" +
    "(`Class.member`) each group uses from each other group. Groups default to the file's `// ── Title ──` banners,\n" +
    "with the lines before the first banner as `head`; a class member belongs to the group its line falls in.\n" +
    "Each other mode is one of --uses, --importers, --split, --check-move and --over.",
  flags: {
    groups: { type: "string", value: "SPEC", help: 'with FILE alone: these groups and not the banners, as "name:a-b,c-d,other:e-f"' },
    uses: {
      type: "string",
      value: "NAME",
      help:
        "every reference to a top-level NAME (`Class.member` for a member), in its own file and others, from the language\n" +
        "service over tsconfig.json: a local that shadows the name is not counted. A FILE says which file declares it",
    },
    importers: { type: "string", value: "FILE", path: true, help: "each export of FILE and the files (src/, scripts/, the site's .vitepress) that import it" },
    split: {
      type: "string",
      value: "FILE",
      path: true,
      more: (word) => word.includes(":"),
      help:
        'with the split as the next word, "new-a.ts:a-b,c-d;new-b.ts:e-f": the import graph splitting FILE would give\n' +
        "(unlisted lines stay in FILE): imports between the resulting files, each cycle, and each load-time read (a\n" +
        "top-level initializer, static field or top-level call that reads another resulting file's const, let, class\n" +
        "or enum while loading, through any functions it calls). Function-only cycles are allowed",
    },
    "check-move": {
      type: "string",
      value: "REV:FILE",
      check: (value) => value.indexOf(":") >= 1 || "REV:FILE, such as HEAD:src/interpret/read.ts",
      help:
        "the lines found on only one side between the old file at REV and the union of the new files, the FILE arguments,\n" +
        "ignoring imports, export lists, blank lines, indentation, a leading `export ` and new files' header comments.\n" +
        "A pure move prints nothing",
    },
    over: {
      type: "string",
      value: "N",
      check: (value) => /^\d+$/.test(value) || "a whole number of lines",
      help: "hand-written .ts / .mjs files over N lines, largest first, under the PATH arguments (default src/ and scripts/)",
    },
  },
  args: [
    {
      name: "FILE",
      optional: true,
      variadic: true,
      path: true,
      help: "the file (alone, or with --uses the file that declares NAME), the new files (with --check-move), or the paths (with --over)",
    },
  ],
  exits: {
    0: "the report printed",
    1: ["--split found a load-time read across a cycle", "--check-move found a line on only one side"],
    2: ["a bad argument", "--uses found no declaration of NAME, or more than one and no FILE to choose"],
  },
});

const rel = (p: string): string => relative(process.cwd(), p) || p;
const ranges = (g: Group): string => g.ranges.map((r) => `${r.start}-${r.end}`).join(",");
const MAX_USERS = 6;

function fail(message: string): never {
  console.error(message);
  process.exit(2);
}

function edgesMode(file: string, spec: string | undefined): void {
  const text = readFileSync(file, "utf8");
  const groups = spec ? parseGroups(spec) : bannerGroups(text);
  console.log(`${file}: ${groups.length} groups (${spec ? "--groups" : "banners"})`);
  console.log(`  ${groups.map((g) => `${g.name} ${ranges(g)}`).join(" · ")}`);
  const edges = groupEdges(file, text, groups);
  if (edges.length === 0) console.log("No edges between groups.");
  for (const e of edges) {
    console.log(`${e.from} -> ${e.to}  (${e.names.size} name${e.names.size === 1 ? "" : "s"})`);
    for (const [name, users] of e.names) {
      const list = [...users];
      const more = list.length > MAX_USERS ? ` +${list.length - MAX_USERS}` : "";
      console.log(`    ${name}  <- ${list.slice(0, MAX_USERS).join(", ")}${more}`);
    }
  }
}

function usesMode(name: string, file: string | undefined): void {
  const project = readProject();
  const service = languageService(project.fileNames, project.options);
  const result = findUses(service, name, file);
  if ("error" in result) fail(result.error);
  const others = new Set(result.uses.filter((u) => !u.definition).map((u) => u.file));
  console.log(`${name} (${rel(result.declFile)}): ${result.uses.filter((u) => !u.definition).length} references in ${others.size} files`);
  let banners: Group[] | null = null;
  let current = "";
  for (const u of result.uses) {
    if (u.file !== current) {
      current = u.file;
      console.log(rel(u.file));
    }
    let where = u.within;
    if (u.file === result.declFile) {
      banners ??= bannerGroups(readFileSync(u.file, "utf8"));
      if (banners.length > 1) where = `${where} [${banners.find((g) => g.ranges.some((r) => u.line >= r.start && u.line <= r.end))?.name ?? "?"}]`;
    }
    console.log(`  ${String(u.line).padStart(5)}${u.definition ? " def" : "    "}  ${where}  ${u.text.length > 100 ? `${u.text.slice(0, 97)}…` : u.text}`);
  }
}

function importersMode(file: string): void {
  const project = readProject();
  const importers = importersOf(file, projectSourceFiles(), project.options, readSiteAliases());
  const exports = exportsOf(file, readFileSync(file, "utf8"));
  console.log(`${file}: ${exports.length} exports, ${importers.length} importing files`);
  const byName = new Map<string, string[]>();
  for (const imp of importers) {
    for (const n of imp.names) {
      if (!byName.has(n)) byName.set(n, []);
      byName.get(n)!.push(`${rel(imp.file)}${imp.typeOnly ? " (type)" : ""}`);
    }
  }
  for (const name of exports) {
    const users = byName.get(name) ?? [];
    console.log(`  ${name}  (${users.length})${users.length ? `  ${users.join(", ")}` : ""}`);
  }
  for (const [name, users] of byName) {
    if (exports.includes(name)) continue;
    console.log(`  ${name === "*" ? "* (namespace, re-export or dynamic)" : `${name} (not exported)`}  (${users.length})  ${users.join(", ")}`);
  }
  const unused = exports.filter((n) => !byName.has(n));
  if (unused.length) console.log(`Not imported anywhere: ${unused.join(", ")}`);
}

function splitMode(file: string, spec: string): void {
  const text = readFileSync(file, "utf8");
  const parts = parseGroups(spec);
  const report = splitReport(file, text, parts);
  console.log(`Split of ${file}: ${parts.map((p) => `${p.name} ${ranges(p)}`).join(" · ")}; the rest stays`);
  for (const s of report.straddles) console.log(`WARN ${s.label} (${s.start}-${s.end}) falls in more than one file`);
  if (report.movedMembers.length) {
    const byFile = new Map<string, string[]>();
    for (const m of report.movedMembers) byFile.set(m.file, [...(byFile.get(m.file) ?? []), m.label]);
    for (const [f, labels] of byFile) console.log(`Members moved out of their class into ${f} (they become functions): ${labels.join(", ")}`);
  }
  console.log("Imports between the resulting files:");
  if (report.imports.length === 0) console.log("  none");
  for (const imp of report.imports) {
    const parts2 = [imp.names.join(", "), imp.typeNames.length ? `type ${imp.typeNames.join(", ")}` : ""].filter(Boolean);
    console.log(`  ${imp.from} -> ${imp.to}: ${parts2.join("; ")}`);
  }
  if (report.cycles.length === 0) console.log("Cycles: none");
  for (const c of report.cycles) console.log(`Cycle: ${c.join(" <-> ")}`);
  const bad = report.loadReads.filter((r) => r.acrossCycle);
  if (report.loadReads.length === 0) console.log("Load-time reads across files: none");
  for (const r of report.loadReads) {
    const via = r.chain.length ? ` via ${r.chain.join(" -> ")}` : "";
    console.log(`${r.acrossCycle ? "FAIL" : "ok  "} load-time read: ${r.file} ${r.root}${via} reads ${r.name} from ${r.target} (line ${r.line})${r.acrossCycle ? ", across a cycle" : ""}`);
  }
  if (bad.length) {
    console.log(`${bad.length} load-time read${bad.length === 1 ? "" : "s"} across a cycle: move each const with what it reads.`);
    process.exit(1);
  }
}

function checkMoveMode(revFile: string, files: string[]): void {
  const colon = revFile.indexOf(":");
  if (colon < 1) fail(`--check-move wants REV:FILE, got "${revFile}"`);
  const oldPath = revFile.slice(colon + 1);
  const diff = checkMove(oldPath, gitShow(revFile), files.map((f) => ({ file: f, text: readFileSync(f, "utf8") })));
  for (const d of diff) console.log(`${d.side} ${d.side === "-" ? revFile : d.file}:${d.line}  ${d.text.trim()}`);
  if (diff.length) process.exit(1);
}

function overMode(n: number, paths: string[]): void {
  const rows = filesOver(n, paths.length ? paths : undefined);
  console.log(`${rows.length} file${rows.length === 1 ? "" : "s"} over ${n} lines`);
  for (const r of rows) console.log(`  ${String(r.lines).padStart(6)}  ${r.file}`);
}

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  // Paths come resolved from where npm ran; the modes and their reports take them relative to the working directory.
  const words = args.FILE.map(rel);
  const modes = ["uses", "importers", "split", "check-move", "over"].filter((name) => flags[name as keyof typeof flags] !== undefined);
  if (modes.length > 1) cli.refuse(`give one of --${modes.join(", --")}`);
  if (modes.length && flags.groups !== undefined) cli.refuse("--groups goes with FILE alone");
  if (flags.uses !== undefined) {
    if (words.length > 1) cli.refuse("--uses takes at most one FILE");
    return usesMode(flags.uses, words[0]);
  }
  if (flags.importers !== undefined) {
    if (words.length) cli.refuse("--importers takes no FILE argument");
    return importersMode(rel(flags.importers));
  }
  if (flags.split !== undefined) {
    const [file, split, ...rest] = flags.split;
    if (split === undefined || rest.length || words.length) cli.refuse('--split wants FILE and the split, "new-a.ts:a-b,c-d;new-b.ts:e-f"');
    return splitMode(rel(file!), split!);
  }
  if (flags["check-move"] !== undefined) {
    if (words.length === 0) cli.refuse("--check-move wants the new files as arguments");
    return checkMoveMode(flags["check-move"], words);
  }
  if (flags.over !== undefined) return overMode(Number(flags.over), words);
  if (words.length !== 1) cli.refuse("give one FILE, or one of --uses, --importers, --split, --check-move and --over");
  edgesMode(words[0]!, flags.groups);
}

main();
