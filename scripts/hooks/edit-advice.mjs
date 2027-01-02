/**
 * This project's advice at an edit or a Bash call, which the runner's edit-time hook
 * (.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs) gives beside its own, each once per session: how to run one test file, the
 * grammar-page checks, the realizer tables, `engine-diff`, `sweep` and so on. .runner/project.json names this file under
 * `hooks.advice`. Plain JavaScript that loads no package of its own, since it runs before every such call. No CLI.
 */
import { after, commandCall, commandsIn, npmCall, npmRun, readCommand, WAIT_LOOP } from "../../.runner/node_modules/story-runner/src/exports/hooks.mjs";

const grammarMarkdown = (path) => path.startsWith("docs/grammar/") && path.endsWith(".md");

/** Whether a Bash command has `grep`, `awk` or `sed` look for a named `id="…"` anchor, and names a path in docs/grammar/. */
function seeksGrammarId(command) {
  const all = commandsIn(command);
  const seeks = (c) => {
    const call = commandCall(c);
    return /^(?:[ef]?grep|rg|g?awk|sed)$/.test(call?.name ?? "") && call.args.some((a) => /\bid=\\?"[\w-]+\\?"/.test(a) && !a.includes("{#"));
  };
  return all.some(seeks) && all.some((c) => [...c.assigns, ...c.words].some((w) => w.raw.includes("docs/grammar/")));
}

/**
 * Whether a Bash command runs `npm test` or `grammar-rows -- … --check` and then, past a `;` or a pipe that drops its
 * exit code, more commands. A lone check piped into `tail`, or the last command of a loop or an `if`, is not that.
 */
function runsOnPastCheck(command) {
  const isCheck = (c) => {
    const run = npmCall(c);
    return run?.short || (run?.script === "grammar-rows" && run.args.includes("--check"));
  };
  /** Whether commands run on past `c`, `dropped` when a pipe has dropped its exit code; `outer` answers for what follows the whole text. */
  const runsOn = (commands, c, outer, dropped) => {
    const { stages, next } = after(commands, c);
    const lost = dropped || stages.length > 0;
    if (next[0]?.op === ";" || (lost && next.some((d) => d.op === ";" || d.op === "&&"))) return true;
    if (next.length > 0 && !lost) return false;
    const block = c.blocks.at(-1);
    return block ? ["(", "{"].includes(block.keyword) && runsOn(commands, block, outer, lost) : outer(lost);
  };
  const found = ({ commands }, outer) =>
    commands.some((c) => {
      const past = (dropped) => runsOn(commands, c, outer, dropped);
      return (isCheck(c) && past(false)) || c.subs.some((s) => !s.prose && found(s.reading, past)) || (c.handed !== null && found(c.handed, past));
    });
  return commandsIn(command).length > 0 && found(readCommand(command), () => false);
}

/** An import of a module of the runner's package past its `exports`. */
const RUNNER_INNER_IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*(["'])(?:\.\.?\/)+\.runner\/node_modules\/story-runner\/src\/(?!exports\/)[^"'\n]+\1/;

/** The flags with which `npm run verify` is no full run. */
const NOT_FULL_VERIFY = /^--(?:changed|since|baseline|fast|last|wait|help)(?:=|$)|^-h$/;

/** Whether a command starts a full `verify`, `npm run build` or a full `npm test`. */
function startsFullRun(c) {
  const run = npmRun(c);
  if (run?.script === "verify") return !run.args.some((a) => NOT_FULL_VERIFY.test(a));
  return run?.script === "build" || (run?.script === "test" && run.args.every((a) => a.startsWith("-")));
}

/** Whether a Bash command sends a full run to a file with `>` and then has `echo` add its `$?` to the same file. */
const echoesExitToLog = (command) => {
  const all = commandsIn(command);
  const writes = (c, op) => c.redirects.filter((r) => r.op === op).map((r) => r.target?.text);
  return all.some((c, i) => {
    const logs = startsFullRun(c) ? writes(c, ">") : [];
    return all.slice(i + 1).some((d) => commandCall(d)?.name === "echo" && d.words.some((w) => w.text.includes("$?")) && writes(d, ">>").some((file) => logs.includes(file)));
  });
};

/** Whether a Bash command sets `TEST_SHARDS` to 1, 2 or 3 for a full `verify`, `npm run build` or a full `npm test`. */
const cutsFullRunShards = (command) =>
  commandsIn(command).some((c) => [...c.assigns, ...c.words].some((w) => /^TEST_SHARDS=["']?[1-3]["']?$/.test(w.raw)) && startsFullRun(c));

/** Whether a Bash command starts `verify -- --baseline` with `BUILD_JOBS_AT_ONCE` set and the cap of a heavy run left as it is. */
const slowsBaseline = (command) =>
  commandsIn(command).some((c) => {
    const run = npmCall(c);
    const sets = (name) => [...c.assigns, ...c.words].some((w) => w.raw.startsWith(`${name}=`));
    return run?.script === "verify" && run.args.includes("--baseline") && sets("BUILD_JOBS_AT_ONCE") && !sets("HEAVY_RUN_TIMEOUT_MS");
  });

/** Whether a Bash command defines a function with `name() {` whose name is `g` and at most two letters more. */
const definesGitAlias = (command) => commandsIn(command).some((c) => c.keyword === "function" && /^g[a-z]{0,2}\s*\(\)/.test(c.raw));

/** The `engine-diff` runs of a Bash command: the oracle's (`--forms`) when `forms`, else every other. */
const runsEngineDiff = (command, forms) =>
  commandsIn(command).some((c) => {
    const run = npmCall(c);
    return run?.script === "engine-diff" && run.args.some((a) => /^--forms(?:=|$)/.test(a)) === forms;
  });

/** The `engine-diff` warning's text, `timeout` being the Bash timeout it names and `wait` how to wait for a run that moved to the background. */
const engineDiffText = (timeout, wait) =>
  "engine-diff: `npm run engine-diff -- --diff` needs no save first: it finds the record of its base commit (in a unit worktree its fork; " +
  "the checkout's record, the parent checkout's, or the clone's store) or computes it once, and its last line names the base and where its " +
  "record came from. Run `--save` only before a second engine edit, so the next diff shows that edit alone. For the check, run " +
  `\`npm run verify -- --changed\`, then \`npm run engine-diff -- --diff\` in the foreground in its own call (Bash timeout ${timeout}), ` +
  `never in the background with a wait loop; when the call moves to the background, run ${wait}. ` +
  "A phase owner runs it once, after its last cluster and before the full `verify`, " +
  "since it compares the whole story with the fork; run one earlier only when the next cluster builds on the engine change being right. " +
  "When you also want `npm run sweep -- --diff`, start it first, in its own call with " +
  "`run_in_background`, since it takes about 4 minutes and no heavy slot, and collect it with `npm run sweep -- --wait` in the foreground.";

/** The warnings, in the shape that the runner's own have (`WARNINGS` in the hook). */
export const WARNINGS = [
  {
    id: "check-then-verify",
    command: runsOnPastCheck,
    text:
      "check-then-verify: a `;` or a pipe after `npm test` or `grammar-rows -- --check` drops its exit code, so the next check runs though this one " +
      "failed: join it to the next check with `&&`, redirect it (`> tmp/scratch/check.log 2>&1`) rather than pipe it, and read the log when the " +
      "next check does not start. Put `echo \"exit $?\"` right after the last check, before any `tail`, since a trailing command makes a stopped chain " +
      "end with code 0, and read a failed row check's log from its top, where the findings are. " +
      "A subagent other than the phase owner sends two long checks as two calls.",
  },
  {
    id: "function-alias",
    command: definesGitAlias,
    text:
      "function-alias: `g` and many names of two or three letters that start with it (`gg`, `gst`) are git aliases in this zsh, so `g() {…}` stops at a " +
      "parse error (*defining function based on alias*) and nothing of the command runs: write `function show_lines {…}`, with a longer name.",
  },
  {
    id: "start-baseline",
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        return run?.script === "verify" && run.args.includes("--baseline") && run.args.includes("--snapshot");
      }),
    text:
      "start-baseline: the baseline builds a snapshot, so work on while it builds: edit, commit, and run scripts, " +
      "`npm run typecheck`, `npm test -- FILE` and timings that compare user CPU in pairs (hold back a comparison of wall time). " +
      "Run `npm run verify -- --wait` only when the next call is a scoped check, `engine-diff -- --diff` or the full `verify`.",
  },
  {
    id: "measured-baseline",
    command: slowsBaseline,
    text:
      "measured-baseline: with few jobs at once a baseline, which uses no cache, can pass the 15 minute cap of a heavy run, and then the phase has no " +
      "baseline: raise `HEAVY_RUN_TIMEOUT_MS`, or measure in a run of its own. With no baseline, still run each cluster's " +
      "`npm run verify -- --changed`: every error then counts as new.",
  },
  {
    id: "runner-exports",
    writes: (text, edits) => RUNNER_INNER_IMPORT.test(text) && edits.some((path) => /\.(?:[cm]?[jt]s|vue)$/.test(path)),
    text:
      "runner-exports: code imports the queue runner's modules only from `.runner/node_modules/story-runner/src/exports/` (docs/meta/code-layout.md#runner-edge): " +
      "never edit that folder, which is an installed package: a name missing there is added in the runner's own repository. " +
      "Run `npx --no-install tsx scripts/lint-runner-edge.ts` before the commit: `lint runner edge` fails the full `verify` otherwise.",
  },
  {
    id: "realize",
    applies: (path) => /^src\/interpret\/(?:read|translate)[^/]*\.ts$/.test(path) || path.startsWith("src/grammar/joins/"),
    text:
      "realize: this file reaches the reader or the solver, so the realizer under `src/realize/` may need the same change; " +
      "`npm run round-trip` shows a reading it no longer realizes (docs/meta/realizer.md).",
  },
  {
    id: "npm-test-file",
    applies: (path) => /\.test\.(?:ts|mjs)$/.test(path),
    text:
      "npm-test-file: run one test file as `timeout 90 npm test -- FILE`, since a test file runs in seconds, and several files as " +
      "`timeout 300 npm test -- --test-timeout=20000 FILE…`, so a hung test fails and names itself in the one run (a named run stops a test at " +
      "60 s by default; `--test-timeout=0` turns that off); a hang in a file's top-level `await` can outlast " +
      "`--test-timeout`, so keep the `timeout 300`. A run that reaches the limit, or that Bash moves to the background, is hung, " +
      "most often on a loop in a fake you just wrote: kill it, rerun it with `--test-timeout=20000`, and " +
      "never wait for it or poll its output file. Give a stress run (more seeds or longer sequences than the test keeps) a `timeout` of about three " +
      "times what the last run's pace predicts, and have it print each seed as it starts. `npm test` and `npm run build` end with a failure footer (`file:line`, the fix, the rule's anchor): " +
      "read it instead of rerunning. Name an epic or story in a fixture with a made-up name (`my-epic.md`): the cite-backlog lint and " +
      "`epic-folders.test.ts` reject a real one. To rename across files, list the files with `git grep -l` and leave out tool-written JSON " +
      "(`scripts/lib/*.json`).",
  },
  {
    id: "test-doc-reads",
    applies: (path) => /^(?:src|scripts)\/.*\.test\.ts$/.test(path),
    text:
      "test-doc-reads: before the commit, run `npm run test-doc-reads -- --write FILE…` on each test file you edited, and commit the record " +
      "(`scripts/lib/test-doc-reads.json`) with it: `verify -- --since` fails on a changed test with no current record, in other stories' branches too. " +
      "For more than about 100 test files, add `--jobs 8` (the default is 3) when the machine has the cores and the memory, and run it in the background.",
  },
  {
    id: "test-lints",
    applies: (path) => /^src\/.*\.test\.ts$/.test(path),
    text:
      "test-lints: before the next verify, run `npm run -s lint:form-literals && npm run -s lint:ageben-marks` (about 10 s): a full `verify` " +
      "reports them only after all its tests. In a pattern, write each Ageben word out, not its letters.",
  },
  {
    id: "unwalked-fixture",
    applies: (path) => /^src\/(?!(?:interpret|spec|agent\/permissions)\/fixtures\/)(?:.*\/)?fixtures\/.*\.txt$/.test(path),
    text:
      "unwalked-fixture: `retie-docs` respells Ageben in text fixtures only under `src/interpret/fixtures/`, `src/spec/fixtures/` and `src/agent/permissions/fixtures/`. Put Ageben " +
      "cases in the test file as string literals, which it does respell; a fixture with no Ageben may stay.",
  },
  {
    id: "shared-fixture",
    applies: (path) => /^src\/(?:.*\/)?fixtures\//.test(path),
    text:
      "shared-fixture: other tests may read this file and pin its ids, counts or lines. List them with `git grep -l 'FILE NAME' -- '*.test.ts'` and run " +
      "them all before the commit. `verify -- --changed` selects the recorded ones, but only while the edit is uncommitted.",
  },
  {
    id: "action-rules",
    applies: (path) => /^src\/interpret\/fixtures\/actions-[^/]*\.txt$/.test(path),
    text:
      "action-rules: rules work group by group, in the order in which the first part of their label (`place`, `gone`) first comes up in the file, " +
      "and by line only within a group. So moving a rule's line past another group's rules changes nothing: to run it later, give it a first part of " +
      "its own (`lying.rule-at-room`) and put it where it should run.",
  },
  {
    id: "grammar-markdown",
    applies: grammarMarkdown,
    text:
      "grammar-markdown: the build checks Markdown under `docs/grammar/`, and the scoped verify runs that check. Write `*a* / *b*`, not `*a*/*b*`; " +
      "in bold text put forms in backticks only. Outside a fenced block, write a foreign-word fence as `<code>d&lt;kimchi&gt;</code>`, never with a raw " +
      "`<` in backticks, and pick no HTML tag name (such as `code`) as the example word. Run `node scripts/lint-md-balance.mjs` (about 3 s) beside " +
      "`lint:ageben` before the scoped verify. After writing or rewording prose there, run `npm run -s grammar-rows -- --prose <pages>` before the " +
      "scoped verify, and fix each page whose line does not say `0 with no verdict` and each noise entry it lists; a new sentence with *always*, " +
      "*never*, *only*, *every* or *no* on a *(judged)* page needs a verdict or a rewording. Before the scoped verify, and before you commit (a " +
      "scoped verify checks only uncommitted pages), run the whole `npm run -s lint:ageben` (about 4 s; it prints learning-order hits, which are " +
      "forms used before the page teaches them; a run on named pages skips the core-vocabulary and drill-coverage checks), after a new table " +
      "`npm run -s lint:table-sources` and, when you touched an agent summary, `npm run -s lint:agent-summaries`. " +
      "When verify fails on `grammar rows`, grep `tmp/logs/verify-last.log` with `-A5` for `no verdict on a judged page`.",
  },
  {
    id: "grammar-row-edit",
    applies: (path) => /^src\/grammar\/.*(?<!\.test)\.ts$/.test(path),
    text:
      "grammar-row-edit: before the next verify, scoped or full, when you meant the row change, run `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` " +
      "(read the golden's diff) and `npm run grammar-rows -- --render --write` (in a unit worktree leave this one to the merge). When it prints a " +
      "`confirm (N):` line, read those sections, then run that line. To read a row's fields, run `npm run -s grammar-rows -- --show ID…`, which clips its long " +
      "cites, not `grep` or `sed` over `src/grammar/`. After each row edit, an edit of a row's note or a fix after a failed verify included, start " +
      "the next verify as `npm run -s grammar-rows -- --check --render --prose > tmp/scratch/grammar-rows.log && npm run -s page-readers && npm run -s grammar-exceptions -- --check && npm run -s verify -- --changed`, or with " +
      "the full `npm run -s verify` in its place when the last cluster takes no scoped one. When the edit changed a summary's sentence, join `npm run -s lint:agent-summaries` (about 5 s) in front " +
      "of that line, again after each later edit. In a unit worktree, where stale blocks and " +
      "claims no reader has compared are expected, pass `npm run -s grammar-rows -- --check --prose --uncompared-ok > tmp/scratch/grammar-rows.log` before each " +
      "scoped check instead, in a call of its own. The first three take seconds and fail on a cite with no teaching witness, a " +
      "stale stamp, a sentence with no verdict, a stale read-by block or a stale exceptions page, so read the log when the verify does not start; never pipe them, which hides the exit code. " +
      "Find the log's reasons with `grep -nE -A5 '[1-9][0-9]* finding|no verdict on a judged' tmp/scratch/grammar-rows.log`. A sentence with no verdict that only " +
      "gives a reason or an example takes a `prose.noise` entry, not a row's cite: on a claimed page a rule sentence that a row cites needs a claim too. " +
      "When that log lists claims or word groups to compare, start their reader and stamp them before any verify: a scoped check fails on them too, after all its tests. " +
      "An edit that adds or removes an `exceptionTo`, an `exceptions`, an `except` or an `unlessEnding` makes `docs/meta/grammar-exceptions.md` stale: " +
      "`npm run -s grammar-exceptions -- --write` and a commit fix it. " +
      "A claim added or changed makes read-by blocks stale too: `npm run -s page-readers -- --write` and a commit fix them (in a unit worktree leave that to the merge). " +
      "When the edit only adds cites or verdicts, refresh the generated views in one Bash call joined with `&&`, not one a turn: the golden update, " +
      "`npm run -s grammar-rows -- --render --write` and that `--write` (in a unit worktree the golden alone), " +
      "each followed by its own commit, and at the end of that call check that the golden differs only in `cite` and the pages only in generated comments. " +
      "When a row id goes or is renamed, grep the old id over `src scripts data docs/meta docs/grammar` after the edits (`agent-rulings.tsv` and " +
      "`design-decisions.md` name ids too), and read the hits before you start a verify. After a new file under `src/grammar/`, a removed row, a change to what " +
      "the row check refuses (`check.ts`, `cites.ts`), or a script that rewrites quotes in many rows, run `npm test -- src/lint/grammar-literals.test.ts " +
      "src/grammar/render-reserved.test.ts src/grammar/teaching.test.ts scripts/lib/grammar-rows-impact.test.ts` (seconds) before the full `verify`: the last two hold fixtures that quote rows. After you add or change a `same` or `differ` pair of a row, " +
      "write one side of each pair to a file, one a line, and run `npm run -s solver-laws -- --law same differ --sentences FILE` (about 30 s; no build " +
      "job runs the laws) before the commit: fix a new break, or mark it in `KNOWN_BREAKS` (`src/solver-laws/lists.ts`) with the story that fixes it.",
  },
  {
    id: "claims-brief",
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        const has = (flag) => run.args.some((a) => a === flag || a.startsWith(`${flag}=`));
        return run?.script === "grammar-rows" && has("--claims") && has("--brief");
      }),
    text:
      "claims-brief: before you start the reader of this brief, try its sections alone until both pass: `npm run claims -- --only PAGE#ID…`, then " +
      "the same with `--solver` (seconds, where a whole run takes minutes). Write the brief again when a claim changed: a claim you change after the " +
      "reader compared it goes to a reader again. Launch the reader as an `Explore` call with a `model` and `effort: low`, since a launch without " +
      "them is refused. Two rounds at most, then settle what is left by `docs/meta/grammar-tables.md#claims-stamps`. Once the claims and the engine " +
      "code are final, run `npm run claims` and `npm run claims -- --solver` whole once, each to a log and in the background beside the next work, " +
      "and read both logs before the full `verify`.",
  },
  {
    id: "claims-typecheck",
    command: (command) => {
      const all = commandsIn(command);
      const runs = all.map(npmCall);
      const probes = all.some((c) => {
        const call = commandCall(c);
        return call?.name === "node" && /(?:^|\/)scripts\/reading\.mjs$/.test(call.args[0] ?? "") && call.args[1] === "probe";
      });
      return runs.some((r) => r?.script === "typecheck") && (probes || runs.some((r) => r?.script === "claims" && r.args.some((a) => /^--only(?:=|$)/.test(a))));
    },
    text:
      "claims-typecheck: while the claims still change, run `npm run claims -- --only PAGE#ID…` alone each round: it names a group or a fill that " +
      "does not exist, in seconds, where a type check can take 40 s. `node scripts/reading.mjs probe FILE` runs without the type check and answers in seconds too, " +
      "so run it alone each round. `npm run -s claims -- --words '{\"group\":\"plan\"}'` prints the words that a group or a slot picks, so look there, not in `data/lexicon-overlays.csv`. Run `npm run -s typecheck` once, before the cluster's commit.",
  },
  {
    id: "claims-whole",
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        return run?.script === "claims" && !run.args.some((a) => /^--(?:only|words|every-word|help)(?:=|$)|^-h$/.test(a));
      }),
    text:
      "claims-whole: while the claims still change, try the sections you changed with `npm run claims -- --only PAGE#ID…`, then the same with " +
      "`--solver` (seconds, where a whole run takes minutes). Run both whole once the claims and the engine code are final, each to a log in a call " +
      "of its own with `run_in_background`, beside the tests, docs and lints, and read both logs before the full `verify`.",
  },
  {
    id: "grammar-sets",
    applies: (path) => path === "src/closed-roots.ts",
    text:
      "grammar-sets: `src/grammar/sets.generated.ts` is written from `src/closed-roots.ts`: after the edit, before the scoped check, run " +
      "`npm run grammar-sets -- --write` and `npm test -- scripts/grammar-sets.test.ts`, a test the scoped check does not select.",
  },
  {
    id: "site-probe",
    applies: (path) => /^docs\/grammar\/\.vitepress\/.*(?<!\.test)\.(?:vue|ts)$/.test(path),
    text:
      "site-probe: to check the site in a browser, write a script in `tmp/scratch/` that imports `from \"playwright\"` (a dev dependency), and start " +
      "each server as `node node_modules/.bin/vitepress preview docs/grammar --port N` (`dev` for the dev site), not through `npx`, so the pid you " +
      "save is the server's. Every URL starts with `/grammar/`, and the built site is in `dist/grammar`. After every build, stop the preview server " +
      "and start it again, and read its log before you probe: an old one returns 404 for the new assets. A page takes no input until its scripts " +
      "have started: repeat the first input until the page reacts, not after a fixed sleep. Pass `page.evaluate` a string when its code names a " +
      "function (`tsx` adds a helper the page lacks), and scope locators to the component, since the site's header has a *Search* button too. Load " +
      "the page on the dev server once before you measure, since Vite reloads it when it finds new dependencies.",
  },
  {
    id: "forward-links",
    applies: (path) => /^docs\/grammar\/(?:beginner|intermediate|advanced)\//.test(path),
    text:
      "forward-links: after adding or moving a link on a stage page, run `npm run -s lint:forward-links` before the scoped verify; to check one link " +
      "before you write it, add `--from PAGE[#ID] --to PAGE[#ID]`.",
  },
  {
    id: "ageben-forms",
    applies: (path) => path.startsWith("docs/grammar/") || /^data\/lexicon-[^/]*\.csv$/.test(path),
    text:
      "ageben-forms: each `node scripts/find.mjs` run parses every doc example, so put more than a few queries in one `--batch` file and never loop " +
      "over `find.mjs` in the shell. Check that forms parse with one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`; use " +
      "`--llm-prompt` only to work out what a sentence means.",
  },
  {
    id: "parser-with-grammar",
    applies: (path) => path.startsWith("src/parse/") || path.startsWith("src/forms/word"),
    text:
      "parser-with-grammar: a parser change lands with the grammar-doc edit that teaches it, plus `docs/meta/unassigned-reserved.md` for a newly " +
      "rejected spelling and `docs/meta/design-decisions.md` when it has a reason beyond *no reading yet*. A new construction's grammar row states " +
      "its classification key (`docs/meta/interpreter.md`, classification table). Before the cluster's first scoped check, run " +
      "`npm run -s unassigned-rows -- --write` (a phase owner only: a leaf runs no `--write`), then " +
      "`npm test -- src/parse/construction-registry.test.ts src/interpret/predicate-fns.test.ts src/grammar/word-shapes.test.ts`: they show in " +
      "seconds what the scoped check would fail on after minutes. After a change to what the parser refuses or accepts, also run the claims " +
      "whole, not only with `--only`: `npm run claims > tmp/scratch/claims-parser.txt 2>&1` (about 2 minutes) in a call of its own with `run_in_background`, " +
      "started before the next cluster's work, its log read before that check, and `npm run claims -- --solver` whole in the background too, read before the full `verify`.",
  },
  {
    id: "browser-entries",
    applies: (path) => path.startsWith("src/parse/") || path.startsWith("src/forms/") || path.startsWith("src/interpret/"),
    text:
      "browser-entries: the site bundles `src/parse/browser.ts`, `src/interpret/browser.ts` and the other browser entries: nothing they reach may " +
      "import `node:*` or `src/repo-paths.ts`, so data comes in through the tables, never a `load*()` helper (`docs/meta/code-layout.md#browser-entries`).",
  },
  {
    id: "reading-probe",
    applies: (path) => path.startsWith("src/interpret/"),
    command: (command) =>
      commandsIn(command).some((c) => {
        const call = commandCall(c);
        return call?.name === "node" && call.args[0] === "scripts/reading.mjs" && call.args[1] === "probe";
      }),
    text:
      "reading-probe: probe in batches: write every sentence you test into one `node scripts/reading.mjs probe` file (cases separated by `---`), run " +
      "it once, and re-probe only what surprised you. Never add `--program` to a batch; use it on one case (`--case N`, `--terms a,b`). " +
      "Before you write a fix, print the failing sentence's reading (`node scripts/reading.mjs 'TEXT'`) and its program lines " +
      "(`probe --case N --program FILE`), to see which code writes it; run `engine-diff` only once the probe answers right. " +
      "For people use `zazozon`, `zalazun` and `zahelan`: a word the lexicon does not list is left unread, a word on **-r** resumes an earlier one, " +
      "and a common noun on **-l** is a new one at each mention. A question's *we* is the log's only when it is asked as a turn: in a test, " +
      "`readQuestion(log, text, tables, { speaker })` with `asker: { turn: N }`. A probe question has no turn, so its *we* gives `unknown`, " +
      "which shows nothing.",
  },
  {
    id: "realizer-tables",
    applies: (path) => path.startsWith("src/realize/") || path.startsWith("src/parse/gloss-leaf"),
    text:
      "realizer-tables: the realizer tables (`*.generated.ts`) come from `npm run realizer-tables -- --write`, never by hand: run it after you add, " +
      "move or remove a realizer or leaf entry, and never stage its output. A file in `src/realize/` other than `meaning.ts` imports only what " +
      "`REALIZE_IMPORTS` in `src/realize/meaning.test.ts` names: for a rule it may not import, keep a small copy in `src/realize/` and a test " +
      "that holds the two equal (`docs/meta/realizer.md`). A new entry in that list is a *Weaker checks* decision.",
  },
  {
    id: "pinned-lines",
    applies: (path) => /^src\/(?:parse\/|realize\/|interpret\/(?:read[^/]*|equal|normalize)\.ts$)/.test(path) && !/\.(?:test|generated)\.ts$/.test(path),
    text:
      "pinned-lines: a change to how a line is grouped or read, or to the order it is written in, can fail `round-trip.test.ts`, the wizard's `pack.test.ts` and " +
      "`stored-hashes.test.ts`. `verify -- --changed` runs all three, except while the run's unit worktrees exist, when the phase's full verify does. " +
      "When the round trip fails, or the change adds a page example, `npm run round-trip -- --check` names each trip in its log; run `--lower` " +
      "only when the ok list grew. When the wizard pack's glosses are stale, `npm run wizard-pack -- --write` rewrites them. When " +
      "`stored-hashes.test.ts` says that the canonical form changed, and your change meant that, raise `HASH_VERSION` and run `npm run pack-hashes -- --write`. After an edit " +
      "under `src/parse/`, run `npm test -- src/interpret/translate*.test.ts src/interpret/read*.test.ts` (about 20 s, the globs unquoted) " +
      "before the cluster's first scoped verify: the solver's tests pin what the parser gives it.",
  },
  {
    id: "interpret-tests",
    applies: (path) => /^src\/(?:interpret|truth-check)\/.*(?<!\.test)\.ts$/.test(path),
    text:
      "interpret-tests: before the cluster's first scoped verify, run `npm test -- src/interpret/translate*.test.ts src/interpret/read*.test.ts " +
      "src/interpret/solve-fns.test.ts src/interpret/word-test.test.ts src/interpret/accounting.test.ts src/interpret/coverage.test.ts src/argument/*.test.ts` (about 25 s) and the test file beside each other file you changed. " +
      "The argument map reads the solver's answers, and the scoped check selects only `ending.test.ts` of its tests. " +
      "After a change to what the solver writes or reports left out, run `npm run word-test -- --jobs 4` (about 30 s and 4.5 GB, so in a call of its own) before " +
      "each `verify -- --since`, which runs the same job at its end: `word-test.test.ts` can pass where it fails. Before " +
      "each commit, `npm run -s lint:inventory-sides` (about 10 s). A new translation-table row also raises " +
      "`TABLE_ROWS` in `solve-fns.test.ts`, and a new `fn` joins `SOLVE_FNS`. `src/truth-check/` reaches the solver only through `ask.ts`, " +
      "and it reaches `src/grammar/check.ts`: neither that file nor anything it imports may import a `solve*` or `translate*` file of `src/interpret/`; " +
      "`truth-check.test.ts` fails on one. The scoped check runs that test for an edit of `src/interpret/` or `src/grammar/`, so run it yourself after an edit of `src/truth-check/` alone. " +
      "Run `npm run truth-check -- --rows ID…` in a call of its own, since its four processes hold about 4 GB, and never pass it `--full`: that is another story's job. " +
      "`--rows` asks no pairs, so after a change to the solver or to a row's `truth` run `npm run truth-check -- --pairs-of ID…` too (about 40 s a row): it shows what the change does to sentences built from two rules.",
  },
  {
    id: "solver-long-checks",
    // The first test run on the solver's files, not a long check itself: this text arrives with that call's result.
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        return run?.short && run.args.some((a) => /^src\/(?:interpret|solver-laws|truth-check)\//.test(a));
      }),
    text:
      "solver-long-checks: the solver's long checks run at once in the background, never one after another in the foreground. While the engine code or " +
      "the claims still change, try only the claims a round changed, with `npm run claims -- --solver --only PAGE#ID…`. Before a cluster's " +
      "commit, run `npm run word-test -- --jobs 4` (about 30 s and 4.5 GB, so in a call of its own) and those `--only` claims on the sections it touched. " +
      "Only once both are clean and the engine code is final, start `npm run sweep -- --diff > tmp/scratch/sweep-diff.txt 2>&1` and `npm run claims -- --solver > tmp/scratch/claims.txt 2>&1`, " +
      "each in its own call with `run_in_background`, and go on with the tests, records and commit: neither takes a heavy slot. When the story runs the full laws or the " +
      "full truth check, start both once the tests pass too, in one background call " +
      "(`npm run solver-laws -- --jobs 9 > tmp/scratch/laws.txt 2>&1; npm run truth-check > tmp/scratch/truth.txt 2>&1`), and write the records " +
      "meanwhile. While a later cluster or phase will still change the solver, run neither whole: only `truth-check -- --rows ID…` and " +
      "`solver-laws -- --sentences FILE` on what the change touches, with a line in the handoff (`docs/meta/truth-check.md#truth-run`). Read the claims, the laws and the truth check before the full `verify`, each by the summary line in its own log, since a " +
      "completion notice gives the exit code of the call's last command alone, and an `echo` or `tail` after a failed check makes that 0. " +
      "Collect the sweep with `npm run sweep -- --wait` before " +
      "the phase ends. In a phase after the story's first, add `--base HEAD` to the sweep and start it before the cluster's commit: the diff " +
      "against the fork from main is the landing's.",
  },
  {
    id: "law-exceptions",
    applies: (path) => path === "src/solver-laws/lists.ts",
    text:
      "law-exceptions: copy an exception's quote as whole sentences from the page's source, links as written there, ending where the page's sentence ends (in a colon only when the sentence itself does, as before an example), " +
      "then run `npm test -- src/solver-laws/laws.test.ts`. A new quote makes its page's read-by block stale: run " +
      "`npm run -s page-readers -- --write` again, even if it ran before, and commit the pages before the full `verify` (in a unit worktree, leave it to the merge).",
  },
  {
    id: "cli-entry",
    applies: (path) => /^scripts\/[^/]+\.(?:ts|mjs)$/.test(path) && !/\.test\.(?:ts|mjs)$/.test(path),
    text:
      "cli-entry: before the commit, run `npm run -s lint:cli-entries` (1 s): a script that does work before its `defineCli` parse " +
      "passes its own tests and fails the full `verify`.",
  },
  {
    id: "full-check-passes",
    applies: (path) => path === "scripts/full-check.ts",
    text:
      "full-check-passes: a new check in `CHECKS` also needs its name, with `null`, in `scripts/lib/full-check-passes.json`, in the order of `CHECKS`: " +
      "run `npm test -- scripts/lib/full-check-run.test.ts` (under a second) before the full `verify`, which fails without the entry.",
  },
  {
    id: "test-shards",
    applies: (path) => path === "scripts/lib/test-shards.ts" || path === "scripts/test.mjs",
    text:
      "test-shards: after changing how the packer weighs or splits files, run `npm run -s test-times` (with `--dir` in a worktree) and compare its " +
      "`predicted seconds per shard` with the last full run's `npm run -s test-times -- --shards` wall seconds before any full run.",
  },
  {
    id: "fewer-shards",
    command: cutsFullRunShards,
    text:
      "fewer-shards: fewer shards put more test files under the same 2 GB heap cap, and a shard runs out of heap: keep the default `TEST_SHARDS` " +
      "for a full run, and wait for memory to free instead.",
  },
  {
    id: "exit-line",
    command: echoesExitToLog,
    text:
      "exit-line: a job the memory guard stops can lose the exit line you add to its log, so do not wait for that line. End the command with the " +
      "check itself, so that its completion notice carries the exit code, and act on that notice; a wait loop also stops at `mem-guard: stopped`.",
  },
  {
    id: "read-records-only",
    // Before the check itself, about 20 minutes long: this text arrives with a call's result.
    applies: (path) => /^scripts\/(?:lib\/(?:test-cache|test-imports|doc-reads|full-check-records)|test-doc-reads)\.ts$/.test(path),
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmRun(c);
        return run?.script === "full-check" && run.args.some((a) => /^(?:--help(?:=|$)|-h$)/.test(a));
      }),
    text:
      "read-records-only: an item of the Definition of Done that asks what `read-records` says of one test is met by " +
      "`npm run full-check -- --check read-records --only TEST`, in seconds, also when the item gives the command without `--only`. " +
      "The whole check takes about 20 minutes, and the refill of its epic runs it.",
  },
  {
    id: "backlog-data",
    applies: (path) => /^docs\/backlog\/(?:stories|epics)\/.*\.md$/.test(path),
    text:
      "backlog-data: after you edit an epic's or a story's text, run `npm test -- scripts/backlog-data.test.ts` (seconds) before a scoped " +
      "verify: it checks the shape of the decisions and each citation of one, and `verify -- --changed --lints` does not run it.",
  },
  {
    id: "data-files",
    applies: (path) => path.startsWith("data/"),
    text:
      "data-files: the scoped verify runs no test for a changed `data/` file in a unit worktree, so find the tests that read it " +
      "(`grep -rl --include='*.test.ts' '<file name>' src scripts`) and run them with `npm test -- <files>`. JSON in `data/`: load and save it, " +
      "never splice lines, then run `npm run format-json`.",
  },
  {
    id: "english-helper-recall",
    applies: (path) => path.startsWith("src/english-helper/") || path.startsWith("scripts/english-helper-"),
    runs: (name) => name === "english-helper-recall",
    text:
      "english-helper-recall: the report holds nothing to a baseline and fails nothing (about a minute), so read it only to improve the word leads. " +
      "What must hold is in `npm test`: `src/english-helper/coverage.test.ts` fails when a checkpoint answer uses a word the prompt's reference never " +
      "shows, and its message says where to show it. After a change to the prompt or the speller, `npm run english-helper-eval` measures it with a " +
      "model; it is paid, so run it when your prompt or the user says so.",
  },
  {
    id: "page-readers",
    runs: (name) => name === "page-readers",
    text:
      "page-readers: `--write` exits 1 on a problem it cannot write, such as a new file that names a grammar path and is not on `WHOLE_SITE` in " +
      "`scripts/page-readers.ts`, and `verify` then fails on it too. Before any verify, scoped or full, chain the quick checks with `&&` and no pipe, since a " +
      "pipe or a `;` hides the exit code: `npm run -s page-readers -- --write && npm run -s lint:fallbacks && npm run -s lint:meta-docs -- <changed files> " +
      "&& npm run -s verify -- --changed` (in a unit worktree leave `page-readers -- --write` to the merge).",
  },
  {
    id: "grammar-anchor",
    command: seeksGrammarId,
    text:
      "grammar-anchor: most headings under `docs/grammar/` carry their anchor as `{#id}`, not `<a id>`, so a search for `id=\"…\"` misses them: " +
      "`npm run -s outline -- --prose PAGE#ID…` finds either and prints each section named, several in one call.",
  },
  {
    id: "round-trip",
    runs: (name) => name === "round-trip",
    text: "round-trip: `npm run round-trip` names its saved log on its last line: grep that log, and never rerun it with no edit to see another part of its output.",
  },
  {
    id: "sweep",
    runs: (name) => name === "sweep" || name === "class-row",
    text:
      "sweep: for the solver, use `npm run sweep` and `npm run class-row`, not one-off scripts. `npm run sweep -- --diff` needs no save first: " +
      "it compares against the fork from main (or `--base REF`), whose counts come from the clone's shared store or are computed once on a miss. " +
      "Read a diff's output from a file, and never cut it with `tail`: no log keeps the diff.",
  },
  {
    id: "retie-forms",
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        return run?.script === "retie-docs" && run.args.some((a) => /^--forms(?:=|$)/.test(a));
      }),
    text:
      "retie-forms: before a whole `npm test` on the retied tree, read the retie's last lines for a step that `failed`, and run one test file that " +
      "loads the tables (`timeout 90 npm test -- src/interpret/translate.test.ts`): when most of its tests fail on one error, fix that first. " +
      "A script that runs the retie keeps its exit code (no `|| true`).",
  },
  {
    id: "engine-diff-forms",
    command: (command) => runsEngineDiff(command, true),
    text:
      "engine-diff-forms: `npm run engine-diff -- --forms` takes minutes and reads the working tree: while other work is left that edits nothing in " +
      "that tree (a retie in another worktree, reading, drafts under `tmp/scratch/`), run it with `run_in_background`, started before that work. " +
      "Calls sent in one message return together, when the slowest ends, so a foreground run hides the results of the calls beside it. " +
      `Before your turn ends, once no other work is left, wait for it in one foreground call with a 600000 ms Bash timeout: \`${WAIT_LOOP}\`, ` +
      "FILE being the task's output file.",
    leafText:
      "engine-diff-forms: run `npm run engine-diff -- --forms` in the foreground, alone in its message (Bash timeout 175000 ms). When the call moves " +
      `to the background, wait in calls of at most 170 s: \`timeout 170 bash -c '…'\` around \`${WAIT_LOOP}\`, FILE being the task's output file.`,
  },
  {
    id: "engine-diff",
    command: (command) => runsEngineDiff(command, false),
    text: engineDiffText("600000 ms, since a base it computes adds a few minutes", "`npm run engine-diff -- --wait` in the foreground"),
    // A longer turn outlives a leaf's 5-minute prompt cache.
    leafText: engineDiffText("175000 ms", "`timeout 170 npm run engine-diff -- --wait`, again until it prints the run's line"),
  },
];
