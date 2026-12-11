/**
 * Retarget links to an id that left its page: an H3 split in place into new H3s on the same page,
 * or an anchor moved by hand to another page (no heading cluster to cut, so not move-heading).
 *
 * A page is a stage page by its filename (any band folder is dropped) or a lesson as
 * `claritish/a.md`; `b.md` in a target is keyed the same way. Links resolve by folder (link-rewrite.ts).
 *
 * Listing prints each reference to `a.md#old` repo-wide (also `.html`, `/a#old` and same-page
 * `](#old)` links), one per line: `file:line`, link text, and the text around it. The scan is
 * link-rewrite.ts's (proposals get link rewrites only).
 * The dry run prints every rewrite and the hash row. Applied, it rewrites each reference to its
 * target and adds one hash row `a.html#old` → `b.html#to` as a `movedFrom` entry on `b.md`,
 * repointing older rows so no chain forms.
 * A same-page `](#old)` on `a.md` becomes a link to `b.md`; a link on `b.md` becomes `](#to)`.
 * A rewrite on a stage page that now points to a later stage page is flagged as a possible
 * forward link; the build's `lint:forward-links` decides.
 *
 * A line holding two references that mean different H3s is fixed by hand afterwards.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import { lessonPages } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { defineCli } from "../src/define-cli.mjs";
import { planHashMoves, writeMovedPages } from "./lib/hash-rows.ts";
import { idsIn } from "./lib/heading-clusters.ts";
import { pageKeyArg, pageKeyFile, pageKeyOf, rewriteTargets } from "./lib/link-rewrite.ts";
import {
  findReferences,
  parseExceptions,
  parseTarget,
  retargetText,
  targetLabel,
  type Target,
} from "./lib/retarget-id.ts";
import { REPO_ROOT } from "../src/repo-paths.js";

const cli = defineCli({
  summary:
    "Retarget links to an id that left its page: an H3 split in place into new H3s on the same page,\n" +
    "or an anchor moved by hand to another page (no heading cluster to cut, so not move-heading).\n" +
    "A page is a stage page by its filename (any band folder is dropped) or a lesson as `claritish/a.md`.\n" +
    "A dry run by default: prints every rewrite, possible forward links, and the hash row (a movedFrom entry on the target page).\n" +
    "A line holding two references that mean different H3s is fixed by hand after --write.",
  flags: {
    page: { type: "string", value: "PAGE", help: "required: the page the id left, as its path under docs/grammar/" },
    id: { type: "string", value: "OLD", help: "required: the id that left; it must no longer exist on --page" },
    to: { type: "string", value: "ID|B.md#ID", help: "required: the default target, an id on --page or on another page; it must exist" },
    except: {
      type: "string",
      value: "LIST",
      help: "comma-separated `file:line=id|b.md#id` (file from the repo root): that line's references go there, not to --to",
    },
    list: {
      type: "boolean",
      help: "print every reference to the old id repo-wide (`file:line`, link text, the text around it) and stop;\ndoes not combine with --write",
    },
    write: { type: "boolean", help: "apply: rewrite each reference and add the movedFrom row; default a dry run that only prints them" },
  },
  exits: {
    0: "the references were listed, the dry run printed, or the changes were written",
    1: ["a page or target id is missing", "--page still has the old id", "an --except line holds no reference"],
  },
});

type Options = { page: string; id: string; to: Target; except: Map<string, Target>; list: boolean; write: boolean };

function readOptions(argv: string[]): Options {
  const { flags } = cli.parse(argv);
  if (!flags.page || !flags.id || !flags.to) return cli.refuse("--page, --id and --to are required");
  if (flags.list && flags.write) return cli.refuse("--list and --write do not combine");
  const page = pageKeyArg(flags.page);
  const id = flags.id.replace(/^#/, "");
  let options: Options;
  try {
    options = { page, id, to: parseTarget(flags.to, page), except: parseExceptions(flags.except ?? "", page), list: flags.list, write: flags.write };
  } catch (err) {
    return cli.refuse(err instanceof Error ? err.message : String(err));
  }
  if (options.to.page === page && options.to.id === id) return cli.refuse("--id and --to must differ");
  return options;
}

function checkPreconditions(options: Options, pagePath: string): void {
  if (!existsSync(pagePath)) throw new Error(`missing ${relative(REPO_ROOT, pagePath)}`);
  if (idsIn(readFileSync(pagePath, "utf8")).includes(options.id)) {
    throw new Error(`${options.page} still has #${options.id}; split the H3 or move the anchor, and remove the old id first`);
  }
  const wanted = new Map<string, Set<string>>();
  for (const target of [options.to, ...options.except.values()]) {
    wanted.set(target.page, (wanted.get(target.page) ?? new Set()).add(target.id));
  }
  for (const [page, ids] of wanted) {
    const file = pageKeyFile(page);
    if (!existsSync(file)) throw new Error(`missing ${relative(REPO_ROOT, file)}`);
    const have = new Set(idsIn(readFileSync(file, "utf8")));
    const missing = [...ids].filter((id) => !have.has(id));
    if (missing.length) throw new Error(`${page} has no #${missing.join(", #")}`);
  }
}

const grammarDir = join(REPO_ROOT, "docs", "grammar");
/** The theme's hash-redirect code: never a file whose references move. */
const hashPath = join(grammarDir, ".vitepress", "lib", "hash-redirect.ts");

/** A stage page's place in `order` (the reading order), or -1 for any other file. */
function stageIndex(order: readonly string[], file: string): number {
  return file.startsWith(grammarDir) && file.endsWith(".md") ? order.indexOf(pageKeyOf(file)) : -1;
}

function main(options: Options): void {
  const pagePath = pageKeyFile(options.page);
  checkPreconditions(options, pagePath);
  const files = rewriteTargets().filter((file) => file !== hashPath);
  for (const target of [pagePath, pageKeyFile(options.to.page)]) if (!files.includes(target)) files.push(target);

  if (options.list) {
    let total = 0;
    for (const file of files) {
      const rel = relative(REPO_ROOT, file);
      for (const ref of findReferences(readFileSync(file, "utf8"), file, options.page, options.id)) {
        total += ref.count;
        const texts = ref.linkTexts.length ? ref.linkTexts.map((t) => `[${t}]`).join(" ") : "(bare)";
        const many = ref.count > 1 ? ` (×${ref.count})` : "";
        console.log(`${rel}:${ref.line}${many}  ${texts}  ${ref.context}`);
      }
    }
    console.log(`\n${total} reference(s) to ${options.page}#${options.id}.`);
    return;
  }

  const order = lessonPages().map((item) => item.page);
  const used = new Set<string>();
  const writes: { file: string; text: string }[] = [];
  const forward: string[] = [];
  let total = 0;
  console.log(`Rewrites (default ${targetLabel(options.to, options.page)}):`);
  for (const file of files) {
    const rel = relative(REPO_ROOT, file);
    const original = readFileSync(file, "utf8");
    const { text, edits } = retargetText(original, file, options.page, options.id, (line) => {
      return options.except.get(`${rel}:${line}`) ?? options.to;
    });
    const at = stageIndex(order, file);
    for (const edit of edits) {
      const key = `${rel}:${edit.line}`;
      if (options.except.has(key)) used.add(key);
      total += edit.count;
      const label = targetLabel(edit.to, options.page);
      console.log(`  ${key}: #${options.id} → ${label}${edit.count > 1 ? ` (×${edit.count})` : ""}`);
      if (edit.count > 1) console.log(`    ${key} holds ${edit.count} references; fix by hand if they mean different H3s`);
      if (at >= 0 && order.indexOf(edit.to.page) > at) forward.push(`${key} → ${label}`);
    }
    if (text !== original) writes.push({ file, text });
  }
  const unused = [...options.except.keys()].filter((key) => !used.has(key));
  if (unused.length) throw new Error(`--except names lines with no reference: ${unused.join(", ")}`);
  if (forward.length) {
    console.log("Possible forward links (a later stage page; lint:forward-links decides):");
    for (const line of forward) console.log(`  ${line}`);
  }

  const hash = planHashMoves([
    { from: options.page, id: options.id, into: options.to.page, toId: options.to.id },
  ]);
  console.log("Hash rows (movedFrom on the page each lands on):");
  for (const note of hash.notes) console.log(`  ${note}`);

  if (!options.write) {
    console.log(`\n${total} reference(s) in ${writes.length} file(s). Dry run. Pass --write to apply.`);
    return;
  }
  for (const { file, text } of writes) writeFileSync(file, text);
  const moved = writeMovedPages([], hash.rows);
  console.log(`Wrote ${total} reference(s) in ${writes.length} file(s), and movedFrom in ${moved.join(", ") || "no page"}.`);
}

try {
  main(readOptions(process.argv.slice(2)));
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
