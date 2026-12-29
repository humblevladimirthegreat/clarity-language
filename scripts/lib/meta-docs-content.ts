/** The content rules of the meta-docs lint: history markers, quoted tool output and restated sentences, each a pure function over the pages. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { codeSpans } from "../../src/lint/sections.ts";
import { blankCode } from "../lint-anchors.ts";
import { clip } from "./clip.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

/** A run of this many words on two pages is a `restated` finding. */
export const RESTATED_MIN_WORDS = 12;

export interface ContentAllow {
  rule: "history" | "tool-output";
  /** The finding's span, as the rule prints it. */
  span: string;
  /** The pages the entry holds on; with no list, any page. */
  files?: readonly string[];
  why: string;
}

const RESEARCHER = ".claude/agents/researcher.md";
const RETRO = ".claude/agents/retro.md";
const WORKER = ".claude/agents/worker.md";
const DRIVER_SESSION = ".runner/node_modules/story-runner/docs/driver-session.md";
const OPTIMIZATIONS = ".runner/node_modules/story-runner/docs/optimizations.md";

/** Values a rule states, not history markers and not quoted output. Add an entry only for such a value. */
export const CONTENT_ALLOW: readonly ContentAllow[] = [
  { rule: "history", span: "625 s", why: "the last retry backoff of the classifier rule in every generated *Repo rules* block" },
  { rule: "history", span: "15k tokens", why: "the threshold past which a search is delegated" },
  { rule: "history", span: "300000 ms", files: [".claude/agents/checkpoint-writer.md"], why: "a Bash timeout" },
  { rule: "history", span: "175000 ms", files: [WORKER], why: "a Bash timeout" },
  { rule: "history", span: "170 s", files: [WORKER], why: "a Bash timeout" },
  { rule: "history", span: "20k tokens", files: [RESEARCHER], why: "the size at which `outline --summaries` writes a file" },
  { rule: "history", span: "200k tokens", files: [".claude/agents/checkpoint-writer.md", ".claude/agents/style-editor.md", RESEARCHER, WORKER], why: "the context threshold" },
  { rule: "history", span: "50k", files: [RETRO], why: "a finding threshold" },
  { rule: "history", span: "100k", files: [".claude/agents/phase-owner.md"], why: "the size past which a cluster is split" },
  { rule: "history", span: "5 minutes", files: [RETRO], why: "a finding threshold" },
  { rule: "history", span: "2 minutes", files: [RETRO], why: "a gap threshold" },
  { rule: "history", span: "3600000 ms", files: [".runner/node_modules/story-runner/docs/conducting.md"], why: "a Bash timeout" },
  { rule: "history", span: "600000 ms", files: [".runner/node_modules/story-runner/docs/conducting.md"], why: "the longest foreground Bash timeout" },
  { rule: "history", span: "1h", files: [".claude/agents/phase-owner.md", ".claude/agents/run-merger.md", RETRO, ".claude/agents/auditor.md", ".claude/agents/optimization-applier.md"], why: "the prompt cache's time to live in the frontmatter" },
  { rule: "history", span: "6 hours", files: [".runner/node_modules/story-runner/docs/backlog-store.md"], why: "the doctor's stale-claim threshold" },
  { rule: "history", span: "5 s", files: ["docs/meta/testing.md"], why: "the test cost budget" },
  { rule: "history", span: "301s", files: ["docs/meta/site-redirects.md"], why: "an HTTP status, not a duration" },
  { rule: "history", span: "500k", files: [OPTIMIZATIONS], why: "the opportunity bar's threshold" },
  { rule: "history", span: "30 minutes", files: [OPTIMIZATIONS], why: "the opportunity bar's threshold" },
  { rule: "tool-output", span: "optimization-ledger: OPT-NNN <title>", files: [OPTIMIZATIONS], why: "a commit-message format of the applier" },
  { rule: "tool-output", span: "optimization-ledger: deferred and watch from <tips file>", files: [OPTIMIZATIONS], why: "a commit-message format of the applier" },
  { rule: "tool-output", span: "optimization-ledger: OPT-NNN <new status>", files: [OPTIMIZATIONS], why: "a commit-message format of the applier" },
  { rule: "tool-output", span: "optimization-ledger: opportunities from <tips file>", files: [OPTIMIZATIONS], why: "a commit-message format of the applier" },
  { rule: "tool-output", span: "launch-driver: no request in 50 min; run wait again", files: [DRIVER_SESSION], why: "the exact line the driver session picks its next step by" },
  { rule: "tool-output", span: "launch-driver: the runner is not running; end the session once no agent you started is running", files: [DRIVER_SESSION], why: "the exact line the driver session picks its next step by" },
  { rule: "tool-output", span: "launch-driver: no request in 50 min; the runner is not running; end the session once no agent you started is running", files: [DRIVER_SESSION], why: "the exact line the driver session picks its next step by" },
];

/** Whether an allowlist entry matches the finding. */
function allowed(f: MetaFinding, allow: readonly ContentAllow[]): boolean {
  return allow.some((a) => a.rule === f.rule && a.span === f.span && (!a.files || a.files.includes(f.file)));
}

const MONTH = "(?:January|February|March|April|May|June|July|August|September|October|November|December)";
const YEAR = "(?:19|20)\\d\\d";

/** The history markers, in the order they are tried; `note` names the kind in the finding. */
const HISTORY_MARKERS: readonly { note: string; re: RegExp }[] = [
  {
    note: "date",
    re: new RegExp(`\\b${YEAR}-\\d\\d-\\d\\d\\b|\\b\\d{1,2} ${MONTH} ${YEAR}\\b|\\b${MONTH} \\d{1,2}, ${YEAR}\\b|\\b${MONTH} ${YEAR}\\b`, "g"),
  },
  { note: "unit id", re: /\bP\d+ [A-Z]\d+\b/g },
  { note: "token count", re: /\b\d[\d,.]*\s?[kKmM]?\s+tokens\b|\b\d+(?:\.\d+)?k\b/g },
  { note: "duration", re: /\b\d+(?:\.\d+)?\s?(?:ms|s|secs?|seconds?|mins?|minutes?|h|hrs?|hours?|days?|weeks?)\b/g },
];

/** Link targets blanked, offsets kept, so that a date in a URL or a file name is not prose. */
function blankLinkTargets(text: string): string {
  return text.replace(/\]\(([^)\n]*)\)/g, (m) => `](${" ".repeat(m.length - 3)})`);
}

/** `history`: a date, a unit id such as `P3 E2`, a duration or a token count in prose outside code. */
export function history(pages: readonly MetaPage[], allow: readonly ContentAllow[] = CONTENT_ALLOW): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const page of pages) {
    blankLinkTargets(blankCode(page.text))
      .split("\n")
      .forEach((line, i) => {
        const taken: [number, number][] = [];
        const found: { at: number; span: string; note: string }[] = [];
        for (const { note, re } of HISTORY_MARKERS) {
          for (const m of line.matchAll(re)) {
            const end = m.index + m[0].length;
            if (taken.some(([a, b]) => m.index < b && end > a)) continue;
            taken.push([m.index, end]);
            found.push({ at: m.index, span: m[0], note });
          }
        }
        found.sort((a, b) => a.at - b.at);
        for (const f of found) out.push({ file: page.file, line: i + 1, rule: "history", span: f.span, note: f.note });
      });
  }
  return out.filter((f) => !allowed(f, allow));
}

/** The names a script's log prefix can carry: the keys of `scripts` in `package.json`, and the script files without their extension. */
export function scriptNames(scripts: Readonly<Record<string, string>>, files: readonly string[]): Set<string> {
  const names = new Set(Object.keys(scripts));
  for (const file of files) {
    const base = file.split("/").pop()!;
    if (/\.test\.[cm]?[jt]s$/.test(base)) continue;
    const m = /^(.+)\.(?:[cm]?[jt]s|py|sh)$/.exec(base);
    if (m) names.add(m[1]!);
  }
  return names;
}

/** The real names: `package.json` and the files directly under `scripts/` and `.runner/node_modules/story-runner/src/`. */
export function loadScriptNames(root: string): Set<string> {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts?: Record<string, string> };
  const files = ["scripts", join("runner", "src")]
    .filter((dir) => existsSync(join(root, dir)))
    .flatMap((dir) => readdirSync(join(root, dir), { withFileTypes: true }))
    .filter((e) => e.isFile())
    .map((e) => e.name);
  return scriptNames(pkg.scripts ?? {}, files);
}

/** `tool-output`: a code span that starts with a script's log prefix, `name: `. */
export function toolOutput(pages: readonly MetaPage[], names: ReadonlySet<string>, allow: readonly ContentAllow[] = CONTENT_ALLOW): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const page of pages) {
    for (const span of codeSpans(page.text.split("\n")).spans) {
      const m = /^(\S+): /.exec(span.text);
      if (m && names.has(m[1]!)) out.push({ file: page.file, line: span.line + 1, rule: "tool-output", span: clip(span.text), note: `log prefix of ${m[1]}` });
    }
  }
  return out.filter((f) => !allowed(f, allow));
}

// Copies of GENERATED_OPEN and GENERATED_CLOSE in src/lint/sections.ts, which does not export them.
const GENERATED_OPEN = /^<!--\s*generated\b/;
const GENERATED_CLOSE = /^<!--\s*\/generated\s*-->/;
// The inline code span of `blankCode` in scripts/lint-anchors.ts, here applied to one line.
const CODE_SPAN = /(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g;
const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu;

/**
 * The words of each prose line, lowercased. A fenced line and a line of a generated block give none.
 * An inline code span counts as one word (its text), so two sentences that differ only in the
 * command they name do not match.
 */
function lineWords(text: string): { line: number; words: string[] }[] {
  const raw = text.split("\n");
  const blanked = blankCode(text).split("\n");
  const out: { line: number; words: string[] }[] = [];
  let generated = false;
  raw.forEach((line, i) => {
    const trimmed = line.trim();
    if (!generated && GENERATED_OPEN.test(trimmed)) {
      generated = true;
      return;
    }
    if (generated) {
      if (GENERATED_CLOSE.test(trimmed)) generated = false;
      return;
    }
    if (!trimmed || !blanked[i]!.trim()) return; // blank, fenced, or code only
    const words: string[] = [];
    const prose = (part: string) => {
      for (const m of part.replace(/\]\([^)]*\)/g, "] ").toLowerCase().matchAll(WORD)) words.push(m[0]);
    };
    let at = 0;
    for (const m of line.matchAll(CODE_SPAN)) {
      prose(line.slice(at, m.index));
      words.push(m[0].replace(/\s+/g, " "));
      at = m.index + m[0].length;
    }
    prose(line.slice(at));
    if (words.length) out.push({ line: i + 1, words });
  });
  return out;
}

/**
 * `restated`: a run of `minWords` words or more, within one line, that two pages share, outside
 * fenced code and generated blocks. Each page of the pair gets one finding per longest run, and
 * the note names the other page.
 */
export function restated(pages: readonly MetaPage[], minWords: number = RESTATED_MIN_WORDS): MetaFinding[] {
  const perPage = pages.map((page) => lineWords(page.text));
  const key = (words: readonly string[], i: number) => words.slice(i, i + minWords).join(" ");
  /** For each run of `minWords` words, the first place on each page that holds it. */
  const seen = new Map<string, { page: number; line: number }[]>();
  perPage.forEach((lines, p) => {
    for (const { line, words } of lines) {
      for (let i = 0; i + minWords <= words.length; i++) {
        const k = key(words, i);
        const at = seen.get(k);
        if (!at) seen.set(k, [{ page: p, line }]);
        else if (at[at.length - 1]!.page !== p) at.push({ page: p, line });
      }
    }
  });
  const out: MetaFinding[] = [];
  perPage.forEach((lines, p) => {
    const other = (words: readonly string[], i: number) => seen.get(key(words, i))?.find((o) => o.page !== p);
    for (const { line, words } of lines) {
      for (let i = 0; i + minWords <= words.length; i++) {
        const first = other(words, i);
        if (!first) continue;
        let j = i;
        while (j + 1 + minWords <= words.length && other(words, j + 1)) j++;
        const run = words.slice(i, j + minWords);
        out.push({
          file: pages[p]!.file,
          line,
          rule: "restated",
          span: clip(run.join(" ")),
          note: `${run.length} words, also at ${pages[first.page]!.file}:${first.line}`,
        });
        i = j + minWords - 1;
      }
    }
  });
  return out;
}

/** Every content finding, in rule order. */
export function contentFindings(pages: readonly MetaPage[], names: ReadonlySet<string>): MetaFinding[] {
  return [...history(pages), ...toolOutput(pages, names), ...restated(pages)];
}
