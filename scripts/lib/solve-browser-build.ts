/**
 * The release's check that the browser solver bundles (docs/meta/releases.md#what-stops-a-deploy): a Vite build of a
 * one-line entry importing `src/interpret/solve-browser.ts` succeeds, puts clingo's worker and wasm beside it as assets,
 * and leaves the wasm out of the entry chunk, so the solver loads only at its first call. It runs at `npm run release`,
 * not in `npm test`: a build takes seconds, and only a change to the solver's imports or to Vite can break it.
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";

/** Every file under a folder, as paths relative to it. */
const files = (dir: string, at = ""): string[] =>
  readdirSync(join(dir, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(dir, join(at, e.name)) : [join(at, e.name)]));

/** What is wrong with the browser solver's bundle, or null when it builds as the site needs. A failed build throws. */
export async function solveBrowserBuildProblem(): Promise<string | null> {
  const { build } = await import("vite");
  const dir = mkdtempSync(join(tmpdir(), "solve-browser-"));
  try {
    const solver = join(REPO_ROOT, "src", "interpret", "solve-browser.ts");
    writeFileSync(join(dir, "entry.ts"), `import { follows } from ${JSON.stringify(solver)};\nconsole.log(follows);\n`);
    await build({
      configFile: false,
      root: dir,
      logLevel: "silent",
      // The worker build of clingo-wasm awaits at top level: the target must allow it (es2022), not Vite's default.
      worker: { format: "es" },
      build: { target: "es2022", outDir: join(dir, "out"), emptyOutDir: true, rollupOptions: { input: join(dir, "entry.ts") } },
    });
    const out = files(join(dir, "out"));
    if (!out.some((f) => f.endsWith(".wasm"))) return `the bundle has no .wasm asset (${out.join(", ")})`;
    if (!out.some((f) => /run\.worker[^/]*\.js$/.test(f))) return `the bundle has no clingo worker asset (${out.join(", ")})`;
    const entry = out.find((f) => /entry[^/]*\.js$/.test(f));
    if (!entry) return `the bundle has no entry chunk (${out.join(", ")})`;
    if (/clingo\.wasm/.test(readFileSync(join(dir, "out", entry), "utf8"))) return "the entry chunk names clingo.wasm: the solver no longer waits for its first call";
    return null;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
