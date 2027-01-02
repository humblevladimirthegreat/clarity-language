// Runs a CLI (src/<name>/cli.ts) from a precompiled esbuild bundle, skipping tsx startup.
// The bundle is rebuilt only when a file under src/ or docs/grammar/.vitepress/lib/
// (which src/ imports, such as reading-order.ts) is newer than it, after
// regenerating the Peggy word parser if word.peggy is newer than its output. Help never builds: `--help` or
// `-h` loads only the CLI's spec, src/<name>/cli-args.ts, straight from the sources (Node strips its types),
// and prints from it (docs/meta/code-layout.md#script-arguments).
import { execSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** A file's mtime; 0 for a file that does not exist yet, so a missing output reads as older than its sources. */
export function mtime(path) {
  try {
    return statSync(path).mtimeMs;
  } catch (e) {
    if (e?.code !== "ENOENT") throw e;
    return 0;
  }
}

function newestMtime(dir) {
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    const time = entry.isDirectory() ? newestMtime(path) : statSync(path).mtimeMs;
    if (time > newest) newest = time;
  }
  return newest;
}

/** Whether a command line asks for help: `--help`, `--help=json` or `-h` before any `--`. */
export function asksHelp(argv) {
  for (const arg of argv) {
    if (arg === "--") return false;
    if (arg === "-h" || arg === "--help" || arg.startsWith("--help=")) return true;
  }
  return false;
}

/**
 * Has `build` write its files into a folder of this run's own inside `outdir`, then renames each into `outdir`. So two
 * runs that build at once each put whole files in place, and neither imports one the other still writes.
 */
export function buildInPlace(outdir, build) {
  mkdirSync(outdir, { recursive: true });
  const dir = mkdtempSync(join(outdir, ".build-"));
  try {
    build(dir);
    for (const name of readdirSync(dir)) renameSync(join(dir, name), join(outdir, name));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Runs dist/<name>/cli.bundle.mjs, rebuilding it first when its sources are newer. A command line that asks for
 * help is read by src/<name>/cli-args.ts's `cli` first, which prints the help and exits without the bundle.
 * `extraEntries` (file names under src/<name>/, such as "worker.ts") are bundled
 * beside it as dist/<name>/<base>.bundle.mjs, so the CLI finds them with
 * `new URL("./<base>.bundle.mjs", import.meta.url)`.
 */
export async function runBundled(name, extraEntries = []) {
  const argv = process.argv.slice(2);
  if (asksHelp(argv)) {
    const { cli } = await import(pathToFileURL(join(root, "src", name, "cli-args.ts")).href);
    // Prints the help and exits; returns only when `--help` was some flag's value, for the CLI to read as such.
    cli.parse(argv);
  }

  // Lives in dist/<name>/ so src/parse/index.ts's `../..` still finds data/.
  const outdir = join(root, "dist", name);
  const entries = ["cli.ts", ...extraEntries];
  const bundles = entries.map((entry) => join(outdir, entry.replace(/\.ts$/, ".bundle.mjs")));

  const grammar = join(root, "src", "forms", "word.peggy");
  if (mtime(join(root, "src", "generated", "word-parser.js")) < mtime(grammar)) {
    // stdout would mix into the JSON output; send npm's chatter to stderr.
    execSync("npm run -s generate:word", { cwd: root, stdio: ["ignore", 2, 2] });
  }

  const sources = Math.max(
    newestMtime(join(root, "src")),
    newestMtime(join(root, "docs", "grammar", ".vitepress", "lib")),
  );
  if (Math.min(...bundles.map(mtime)) < sources) {
    const { buildSync } = await import("esbuild");
    buildInPlace(outdir, (dir) =>
      buildSync({
        entryPoints: entries.map((entry) => join(root, "src", name, entry)),
        bundle: true,
        platform: "node",
        format: "esm",
        packages: "external",
        outdir: dir,
        entryNames: "[name].bundle",
        outExtension: { ".js": ".mjs" },
        logLevel: "warning",
      }),
    );
  }

  await import(pathToFileURL(bundles[0]).href);
}
