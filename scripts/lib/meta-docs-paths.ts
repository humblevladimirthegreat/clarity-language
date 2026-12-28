/** The `paths` rule of `lint:meta-docs`: every backticked or linked repo path on a meta page exists, and a `page.md#id` reaches an id. */
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, posix, relative, resolve, sep } from "node:path";

import { codeSpans } from "../../src/lint/sections.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import { TMP_TIERS } from "../../src/tmp-paths.ts";
import { blankCode, deadAnchors } from "../lint-anchors.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

/** What the rule resolves against; every path is from the repo root, with forward slashes. */
export interface PathsEnv {
  /** Whether a file or a folder sits at `path`. */
  exists(path: string): boolean;
  /** The text of the page at `path`, or `undefined` when there is none. */
  read(path: string): string | undefined;
}

export interface PathsAllow {
  /** The finding's span, as the rule prints it. */
  span: string;
  why: string;
  /** Set when the span is a false positive on this page only. */
  file?: string;
}

/** False positives no skip rule fits. A real dead reference never gets an entry. A trailing `/` does not count in the match. */
export const PATHS_ALLOW: PathsAllow[] = [
  { span: ".claude/worktrees", why: "the folder of the run worktrees, made at run time by `git worktree add` and ignored by git" },
];

/** What one run looked at: the findings, and the counts the triage reports. */
export interface PathsScan {
  findings: MetaFinding[];
  /** Candidates: code-span tokens under a repo root, and link targets that are not URLs. */
  candidates: number;
  /** Distinct paths among the code-span candidates, and distinct targets among the links. */
  distinctSpans: number;
  distinctLinks: number;
  /** Candidates a skip rule dropped, by rule. */
  skipped: Record<PathsSkip, number>;
  /** `tmp/` candidates, of which only the tier folder is checked. */
  tmp: number;
  /** `#id` fragments checked against a page's ids. */
  ids: number;
  /** Findings an allowlist entry removed. */
  allowed: number;
}

export type PathsSkip = "placeholder" | "backlog or plan" | "name and arity";

const RULE = "paths";
const ROOTS = ["src", "scripts", "runner", "docs", "data", ".claude", "tmp"];
const ROOTED = new RegExp(`^(?:${ROOTS.map((r) => r.replace(".", "\\.")).join("|")})/`);
/** Folders whose files a page names by bare filename: plans move between folders, and the backlog is never linked. */
const UNCHECKED_DIRS = ["docs/backlog/", "docs/plans/"];
const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;
const LINK = /\]\(<?([^)\s#>]*)(?:#([^)\s>]*))?>?(?:\s+"[^"]*")?\)/g;
const TRAILING = /[.,;:!?)\]'"’”]+$/;
const LINE_SUFFIX = /:\d+(?:[-–:]\d+)*$/;

/**
 * Whether a path holds a placeholder, so that it names no one file: `<plan>`, a glob, `…`, a brace
 * list, a shell variable, or a word in capitals in a segment (`FILE`, `NAME.md`, `FILE:LINE`, `solve-NAME.txt`).
 */
export function hasPlaceholder(path: string): boolean {
  if (/[<>*…{}$]|\.\.\./.test(path)) return true;
  return path.split(/[^A-Za-z\d_]+/).some((word) => /^[A-Z][A-Z\d_]*$/.test(word));
}

/** A code-span token as a path and its `#id`: the trailing punctuation and the `:line` dropped. */
export function tokenPath(token: string): { path: string; id?: string } {
  const strip = (s: string) => s.replace(TRAILING, "").replace(LINE_SUFFIX, "").replace(TRAILING, "");
  const hash = token.indexOf("#");
  if (hash < 0) return { path: strip(token) };
  const id = strip(token.slice(hash + 1));
  return { path: strip(token.slice(0, hash)), ...(id ? { id } : {}) };
}

/** The skip rule that drops a path, when one does. An existing path is never a placeholder (`docs/README.md`). */
function skipRule(path: string, raw: string, env: PathsEnv): PathsSkip | undefined {
  if (/^[^/]+\/\d+$/.test(path)) return "name and arity";
  if (UNCHECKED_DIRS.some((dir) => `${path}/`.startsWith(dir))) return "backlog or plan";
  if (hasPlaceholder(raw) && !env.exists(path)) return "placeholder";
  return undefined;
}

type IdCheck = { file: string; line: number; span: string; href: string; id: string };

/**
 * The `paths` rule over `pages`, with its counts. A candidate is a code-span token that starts with
 * a repo root (`src/`, `scripts/`, `docs/`, `data/`, `.claude/`, `tmp/`) or a link target outside
 * code that is not a URL. Its path must exist, as a file or a folder; under `tmp/` only the tier
 * folder is checked; a `#id` on a page must be one of the page's ids, by the rule of `lint:anchors`.
 */
export function scanPaths(pages: readonly MetaPage[], env: PathsEnv, allow: readonly PathsAllow[] = PATHS_ALLOW): PathsScan {
  const found: MetaFinding[] = [];
  const skipped: Record<PathsSkip, number> = { placeholder: 0, "backlog or plan": 0, "name and arity": 0 };
  const spanPaths = new Set<string>();
  const linkPaths = new Set<string>();
  const idChecks: IdCheck[] = [];
  let candidates = 0;
  let tmp = 0;

  /** Checks one path from the repo root; returns whether its `#id` is worth checking. */
  const check = (file: string, line: number, span: string, raw: string, path: string): boolean => {
    candidates++;
    const clean = path.replace(/\/+$/, "");
    const skip = skipRule(clean, raw, env);
    if (skip) {
      skipped[skip]++;
      return false;
    }
    if (clean === "tmp" || clean.startsWith("tmp/")) {
      tmp++;
      const tier = clean.split("/")[1];
      if (tier !== undefined && !(TMP_TIERS as readonly string[]).includes(tier)) {
        found.push({ file, line, rule: RULE, span, note: `tmp/${tier} is not a tier of src/tmp-paths.ts` });
      }
      return false;
    }
    if (env.exists(clean)) return true;
    found.push({ file, line, rule: RULE, span, note: "no such file or folder" });
    return false;
  };

  for (const page of pages) {
    const { spans } = codeSpans(page.text.split("\n"), 1);
    for (const item of spans) {
      for (const token of item.text.split(/\s+/)) {
        if (!ROOTED.test(token)) continue;
        const { path, id } = tokenPath(token);
        if (!path.includes("/")) continue;
        const span = id ? `${path}#${id}` : path;
        spanPaths.add(path);
        if (check(page.file, item.line, span, token, path) && id) {
          idChecks.push({ file: page.file, line: item.line, span, href: posix.relative(posix.dirname(page.file), path), id });
        }
      }
    }
    const prose = blankCode(page.text);
    for (const m of prose.matchAll(LINK)) {
      const href = m[1]!;
      const id = m[2];
      const path = href.split("?")[0]!;
      if (EXTERNAL.test(href) || path.startsWith("/")) continue;
      const line = prose.slice(0, m.index).split("\n").length;
      const span = id ? `${href}#${id}` : href;
      if (path === "") {
        // A link to an id of its own page.
        if (id) idChecks.push({ file: page.file, line, span, href: basename(page.file), id });
        continue;
      }
      // A scanned page renders on GitHub, never on the site, so its link must hold as a plain path.
      const plain = posix.normalize(posix.join(posix.dirname(page.file), path));
      linkPaths.add(plain);
      if (check(page.file, line, span, path, plain) && id) {
        idChecks.push({ file: page.file, line, span, href: path, id });
      }
    }
  }

  // A scanned page is read as given, so the rule sees the text it was handed.
  const own = new Map(pages.map((page) => [page.file, page.text]));
  const checked = idChecks.filter((c) => /^[^)\s#>]+$/.test(c.href) && /^[^)\s>]+$/.test(c.id) && decodes(c.id));
  for (const dead of deadIds(checked, (path) => own.get(path) ?? env.read(path))) {
    found.push({ file: dead.file, line: dead.line, rule: RULE, span: dead.span, note: `no id #${dead.id} on the page` });
  }

  const seen = new Set<string>();
  const findings: MetaFinding[] = [];
  let allowed = 0;
  for (const f of found.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.span.localeCompare(b.span))) {
    const key = `${f.file}:${f.line}:${f.span}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (allow.some((entry) => bare(entry.span) === bare(f.span) && (entry.file === undefined || entry.file === f.file))) allowed++;
    else findings.push(f);
  }
  return { findings, candidates, distinctSpans: spanPaths.size, distinctLinks: linkPaths.size, skipped, tmp, ids: checked.length, allowed };
}

/** The `paths` findings on `pages`: the dead paths and ids no skip rule and no allowlist entry covers. */
export function pathFindings(pages: readonly MetaPage[], env: PathsEnv, allow: readonly PathsAllow[] = PATHS_ALLOW): MetaFinding[] {
  return scanPaths(pages, env, allow).findings;
}

/**
 * The checks whose id the target page does not publish. `lint:anchors` decides (`deadAnchors`): each
 * page's checks go to it as one probe page of links, a line per check, read from the page's own
 * folder, so the slug rule of the target and the redirect rows are its own.
 */
function deadIds(checks: readonly IdCheck[], readPage: (path: string) => string | undefined): IdCheck[] {
  const byPage = new Map<string, IdCheck[]>();
  for (const c of checks) byPage.set(c.file, [...(byPage.get(c.file) ?? []), c]);
  const probes = new Map<string, IdCheck[]>();
  for (const [file, list] of byPage) probes.set(join(dirname(absolute(file)), `${basename(file)}.probe`), list);
  const read = (file: string) => {
    const list = probes.get(file);
    return list ? list.map((c) => `[x](${c.href}#${c.id})`).join("\n") : readPage(repoPath(file));
  };
  return deadAnchors([...probes.keys()], read).map((dead) => probes.get(dead.file)![dead.line - 1]!);
}

/** Whether an id is well-formed percent-encoding, which `lint:anchors` decodes. */
function decodes(id: string): boolean {
  try {
    decodeURIComponent(id);
    return true;
  } catch (e) {
    if (e instanceof URIError) return false;
    throw e;
  }
}

function bare(span: string): string {
  return span.replace(/\/+$/, "");
}

function absolute(path: string): string {
  return resolve(REPO_ROOT, path);
}

function repoPath(file: string): string {
  return relative(REPO_ROOT, file).split(sep).join("/");
}

/**
 * `env` as a fresh clone sees it: a path exists only when git tracks it, or tracks a file under it, so a folder made at
 * run time (a run worktree) or an ignored file counts as missing. `allow-unused` judges `PATHS_ALLOW` by it, so an
 * entry needed in a fresh clone is never called unused because the folder sits on this machine.
 */
export function clonePaths(env: PathsEnv, tracked: readonly string[]): PathsEnv {
  const present = new Set<string>();
  for (const file of tracked) {
    present.add(file);
    for (let at = file.lastIndexOf("/"); at > 0; at = file.lastIndexOf("/", at - 1)) present.add(file.slice(0, at));
  }
  return { exists: (path) => present.has(path.replace(/\/$/, "")), read: (path) => (present.has(path) ? env.read(path) : undefined) };
}

/** The real file system under `root` as the rule's environment. */
export function loadPaths(root: string = REPO_ROOT): PathsEnv {
  const text = new Map<string, string | undefined>();
  return {
    exists: (path) => existsSync(join(root, path)),
    read: (path) => {
      if (!text.has(path)) text.set(path, existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : undefined);
      return text.get(path);
    },
  };
}
