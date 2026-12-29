/**
 * The `retired-terms` rule of `npm run lint:meta-docs`: a name a change retired (a file, a folder, a role, a concept)
 * left in a guidance page, an epic, or the comments, strings and test names of code under `src/` and `scripts/`.
 *
 * It never reads history: the record files, the done stories, the ideas, the follow-ups, the agent decisions or the
 * plans ({@link isRetiredSource}).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { checkoutAt } from "./checkouts.ts";
import { rangesOf } from "./meta-docs-code-cites.ts";
import { isMetaPage } from "./meta-docs-pages.ts";
import { epicFile, epicFiles, epicRel } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

/** A repo path where a retired term is still right, with why. */
export interface RetiredExempt {
  file: string;
  why: string;
}

/**
 * A retired name: `term` is the text to find (a regex where a bare word would hit a live name), `use` what to say
 * instead, `since` the date it was retired, and `exempt` the files where it still names something current.
 */
export interface RetiredTerm {
  term: string | RegExp;
  use: string;
  since: string;
  exempt: readonly RetiredExempt[];
}

const MIGRATION = "the store migration, which reads each story's legacy state file";
const FALLBACK = "falls back to the state file of a story that still has one";

/** Every retired name. A change that retires a name adds it here in the same commit (docs/meta/meta-docs.md#what-the-build-checks). */
export const RETIRED_TERMS: readonly RetiredTerm[] = [
  { term: "docs/examples", use: "nothing: the folder is gone, so drop the path", since: "2026-09-27", exempt: [] },
  {
    term: "tsImport",
    use: "register tsx's loader with `register()` and import the module directly",
    since: "2026-12-09",
    exempt: [],
  },
  {
    // `run-state file` is the run state a story keeps under docs/plans/run-state/, a live name.
    term: /(?<![\w-])state files?\b/gi,
    use: "the story's record in the store",
    since: "2026-12-09",
    exempt: [
      { file: ".runner/node_modules/story-runner/src/lib/backlog-migrate.ts", why: MIGRATION },
      { file: ".runner/node_modules/story-runner/src/lib/backlog-migrate.test.ts", why: MIGRATION },
      { file: ".runner/node_modules/story-runner/src/lib/git-scenes/backlog-migrate.ts", why: MIGRATION },
      { file: ".runner/node_modules/story-runner/src/lib/backlog-legacy.ts", why: MIGRATION },
      { file: ".runner/node_modules/story-runner/src/lib/backlog-legacy-fixture.ts", why: "a checkout in the old layout, state files included, for the migration's tests" },
      { file: ".runner/node_modules/story-runner/src/lib/backlog-store-clone.ts", why: "names the migration while a tracked state file is left" },
      { file: ".runner/node_modules/story-runner/src/lib/backlog-store-clone.test.ts", why: "names the migration while a tracked state file is left" },
      { file: ".runner/node_modules/story-runner/src/lib/git-scenes/backlog-store-clone.ts", why: "names the migration while a tracked state file is left" },
      { file: ".runner/node_modules/story-runner/src/lib/backlog-schemas.ts", why: "reads the phase of an older runner's state file on a cloud branch" },
      { file: ".runner/node_modules/story-runner/src/lib/run-queue-life.test.ts", why: "`parseRun` names the legacy state file the migration reads" },
      { file: ".runner/node_modules/story-runner/src/lib/plan-paths.test.ts", why: "`storyStateFile` is the path the migration looks for" },
      { file: ".runner/node_modules/story-runner/src/lib/token-report-story.ts", why: FALLBACK },
      { file: ".runner/node_modules/story-runner/src/lib/token-report-story.test.ts", why: FALLBACK },
      { file: ".runner/node_modules/story-runner/src/lib/git-scenes/token-report-story.ts", why: FALLBACK },
      { file: ".runner/node_modules/story-runner/src/token-report.mjs", why: FALLBACK },
      { file: ".runner/node_modules/story-runner/docs/backlog-store.md", why: "says what the token report reads of a story that still has a state file" },
      { file: epicRel(epicFile("optimization.md")), why: "its Status line logs what landed, in the words of the day" },
    ],
  },
];

const RULE = "retired-terms";
const CODE = /^(?:src|scripts|runner\/src)\/.*\.(?:ts|mts|mjs|js|vue)$/;
/** Whether `file` is an epic, by the path `plan-paths.ts` gives an epic of its name. */
const isEpic = (file: string) => file.endsWith(".md") && file === epicRel(epicFile(file.slice(file.lastIndexOf("/") + 1)));

/** This module, which names every retired term on purpose. */
const SELF = "scripts/lib/meta-docs-retired.ts";

/** Whether the rule reads `file`: a scanned meta page (no record file), an epic, or code under `src/` or `scripts/` but this module. */
export function isRetiredSource(file: string): boolean {
  return file !== SELF && (CODE.test(file) || isEpic(file) || isMetaPage(file));
}

/** The term as a global regex. */
function patternOf(term: string | RegExp): RegExp {
  if (typeof term === "string") return new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
  return term.flags.includes("g") ? new RegExp(term.source, term.flags) : new RegExp(term.source, `${term.flags}g`);
}

/** The findings over `sources`, and the exempt entries that passed a hit (`allow-unused` reads them). */
export function scanRetired(
  sources: readonly MetaPage[],
  terms: readonly RetiredTerm[] = RETIRED_TERMS,
): { findings: MetaFinding[]; used: Set<RetiredExempt> } {
  const findings: MetaFinding[] = [];
  const used = new Set<RetiredExempt>();
  for (const source of sources) {
    if (!isRetiredSource(source.file)) continue;
    const inRange = (at: number) => {
      if (!source.file.endsWith(".test.ts")) return true;
      return rangesOf(source, true).some(([from, to]) => from <= at && at < to);
    };
    for (const term of terms) {
      const exempt = term.exempt.find((e) => e.file === source.file);
      for (const m of source.text.matchAll(patternOf(term.term))) {
        if (!inRange(m.index)) continue;
        if (exempt) {
          used.add(exempt);
          continue;
        }
        const line = source.text.slice(0, m.index).split("\n").length;
        findings.push({ file: source.file, line, rule: RULE, span: m[0], note: `say: ${term.use}` });
      }
    }
  }
  findings.sort((a, b) => (a.file === b.file ? a.line - b.line : a.file < b.file ? -1 : 1));
  return { findings, used };
}

/** The `retired-terms` findings. */
export function retiredTerms(sources: readonly MetaPage[], terms: readonly RetiredTerm[] = RETIRED_TERMS): MetaFinding[] {
  return scanRetired(sources, terms).findings;
}

/** The epics of the checkout at `root`, which the rule reads beside the meta pages and the code. */
export function loadEpics(root: string): MetaPage[] {
  return epicFiles(checkoutAt(root)).map(({ rel }) => ({ file: rel, text: readFileSync(join(root, rel), "utf8") }));
}
