/**
 * The *Procedure* part of a brief (scripts/brief.ts): the procedure cites of a unit's agent line, and the part they
 * make. A cite is a backticked span that holds the arguments of one `npm run -s procedure --` call, a page and tasks
 * or sections by id; the sections it names go into the brief as the resolver prints them, one block per page, each
 * closed by the page's left-out list. The old shape still parses: a Markdown link to a meta page with an anchor is an
 * id cite, and a page named alone is a bare page, which gets one line and no section.
 *
 * Given what the unit edits and runs, the part also holds the matched sections: those of every tagged page whose tag
 * has an `edits` glob that matches a **May edit** path or a `runs` name that is one of the unit's scripts.
 *
 * It reads the pages of the checkout it is given and writes nothing.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, posix } from "node:path";

import { pageArg, pageFile, printed } from "../procedure.ts";
import { loadMetaPages } from "./meta-docs-pages.ts";
import { type ProcedurePage, type Selection, isSelectionError, joinSelections, matchSections, parsePage, selectIds, selectTasks } from "./procedure-sections.ts";

/** A *Procedure* part over this many tokens of sections gets the brief warning `procedure`. */
export const PROCEDURE_WARN_TOKENS = 4000;

/** The heading level of the brief's *Procedure* part; a section's heading is set one level below it. */
const PART_LEVEL = 2;

/** The part's first line when it holds sections. */
export const PROCEDURE_OPENER =
  "This part holds every procedure section your unit's agent line cites, and each one tagged for a file your unit may edit " +
  "or a script its items or the plan's checks name (*matched* on a block's first line): do not open the pages they come from. " +
  "When an item needs a section that a left-out list names, print it with `npm run -s procedure -- PAGE#ID`.";

/** The part's one line when the agent line cites nothing and no section is matched. */
export const NO_PROCEDURE = "The agent line cites no procedure. When an item turns out to need one, `AGENTS.md`'s *Procedures* table names the page.";

/**
 * A cite of an agent line. `span` is the cite as written: a span's text without its backticks, or a link's target.
 * `file` is a page's repo path, whether or not it exists.
 *
 * - `tasks`: a page and one task or more.
 * - `ids`: sections by id, each `word` a `PAGE#ID`; a word of another shape has an empty `file` and `id`.
 * - `bare`: a page named with no task and no id, with `what`, the words the line writes after it (its headings).
 */
export type Cite =
  | { kind: "tasks"; span: string; file: string; tasks: string[] }
  | { kind: "ids"; span: string; ids: { word: string; file: string; id: string }[] }
  | { kind: "bare"; span: string; file: string; what: string };

/** A cite before the words after it are known. */
type Draft = Exclude<Cite, { kind: "bare" }> | { kind: "bare"; span: string; file: string; what?: string };

/** One page's block in the part: its file, its size, and whether a cite or the unit's match put sections in it. */
export type PartBlock = { file: string; tokens: number; cited: boolean; matched: boolean };

/**
 * The part: its lines, the size of the sections in it, its blocks in the part's order, and each cite that did not
 * resolve, as `SPAN: why`.
 */
export type ProcedurePart = { lines: string[]; tokens: number; blocks: PartBlock[]; missing: string[] };

/** Under this share over `PROCEDURE_WARN_TOKENS`, the warning says to leave the part unless a cite is unneeded. */
const SMALL_OVERRUN = 0.1;

/**
 * The brief warning `procedure` for a part over `PROCEDURE_WARN_TOKENS`, or null: its size, how far over, and each
 * block's size and whether it was cited or matched, since dropping a cite does not shrink a matched block.
 */
export function procedureWarning(part: ProcedurePart): string | null {
  if (part.tokens <= PROCEDURE_WARN_TOKENS) return null;
  const over = (part.tokens - PROCEDURE_WARN_TOKENS) / PROCEDURE_WARN_TOKENS;
  const how = (b: PartBlock): string => (b.cited && b.matched ? "cited and matched" : b.cited ? "cited" : "matched");
  const sizes = part.blocks.map((b) => `${posix.basename(b.file, ".md")} ~${b.tokens}t ${how(b)}`).join(", ");
  const advice = over < SMALL_OVERRUN ? ": leave it unless a cite is unneeded" : "";
  return `procedure ~${part.tokens}t, ${Math.max(1, Math.round(over * 100))}% over (${sizes})${advice}`;
}

/**
 * What a unit's tags are matched against: `edits`, its **May edit** paths as the plan writes them, and `runs`, the
 * `npm run` scripts its items and the plan's *Checks* section name (`runScripts` of scripts/lib/brief-rules.ts).
 */
export type UnitMatch = { edits: readonly string[]; runs: readonly string[] };

const isMeta = (file: string): boolean => /^docs\/meta\/.+\.md$/.test(file);

/** The repo paths of the files named `name` under `docs/meta/` of `root`, at any depth. */
function metaNamed(root: string, name: string): string[] {
  const dir = join(root, "docs/meta");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((path) => path.split("\\").join("/"))
    .filter((path) => posix.basename(path) === name)
    .map((path) => `docs/meta/${path}`);
}

/**
 * The meta page a span's first word names, as a repo path, or null when it names none: a bare name or a path, as the
 * resolver takes it, or a file name (`name.md`) that exactly one file under `docs/meta/` has. A path under
 * `docs/meta/` names its page even when the file is missing, so the cite is reported; a bare name or a file name
 * that finds no page is some other word.
 */
function spanPage(root: string, name: string): string | null {
  if (name === "") return null;
  if (!name.includes("/") && name.endsWith(".md")) {
    const found = metaNamed(root, name);
    return found.length === 1 ? found[0]! : null;
  }
  const file = posix.normalize(pageFile(root, name));
  if (!isMeta(file)) return null;
  return name.includes("/") || existsSync(join(root, file)) ? file : null;
}

/** The cite a span spells, whose first word names the page `first`. */
function spanCite(root: string, span: string, first: string): Draft {
  const words = span.trim().split(/\s+/);
  if (!words[0]!.includes("#")) {
    return words.length === 1 ? { kind: "bare", span, file: first } : { kind: "tasks", span, file: first, tasks: words.slice(1) };
  }
  const ids = words.map((word, i) => {
    const at = word.indexOf("#");
    const [name, id] = [word.slice(0, at), word.slice(at + 1)];
    if (at <= 0 || id === "") return { word, file: "", id: "" };
    return { word, file: i === 0 ? first : (spanPage(root, name) ?? posix.normalize(pageFile(root, name))), id };
  });
  return { kind: "ids", span, ids };
}

/** The words after a bare page, up to the next cite: its headings, without the brackets and the joining words around them. */
function wordsAfter(text: string): string {
  const what = text
    .trim()
    .replace(/^[,;:]\s*/, "")
    .replace(/(\s*(\band\b|\bor\b|[,;.]))+$/, "")
    .trim();
  return what.replace(/^\(([^()]*)\)/, "$1").trim();
}

/**
 * The cites of an agent line, in the order it writes them, read from its text after the effort sentence. `planDir`
 * is the plan's folder as a repo path, which a link's target is relative to, and `root` the checkout whose
 * `docs/meta/` says which spans are cites.
 *
 * A backticked span is a cite when its first word, up to a space or `#`, names a meta page; any other span is left
 * alone. A link to a `.md` file is a cite too: an id cite when it has an anchor and its target is a meta page, else a
 * bare page (an anchor on a page elsewhere is kept as the bare page's `what`).
 */
export function agentCites(agentLine: string, planDir: string, root: string): Cite[] {
  const effort = /\beffort\b[^.]*\.\s*/i.exec(agentLine);
  const rest = (effort ? agentLine.slice(effort.index + effort[0].length) : agentLine.replace(/^[^.]*\.\s*/, "")).trim();
  type Found = { index: number; length: number; cite: Draft };
  const found: Found[] = [];
  for (const link of rest.matchAll(/\[[^\]]*\]\(([^)#\s]+\.md)(#[^)\s]*)?\)/g)) {
    const file = posix.normalize(posix.join(planDir, link[1]!));
    const id = (link[2] ?? "").slice(1);
    const span = `${link[1]!}${link[2] ?? ""}`;
    const cite: Draft =
      id !== "" && isMeta(file)
        ? { kind: "ids", span, ids: [{ word: span, file, id }] }
        : { kind: "bare", span, file, ...(id !== "" ? { what: `\`#${id}\`` } : {}) };
    found.push({ index: link.index!, length: link[0].length, cite });
  }
  const inLink = (index: number): boolean => found.some((f) => index >= f.index && index < f.index + f.length);
  for (const span of rest.matchAll(/`([^`]+)`/g)) {
    if (inLink(span.index!)) continue;
    const first = spanPage(root, span[1]!.trim().split(/[\s#]/)[0]!);
    if (first === null) continue;
    found.push({ index: span.index!, length: span[0].length, cite: spanCite(root, span[1]!.trim(), first) });
  }
  found.sort((a, b) => a.index - b.index);
  return found.map(({ index, length, cite }, i): Cite => {
    if (cite.kind !== "bare") return cite;
    const end = i + 1 < found.length ? found[i + 1]!.index : rest.length;
    return { kind: "bare", span: cite.span, file: cite.file, what: wordsAfter(rest.slice(index + length, end)) || (cite.what ?? "") };
  });
}

/** The lines with each Markdown heading outside a fence set one level deeper, and a page's title beside its sections. */
function underPart(lines: readonly string[]): string[] {
  let fence: string | null = null;
  return lines.map((line) => {
    const mark = /^\s*(```|~~~)/.exec(line);
    if (mark) {
      if (fence === null) fence = mark[1]!;
      else if (mark[1] === fence) fence = null;
      return line;
    }
    const head = fence === null ? /^(#{1,6})(?=\s)/.exec(line) : null;
    if (!head) return line;
    const level = Math.min(6, Math.max(PART_LEVEL + 1, head[1]!.length + 1));
    return "#".repeat(level) + line.slice(head[1]!.length);
  });
}

/**
 * The paths with each folder replaced by the files git tracks under it in the checkout `root`, so a tag's `edits` glob
 * is tested against the files and never against the folder's own path. A folder is a path that ends with `/` or that
 * is a folder of the checkout; any other path stays as it is, whether or not the file exists.
 */
function withFolderFiles(root: string, paths: readonly string[]): string[] {
  return paths.flatMap((path) => {
    const folder = path.replace(/\/+$/, "");
    const full = join(root, folder);
    if (!path.endsWith("/") && !(existsSync(full) && statSync(full).isDirectory())) return [path];
    const listed = execFileSync("git", ["ls-files", "-z", "--", `:(literal)${folder}`], { cwd: root, encoding: "utf8" });
    return listed.split("\0").filter((file) => file !== "");
  });
}

/** The sections a `matchSections` selection printed, as `#id`, without a subsection of one it also printed. */
function matchedIds(page: ProcedurePage, selection: Selection): string[] {
  const whole = new Set(selection.printed);
  const top = selection.printed.filter((k) => {
    const parent = page.sections[k]!.parent;
    return parent === null || !whole.has(parent);
  });
  return top.map((k) => `#${page.sections[k]!.id}`);
}

/**
 * One page's sections in the part: the selections its cites and the unit's match made, and the words that say what
 * they are (the tasks and ids cited, and the sections matched).
 */
type Block = { page: ProcedurePage; tasks: string[]; ids: string[]; matched: string[]; selections: Selection[] };

/**
 * The *Procedure* part a unit's agent line makes, with the pages read from the checkout `root`: a line that says the
 * part is complete, a line per bare page, then one block per page in the order the pages are first cited, each what
 * the resolver prints for the union of the page's cites (`printed` of scripts/procedure.ts), so the part ends with a
 * left-out list. A bare page with a task table gets the call that prints the table; one without, or a linked page
 * that is no meta page, the `outline` line, with `<wt>/` before its path when the unit has the worktree `wt`. With
 * no cite and no matched section the part is the one line `NO_PROCEDURE`.
 *
 * With `unit`, the part also holds the matched sections: for every tagged page of `loadMetaPages`, the sections
 * `matchSections` gives for the unit's paths (a folder as its tracked files) and scripts. They join the page's block,
 * or open one after the cited pages' blocks, in the pages' order; a section also cited is printed once. A block's
 * first line names what was cited, then, after *matched*, the matched sections. `root` is then a git checkout.
 * Without `unit` nothing is matched, which is all a caller that reads only `missing` needs.
 *
 * `tokens` sums the blocks' selections, cited and matched. `missing` names each cite whose page, task or id does not
 * resolve; what does resolve of such a cite still goes in.
 */
export function procedurePart(agentLine: string, planDir: string, wt: string | null, root: string, unit?: UnitMatch): ProcedurePart {
  const pages = new Map<string, ProcedurePage | null>();
  const load = (file: string): ProcedurePage | null => {
    if (!pages.has(file)) pages.set(file, file !== "" && existsSync(join(root, file)) ? parsePage(file, readFileSync(join(root, file), "utf8")) : null);
    return pages.get(file)!;
  };
  const missing: string[] = [];
  const blocks = new Map<string, Block>();
  const blockOf = (page: ProcedurePage): Block => {
    if (!blocks.has(page.file)) blocks.set(page.file, { page, tasks: [], ids: [], matched: [], selections: [] });
    return blocks.get(page.file)!;
  };
  const bare: { file: string; what: string; page: ProcedurePage | null }[] = [];
  const noPage = (span: string, file: string): void => void missing.push(`${span}: no such page ${file}`);

  for (const cite of agentCites(agentLine, planDir, root)) {
    if (cite.kind === "bare") {
      const page = load(cite.file);
      if (!page && isMeta(cite.file)) noPage(cite.span, cite.file);
      else if (!bare.some((b) => b.file === cite.file)) bare.push({ file: cite.file, what: cite.what, page });
    } else if (cite.kind === "tasks") {
      const page = load(cite.file);
      if (!page) {
        noPage(cite.span, cite.file);
        continue;
      }
      const declared = page.tasks.map((row) => row.name);
      const unknown = cite.tasks.filter((task) => !declared.includes(task));
      if (unknown.length > 0) missing.push(`${cite.span}: no such task ${unknown.join(", ")}`);
      const known = cite.tasks.filter((task) => declared.includes(task));
      const selection = known.length > 0 ? selectTasks(page, known) : null;
      if (selection === null || isSelectionError(selection)) continue;
      const block = blockOf(page);
      block.tasks.push(...known.filter((task) => !block.tasks.includes(task)));
      block.selections.push(selection);
    } else {
      for (const { word, file, id } of cite.ids) {
        const page = load(file);
        if (!page) {
          if (file === "") missing.push(`${cite.span}: ${word} is no PAGE#ID`);
          else noPage(cite.span, file);
          continue;
        }
        const selection = selectIds(page, [id]);
        if (isSelectionError(selection)) {
          missing.push(`${cite.span}: no such section #${id}`);
          continue;
        }
        const block = blockOf(page);
        if (!block.ids.includes(id)) block.ids.push(id);
        block.selections.push(selection);
      }
    }
  }

  if (unit) {
    const match = { edits: withFolderFiles(root, unit.edits), runs: unit.runs };
    for (const { file, text } of loadMetaPages(root)) {
      if (!pages.has(file)) pages.set(file, parsePage(file, text));
      const page = pages.get(file)!;
      if (!page || !page.tagged) continue;
      const selection = matchSections(page, match);
      if (selection.printed.length === 0) continue;
      const block = blockOf(page);
      block.matched.push(...matchedIds(page, selection));
      block.selections.push(selection);
    }
  }

  const lines: string[] = [];
  for (const { file, what, page } of bare) {
    if (blocks.has(file)) continue;
    const named = `- \`${file}\`${what ? `, ${what}` : ""}: `;
    if (page && page.taskTable !== null) lines.push(`${named}print its task table with \`npm run -s procedure -- ${pageArg(root, file)}\`, then your task's sections, when the item that needs it starts.`);
    else lines.push(`${named}list its headings with \`npm run -s outline -- ${wt ? "<wt>/" : ""}${file}\`, then read only the ranges you need, when the item that needs it starts.`);
  }
  let tokens = 0;
  const sized: PartBlock[] = [];
  for (const { page, tasks, ids, matched, selections } of blocks.values()) {
    const selection = joinSelections(page, selections);
    tokens += selection.tokens;
    sized.push({ file: page.file, tokens: selection.tokens, cited: tasks.length + ids.length > 0, matched: matched.length > 0 });
    const cited = [...(tasks.length > 0 ? [`the core and ${tasks.join(", ")}`] : []), ...ids.map((id) => `#${id}`)].join(", ");
    const what = [...(cited ? [cited] : []), ...(matched.length > 0 ? [`matched ${matched.join(", ")}`] : [])].join("; ");
    lines.push(...(lines.length > 0 ? [""] : []), ...printed(root, page, { ...selection, lines: underPart(selection.lines) }, what));
  }
  if (lines.length === 0) return { lines: [NO_PROCEDURE], tokens, blocks: sized, missing };
  return { lines: blocks.size > 0 ? [PROCEDURE_OPENER, "", ...lines] : lines, tokens, blocks: sized, missing };
}
