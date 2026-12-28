// Records each module's git scenes on real git, for the tests that replay them
// (docs/meta/testing.md#lean-tests): runner/src/lib/git-scenes/<module>.ts → runner/src/lib/git-answers/<module>.json.
import { defineCli } from "./lib/define-cli.mjs";
import { recordModules, sceneModules } from "./lib/git-record.ts";

const cli = defineCli({
  summary: "Record modules' git scenes on real git into runner/src/lib/git-answers/, or check the recordings with --check.",
  flags: {
    all: { type: "boolean", help: "Every module with a scene file in runner/src/lib/git-scenes/." },
    check: { type: "boolean", help: "Write nothing: record again in memory and name each difference from the recorded file, and a git version other than the recorded one." },
  },
  args: [{ name: "MODULE", optional: true, variadic: true, help: "A module, its scene file's base name." }],
  exits: { 1: "--check found a recording that differs" },
});
const { flags, args } = cli.parse(process.argv.slice(2));
if (!flags.all && args.MODULE.length === 0) cli.refuse("name a MODULE, or give --all");
const { lines, failed } = await recordModules(flags.all ? sceneModules() : args.MODULE, flags.check === true);
console.log(lines.join("\n"));
process.exitCode = failed ? 1 : 0;
