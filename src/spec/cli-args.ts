/**
 * The `spec` CLI's arguments (docs/meta/code-layout.md#script-arguments). scripts/lib/run-bundled.mjs loads this
 * file from the sources for `--help`, so it imports only the helper.
 */
import { defineCli } from "../define-cli.mjs";

export const cli = defineCli({
  summary: `Ageben Spec (docs/meta/ageben-spec.md): checks a spec file, holds a read-back against it, or writes its
implementation prompt or glossed HTML page.`,
  commands: {
    check: {
      summary: `Builds FILE's log and IR and runs every check (ageben-spec.md#checks).
Prints the findings counted by check and level, and whether the spec is ready to implement; writes every finding
to a file under tmp/logs/ and names it.`,
      flags: { json: { type: "boolean", help: "print the IR records and the findings instead" } },
      args: [{ name: "file", help: "the spec file (*.spec.ab)" }],
      exits: { 1: "a check fails: the spec is not ready to implement" },
    },
    readback: {
      summary: `Holds the implementer's Ageben summary (a spec file) against FILE.
Prints the counts of the pairs and their diffs, the spec claims missing from the summary, its extra claims, and the
clashes between the two, and writes the full output under tmp/logs/.`,
      flags: { json: { type: "boolean", help: "print the read-back instead" } },
      args: [
        { name: "file", help: "the spec file" },
        { name: "summary", help: "the implementer's summary, a spec file" },
      ],
      exits: { 1: "the solver refused the read-back" },
    },
    prompt: {
      summary: "Runs the checks and writes the implementation prompt (the IR and the findings) to tmp/out/; prints its path.",
      args: [{ name: "file", help: "the spec file" }],
    },
    render: {
      summary: "Runs the checks and writes the spec as glossed HTML for reviewers, findings inline, to tmp/out/; prints its path.",
      args: [{ name: "file", help: "the spec file" }],
    },
  },
});
