// Print the checkpoint allowlist from every grammar page's `checkpoint` front matter
// (docs/meta/procedures/drill-generation.md#allowlist), as the Markdown tables the procedure once held.
//
//   npm run allowlist                          every row, Beginner path then Intermediate and Advanced
//   npm run allowlist -- --band beginner       one band's rows (orientation pages count as Beginner)
//   npm run allowlist -- --status generate     rows with one status (exists, skip, generate)
import { BANDS, type Band } from "../src/lint/bands.ts";
import { formatAllowlist, loadAllowlist } from "../src/lint/allowlist.ts";
import { GRAMMAR_DIR } from "../src/repo-paths.ts";
import { pathPages } from "../docs/grammar/.vitepress/lib/reading-order.ts";

const USAGE = "usage: npm run allowlist -- [--band beginner|intermediate|advanced] [--status exists|skip|generate]";

function flag(args: readonly string[], name: string): string | undefined {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const value = args[i + 1];
  if (!value || value.startsWith("--")) {
    console.error(`${name} needs a value\n${USAGE}`);
    process.exit(2);
  }
  return value;
}

const args = process.argv.slice(2);
if (args.includes("--help")) {
  console.log(USAGE);
  process.exit(0);
}
const unknown = args.filter((a, i) => a.startsWith("--") && a !== "--band" && a !== "--status" && !(i > 0 && ["--band", "--status"].includes(args[i - 1]!)));
if (unknown.length > 0) {
  console.error(`unknown flag ${unknown[0]}\n${USAGE}`);
  process.exit(2);
}
const band = flag(args, "--band");
if (band !== undefined && !BANDS.includes(band as Band)) {
  console.error(`--band ${band}: expected one of ${BANDS.join(", ")}`);
  process.exit(2);
}
const status = flag(args, "--status");
const rows = loadAllowlist(GRAMMAR_DIR).filter((r) => (band === undefined || r.band === band) && (status === undefined || r.status === status));
if (rows.length === 0) {
  console.log("no allowlist rows match");
  process.exit(0);
}
console.log(formatAllowlist(rows, pathPages()));
