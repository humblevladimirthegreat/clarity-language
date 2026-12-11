/** The flag specs of the repo's commands, read from each one's `--help=json` and cached by the sources it imports, and the walk over those sources. */
import { posix } from "node:path";

/** Reads a repo file by its path from the root, or `undefined` when there is no such file. */
export type ReadSource = (path: string) => string | undefined;

const SOURCE_PATH = /(?:scripts|src)\/[\w./-]*?\.(?:mjs|cjs|ts|js)(?![\w/-])/g;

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

/** The entry files a `package.json` script value runs: each `scripts/…` and `src/…` file it names, and the `src/X/cli.ts` and `src/X/cli-args.ts` of a `runBundled("X")` wrapper among them. */
export function scriptEntries(value: string, read: ReadSource): string[] {
  return withBundled([...value.matchAll(SOURCE_PATH)].map((m) => m[0]), read);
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
