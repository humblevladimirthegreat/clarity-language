/**
 * The conditional rules `npm run brief` (scripts/brief.ts) writes into a brief: each rule binds only the units
 * whose items, **May edit** paths, or plan checks and digest name what it is about, so it lives here instead
 * of in every worker's agent definition. Each has an id, its one-line text, and a matcher. The `stub` rule's
 * text goes beside the brief's stub lines; the others go under their own heading after the rule digest.
 * Pure: data in, rules out.
 */
import type { PlanUnit } from "./brief-plan.ts";
import { npmRunRefs } from "./meta-docs-commands.ts";

/** What a rule's matcher reads: the unit, the plan's *Checks* section and rule digest, and the brief's stub files. */
export type RuleContext = {
  unit: Pick<PlanUnit, "paragraph" | "agentLine" | "items" | "mayEdit">;
  checks: string | null;
  digest: string | null;
  stubs: readonly string[];
};

export type BriefRule = {
  id: string;
  text: string;
  applies: (ctx: RuleContext) => boolean;
};

/**
 * The unit's items; a unit with no numbered items gives its paragraph's lines other than the agent line and
 * the **May edit** line, so a unit written as prose still names what it is about.
 */
export function itemText(unit: RuleContext["unit"]): string {
  if (unit.items.length) return unit.items.join("\n");
  return unit.paragraph
    .split("\n")
    .filter((line) => line !== unit.agentLine && !line.includes("**May edit:**"))
    .join("\n");
}

/** The unit's **May edit** paths, as its line writes them. */
export const editPaths = (ctx: RuleContext): readonly string[] => ctx.unit.mayEdit ?? [];
const anyPath = (ctx: RuleContext, test: (path: string) => boolean): boolean => editPaths(ctx).some(test);

/** `text` names `pattern` other than right after *no*, *not* or *without* (`there is no \`engine-diff\``). */
export function names(text: string, pattern: RegExp): boolean {
  const global = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
  for (const m of text.matchAll(global)) if (!/\b(?:no|not|without)\s+`?$/i.test(text.slice(0, m.index))) return true;
  return false;
}

const itemsName = (ctx: RuleContext, pattern: RegExp): boolean => names(itemText(ctx.unit), pattern);
/** Items, the plan's checks or its digest name `pattern`. */
const planNames = (ctx: RuleContext, pattern: RegExp): boolean =>
  itemsName(ctx, pattern) || names(ctx.checks ?? "", pattern) || names(ctx.digest ?? "", pattern);

/**
 * The `npm run` scripts the unit's items and the plan's *Checks* section name, each once, in the order they are first
 * named. A placeholder (`npm run NAME`) is no script. The digest is left out: it names scripts to forbid them.
 */
export function runScripts(ctx: RuleContext): string[] {
  const refs = npmRunRefs(`${itemText(ctx.unit)}\n${ctx.checks ?? ""}`);
  return [...new Set(refs.filter((ref) => !ref.placeholder).map((ref) => ref.name))];
}

const grammarMarkdown = (path: string): boolean => path.startsWith("docs/grammar/") && path.endsWith(".md");

export const BRIEF_RULES: readonly BriefRule[] = [
  {
    id: "npm-test-file",
    text: "Run one test file as `timeout 90 npm test -- FILE`, since a test file runs in seconds. A run that reaches the limit, or that Bash moves to the background, is hung, most often on a loop in a fake you just wrote: kill it, find the test with `--test-name-pattern=NAME`, and never wait for it or poll its output file. `npm test` and `npm run build` end with a failure footer (`file:line`, the fix, the rule's anchor): read it instead of rerunning.",
    applies: (ctx) => anyPath(ctx, (p) => /\.test\.(?:ts|mjs)$/.test(p)) || itemsName(ctx, /npm test --/),
  },
  {
    id: "round-trip",
    text: "`npm run round-trip` names its saved log on its last line: grep that log, and never rerun round-trip with no edit to see another part of its output.",
    applies: (ctx) => planNames(ctx, /\bround-trip\b/),
  },
  {
    id: "grammar-markdown",
    text: "The build checks Markdown under `docs/grammar/`, and the scoped verify runs that check. Write `*a* / *b*`, not `*a*/*b*`; in bold text put forms in backticks only.",
    applies: (ctx) => anyPath(ctx, grammarMarkdown),
  },
  {
    id: "forward-links",
    text: "After adding or moving a link on a stage page, run `npm run -s lint:forward-links` before the scoped verify; to check one link before you write or propose it, add `--from PAGE[#ID] --to PAGE[#ID]`.",
    applies: (ctx) => anyPath(ctx, (p) => /^docs\/grammar\/(?:beginner|intermediate|advanced)\//.test(p)),
  },
  {
    id: "grammar-rows-prose",
    text: "After writing or rewording prose on a page under `docs/grammar/`, run `npm run -s grammar-rows -- --prose <pages>` before the scoped verify, and fix each page whose line does not say `0 with no verdict` and each noise entry it lists. When its line says *(judged)* and counts a sentence *with no verdict*, a new sentence with *always*, *never*, *only*, *every* or *no* fails the `grammar rows` job: reword it or give it a verdict first. A reworded sentence also breaks the noise entry that quotes it. When verify fails on `grammar rows`, grep `tmp/logs/verify-last.log` with `-A5` for `no verdict on a judged page`, not for the `(judged)` lines, which every judged page prints.",
    applies: (ctx) => anyPath(ctx, grammarMarkdown),
  },
  {
    id: "realizer-tables",
    text: "The realizer tables (`*.generated.ts`) come from `npm run realizer-tables -- --write`, never by hand: run it after you add, move or remove a realizer or leaf entry, so your checks see it, and never stage its output.",
    applies: (ctx) => anyPath(ctx, (p) => p.startsWith("src/realize/") || p.startsWith("src/parse/gloss-leaf")),
  },
  {
    id: "ageben-forms",
    text: "Each `node scripts/find.mjs` run parses every doc example: for more than a few queries, write them into one `--batch` file and run it once, and never loop over `find.mjs` in the shell. Check that Ageben forms parse with one batched call, `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`, which prints a gloss or a one-line error per input; use `--llm-prompt` only to work out what a sentence means, since it prints a long prompt.",
    applies: (ctx) =>
      anyPath(ctx, (p) => p.startsWith("docs/grammar/") || /^data\/lexicon-[^/]*\.csv$/.test(p)) ||
      itemsName(ctx, /\b(?:parse|find)\.mjs\b/),
  },
  {
    id: "parser-with-grammar",
    text: "A parser change lands with the grammar-doc edit that teaches it, plus `docs/meta/unassigned-reserved.md` for a newly rejected spelling and `docs/meta/design-decisions.md` when it has a reason beyond *no reading yet*. A new construction's grammar row states its classification key (`docs/meta/interpreter.md`, classification table).",
    applies: (ctx) => anyPath(ctx, (p) => p.startsWith("src/parse/")),
  },
  {
    id: "source-size",
    text: "Hand-written `.ts` and `.mjs` under `src/` and `scripts/` have a soft target of about 800 lines and a ceiling of 1500, a warning rather than a failure. `npm run -s deps -- --over 1500` lists the files past it; split per `docs/meta/code-layout.md#splitting-a-file`.",
    applies: (ctx) => anyPath(ctx, (p) => /^(?:src|scripts)\/.*\.(?:ts|mjs)$/.test(p)),
  },
  {
    id: "browser-entries",
    text: "The site bundles `src/parse/browser.ts`, `src/interpret/browser.ts` and the other browser entries: nothing they reach may import `node:*` or `src/repo-paths.ts`, so data comes in through the tables, never a `load*()` helper (`docs/meta/code-layout.md#browser-entries`). `src/browser-entries.test.ts` checks it.",
    applies: (ctx) => anyPath(ctx, (p) => p.startsWith("src/parse/") || p.startsWith("src/interpret/")),
  },
  {
    id: "data-json",
    text: "JSON in `data/`: load and save it, never splice lines, then run `npm run format-json`.",
    applies: (ctx) => anyPath(ctx, (p) => p.startsWith("data/") && p.endsWith(".json")),
  },
  {
    id: "split-code",
    text: "Split code with `npm run deps` and `npm run move-decl`, never by hand (`docs/meta/code-layout.md#splitting-a-file`).",
    applies: (ctx) =>
      itemsName(ctx, /\bmove-decl\b|`(?:npm run (?:-s )?)?deps\b|\bsplit(?:s|ting)?\b|\bmov(?:e|es|ing)\b[^.;]*\b(?:code|declarations?|functions?|exports?)\b/i),
  },
  {
    id: "sweep",
    text: "For the solver, use `npm run sweep` and `npm run class-row`, not one-off scripts. When your checks name `npm run sweep -- --diff`, run `npm run sweep -- --save` in your worktree before your first edit, in the same call as `engine-diff --save --reuse`: the saved counts carry no commit and are often from an older tree, so a `--diff` with no save shows moves you did not make.",
    applies: (ctx) => itemsName(ctx, /\bsweep\b/) || names(ctx.checks ?? "", /\bsweep\b/),
  },
  {
    id: "reading-probe",
    text: "Probe in batches. When the unit tests many sentences, write them all into one `node scripts/reading.mjs probe` file (cases separated by `---`), run it once, and re-probe only what surprised you. Never add `--program` to a batch; use it on one case (`--case N`, `--terms a,b`) to debug a verdict or confirm a new row's terms.",
    applies: (ctx) => itemsName(ctx, /\breading\.mjs\b/) || anyPath(ctx, (p) => p.startsWith("src/interpret/")),
  },
  {
    id: "data-tests",
    text: "The scoped verify runs no test for a changed file under `data/` while unit worktrees exist, so after editing one, find the tests that read it (`grep -rl --include='*.test.ts' '<file name>' src scripts`), run them with `npm test -- <files>`, and report a failure whose fix is off your list.",
    applies: (ctx) => anyPath(ctx, (p) => p.startsWith("data/")),
  },
  {
    id: "engine-diff",
    text: "Run `npm run engine-diff -- --save --reuse` before your first engine item (it returns at once on the record the conductor saved, read from the parent checkout), and `--save` only before a second engine item. For the check, run `npm run verify -- --changed`, then `npm run engine-diff -- --diff` in the foreground in its own call (Bash timeout 270000 ms). Run `engine-diff` and `sweep` in the foreground, never in the background with a wait loop: `pgrep -f` in a loop matches its own command line, and a hook denies it. If `--diff` refuses the record as a stale copy, copy the changed files aside under `tmp/scratch/`, restore them (`git checkout -- FILE…`, and move new files aside), run `--save`, copy them back, and report it.",
    applies: (ctx) => planNames(ctx, /\bengine-diff\b/),
  },
  {
    id: "flaky",
    text: "When a check fails and then passes on a rerun with no edit, report it as a possible flake, quoting the failing line, and don't bisect it. When your item is to fix a test that failed once and passes alone, do not loop the suite until it fails: give a reproduction at most 3 runs or 3 minutes, then fix the cause you can show from the code or from a small script, and let the brief's proof check the fix.",
    applies: (ctx) => itemsName(ctx, /\bflak(?:y|e|es|iness)\b/i),
  },
  {
    id: "stub",
    text: "Make these Reads your first calls: they are the stubs you fill, and Write and Edit refuse a file you have not opened with the Read tool in this session.",
    applies: (ctx) => ctx.stubs.length > 0,
  },
];

/** The rules that apply to `ctx`, in `BRIEF_RULES` order. */
export function briefRules(ctx: RuleContext): BriefRule[] {
  return BRIEF_RULES.filter((rule) => rule.applies(ctx));
}
