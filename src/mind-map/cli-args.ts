/**
 * The `mind-map` CLI's arguments (docs/meta/code-layout.md#script-arguments). scripts/lib/run-bundled.mjs loads this
 * file from the sources for `--help`, so it imports only the helper.
 */
import { defineCli } from "../define-cli.mjs";

/** Outlines longer than this many lines go to a log file. */
export const LONG_LINES = 80;

export const cli = defineCli({
  summary: `Prints each passage's mind map (docs/meta/mind-map.md) as an indented outline: kind, role letter, label,
gloss, [badges], {order not settled: a / b} for an unordered badge pair, bracket lines (join, badges, shared items),
+N on a folded node (N nodes under it), -> cross-links (also in: … when the target is folded), ① pair markers.
Past ${LONG_LINES} lines the outline goes to tmp/logs/mind-map-last.txt, with a summary on stdout.`,
  flags: {
    depth: { type: "string", value: "N", choices: ["1", "2", "3"], default: "2", help: "fold as the collapsed view at depth N shows it" },
    all: { type: "boolean", help: "fold nothing" },
    file: { type: "string", value: "PATH", path: true, multiple: true, help: "also map the passages in PATH, separated by `---` lines" },
  },
  args: [{ name: "text", variadic: true, optional: true, help: "one Ageben passage each" }],
});
