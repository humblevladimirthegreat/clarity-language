/** The flag specs of the repo's commands, read from each one's `--help=json` and cached by the sources it imports, and the walk over those sources. */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpRel } from "../../src/tmp-paths.ts";

/** Reads a repo file by its path from the root, or `undefined` when there is no such file. */
export type ReadSource = (path: string) => string | undefined;

// ── The sources a command runs ──

/** A source file a command names, less a module it preloads (`--import=./scripts/x.ts`), which is no entry. */
const SOURCE_PATH = /(?<!--import=\.\/)(?<![\w/-])(?:scripts|src)\/[\w./-]*?\.(?:mjs|cjs|ts|js)(?![\w/-])/g;

const RUN_BUNDLED = /runBundled\(\s*["']([\w-]+)["']\s*(?:,\s*\[([^\]]*)\])?/g;

const RELATIVE_IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\(\s*)["'](\.{1,2}\/[^"']+)["']/g;

/** The files `runBundled("X", [...])` runs: `src/X/cli.ts`, `src/X/cli-args.ts` and each extra entry under `src/X/`. */
function bundledEntries(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(RUN_BUNDLED)) {
    // cli-args.ts holds the CLI's spec, which the launcher runs alone for --help.
    out.push(`src/${m[1]!}/cli.ts`, `src/${m[1]!}/cli-args.ts`);
    for (const extra of (m[2] ?? "").matchAll(/["']([^"']+)["']/g)) out.push(`src/${m[1]!}/${extra[1]!}`);
  }
  return out;
}

/** `files` and the entries each `runBundled("X")` wrapper among them runs. */
export function withBundled(files: readonly string[], read: ReadSource): string[] {
  const out = new Set(files);
  for (const file of files) for (const entry of bundledEntries(read(file) ?? "")) out.add(entry);
  return [...out];
}

/** A command of the queue runner's package, whose code the package's lockfile pins. */
const RUNNER_COMMAND = /\.runner\/node_modules\/\.bin\//;
export const RUNNER_LOCK = ".runner/package-lock.json";

/** The entry files a `package.json` script value runs: each `scripts/…` and `src/…` file it names, the `src/X/cli.ts` and `src/X/cli-args.ts` of a `runBundled("X")` wrapper among them, and for a command of the runner's package its lockfile. */
export function scriptEntries(value: string, read: ReadSource): string[] {
  return [...withBundled([...value.matchAll(SOURCE_PATH)].map((m) => m[0]), read), ...(RUNNER_COMMAND.test(value) ? [RUNNER_LOCK] : [])];
}

/** The files a source imports by a relative path, each resolved to a file `read` knows. */
export function relativeImports(file: string, source: string, read: ReadSource): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(RELATIVE_IMPORT)) {
    const base = posix.join(posix.dirname(file), m[1]!);
    const candidates = [base, base.replace(/\.js$/, ".ts"), `${base}.ts`, `${base}.mjs`, `${base}.js`, `${base}/index.ts`];
    const hit = candidates.find((path) => read(path) !== undefined);
    if (hit) out.push(hit);
  }
  return out;
}

const NAMED_IMPORT = /\bimport\s*\{([^}]*)\}\s*from\s*["'](\.{1,2}\/[^"']+)["']/g;

const EXPORTED_CLI = /\bexport\s+const\s+(\w+)\s*=\s*defineCli\(/g;

/**
 * The spec modules an entry imports: each module, imported by a relative path, that exports a `defineCli` result
 * (`export const cli = defineCli(…)`) the entry imports by name, with the names the entry binds those results to.
 */
export function specImports(file: string, read: ReadSource): { file: string; names: string[] }[] {
  const out: { file: string; names: string[] }[] = [];
  for (const m of (read(file) ?? "").matchAll(NAMED_IMPORT)) {
    const [module] = relativeImports(file, `from "${m[2]!}"`, read);
    const exported = new Set([...(read(module ?? "") ?? "").matchAll(EXPORTED_CLI)].map((e) => e[1]!));
    const names = m[1]!
      .split(",")
      .map((part) => part.trim().split(/\s+as\s+/))
      .filter(([name]) => exported.has(name!))
      .map((parts) => parts.at(-1)!);
    if (module && names.length) out.push({ file: module, names });
  }
  return out;
}

/** Whether an entry reads its arguments with `defineCli`: it calls `defineCli` itself, or imports a spec module's result. */
export const usesDefineCli = (file: string, read: ReadSource): boolean =>
  Boolean(read(file)?.includes("defineCli(")) || specImports(file, read).length > 0;

// ── The specs ──

/** What the `flags` rule needs of a spec: its flag names, and each subcommand's. */
export interface SpecFlags {
  flags: string[];
  commands?: Record<string, SpecFlags>;
}

/** A command's spec, or why it gave none: its `--help=json` failed, or printed no spec. */
export type SpecLookup = { spec: SpecFlags } | { error: string };

/** A command a page names: a `package.json` script, or a file run directly (`node scripts/x.mjs`, `tsx scripts/x.ts`). */
export interface CommandTarget {
  kind: "script" | "file";
  target: string;
}

/** The lookup of each target, by {@link targetKey}; `undefined` for a script or a file that does not exist. */
export type SpecSource = (targets: readonly CommandTarget[]) => Map<string, SpecLookup | undefined>;

/** How one `--help=json` run ended. */
export interface HelpRun {
  code: number | null;
  stdout: string;
  stderr: string;
}

/** Runs each shell command with `--help=json` appended, from `root`, and returns how each ended, in order. */
export type RunHelp = (root: string, commands: readonly string[]) => HelpRun[];

export const targetKey = (target: CommandTarget): string => `${target.kind} ${target.target}`;

/** The shell command that runs a target, or `undefined` when there is no such script or file. */
export function commandLine(target: CommandTarget, scripts: Readonly<Record<string, string>>, read: ReadSource): string | undefined {
  if (target.kind === "script") return Object.hasOwn(scripts, target.target) ? scripts[target.target] : undefined;
  if (read(target.target) === undefined) return undefined;
  return `${target.target.endsWith(".ts") ? "tsx" : "node"} ${target.target}`;
}

/** The entry files of a target that exists: a script's (see {@link scriptEntries}), or the file and what its `runBundled` runs. */
function entriesOf(target: CommandTarget, scripts: Readonly<Record<string, string>>, read: ReadSource): string[] {
  return target.kind === "script" ? scriptEntries(scripts[target.target]!, read) : withBundled([target.target], read);
}

/**
 * Every file the entries import by a relative path, followed to every level: all a spec can be built from. Sorted.
 * `importsOf` gives a file's imports from its source; a caller that walks many closures passes one that keeps them.
 */
export function sourceClosure(
  entries: readonly string[],
  read: ReadSource,
  importsOf: (file: string, source: string) => readonly string[] = (file, source) => relativeImports(file, source, read),
): string[] {
  const seen = new Set<string>();
  const todo = [...entries];
  while (todo.length) {
    const file = todo.pop()!;
    if (seen.has(file)) continue;
    const source = read(file);
    if (source === undefined) continue;
    seen.add(file);
    todo.push(...importsOf(file, source));
  }
  return [...seen].sort();
}

/** The names a `--help=json` spec gives: its flags and, one level down, its commands'. */
export function specFlags(json: unknown): SpecFlags {
  const spec = json as { flags?: Record<string, unknown>; commands?: Record<string, unknown> };
  const out: SpecFlags = { flags: Object.keys(spec.flags ?? {}) };
  if (spec.commands) out.commands = Object.fromEntries(Object.entries(spec.commands).map(([name, command]) => [name, specFlags(command)]));
  return out;
}

const NO_DEFINE_CLI = "the script does not read its arguments with defineCli";

/** A `--help=json` run read as a spec, or why it gave none. */
export function readHelpRun(run: HelpRun): SpecLookup {
  const why = run.stderr.trim().split("\n")[0] ?? "";
  if (run.code !== 0) return { error: `--help=json exited ${run.code}${why ? `: ${why}` : ""}` };
  let json: unknown;
  try {
    json = JSON.parse(run.stdout);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    // fallback: reported: output that is not JSON means the script does not read its arguments with defineCli
    json = undefined;
  }
  if (json && typeof json === "object" && "summary" in json) return { spec: specFlags(json) };
  return { error: `--help=json printed no spec: ${NO_DEFINE_CLI}` };
}

const RUNNER = fileURLToPath(new URL("./script-specs-run.mjs", import.meta.url));

/** The real {@link RunHelp}: one child that runs every command side by side and prints how each ended. */
export const runHelp: RunHelp = (root, commands) => {
  const out = spawnSync(process.execPath, [RUNNER], { input: JSON.stringify({ root, commands }), encoding: "utf8", maxBuffer: 256 << 20 });
  if (out.status !== 0) throw new Error(`scripts/lib/script-specs-run.mjs exited ${out.status}: ${out.stderr.trim()}`);
  return JSON.parse(out.stdout) as HelpRun[];
};

interface SpecCache {
  version: 1;
  /** By {@link targetKey}: the spec and the key of the command line and sources it was read from. */
  specs: Record<string, { key: string; spec: SpecFlags }>;
}

function readCache(file: string): SpecCache {
  try {
    const cache = JSON.parse(readFileSync(file, "utf8")) as SpecCache;
    if (cache.version === 1 && cache.specs) return cache;
  } catch (error) {
    if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    // fallback: optional data: no cache yet, or a broken one, starts over
  }
  return { version: 1, specs: {} };
}

function writeCache(file: string, cache: SpecCache): void {
  mkdirSync(dirname(file), { recursive: true });
  const part = `${file}.${process.pid}.part`;
  writeFileSync(part, `${JSON.stringify(cache)}\n`);
  renameSync(part, file);
}

export interface RepoSpecsOptions {
  /** Where the specs are kept between runs (default `tmp/cache/script-specs.json` under `root`). */
  cacheFile?: string;
  run?: RunHelp;
}

/**
 * The specs of the repo's commands, read from each one's `--help=json`. A spec is kept in the cache under a key of
 * the command line and every source its entries import, so a command is run again only when one of those changed;
 * the misses of one call run side by side. A failed run is not kept, and a command none of whose entry files calls
 * `defineCli` or imports a spec module's result ({@link specImports}) is never run. Each target is looked up once per source.
 */
export function repoSpecs(
  root: string,
  inputs: { scripts: Readonly<Record<string, string>>; read: ReadSource },
  { cacheFile = join(root, tmpRel("cache", "script-specs.json")), run = runHelp }: RepoSpecsOptions = {},
): SpecSource {
  const { scripts, read } = inputs;
  const known = new Map<string, SpecLookup | undefined>();
  const fileHashes = new Map<string, string>();
  const fileHash = (file: string) => {
    if (!fileHashes.has(file)) fileHashes.set(file, createHash("sha256").update(read(file) ?? "").digest("hex"));
    return fileHashes.get(file)!;
  };
  const fileImports = new Map<string, string[]>();
  const importsOf = (file: string, source: string) => {
    if (!fileImports.has(file)) fileImports.set(file, relativeImports(file, source, read));
    return fileImports.get(file)!;
  };
  return (targets) => {
    const fresh = [...new Map(targets.map((t) => [targetKey(t), t])).values()].filter((t) => !known.has(targetKey(t)));
    if (fresh.length) {
      const cache = readCache(cacheFile);
      const misses: { name: string; command: string; key: string }[] = [];
      for (const target of fresh) {
        const name = targetKey(target);
        const command = commandLine(target, scripts, read);
        if (command === undefined) {
          known.set(name, undefined);
          continue;
        }
        const entries = entriesOf(target, scripts, read);
        // Never run a script that parses its arguments by hand: `--help=json` could start its work.
        if (!entries.includes(RUNNER_LOCK) && !entries.some((file) => usesDefineCli(file, read))) {
          known.set(name, { error: NO_DEFINE_CLI });
          continue;
        }
        const hash = createHash("sha256").update(command);
        for (const file of sourceClosure(entries, read, importsOf)) hash.update(`\0${file}\0${fileHash(file)}`);
        const key = hash.digest("hex").slice(0, 32);
        const hit = cache.specs[name];
        if (hit?.key === key) known.set(name, { spec: hit.spec });
        else misses.push({ name, command, key });
      }
      if (misses.length) {
        const runs = run(root, misses.map((m) => m.command));
        misses.forEach((miss, i) => {
          const lookup = readHelpRun(runs[i]!);
          known.set(miss.name, lookup);
          if ("spec" in lookup) cache.specs[miss.name] = { key: miss.key, spec: lookup.spec };
        });
        if (misses.some((miss) => cache.specs[miss.name]?.key === miss.key)) writeCache(cacheFile, cache);
      }
    }
    return new Map(targets.map((t) => [targetKey(t), known.get(targetKey(t))]));
  };
}
