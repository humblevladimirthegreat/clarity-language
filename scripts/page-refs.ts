/**
 * List every reference to a grammar page or a meta page, or to one id on it.
 *
 * A grammar PAGE is its path under docs/grammar/: a stage page by its filename (`feelings.md`; any band folder is
 * dropped), a Claritish lesson as `claritish/feelings.md`. The scan is link-rewrite.ts's, with links resolved by
 * folder: a bare `feelings.md` link inside `claritish/` is the lesson, elsewhere the stage page.
 *
 * A meta PAGE is its path from the repo root, in `docs/meta/`, `docs/meta/procedures/` or `.runner/node_modules/story-runner/docs/`. Its
 * references are the links and cites in the meta pages, AGENTS.md, the agent definitions and the epics (a link
 * resolved from its file's folder, a bare `page.md#id` by its name), and the cites in code under src/ and scripts/,
 * as the `code-cites` rule of `npm run lint:meta-docs` resolves them. An epic, by its path from the repo root, is read
 * the same way, with the stories under docs/backlog/stories/ added to the pages, since they cite its sections most.
 *
 * Prints `file:line`, link text (`(bare)` for a cite in text, `(code)` for one in code) and the text around it,
 * grouped by id (the page itself first), with a total. A long list goes to tmp/logs/page-refs.log, with a summary.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { listDirRequired } from "../src/fs-required.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/clip.ts";
import { pageKeyArg, pageKeyFile, rewriteTargets } from "./lib/link-rewrite.ts";
import { codeCitesOf, type CodeCiteTargets, loadCodeCites } from "./lib/meta-docs-code-cites.ts";
import { checkoutFiles } from "./lib/git-files.ts";
import { gitRaw } from "./lib/git-run.ts";
import { pageIds } from "./lint-anchors.ts";
import { loadMetaPages } from "./lib/meta-docs-pages.ts";
import { loadEpics } from "./lib/meta-docs-retired.ts";
import type { MetaPage } from "./lib/meta-docs-types.ts";
import { epicFile, epicRel, STORIES_DIR } from "../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { findPageReferences } from "./lib/retarget-id.ts";

const cli = defineCli({
  summary:
    "Lists every reference to a grammar page or a meta page, or to one id on it: `file:line`, link text (`(bare)` for a\n" +
    "cite in text, `(code)` for one in code, `(data)` for one in data) and the text around it, grouped by id (the page itself first), with a total.\n" +
    "A long list goes to tmp/logs/page-refs.log, with a summary.",
  flags: {
    id: { type: "string", value: "ID", help: "only the references to this id on the page (a leading # is dropped)" },
  },
  args: [
    {
      name: "PAGE",
      path: true,
      help: "a grammar page by its file (feelings.md; any band folder is dropped) or a Claritish lesson (claritish/feelings.md), a meta page (docs/meta/solver.md), or an epic by its path from the repo root",
    },
  ],
  exits: { 0: "the references printed", 1: "PAGE does not exist" },
});
const MAX_PRINTED = 60;
const NO_ID = "(page)";
const META_PAGE = /^(?:docs\/meta\/(?:procedures\/)?|\.runner\/node_modules\/story-runner\/docs\/)[^/]+\.md$/;
/** Whether `page`, a path from the repo root, is an epic. */
const isEpic = (page: string): boolean => page.endsWith(".md") && epicRel(epicFile(posix.basename(page))) === page;

/** One reference: where it is, the id it points at (none for the page), how it is written, and the text around it. */
export interface PageRef {
  file: string;
  line: number;
  id: string | undefined;
  /** `[text]` for a Markdown link, `(bare)` for a cite in text, `(code)` for one in code, `(data)` for one in a data file or a test's data. */
  how: string;
  context: string;
}

function contextAt(line: string, at: number, length: number): string {
  const start = Math.max(0, at - 30);
  const end = Math.min(line.length, at + length + 30);
  return `${start > 0 ? "…" : ""}${line.slice(start, end).trim()}${end < line.length ? "…" : ""}`;
}

/**
 * Every reference to the meta page `target` (its repo path): the links and bare cites in the Markdown `pages`, and the
 * cites in the `code` sources as `code-cites` resolves them against `targets`, a page and an id handed to one call
 * (`f("page.md", "id")`) as one cite. That rule passes over a test's data; the cites there, and those in the `data`
 * files, are read as a page's are. A link resolves from its file's
 * folder, or from the repo root; a bare name with no folder is the meta page of that name, the one in the citing
 * page's folder when two share it.
 */
export function metaRefs(target: string, pages: readonly MetaPage[], code: readonly MetaPage[], targets: CodeCiteTargets, data: readonly MetaPage[] = []): PageRef[] {
  const name = posix.basename(target);
  // The target is a namesake of itself, also when it is not a code-cite target (an epic).
  const sameName = [...new Set([target, ...targets.pages.map((p) => p.file)])].filter((file) => posix.basename(file) === name);
  const resolves = (from: string, path: string) =>
    posix.normalize(posix.join(posix.dirname(from), path)) === target || posix.normalize(path) === target;
  const bareIs = (from: string) => sameName.length === 1 ? sameName[0] === target : posix.dirname(from) === posix.dirname(target);
  const scan = (page: MetaPage): PageRef[] => {
    const out: PageRef[] = [];
    if (page.file !== target && !page.text.includes(name)) return out;
    page.text.split("\n").forEach((lineText, i) => {
      const found: { at: number; ref: PageRef }[] = [];
      const add = (at: number, length: number, id: string | undefined, how: string) =>
        found.push({ at, ref: { file: page.file, line: i + 1, id: id || undefined, how, context: contextAt(lineText, at, length) } });
      const links: [number, number][] = [];
      for (const m of lineText.matchAll(/\[([^\]]*)\]\(([^)\s]*)\)/g)) {
        links.push([m.index, m.index + m[0].length]);
        const [path, id] = m[2]!.split("#") as [string, string | undefined];
        if (/^[a-z]+:|^\//.test(path)) continue;
        if (path === "" ? page.file === target && id : resolves(page.file, path)) add(m.index, m[0].length, id, `[${m[1]}]`);
      }
      for (const m of lineText.matchAll(/(\]\()?((?:\.{0,2}\/)?(?:[\w.-]+\/)*)([\w.-]+\.md)(?:#([A-Za-z0-9_-]+))?(?![\w-])/g)) {
        // A name in a link's text or target is the link's, counted once above.
        if (m[1] || m[3] !== name || links.some(([from, to]) => from <= m.index && m.index < to)) continue;
        const before = lineText[m.index - 1];
        if (before && /[\w/.-]/.test(before)) continue;
        if (m[2] ? resolves(page.file, m[2] + m[3]) : bareIs(page.file)) add(m.index, m[0].length, m[4], "(bare)");
      }
      out.push(...found.sort((x, y) => x.at - y.at).map((f) => f.ref));
    });
    return out;
  };
  const out = pages.flatMap(scan);
  const ids = pageIds([...targets.pages, ...pages].find((p) => p.file === target)?.text ?? "", true);
  const handed = new RegExp(`/${name.replaceAll(".", "\\.")}["'\`],\\s*["']([\\w-]+)["']`);
  const listed = new Set<string>();
  for (const cite of codeCitesOf(code, targets, target)) {
    const beside = cite.id === undefined ? handed.exec(code.find((c) => c.file === cite.file)!.text.split("\n")[cite.line - 1]!)?.[1] : undefined;
    out.push({ ...cite, id: beside !== undefined && ids.has(beside) ? beside : cite.id, how: "(code)" });
    listed.add(`${cite.file}:${cite.line}#${cite.id ?? ""}`);
  }
  for (const page of [...data, ...code.filter((c) => c.file.endsWith(".test.ts"))]) {
    for (const ref of scan(page)) if (!listed.has(`${ref.file}:${ref.line}#${ref.id ?? ""}`)) out.push({ ...ref, how: "(data)" });
  }
  return out.sort((a, b) => (a.file === b.file ? a.line - b.line : a.file < b.file ? -1 : 1));
}

/** The printed list: one group per id (the page itself first), each `file:line  how  context`, then the total line. */
export function refLines(refs: readonly PageRef[], what: string, id: string | undefined): { groups: Map<string, string[]>; order: string[]; summary: string } {
  const groups = new Map<string, string[]>();
  for (const ref of refs) {
    if (id !== undefined && ref.id !== id) continue;
    const key = ref.id ?? NO_ID;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(`${ref.file}:${ref.line}  ${ref.how}  ${ref.context}`);
  }
  const order = [...groups.keys()].sort((a, b) => (a === NO_ID ? -1 : b === NO_ID ? 1 : a.localeCompare(b)));
  const total = order.reduce((n, key) => n + groups.get(key)!.length, 0);
  const shown = id === undefined ? what : `${what}#${id}`;
  return { groups, order, summary: `${total} reference(s) to ${shown}${id === undefined ? ` under ${order.length} id(s)` : ""}.` };
}

/** The references to grammar page key `page`, by link-rewrite.ts's scan. */
export function grammarRefs(page: string): PageRef[] {
  const pagePath = pageKeyFile(page);
  if (!existsSync(pagePath)) throw new Error(`missing ${relative(REPO_ROOT, pagePath)}`);
  const files = rewriteTargets();
  if (!files.includes(pagePath)) files.push(pagePath);
  return files.sort().flatMap((file) =>
    findPageReferences(readFileSync(file, "utf8"), file, page).map((ref) => ({
      file: relative(REPO_ROOT, file),
      line: ref.line,
      id: ref.id,
      how: ref.linkText === undefined ? "(bare)" : `[${ref.linkText}]`,
      context: ref.context,
    })),
  );
}

/** The stories not yet done, under docs/backlog/stories/ of the checkout at `root`. */
function loadStories(root: string): MetaPage[] {
  return listDirRequired(join(root, STORIES_DIR))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => ({ file: `${STORIES_DIR}/${f}`, text: readFileSync(join(root, STORIES_DIR, f), "utf8") }));
}

/** The data files under src/, scripts/ and data/ whose lines may cite a page. */
function loadData(root: string): MetaPage[] {
  return checkoutFiles(root, gitRaw, "src", "scripts", "data")
    .filter((file) => /\.(?:tsv|jsonl|csv)$/.test(file) && existsSync(join(root, file)))
    .map((file) => ({ file, text: readFileSync(join(root, file), "utf8") }));
}

function main(): void {
  const { flags, args: given } = cli.parse(process.argv.slice(2));
  // The page as a path from the repo root, which the meta-page test and the page key read.
  const args = { page: relative(REPO_ROOT, given.PAGE).split(sep).join("/"), id: flags.id?.replace(/^#/, "") };
  const meta = META_PAGE.test(args.page) || isEpic(args.page);
  const page = meta ? args.page : pageKeyArg(args.page);
  let refs: PageRef[];
  if (meta) {
    if (!existsSync(resolve(REPO_ROOT, page))) throw new Error(`missing ${page}`);
    const { sources, targets } = loadCodeCites(REPO_ROOT);
    const stories = isEpic(page) ? loadStories(REPO_ROOT) : [];
    refs = metaRefs(page, [...loadMetaPages(REPO_ROOT), ...loadEpics(REPO_ROOT), ...stories], sources, targets, loadData(REPO_ROOT));
  } else refs = grammarRefs(page);
  const { groups, order, summary } = refLines(refs, page, args.id);
  const lines = order.flatMap((key) => [`${key === NO_ID ? NO_ID : `#${key}`} (${groups.get(key)!.length})`, ...groups.get(key)!.map((ref) => `  ${ref}`), ""]);
  const total = order.reduce((n, key) => n + groups.get(key)!.length, 0);
  if (total <= MAX_PRINTED) {
    for (const line of lines) console.log(clip(line));
    console.log(summary);
    return;
  }
  const log = tmpPath("logs", "page-refs.log");
  mkdirSync(dirname(log), { recursive: true });
  writeFileSync(log, `${lines.join("\n")}${summary}\n`);
  for (const key of order) console.log(clip(`${key === NO_ID ? NO_ID : `#${key}`}  ${groups.get(key)!.length}`));
  console.log(`${summary} Full list: ${tmpRel("logs", "page-refs.log")}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
