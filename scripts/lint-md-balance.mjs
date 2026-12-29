#!/usr/bin/env node
/**
 * Fail if Markdown will break Cursor's inline rich editor (TipTap / ProseMirror).
 *
 * Primary check: parse each file with TipTap's Markdown extension (same stack
 * family as Cursor) and walk the resulting JSON for duplicate marks on a
 * single text node — e.g. marks: ["italic","italic"]. That is exactly the
 * RangeError Cursor throws:
 *   Invalid collection of marks for node text: italic,italic
 *
 * Secondary (cheap, no TipTap): slash-joined emphasis with no spaces
 * (e.g. *a* + "/" + *b* with no spaces), which historically produced the
 * same class of error.
 *
 * Tertiary: markdown links whose target is under `docs/backlog/` or
 * `docs/plans/` (house rule — filenames in backticks only). Dead URLs on the published
 * grammar site are VitePress `ignoreDeadLinks` during `build`.
 *
 * Quaternary (VitePress pages only, `docs/grammar/*.md` excluding
 * `.vitepress/`): raw HTML-like `<tag>` that Vue will compile. Inline
 * backticks do **not** reliably protect this, and `<code v-pre>` still has
 * to be well-formed HTML. Allow listed HTML / Vue components; skip fenced
 * code (markdown-it HTML-escapes those). Write loan fences as
 * `<code>d&lt;sushi&gt;l</code>`.
 *
 * Quinary (all scanned Markdown outside the editor notes: `docs/meta/`,
 * `.runner/node_modules/story-runner/docs/`, `docs/backlog/`, `docs/plans/`):
 * the em dash (U+2014) is banned in prose; use commas, colons, parentheses,
 * or separate sentences ([doc-style](docs/meta/doc-style.md)). Fenced code,
 * hang-tree lines, and a table cell that is only an em dash (an unused slot)
 * are skipped.
 *
 * Note: TipTap's default schema also rejects bold+code (`**`foo`**`). Cursor
 * accepts that pattern (other docs render fine), so we do NOT treat bold+code
 * as a failure — only duplicate same-type marks.
 */
import { readdir, readFile, access, stat } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { Window } from "happy-dom";
import { defineCli } from "../src/define-cli.mjs";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { isEditorNote, isNoLinkPath, NO_LINK_ROOTS } from "../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { blankEditorData } from "../src/lint/page-front-matter.ts";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

/** Emph spans joined by "/" with no spaces (ProseMirror italic,italic / bold,bold). */
const SLASH_JOINED_EMPHASIS =
  /(?:\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)(?:\/(?:\*\*[^*\n]+?\*\*|\*[^*\n]+?\*))+/g;

/** Inline `[…](url)` and `![…](url)` outside fenced code. */
const INLINE_LINK_RE = /(!?)\[([^\]]*)\]\(([^)]+)\)/g;

/** Skip external URL schemes. */
const EXTERNAL_SCHEME_RE = /^(?:https?:|mailto:|tel:)/i;

/** Vue/HTML start-or-end tag. Name must start with a letter (not `<>`, `<#>`). */
const HTMLISH_TAG_RE = /<\/?([A-Za-z][A-Za-z0-9:-]*)\b[^>]*>?/g;

const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;

/** Tags VitePress / these grammar pages actually emit. Case-sensitive. */
const ALLOWED_HTML_TAGS = new Set([
  "a",
  "abbr",
  "article",
  "aside",
  "audio",
  "blockquote",
  "br",
  "button",
  "cite",
  "code",
  "details",
  "div",
  "om",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "iframe",
  "img",
  "input",
  "kbd",
  "label",
  "li",
  "main",
  "mark",
  "nav",
  "el",
  "p",
  "pre",
  "q",
  "samp",
  "section",
  "small",
  "source",
  "span",
  "strong",
  "sub",
  "summary",
  "sup",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "time",
  "tr",
  "track",
  "ul",
  "video",
  "AgebenFlashcards",
  "AgebenInspect",
  "ClaritishEditor",
  "ClaritishFlashcards",
  "DigitPegs",
  "FingerCode",
  "GlossOverlay",
  "EnglishHelper",
  "ArgumentMap",
  "GlossViewer",
  "InspectCard",
  "IpaPlay",
  "LexiconSearch",
  "NameRespell",
  "PassageSearch",
  "PageBreak",
  "PrintButton",
  "NameHelper",
  "PitchDrill",
  "SpeakButton",
  "WizardSandbox",
]);

function installDom() {
  const window = new Window({ url: "https://example.local/" });
  Object.defineProperty(globalThis, "window", {
    value: window,
    configurable: true,
  });
  Object.defineProperty(globalThis, "document", {
    value: window.document,
    configurable: true,
  });
  for (const key of [
    "Node",
    "Element",
    "HTMLElement",
    "DocumentFragment",
    "MutationObserver",
  ]) {
    Object.defineProperty(globalThis, key, {
      value: window[key],
      configurable: true,
    });
  }
  Object.defineProperty(globalThis, "getComputedStyle", {
    value: window.getComputedStyle.bind(window),
    configurable: true,
  });
  globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    return false; // fallback: optional data: the path may be absent
  }
}

const NO_LINT_DIRS = NO_LINK_ROOTS.map((root) => resolve(ROOT, root));

async function collectMdFiles(entry, out = []) {
  const path = resolve(ROOT, entry);
  if (!(await exists(path))) return out;
  // Ideas, the backlog, plans and run state are editor scratch space: not linted.
  if (NO_LINT_DIRS.some((dir) => path === dir || path.startsWith(dir + sep))) return out;
  const st = await stat(path);
  if (st.isFile()) {
    if (path.endsWith(".md")) out.push(path);
    return out;
  }
  for (const name of await readdir(path)) {
    if (name === "node_modules" || name === ".git" || name === "dist") continue;
    await collectMdFiles(join(path, name), out);
  }
  return out;
}

/** Blank out protected spans so * inside them are ignored. */
function stripProtected(line) {
  let s = line;
  s = s.replace(/`[^`]*`/g, (m) => " ".repeat(m.length));
  s = s.replace(/!\[[^\]]*\]\([^)]*\)/g, (m) => " ".repeat(m.length));
  s = s.replace(/\]\([^)]*\)/g, (m) => " ".repeat(m.length));
  s = s.replace(/\]\[[^\]]*\]/g, (m) => " ".repeat(m.length));
  s = s.replace(/<[^>]+>/g, (m) => " ".repeat(m.length));
  s = s.replace(/\\[*_]/g, "  ");
  return s;
}

/**
 * Walk TipTap JSON for text nodes whose mark list repeats a type
 * (italic,italic / bold,bold) — illegal in ProseMirror and what Cursor throws.
 * @returns {{ text: string, marks: string[] }[]}
 */
function findDuplicateMarks(node, out = []) {
  if (node?.type === "text" && Array.isArray(node.marks) && node.marks.length) {
    const names = node.marks.map((m) => m.type);
    const counts = Object.create(null);
    for (const n of names) counts[n] = (counts[n] || 0) + 1;
    if (Object.values(counts).some((c) => c > 1)) {
      out.push({ text: node.text ?? "", marks: names });
    }
  }
  for (const child of node?.content ?? []) findDuplicateMarks(child, out);
  return out;
}

/** Secondary: tight emph spans joined by "/" with no spaces around the slash. */
function findSlashJoined(text) {
  /** @type {{ line: number, col: number, match: string }[]} */
  const hits = [];
  const lines = text.split(/\r?\n/);
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const s = stripProtected(line);
    for (const m of s.matchAll(SLASH_JOINED_EMPHASIS)) {
      hits.push({
        line: i + 1,
        col: (m.index ?? 0) + 1,
        match: m[0],
      });
    }
  }
  return hits;
}

function isVitepressGrammarMd(file) {
  const rel = relative(ROOT, file).replaceAll("\\", "/");
  return (
    rel.startsWith("docs/grammar/") &&
    !rel.includes("/.vitepress/") &&
    rel.endsWith(".md")
  );
}

/** Replace spans with spaces so later column numbers stay aligned. */
function blankOut(text, re) {
  return text.replace(re, (m) => m.replace(/[^\n]/g, " "));
}

/**
 * Vue treats leftover `<Name>` as a component. `<code v-pre>d<sushi>l</code>`
 * still fails HTML parse (the tokenizer sees `<sushi>` before v-pre applies).
 * Fenced blocks are safe because markdown-it emits `&lt;`.
 */
function findVueHtmlTags(text) {
  /** @type {{ line: number, col: number, match: string, tag: string }[]} */
  const hits = [];
  // Blank comments over the whole text, so a comment over several lines (a generated rows block) is skipped too.
  const lines = blankOut(text, HTML_COMMENT_RE).split(/\r?\n/);
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i];
    if (s.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    HTMLISH_TAG_RE.lastIndex = 0;
    for (const m of s.matchAll(HTMLISH_TAG_RE)) {
      const tag = m[1];
      if (ALLOWED_HTML_TAGS.has(tag)) continue;
      hits.push({
        line: i + 1,
        col: (m.index ?? 0) + 1,
        match: m[0],
        tag,
      });
    }
  }
  return hits;
}

/** Parse `[…](url)` target; returns null when unparseable. */
function parseLinkTarget(raw) {
  const trimmed = raw.trim();
  const angle = /^<([^>]+)>$/.exec(trimmed);
  const url = angle ? angle[1] : trimmed.split(/\s+/)[0];
  return url;
}

/**
 * House rule: never markdown-link into `docs/backlog/` or `docs/plans/`.
 * @returns {{ line: number, col: number, url: string, reason: string }[]}
 */
function findProposalLinks(file, text) {
  /** @type {{ line: number, col: number, url: string, reason: string }[]} */
  const hits = [];
  const lines = text.split(/\r?\n/);
  let inFence = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    for (const m of line.matchAll(INLINE_LINK_RE)) {
      const url = parseLinkTarget(m[3]);
      if (!url || EXTERNAL_SCHEME_RE.test(url) || url.startsWith("//")) continue;
      const hashIdx = url.indexOf("#");
      const pathPart = hashIdx === -1 ? url : url.slice(0, hashIdx);
      if (!pathPart) continue;
      const targetRel = relative(
        ROOT,
        resolve(dirname(file), pathPart),
      ).replaceAll("\\", "/");
      if (isNoLinkPath(targetRel)) {
        hits.push({
          line: i + 1,
          col: (m.index ?? 0) + 1,
          url,
          reason:
            "do not link into docs/backlog/ or docs/plans/: name the file in backticks (see .runner/node_modules/story-runner/docs/conducting.md)",
        });
      }
    }
  }
  return hits;
}

/** Box-drawing hang tree: `├──`, `└──`, `│` continuations. */
const HANG_TREE_LINE_RE = /^[\s│]*[├└│]/;

/** Em dash ban applies to published and root Markdown, not editor notes, the backlog or plans. */
function findEmDashes(file, text) {
  const rel = relative(ROOT, file).split(sep).join("/");
  if (isEditorNote(rel)) return [];
  /** @type {{ line: number, col: number }[]} */
  const hits = [];
  let inFence = false;
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    if (HANG_TREE_LINE_RE.test(line)) return;
    for (let col = 0; (col = line.indexOf("\u2014", col)) !== -1; col += 1) {
      if (isUnusedTableCellEmDash(line, col)) continue;
      hits.push({ line: i + 1, col: col + 1 });
    }
  });
  return hits;
}

/** A table cell whose whole contents are an em dash marks an unused slot, not prose. */
function isUnusedTableCellEmDash(line, col) {
  const left = line.lastIndexOf("|", col);
  const right = line.indexOf("|", col);
  if (left === -1 || right === -1) return false;
  return line.slice(left + 1, right).trim() === "\u2014";
}

async function main() {
  installDom();

  const cli = defineCli({
    summary: "Fail if Markdown will break Cursor's inline rich editor, or breaks a house rule of its prose.",
    args: [
      {
        name: "PATH",
        help: "A Markdown file or a folder of them, relative to the repo root (default: docs, AGENTS.md, TODO.md, README.md where present).",
        optional: true,
        variadic: true,
      },
    ],
    exits: { 1: "a file breaks a rule", 2: "no .md files found, or the check could not run" },
  });
  const args = cli.parse(process.argv.slice(2)).args.PATH;
  const entries =
    args.length > 0 ? args : ["docs", "runner/docs", "AGENTS.md", "TODO.md", "README.md"];

  const files = [];
  for (const e of entries) {
    await collectMdFiles(e, files);
  }
  files.sort();

  if (files.length === 0) {
    console.error("lint-md-balance: no .md files found");
    process.exit(2);
  }

  const editor = new Editor({
    element: null,
    extensions: [StarterKit, Markdown],
    content: "",
    contentType: "markdown",
  });

  let failed = 0;
  try {
    for (const file of files) {
      const rel = relative(ROOT, file);
      const text = blankEditorData(await readFile(file, "utf8"));

      editor.commands.setContent(text, { contentType: "markdown" });
      const dups = findDuplicateMarks(editor.getJSON());
      for (const hit of dups) {
        failed += 1;
        console.error(
          `${rel}: TipTap parse produced duplicate marks [${hit.marks.join(",")}] on ${JSON.stringify(hit.text)} — Cursor rich preview throws RangeError: Invalid collection of marks for node text`,
        );
      }

      for (const hit of findSlashJoined(text)) {
        failed += 1;
        console.error(
          `${rel}:${hit.line}:${hit.col}: slash-joined emphasis ${JSON.stringify(hit.match)} — use spaces (*a* / *b*) or one span (*a/b*); Cursor rich preview rejects duplicate italic/bold marks`,
        );
      }

      for (const hit of findEmDashes(file, text)) {
        failed += 1;
        console.error(
          `${rel}:${hit.line}:${hit.col}: em dash banned in prose, use a comma, colon, parentheses, or a new sentence`,
        );
      }

      for (const hit of findProposalLinks(file, text)) {
        failed += 1;
        console.error(
          `${rel}:${hit.line}:${hit.col}: broken link ${JSON.stringify(hit.url)} — ${hit.reason}`,
        );
      }

      if (isVitepressGrammarMd(file)) {
        for (const hit of findVueHtmlTags(text)) {
          failed += 1;
          console.error(
            `${rel}:${hit.line}:${hit.col}: Vue/HTML tag ${JSON.stringify(hit.match)} — VitePress compiles Markdown as a Vue template; write the example as <code>d&lt;sushi&gt;l</code> (raw <${hit.tag}> and <code v-pre> with a real <${hit.tag}> both fail to parse)`,
          );
        }
      }
    }
  } finally {
    editor.destroy();
  }

  if (failed > 0) {
    console.error(
      `\nlint-md-balance: ${failed} problem(s) in ${files.length} file(s)`,
    );
    process.exit(1);
  }
  console.log(`lint-md-balance: ok (${files.length} file(s))`);
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
