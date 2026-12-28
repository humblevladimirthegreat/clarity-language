/**
 * The repo's **areas** (`docs/meta/procedures/backlog.md#areas`): the sides of the repo a story changes in substance,
 * which it names in its `areas` key, or its epic on its **Areas:** line, so the runner fills a free slot first with a
 * ready story whose areas are free (`slots.md#slots`); a minor touch (a local addition or fix) names no area. Each area owns path patterns (`AREA_PATTERNS`); a path two areas' patterns match belongs to
 * the more specific pattern (`areaOf`), and a path every run may add to without clashing belongs to none
 * (`NO_AREA_PATTERNS`). Pure, with no I/O and no import, since the story checks (`backlog-files.ts`) read it. A pattern
 * ending `/` is a folder; `*` matches any characters but `/`.
 */

export const AREAS = ["language", "engine", "learner", "workflow", "tooling"] as const;
export type Area = (typeof AREAS)[number];

/** Whether `name` is an area's name. */
export const isArea = (name: string): name is Area => (AREAS as readonly string[]).includes(name);

/**
 * The paths no area owns: the backlog and plan folders (and the older `docs/proposals/` folder that merged runs still
 * touched), `MERGE_SAFE_PATHS` (`run-queue-slots.ts`), the `merge=union` files of `.gitattributes`, and the hub paths
 * that are not grammar (`HUB_PATHS`: the package files and the optimization ledger, which every optimize writes), which
 * the rebase between phases takes in. The test keeps this list in step with `MERGE_SAFE_PATHS` and `.gitattributes`.
 */
export const NO_AREA_PATTERNS: readonly string[] = [
  "docs/backlog/",
  "docs/plans/",
  "docs/proposals/",
  "AGENTS.md",
  "scripts/lib/test-doc-reads.json",
  "src/round-trip/*-ratchet-ok.txt",
  "src/round-trip/*-ratchet-notes.tsv",
  "scripts/lib/test-times.tsv",
  "scripts/lib/test-processes.tsv",
  "src/grammar/agent-rulings.tsv",
  "package.json",
  "package-lock.json",
  "docs/meta/optimization-ledger.md",
];

/** Each area's path patterns. `tooling` holds the catch-alls (`scripts/`, `src/`, `docs/meta/`) the others narrow. */
export const AREA_PATTERNS: Readonly<Record<Area, readonly string[]>> = {
  language: [
    "docs/grammar/",
    "docs/grammar/.vitepress/lib/reading-order.*",
    "data/lexicon-*",
    "data/lexicon-review/",
    "data/closed-words.csv",
    "data/sound-names.csv",
    "src/grammar/",
    "src/forms/",
    "src/parse/",
    "src/grammar-check/",
    "src/retie/",
    "src/pegs/",
    "src/lexicon-*",
    "src/root-*",
    "src/word-converter*",
    "src/place-root*",
    "src/name-respell*",
    "src/sound-names*",
    "src/letter-map*",
    "src/generated/",
    "scripts/convert-word*",
    "scripts/retie-docs*",
    "scripts/lib/retie-*",
    "scripts/regloss-docs*",
    "scripts/grammar-*",
    "scripts/lib/grammar-*",
    "scripts/unassigned-rows*",
    "scripts/rejection-of*",
    "scripts/lexicon-*",
    "scripts/lib/lexicon-*",
    "scripts/core-vocabulary*",
    "scripts/compound-fill*",
    "scripts/check-compound*",
    "scripts/unused-roots*",
    "scripts/pegs*",
    "scripts/cheat-sheet*",
    "scripts/checkpoint-pack*",
    "scripts/pad-exercise*",
    "scripts/plan-units*",
    "scripts/lint-ageben*",
    "scripts/lint-lexicon*",
    "scripts/lint-cheat*",
    "scripts/lint-sidebar*",
    "scripts/lint-forward*",
    "scripts/lint-prose*",
    "TODO.md",
    "docs/meta/grammar-docs.md",
    "docs/meta/doc-style.md",
    "docs/meta/orientation-style.md",
    "docs/meta/design-decisions.md",
    "docs/meta/unassigned-reserved.md",
    "docs/meta/glosses.md",
    "docs/meta/learning-levels.md",
    "docs/meta/translation-exercises.md",
    "docs/meta/feature-criteria.md",
    "docs/meta/language-name.md",
    "docs/meta/parser-pipeline.md",
    "docs/meta/lexicon-review.md",
    "docs/meta/syntax-test-*",
    "docs/meta/cool-features*",
    "docs/meta/procedures/read-ageben.md",
    "docs/meta/procedures/lexicon.md",
    "docs/meta/procedures/retie.md",
    "docs/meta/procedures/restructure-sittings.md",
    "docs/meta/procedures/cheat-sheets.md",
    "docs/meta/procedures/drill-generation.md",
    ".claude/agents/checkpoint-writer.md",
    ".claude/agents/style-editor.md",
  ],
  engine: [
    "src/interpret/",
    "src/realize/",
    "src/round-trip/",
    "src/spec/",
    "src/mind-map/",
    "src/argument/",
    "src/game/",
    "src/agent/",
    "scripts/reading*",
    "scripts/realize*",
    "scripts/round-trip*",
    "scripts/spec*",
    "scripts/mind-map*",
    "scripts/argument*",
    "scripts/solve-rows*",
    "scripts/class-row*",
    "scripts/lib/class-row*",
    "scripts/engine-diff*",
    "scripts/lib/engine-diff*",
    "scripts/sweep*",
    "scripts/lib/sweep*",
    "scripts/reader-fields*",
    "scripts/spell-docs*",
    "scripts/inventory-jobs*",
    "scripts/lib/trip-triage*",
    "scripts/lint-game*",
    "docs/meta/interpreter.md",
    "docs/meta/solver.md",
    "docs/meta/realizer.md",
    "docs/meta/ageben-spec.md",
    "docs/meta/agent-permissions.md",
    "docs/meta/mind-map.md",
    "docs/meta/argument-map.md",
    "docs/meta/grammar-tables.md",
    "docs/meta/form-tables.md",
    "docs/meta/shape-rows.md",
    "docs/meta/forms-drill.md",
    "docs/meta/wizard-game.md",
  ],
  learner: [
    "docs/grammar/claritish/",
    "docs/grammar/.vitepress/",
    "data/claritish-*",
    "src/claritish-editor/",
    "src/english-helper/",
    "src/find-english/",
    "src/tts/",
    "src/flashcards*",
    "src/vowel-pitch*",
    "src/pronunciation-map*",
    "src/learner-name*",
    "scripts/flashcards*",
    "scripts/english-helper*",
    "scripts/find-english*",
    "scripts/free-english*",
    "scripts/llm-eval*",
    "scripts/echo-*",
    "scripts/lint-claritish*",
    "scripts/publish-docs*",
    "scripts/build*",
    "scripts/site-redirects*",
    "scripts/lib/site-redirects*",
    "scripts/lib/ipa-clips*",
    "scripts/lib/llms-txt*",
    "amplify.yml",
    "favicon.png",
    "requirements-publish.txt",
    "docs/meta/claritish-*",
    "docs/meta/flashcards.md",
    "docs/meta/site-redirects.md",
    "docs/meta/procedures/english-helper*",
  ],
  workflow: [
    ".claude/",
    ".runner/",
    ".github/",
    "docs/meta/procedures/",
    "docs/meta/releases.md",
    "docs/meta/agents-md.md",
    "scripts/hooks/",
    "scripts/merge-drivers/",
    "scripts/runner-ui/",
    "scripts/run-queue*",
    "scripts/runner-ui*",
    "scripts/run-story*",
    "scripts/run-stats*",
    "scripts/backlog*",
    "scripts/conduct*",
    "scripts/fold-run*",
    "scripts/unit-worktree*",
    "scripts/usage-window*",
    "scripts/token-report*",
    "scripts/context-report*",
    "scripts/optimize*",
    "scripts/optimization-ledger*",
    "scripts/procedure*",
    "scripts/release*",
    "scripts/statusline*",
    "scripts/agent-rules*",
    "scripts/lib/run-queue*",
    "scripts/lib/runner-*",
    "scripts/lib/run-story*",
    "scripts/lib/run-stats*",
    "scripts/lib/run-usage*",
    "scripts/lib/usage-*",
    "scripts/lib/backlog*",
    "scripts/lib/story-*",
    "scripts/lib/retro-*",
    "scripts/lib/token-report*",
    "scripts/lib/handoff-*",
    "scripts/lib/phase-gate*",
    "scripts/lib/plan-paths*",
    "scripts/lib/old-plans*",
    "scripts/lib/epic-status*",
    "scripts/lib/session-agents*",
    "scripts/lib/unit-*",
    "scripts/lib/wave-active*",
    "scripts/lib/step-readings*",
    "scripts/lib/push-main*",
    "scripts/lib/main-commit*",
    "scripts/lib/reload-command*",
    "scripts/lib/models/adapters/claude-cli*",
    "scripts/lib/live-log*",
    "scripts/lib/full-runs*",
    "scripts/lib/procedure-sections*",
    "scripts/lib/agent-bundle*",
    "scripts/lib/ledger-probe*",
    "scripts/lib/lock-drift*",
    "scripts/lib/node-modules-sync*",
    "scripts/lib/machine-load*",
    "scripts/lib/machine-stops*",
    "scripts/machine-load*",
    "scripts/npm-ci*",
  ],
  tooling: [
    "scripts/",
    "src/",
    "docs/meta/",
    "data/",
    ".devcontainer/",
    ".env.example",
    ".gitattributes",
    ".gitignore",
    ".nvmrc",
    "eslint.config.js",
    "tsconfig.json",
    "requirements.txt",
    "README.md",
    "LICENSE",
    "LICENSE-DOCS",
    "NOTICE",
  ],
};

/**
 * The size limit of the measure (`backlog-areas.ts`, `measureAreas`): a story's change in an area is measured major
 * when its own commits changed more than `MAJOR_LINES` lines there (added plus removed, test files left out), or
 * renamed, deleted or reshaped a path there (`backlog.md#areas`). The calibration over the merged stories dropped a
 * starting limit of 3 files, which every one- or two-line sweep passed, and left test files' lines out, since adding
 * tests is a minor change.
 */
export const MAJOR_LINES = 40;

/** Whether `path` is a generated file, which counts toward no criterion of the measure: `*.generated.*` or under `src/generated/`. */
export const isGeneratedPath = (path: string): boolean => path.startsWith("src/generated/") || /\.generated\.[^/]*$/.test(path);

/** Whether `path` is a test file (`*.test.*`), whose lines count toward no criterion of the measure. */
export const isTestPath = (path: string): boolean => /\.test\.[^/]*$/.test(path);

/** Whether `pattern` matches the repo path `path`: a trailing `/` makes it a folder prefix, and `*` matches any characters but `/`. */
function matches(pattern: string, path: string): boolean {
  if (pattern.endsWith("/")) return path.startsWith(pattern);
  if (!pattern.includes("*")) return path === pattern;
  const re = pattern.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*");
  return new RegExp(`^${re}$`).test(path);
}

/** How specific a pattern is: its literal part before the first `*`, then its whole length. */
function specificity(pattern: string): [number, number] {
  const star = pattern.indexOf("*");
  return [star >= 0 ? star : pattern.length, pattern.length];
}

/** Whether pattern `a` is more specific than `b`. */
function moreSpecific(a: string, b: string): boolean {
  const [la, wa] = specificity(a);
  const [lb, wb] = specificity(b);
  return la !== lb ? la > lb : wa > wb;
}

/** Whether no area owns `path`: a path every run may add to without clashing (`NO_AREA_PATTERNS`). */
export const isNoAreaPath = (path: string): boolean => NO_AREA_PATTERNS.some((p) => matches(p, path));

/**
 * The area that owns the repo path `path`: the area of the most specific pattern that matches it, or null for a path
 * in `NO_AREA_PATTERNS` or one no pattern matches.
 */
export function areaOf(path: string): Area | null {
  if (isNoAreaPath(path)) return null;
  let best: { area: Area; pattern: string } | null = null;
  for (const area of AREAS) {
    for (const pattern of AREA_PATTERNS[area]) {
      if (matches(pattern, path) && (best === null || moreSpecific(pattern, best.pattern))) best = { area, pattern };
    }
  }
  return best?.area ?? null;
}

/** Changed paths sorted by area: each area's paths, the paths no area owns by rule (`none`), and the paths no pattern matches (`unowned`). */
export type AreaBuckets = { areas: Map<Area, string[]>; none: string[]; unowned: string[] };

/** `paths` sorted by area (`areaOf`), the areas in `AREAS` order. */
export function bucketByArea(paths: readonly string[]): AreaBuckets {
  const areas = new Map<Area, string[]>();
  const none: string[] = [];
  const unowned: string[] = [];
  for (const path of paths) {
    if (isNoAreaPath(path)) {
      none.push(path);
      continue;
    }
    const area = areaOf(path);
    if (area === null) unowned.push(path);
    else areas.set(area, [...(areas.get(area) ?? []), path]);
  }
  const ordered = new Map(AREAS.flatMap((a) => (areas.has(a) ? [[a, areas.get(a)!] as const] : [])));
  return { areas: ordered, none, unowned };
}

/** The areas a story's changed `paths` touched that its `declared` areas leave out, each with its paths, in `AREAS` order. */
export function undeclaredAreas(declared: readonly Area[], paths: readonly string[]): { area: Area; paths: string[] }[] {
  return [...bucketByArea(paths).areas].filter(([area]) => !declared.includes(area)).map(([area, p]) => ({ area, paths: p }));
}

/**
 * The names on an epic's **Areas:** header line (`planning.md`, its header lines), each in backticks, as written: an unknown
 * name included, for the story checks to refuse. Null when the epic has no such line.
 */
export function epicAreasLine(text: string): string[] | null {
  const m = text.match(/^\*\*Areas:\*\*(.*)$/m);
  return m ? [...m[1]!.matchAll(/`([^`\s]+)`/g)].map((x) => x[1]!) : null;
}
