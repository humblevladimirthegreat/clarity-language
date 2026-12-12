// Fails on a package.json script that reads its arguments without defineCli, or whose entry does work before its
// defineCli parse, so that `--help` and a refused flag end the run before anything is read, written or spawned
// (docs/meta/code-layout.md#script-arguments). The rule and what counts as work: scripts/lib/cli-entry-lint.ts.
import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { lintCliEntries } from "./lib/cli-entry-lint.ts";
import { loadCommandInputs } from "./lib/meta-docs-commands.ts";

const ANCHOR = "docs/meta/code-layout.md#script-arguments";

defineCli({
  summary: `Fails on a package.json script that reads its arguments without defineCli, or does work before its parse (${ANCHOR}).`,
  exits: { 0: "every script parses its arguments before any work", 1: "a script does not; each is listed on stderr" },
}).parse(process.argv.slice(2));

const { scripts, read } = loadCommandInputs(REPO_ROOT);
const findings = lintCliEntries(scripts, read);
for (const { script, file, line, message } of findings) console.error(`${file}:${line}  npm run ${script}: ${message}  (${ANCHOR})`);
if (findings.length) {
  console.error(`\n${findings.length} CLI entry finding(s): move the work after the parse, or into a function it calls.`);
  process.exit(1);
}
console.log(`OK: ${Object.keys(scripts).length} package.json scripts parse their arguments before any work.`);
