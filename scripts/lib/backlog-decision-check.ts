/**
 * The decision checks of `npm test`'s story checks (.runner/node_modules/story-runner/docs/backlog.md#story-checks): on every epic and
 * every story not done, each **Open decisions** section keeps the one shape (`fileDepartures`), and each citation of a
 * decision names an item that is there (.runner/node_modules/story-runner/docs/planning.md, *Cites, not copies*). A standing epic's
 * **Source:** file is read too, since its items are quoted word for word by the stories a refill writes: the change that
 * deletes an epic an item cites fails here, not the refill.
 */
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { epicStanding, fileDecisions, fileDepartures, outsideDecisions } from "../../.runner/node_modules/story-runner/src/exports/backlog.ts";
import type { Checkout } from "./checkouts.ts";
import { epicFiles, storyDir } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";

/** A file the checks read: its path from the checkout's root, and its text. */
export type DecisionFile = { path: string; text: string };

/** One thing the checks report: the file, the decision it is about (null for none), and what is wrong. */
export type DecisionProblem = { file: string; item: number | null; reason: string };

/** A problem as one line: `<file>: decision <n>: <reason>`. */
export const problemLine = (p: DecisionProblem): string => `${p.file}: ${p.item === null ? "" : `decision ${p.item}: `}${p.reason}`;

/** The cross-file citation, `decision 3 of \`e.md#open-decisions\``, `decisions 3, 11 and 12 of …`, `decisions 5 to 10 of …`. */
const CITATION = /\bdecisions?\s+(\d+(?:\s*(?:,|,?\s+and|to)\s*\d+)*)\s+of\s+`([^`#\s]+\.md)#open-decisions`/gi;

/** *open decision N*, in any case, which a citation never says. */
const OPEN_N = /\bopen decisions?\s+\d+/gi;

/** The numbers a citation's list names, a range `5 to 10` spelled out. */
function citedNumbers(list: string): number[] {
  const out: number[] = [];
  for (const part of list.split(/\s*(?:,|\band\b)\s*/).filter(Boolean)) {
    const range = part.match(/^(\d+)\s*to\s*(\d+)$/);
    if (!range) out.push(Number(part));
    else for (let n = Number(range[1]); n <= Number(range[2]); n++) out.push(n);
  }
  return out;
}

/**
 * What the checks report on `files`: each departure from the shape, each cross-file citation whose file is none of
 * `files` or whose number is no item of that file's **Open decisions**, and each *open decision N* outside an **Open
 * decisions** section. A citation is looked up by the file's name among `files`, then among `done`: a done story's
 * decisions are still cited once it lands, though its file is not checked.
 */
export function decisionProblems(files: DecisionFile[], done: DecisionFile[] = []): DecisionProblem[] {
  const byName = new Map([...done, ...files].map((f) => [basename(f.path), f]));
  const counts = new Map<string, number>();
  const count = (f: DecisionFile): number => {
    if (!counts.has(f.path)) counts.set(f.path, fileDecisions(f.text).length);
    return counts.get(f.path)!;
  };
  const out: DecisionProblem[] = [];
  for (const f of files) {
    for (const d of fileDepartures(f.text)) out.push({ file: f.path, ...d });
    const rest = outsideDecisions(f.text);
    for (const m of rest.matchAll(OPEN_N)) out.push({ file: f.path, item: null, reason: `\`${m[0]}\` cites a decision as open: write \`decision N\`, or \`decision N of \\\`<file>.md#open-decisions\\\`\`` });
    for (const m of f.text.matchAll(CITATION)) {
      const target = byName.get(m[2]!);
      if (!target) {
        out.push({ file: f.path, item: null, reason: `\`${m[0]}\` names \`${m[2]}\`, which is no epic and no story` });
        continue;
      }
      const k = count(target);
      for (const n of citedNumbers(m[1]!)) {
        if (n < 1 || n > k) out.push({ file: f.path, item: null, reason: `\`${m[0]}\` cites decision ${n}, which is no item of \`${m[2]}\`'s **Open decisions** (it has ${k})` });
      }
    }
  }
  return out;
}

/** The story files of one story folder of the checkout, sorted. */
const storyPaths = (root: Checkout, done: boolean): string[] => {
  const stories = storyDir(done);
  return readdirSync(join(root, stories)).filter((name) => name.endsWith(".md")).sort().map((name) => `${stories}/${name}`);
};

const readFiles = (root: Checkout, paths: string[]): DecisionFile[] => paths.map((path) => ({ path, text: readFileSync(join(root, path), "utf8") }));

/** Every epic, each standing epic's **Source:** file and every story not done of the checkout, as the checks read them. */
export function backlogDecisionFiles(root: Checkout): DecisionFile[] {
  const epics = readFiles(root, epicFiles(root).map((e) => e.rel));
  const sources = [...new Set(epics.flatMap((e) => epicStanding(e.text)?.source ?? []))];
  return [...epics, ...readFiles(root, [...sources, ...storyPaths(root, false)])];
}

/** Every done story of the checkout, which the checks read only as a citation's target. */
export function backlogDoneDecisionFiles(root: Checkout): DecisionFile[] {
  return readFiles(root, storyPaths(root, true));
}
