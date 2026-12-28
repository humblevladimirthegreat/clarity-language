#!/usr/bin/env node
/**
 * PreToolUse hook on Edit, Write, MultiEdit and Bash: procedure sections at edit time (docs/meta/procedures/queues.md,
 * the edit-time hook). Wired in .claude/settings.json. With no plan to name a session's paths in advance, it delivers
 * each procedure section tagged for what the session edits or runs, the first time it does, once per session:
 *
 * - an edit of a repo path that a tagged page's `edits` glob matches (a Bash call that writes a path, `bashEdits`,
 *   edits it too), or a Bash call that runs (`npm run NAME`) a
 *   script a tag's `runs` names, gets those sections (`matchSections` of runner/src/lib/procedure-sections.ts, the tag
 *   matching the briefs used);
 * - an edit of a path, or a Bash call that runs a script, that a warning is for gets that warning once (`WARNINGS`):
 *   `store` for the store's schemas, `realize` for the reader or the solver, and the rules that once went into a
 *   unit's brief (how to run one test file, the grammar-page checks, the realizer tables, `engine-diff`, `sweep` …);
 *   a Bash call whose text a warning tests for (`command`) gets it the same way.
 *
 * - a Bash call that runs an `npm run NAME` the checkout's package.json has no script for gets, on every such call, a
 *   note naming the nearest script (`missingScriptNotes`): `npm run -s` hides npm's own *Missing script* line.
 *
 * The text goes back as PreToolUse `additionalContext`, with no permission decision, so the hook never approves a
 * call the permission mode would ask about. With `PROCEDURE_AT_EDIT=block` (for a harness that drops that context)
 * it denies that one call with the text as the reason, and the retry passes, as each section is delivered once.
 *
 * "Per session" is per context: the session's id, and the subagent's `agent_id` when there is one. What a context
 * was given is kept under tmp/cache/procedure-at-edit/. A rule of `bash.mjs` on Bash, and a hook of its own on the edit
 * tools; a crash blocks the call (`rules.mjs`).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../lib/tmp-paths.ts";
import { git } from "../lib/git-run.ts";
import { WAIT_LOOP } from "./guard-wait-loop.mjs";
import { runRules } from "./rules.mjs";
import { commandCall, commandsIn, gitCall, npmRun, readCommand, textsOf } from "./shell-read.mjs";

export const MODE_ENV = "PROCEDURE_AT_EDIT";

const STORE_SCHEMAS = "runner/src/lib/backlog-schemas.ts";

const grammarMarkdown = (path) => path.startsWith("docs/grammar/") && path.endsWith(".md");

/**
 * The script a command has npm run (`npmRun`), itself or as the words it hands another program (`xargs npm run x`,
 * `/usr/bin/time npm test`), or null; `short` when it is `npm test`, with no `run`.
 */
function npmCall(c) {
  const at = c.words.findIndex((w) => w.raw === "npm");
  const run = at === -1 ? null : npmRun({ ...c, words: c.words.slice(at) });
  return run && { ...run, short: !textsOf(c).slice(at, -1 - run.args.length).some((w) => /^(?:run(?:-script)?|rum|urn)$/.test(w)) };
}

/** The commands after `c` in its own list, among a reading's `commands`: `stages`, those it pipes into, and `next`, the ones after them. */
function after(commands, c) {
  const later = commands.slice(commands.indexOf(c) + 1).filter((d) => d.blocks === c.blocks);
  // An operator of "" opens another body of the same block (`then`, `else`).
  const other = later.findIndex((d) => d.op === "");
  const rest = other === -1 ? later : later.slice(0, other);
  const end = rest.findIndex((d) => d.op !== "|");
  return end === -1 ? { stages: rest, next: [] } : { stages: rest.slice(0, end), next: rest.slice(end) };
}

/** The readings in `reading`, itself first: those of its substitutions and of the texts it hands a shell too. */
const readingsIn = (reading) => [reading, ...reading.commands.flatMap((c) => [...c.subs.filter((s) => !s.prose).map((s) => s.reading), ...(c.handed ? [c.handed] : [])].flatMap(readingsIn))];

/**
 * Whether a Bash command pipes a grep of a saved tool output (a path under `tool-results/`, or a variable the command
 * sets to one) into `head`.
 */
function cutsSavedSearch(command) {
  const all = commandsIn(command);
  const set = all.flatMap((c) => [...c.assigns, ...c.words].map((w) => /^(\w+)=.*tool-results\//s.exec(w.raw)?.[1])).filter((name) => name !== undefined);
  const saved = new RegExp(["tool-results/", ...set.map((name) => `\\$(?:${name}\\b|\\{${name}\\})`)].join("|"));
  const searches = (c) => /^(?:[ef]?grep|rg)$/.test(commandCall(c)?.name ?? "") && [...c.words, ...c.redirects.map((r) => r.target)].some((w) => w && saved.test(w.text));
  const isHead = (c) => commandCall(c)?.name === "head";
  return all.length > 0 && readingsIn(readCommand(command)).some(({ commands }) =>
    commands.some((c) => searches(c) && [c, ...c.blocks].some((stage) => after(commands, stage).stages.some(isHead))));
}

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

/** Whether a Bash command runs a Python script and then, past a `;` and on the same line, an npm or npx command. */
function scriptThenCheck(command) {
  // The reader gives a newline as `;` too, so the text says whether they share a line.
  if (!/\bpython3\s+\S+\.py[^\S\n]*;[^\n]*\b(?:npm|npx)\s/.test(command)) return false;
  const isScript = (c) => {
    const call = commandCall(c);
    return call?.name === "python3" && call.args.length === 1 && call.args[0].endsWith(".py");
  };
  const isNpm = (c) => c.words.some((w) => w.raw === "npm" || w.raw === "npx");
  const all = commandsIn(command);
  return all.some((c, i) => {
    const { stages, next } = after(all, c);
    return isScript(c) && stages.length === 0 && next[0]?.op === ";" && all.slice(i + 1).some(isNpm);
  });
}

/** The flags with which `npm run verify` is no full run. */
const NOT_FULL_VERIFY = /^--(?:changed|since|baseline|fast|last|wait|help)(?:=|$)|^-h$/;

/** Whether a Bash command sets `TEST_SHARDS` to 1, 2 or 3 for a full `verify`, `npm run build` or a full `npm test`. */
const cutsFullRunShards = (command) =>
  commandsIn(command).some((c) => {
    if (![...c.assigns, ...c.words].some((w) => /^TEST_SHARDS=["']?[1-3]["']?$/.test(w.raw))) return false;
    const run = npmRun(c);
    if (run?.script === "verify") return !run.args.some((a) => NOT_FULL_VERIFY.test(a));
    return run?.script === "build" || (run?.script === "test" && run.args.every((a) => a.startsWith("-")));
  });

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

/** A line of code that hands a git call the verb `commit` or `add`, by the rule of runner/src/lib/main-commit-scan.test.ts: `worktree add` is no write. */
const GIT_WRITE = /\bgit[^\n]*(?:[[(]|(?<!["']worktree["']\s*),)\s*(["'])(?:commit|add)\1/;

/** Whether that test scans repo path `path`: code under scripts/, outside test files and git scenes. */
const committerScanned = (path) => /^(?:scripts|runner\/src)\/(?!lib\/git-scenes\/).+\.(?:ts|mjs)$/.test(path) && !/\.test\.(?:ts|mjs)$/.test(path);

/**
 * The warnings: an id (its once-per-session key), what it is for (`applies`, a repo path the call edits, or `runs`,
 * an `npm run` script the call runs, or `command`, a Bash call's whole command, or `writes`, the text a call writes
 * (`writtenText`) and the repo paths it edits; any may be absent), and its text
 * (`leafText`, when it has one, for a subagent other than a phase owner).
 */
export const WARNINGS = [
  {
    id: "script-then-check",
    command: scriptThenCheck,
    text:
      "script-then-check: join an edit script to what checks it with `&&`, never `;`: when the script fails, the check runs on the old code " +
      "and hides the error until it ends. Put `timeout 200` on the first run of a search or solver you just changed.",
  },
  {
    id: "check-then-verify",
    command: runsOnPastCheck,
    text:
      "check-then-verify: a `;` or a pipe after `npm test` or `grammar-rows -- --check` drops its exit code, so the next check runs though this one " +
      "failed: join it to the next check with `&&`, redirect it (`> tmp/scratch/check.log 2>&1`) rather than pipe it, and read the log when the " +
      "next check does not start. A subagent other than the phase owner sends two long checks as two calls.",
  },
  {
    id: "cut-search",
    command: cutsSavedSearch,
    text:
      "cut-search: a search cut by `head` hides whole folders without saying so: count the hits per folder first " +
      "(`cut -d/ -f1,2 FILE | sort | uniq -c`), then print the folders that matter.",
  },
  {
    id: "timed-pairs",
    // The text, not its commands: a timing batch is written as a script in a heredoc.
    command: (command) => /\bTIMEFORMAT=|\bnpm test -- --memory\b/.test(command) && commandsIn(command).length > 0,
    text:
      "timed-pairs: before and after figures need no run before the first edit: commit the change, warm the caches with one run, then run pairs in " +
      "one script that also keeps each side's output to compare. When one checkout holds both sides (a flag, a preload, an environment variable) and " +
      "they write no file in common, start both runs of a pair at the same moment and compare user CPU pair by pair, so both meet the same load. " +
      "Otherwise run the old source (`git restore --source=<base> --worktree -- FILES`, restored on exit) and the new in turn. With a bar to pass, " +
      "stop a job once two pairs both stand 5 points or more off it on the same side. A batch on a cold worktree is not comparable.",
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
    id: "store",
    applies: (path) => path === STORE_SCHEMAS,
    text:
      "store: a change to the store's schemas raises the store version and adds an upgrade step (docs/meta/procedures/backlog.md, The store): " +
      "edit `runner/src/lib/backlog-store-version.json` and `runner/src/lib/backlog-store.ts` too, or say in your report why the change needs no raise. " +
      "A raise changes no git recording: a seeded store and a scene's store version file stand at `SEED_VERSION` (`runner/src/lib/backlog-store-seed.ts`), so a recording that moves names a scene that wrote `STORE_VERSION`.",
  },
  {
    id: "settings-key",
    applies: (path) => path === "runner/src/lib/run-queue-settings.ts",
    text:
      "settings-key: a new or renamed settings key changes the store snapshot that the git scenes seeding a store record: run " +
      "`npm run record-git -- --all --check` and record each module it names (such as `backlog-store-backup`) before the full verify.",
  },
  {
    id: "runner-git",
    // A call that names its modules, a loop variable too, and not `--all`.
    command: (command) =>
      commandsIn(command).some((c) => {
        const run = npmCall(c);
        return run?.script === "record-git" && run.args[0] === "--" && !run.args.some((a) => a === "--all" || a === "--help");
      }),
    text:
      "runner-git: a changed git call in a module that others call (such as `land-branch.ts`) changes the recording of every scene that reaches it, " +
      "through other modules too: before the scoped check, run `npm run record-git -- --all --check` once (about 2.5 min), record each module your " +
      "change explains, and grep the tests for the old arguments. A new scene in one module needs only that module. Read the check's result before a " +
      "full verify, or chain them as `npm run record-git -- --all --check && npm run verify` with no pipe between, never as two calls of one message.",
  },
  {
    id: "git-scene",
    applies: (path) => /^(?:scripts|runner\/src)\/lib\/git-scenes\/.+\.ts$/.test(path),
    // A `git add` too, since a script's edit of the file is not seen.
    command: (command) => {
      const all = commandsIn(command);
      const adds = all.map(gitCall).some((g) => g?.sub === "add" && g.args.some((a) => /(?:^|\/)(?:scripts|runner\/src)\/lib\/git-scenes\//.test(a)));
      return adds && !all.some((c) => npmCall(c)?.script === "record-git");
    },
    text:
      "git-scene: a changed scene file makes its recording stale: run `npm run record-git -- NAME` and `npm test -- scripts/lib/git-answers.test.ts` " +
      "(for a scene under `runner/`, `npm --prefix runner run record-git -- NAME` and `npm test -- runner/src/lib/git-answers.test.ts`) before the commit; `verify -- --changed --lints` does not run that test.",
  },
  {
    id: "git-commit",
    writes: (text, edits) => GIT_WRITE.test(text) && edits.some(committerScanned),
    text:
      "git-commit: under `scripts/`, outside test files and `runner/src/lib/git-scenes/`, only the files in `COMMITTERS` " +
      "(`runner/src/lib/main-commit-scan.test.ts`) may run git's `commit` or `add`; a scene helper uses its setup's own `commit`. " +
      "Run `npm test -- runner/src/lib/main-commit-scan.test.ts` (about 1 s) before the commit.",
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
    // The runner's fake world: a change there hangs the runner's tests before any test file is edited.
    applies: (path) => /\.test\.(?:ts|mjs)$/.test(path) || path === "runner/src/lib/run-queue-world.ts",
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
    applies: (path) => /^(?:src|scripts|runner\/src)\/.*\.test\.ts$/.test(path),
    text:
      "test-doc-reads: before the commit, run `npm run test-doc-reads -- --write FILE…` on each test file you edited, and commit the record " +
      "(`scripts/lib/test-doc-reads.json`) with it: `verify -- --since` fails on a changed test with no current record, in other stories' branches too.",
  },
  {
    id: "unwalked-fixture",
    applies: (path) => /^src\/(?!(?:interpret|spec|agent\/permissions)\/fixtures\/)(?:.*\/)?fixtures\/.*\.txt$/.test(path),
    text:
      "unwalked-fixture: `retie-docs` respells Ageben in text fixtures only under `src/interpret/fixtures/`, `src/spec/fixtures/` and `src/agent/permissions/fixtures/`. Put Ageben " +
      "cases in the test file as string literals, which it does respell; a fixture with no Ageben may stay.",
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
      "scoped verify checks only uncommitted pages), run `npm run -s lint:ageben -- <pages>` (seconds; it prints learning-order hits, which are " +
      "forms used before the page teaches them) and, when you touched an agent summary, `npm run -s lint:agent-summaries`. " +
      "When verify fails on `grammar rows`, grep `tmp/logs/verify-last.log` with `-A5` for `no verdict on a judged page`.",
  },
  {
    id: "grammar-row-edit",
    applies: (path) => /^src\/grammar\/.*(?<!\.test)\.ts$/.test(path),
    text:
      "grammar-row-edit: before the next verify, scoped or full, when you meant the row change, run `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts` " +
      "(read the golden's diff) and `npm run grammar-rows -- --render --write` (in a unit worktree leave this one to the merge). When it prints a " +
      "`confirm (N):` line, read those sections, then run that line. After each row edit, an edit of a row's note or a fix after a failed verify included, start " +
      "the next verify as `npm run -s grammar-rows -- --check --render --prose > tmp/scratch/grammar-rows.log && npm run -s verify -- --changed`, or with " +
      "the full `npm run -s verify` in its place when the last cluster takes no scoped one (in a unit worktree " +
      "without `--render`, since stale blocks are expected there): the first command takes seconds and fails on a cite with no teaching witness, a " +
      "stale stamp or a sentence with no verdict, so read its log when the verify does not start; never pipe it, which hides its exit code. " +
      "When the edit only adds cites or verdicts, refresh the generated views in one Bash call joined with `&&`, not one a turn: the golden update, " +
      "`npm run -s grammar-rows -- --render --write` and `npm run -s page-readers -- --write` (in a unit worktree leave the last two to the merge), " +
      "each followed by its own commit, and at the end of that call check that the golden differs only in `cite` and the pages only in generated comments. " +
      "When a row id goes or is renamed, grep the old id over `src scripts data docs/meta docs/grammar` after the edits (`agent-rulings.tsv` and " +
      "`design-decisions.md` name ids too), and read the hits before you start a verify. After a new file under `src/grammar/`, or a removed row, " +
      "run `npm test -- src/lint/grammar-literals.test.ts src/grammar/render-reserved.test.ts` (seconds). After you add or change a `same` or `differ` pair of a row, " +
      "write one side of each pair to a file, one a line, and run `npm run -s solver-laws -- --law same differ --sentences FILE` (about 30 s; no build " +
      "job runs the laws) before the commit: fix a new break, or mark it in `KNOWN_BREAKS` (`src/solver-laws/lists.ts`) with the story that fixes it.",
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
      "its classification key (`docs/meta/interpreter.md`, classification table).",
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
    applies: (path) => /^src\/(?:parse\/|realize\/|interpret\/read[^/]*\.ts$)/.test(path) && !/\.(?:test|generated)\.ts$/.test(path),
    text:
      "pinned-lines: a change to how a line is grouped, or to the order it is written in, can fail two tests that `verify -- --changed` may not " +
      "select: before the cluster's first scoped verify, run `npm test -- src/round-trip/round-trip.test.ts src/game/pack.test.ts` (a few seconds). " +
      "When the round trip fails, or the change adds a page example, `npm run round-trip -- --check` names each trip in its log; run `--lower` " +
      "only when the ok list grew. When the wizard pack's glosses are stale, `npm run wizard-pack -- --write` rewrites them. After an edit " +
      "under `src/parse/`, also run `npm test -- src/interpret/translate*.test.ts src/interpret/read*.test.ts` (about 20 s, the globs unquoted) " +
      "before that verify: the solver's tests pin what the parser gives it.",
  },
  {
    id: "interpret-tests",
    applies: (path) => /^src\/(?:interpret|truth-check)\/.*(?<!\.test)\.ts$/.test(path),
    text:
      "interpret-tests: before the cluster's first scoped verify, run `npm test -- src/interpret/translate*.test.ts src/interpret/read*.test.ts " +
      "src/interpret/solve-fns.test.ts src/interpret/word-test.test.ts src/interpret/accounting.test.ts` (about 20 s) and the test file beside each other file you changed. " +
      "After a change to what the solver writes or reports left out, run `npm run word-test -- --jobs 4` (about 30 s and 4.5 GB, so in a call of its own) before " +
      "each `verify -- --since`, which runs the same job at its end: `word-test.test.ts` can pass where it fails. Before " +
      "each commit, `npm run -s lint:inventory-sides` (about 10 s). A new translation-table row also raises " +
      "`TABLE_ROWS` in `solve-fns.test.ts`, and a new `fn` joins `SOLVE_FNS`. `src/truth-check/` may import one call of the solver (in `ask.ts`) and no more. " +
      "Run `npm run truth-check -- --rows ID…` in a call of its own, since its four processes hold about 4 GB, and never pass it `--full`: that is another story's job.",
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
      "solver-long-checks: the solver's long checks run at once in the background, never one after another in the foreground. Once the engine code " +
      "is final, start `npm run sweep -- --diff > tmp/scratch/sweep-diff.txt 2>&1` and `npm run claims -- --solver > tmp/scratch/claims.txt 2>&1`, " +
      "each in its own call with `run_in_background`, and go on with the tests, records and commit: neither takes a heavy slot. A word test of its " +
      "own (`npm run word-test > tmp/scratch/word-test.txt 2>&1`) goes after the claims in their call. When the story runs the full laws or the " +
      "full truth check, start both once the tests pass, in one background call " +
      "(`npm run solver-laws -- --jobs 9 > tmp/scratch/laws.txt 2>&1; npm run truth-check > tmp/scratch/truth.txt 2>&1`), and write the records " +
      "meanwhile. Read the claims, the word test, the laws and the truth check before the full `verify`, each by the summary line in its own log, since a " +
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
    applies: (path) => /^(?:scripts|runner\/src)\/[^/]+\.(?:ts|mjs)$/.test(path) && !/\.test\.(?:ts|mjs)$/.test(path),
    text:
      "cli-entry: before the commit, run `npm run -s lint:cli-entries` (1 s): a script that does work before its `defineCli` parse " +
      "passes its own tests and fails the full `verify`.",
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
      "english-helper-recall: `--check` is deferred until the epic `recall-check-in-runs.md` lands and fails at once, so skip it. " +
      "While it is deferred, `--write-baseline` refuses at once too: write a baseline after a measured helper change with " +
      "`--write-baseline --unchecked`. " +
      "A scoring run takes 6 to 12 minutes, past a 270 s wait. Start it with `run_in_background`, never under a shorter `timeout`, " +
      "and wait for a `--check` with `npm run -s english-helper-recall -- --wait` (Bash timeout 270000 ms), rerunning it when it times out; poll " +
      "any other run's output in calls of at most 270 s. In a unit worktree, leave `--check` to the phase owner after the merge unless your " +
      "prompt asks for it.",
  },
  {
    id: "page-readers",
    runs: (name) => name === "page-readers",
    text:
      "page-readers: `--write` exits 1 on a problem it cannot write, such as a new file that names a grammar path and is not on `WHOLE_SITE` in " +
      "`scripts/page-readers.ts`, and `verify` then fails on it too. Before a scoped verify, chain the quick checks with `&&` and no pipe, since a " +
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
    id: "npm-through-link",
    command: (command) =>
      commandsIn(command).some((c) => {
        const call = commandCall(c);
        const sub = call?.name === "npm" ? call.args.find((a) => !a.startsWith("-")) : undefined;
        return ["install", "i", "uninstall", "update"].includes(sub) && !call.args.some((a) => a === "-g" || a === "--global");
      }),
    text:
      "npm-through-link: a worktree's `node_modules` may be a link to the main checkout's, and npm writes through it: even `--package-lock-only` " +
      "changes the main checkout's hidden lockfile, which then names a package that is not there. Before npm runs, remove the link " +
      "(`test -L node_modules && unlink node_modules`); after it, run `node scripts/npm-ci.mjs`, which gives the worktree packages of its own.",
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

/**
 * The `npm run` script names a Bash command runs. `run-queue` is left out when every call of it is a status read
 * (`-- --status` and no other flag), which gets none of the runner's sections.
 */
export function runNames(command) {
  if (typeof command !== "string") return [];
  const calls = commandsIn(command).map(npmCall).filter((run) => run !== null && !run.short);
  const status = ({ args }) => args[0] === "--" && args.includes("--status") && args.slice(1).every((w) => w === "--status" || !w.startsWith("-"));
  const queued = calls.filter((run) => run.script === "run-queue");
  const names = calls.map((run) => run.script).filter((name) => name !== "run-queue" || !queued.every(status));
  return [...new Set(names)];
}

/**
 * An inline script that writes a file (`writeFileSync`, `open(…, 'w')`, pathlib's `.write_text(` and `.write_bytes(`),
 * anywhere in the command, a heredoc's body too: which of the paths it names it writes cannot be read from the
 * command, so each one counts.
 */
const INLINE_WRITE = /\bwriteFileSync\b|\bopen\([^)]*,\s*["'][wa]|\.write_text\(|\.write_bytes\(/;

/** Whether a Bash command that can be read holds such a script. */
const writesInline = (command) => INLINE_WRITE.test(command) && commandsIn(command).length > 0;

/** The `sed` and `perl` options that take a value: `script` ones give the script, so no plain word is it. */
const IN_PLACE = {
  sed: { script: new Set(["e", "f"]), value: new Set(["e", "f", "l"]), rest: new Set(), digits: new Set(), long: { expression: "script", file: "script", "line-length": "value" } },
  perl: { script: new Set(["e", "E"]), value: new Set(["e", "E"]), rest: new Set(["M", "m", "I", "x", "C", "d", "D"]), digits: new Set(["l", "0"]), long: {} },
};

/** The file operands of a `sed` or `perl` call with arguments `args`: those after its script and options, when it edits in place, else none. */
function inPlaceOperands(args, spec) {
  let inPlace = false;
  let script = false;
  let options = true;
  const operands = [];
  for (let k = 0; k < args.length; k++) {
    const w = args[k];
    if (options && w === "--") options = false;
    else if (options && w.startsWith("--")) {
      const [name, value] = w.slice(2).split("=");
      if (name === "in-place") inPlace = true;
      const kind = spec.long[name];
      if (kind === "script") script = true;
      if (kind && value === undefined) k++;
    } else if (options && /^-./.test(w)) {
      for (let j = 1; j < w.length; j++) {
        const c = w[j];
        if (c === "i") {
          inPlace = true; // the rest of the word is the backup suffix
          break;
        }
        if (spec.value.has(c)) {
          if (spec.script.has(c)) script = true;
          if (j === w.length - 1) k++;
          break;
        }
        if (spec.rest.has(c)) break;
        if (spec.digits.has(c)) while (/[0-9a-fA-Fx]/.test(w[j + 1] ?? "")) j++;
      }
    } else if (!script) script = true;
    else operands.push(w);
  }
  return inPlace ? operands : [];
}

/** The redirects that write the file they name. */
const WRITES_TO = new Set([">", ">>", ">|", "&>", "&>>"]);

/**
 * The words a Bash command writes to, in each command it runs (`commandsIn`): each redirect's target (`WRITES_TO`),
 * each `tee` operand, and the file operands of `sed -i` and `perl -i`.
 */
export function writeTargets(command) {
  return commandsIn(command).flatMap((c) => {
    const { name, args } = commandCall(c) ?? { name: "", args: [] };
    const operands = name === "tee" ? args.filter((w) => !w.startsWith("-")) : Object.hasOwn(IN_PLACE, name) ? inPlaceOperands(args, IN_PLACE[name]) : [];
    return [...c.redirects.filter((r) => WRITES_TO.has(r.op)).map((r) => r.target.text), ...operands];
  });
}

/** Whether a Bash command writes files: an inline script that writes (`INLINE_WRITE`), or a `writeTargets` word that is a relative path or under `root`. */
function writes(command, root) {
  if (writesInline(command)) return true;
  return writeTargets(command).some((t) => !/^[/~$&]/.test(t) || t.startsWith(`${root}/`));
}

/**
 * The relative paths under docs/, src/, data/ or scripts/ that a Bash command writes, with the checkout `root` its
 * cwd is in: its `writeTargets`, or, with an inline script that writes, every such path it names. `absoluteWrites`
 * gives the absolute ones.
 */
export function bashEdits(command, root) {
  if (typeof command !== "string" || !writes(command, root)) return [];
  if (writesInline(command)) return [...new Set([...command.matchAll(/(?<![\w./-])(?:\.\/)?((?:docs|src|data|scripts|runner)\/[\w./-]*\w)/g)].map((m) => m[1]))];
  const paths = writeTargets(command).map((t) => /^(?:\.\/)?((?:docs|src|data|scripts|runner)\/[\w./-]*\w)$/.exec(t)?.[1]);
  return [...new Set(paths.filter((p) => p !== undefined))];
}

/**
 * The absolute paths a Bash command writes that have a docs/, src/, data/ or scripts/ folder on them, each a
 * candidate write, by the rule `bashEdits` keeps: `callOf` finds each one's checkout and keeps those under one of the
 * four folders there.
 */
export function absoluteWrites(command) {
  if (typeof command !== "string") return [];
  const path = /(?<![\w./~$-])\/[\w./-]*\/(?:docs|src|data|scripts|runner)\/[\w./-]*\w/g;
  if (writesInline(command)) return [...new Set([...command.matchAll(path)].map((m) => m[0]))];
  return [...new Set(writeTargets(command).filter((t) => new RegExp(`^${path.source}$`).test(t)))];
}

/**
 * The folder Bash command `command` works in: the one a leading `cd DIR &&` enters, resolved against the call's
 * `cwd`, else `cwd`. A subagent's `cd` does not persist, so a phase owner that runs as one (its session's folder the
 * main checkout) starts each command in its run worktree with `cd <run worktree> && …`, and a leaf in its unit
 * worktree, where a `-p` owner's session already runs in its run worktree.
 */
export function commandDir(command, cwd) {
  const { commands, error } = readCommand(command);
  const [first, next] = commands;
  if (error !== null || !first || first.subs.length > 0 || next?.op !== "&&") return cwd;
  const [name, ...rest] = textsOf(first);
  const [dir, ...more] = rest[0] === "--" ? rest.slice(1) : rest;
  return name === "cd" && dir !== undefined && more.length === 0 ? resolve(cwd, dir.replace(/^~(?=\/|$)/, homedir())) : cwd;
}

/**
 * The git checkout holding `path` (a file or folder, which need not exist yet), or null when git finds none. Throws
 * when git cannot be started. `run` runs git: the real one, or a fake in a test.
 */
function checkoutOf(path, run) {
  let dir = path;
  while (!existsSync(dir)) {
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
  const cwd = statSync(dir).isDirectory() ? dir : dirname(dir);
  const top = run(cwd, "rev-parse", "--show-toplevel");
  if (top.ok) return top.out;
  if (top.reason === "spawn") throw new Error(`git rev-parse --show-toplevel could not run in ${cwd}: ${top.out}`);
  return null; // git's exit when the folder is not inside a work tree
}

/** Whether a warning's `command` test matches Bash command `command`. */
const commandWarned = (command) => typeof command === "string" && WARNINGS.some((w) => w.command?.(command));

/**
 * What hook input `input` edits and runs, in which checkout: `{ root, edits, runs }`, with `edits` repo-relative;
 * null for any other call that no warning's `command` test matches, or one outside a checkout. `run` runs git. A Bash call that writes by absolute path into
 * another checkout (a worktree, with no leading `cd` into it) is reported against that checkout, since the sections go
 * with the file edited.
 */
export function callOf(input, run = git) {
  const tool = input?.tool_name;
  const args = input?.tool_input ?? {};
  if (tool === "Bash") {
    const { command } = args;
    const runs = runNames(command);
    const cwd = commandDir(String(command), typeof input?.cwd === "string" ? input.cwd : process.cwd());
    const named = typeof command === "string" && /\b(?:docs|src|data|scripts|runner)\//.test(command);
    const warned = commandWarned(command);
    const root = runs.length || named || warned ? checkoutOf(cwd, run) : null;
    const edits = root ? bashEdits(command, root) : [];
    const elsewhere = new Map();
    const tracked = /^(?:docs|src|data|scripts|runner)\//;
    // writes(command, "") counts any absolute target, so a command that writes nothing asks git nothing.
    for (const path of named && writes(command, "") ? absoluteWrites(command) : []) {
      const own = root !== null && path.startsWith(`${root}/`) && tracked.test(path.slice(root.length + 1));
      const top = own ? root : checkoutOf(dirname(path), run);
      if (!top || !writes(command, top)) continue;
      const rel = relative(top, path).split("\\").join("/");
      if (!tracked.test(rel)) continue;
      if (top !== root && !elsewhere.has(top)) elsewhere.set(top, []);
      const list = top === root ? edits : elsewhere.get(top);
      if (!list.includes(rel)) list.push(rel);
    }
    const [other] = elsewhere;
    if (other) return { root: other[0], edits: other[1], runs };
    return root && (runs.length || edits.length || warned) ? { root, edits, runs } : null;
  }
  if (!["Edit", "Write", "MultiEdit"].includes(tool) || typeof args.file_path !== "string") return null;
  const file = isAbsolute(args.file_path) ? args.file_path : resolve(typeof input?.cwd === "string" ? input.cwd : process.cwd(), args.file_path);
  const root = checkoutOf(dirname(file), run);
  if (!root) return null;
  const rel = relative(root, file).split("\\").join("/");
  return rel.startsWith("../") ? null : { root, edits: [rel], runs: [] };
}

/** The file that holds what context `input` was given. */
export function stateFile(dir, input) {
  const key = `${input?.session_id ?? "none"}${input?.agent_id ? `-${input.agent_id}` : ""}`;
  return join(dir, `${key.replace(/[^A-Za-z0-9_-]/g, "_")}.json`);
}

/** The keys (`PAGE#ID`, `warning:ID`) a context was given. */
function given(file) {
  try {
    return new Set(JSON.parse(readFileSync(file, "utf8")));
  } catch (error) {
    // No file yet (ENOENT), or one cut off by a parallel call's write (SyntaxError): nothing given that can be read.
    if (error?.code === "ENOENT" || error instanceof SyntaxError) return new Set();
    throw error;
  }
}

/**
 * The most characters of `additionalContext` one call gives: the harness saves hook context over about 10 KB to a file
 * and shows only a 2 KB preview, so sections past it were never read, yet were marked given.
 */
export const CONTEXT_CAP = 9000;

/**
 * The sections tagged for `call` that `delivered` does not hold, with their keys: one block per page, its line naming
 * the page and the sections, then their lines. `lib` holds `loadScopedPages`, `matchSections` and `selectIds`,
 * passed in since they are TypeScript the hook loads through tsx. A section that would take the lines past
 * `budget` characters is named instead, with its size and the command that prints it, and left out of the keys, so a
 * later call delivers it; its name is keyed (`named:`), so it is named once.
 */
export function sectionsFor(lib, call, delivered, budget = Infinity) {
  const lines = [];
  const keys = [];
  const skipped = [];
  let used = 0;
  for (const page of lib.loadScopedPages(call.root)) {
    const { file } = page;
    const match = lib.matchSections(page, { edits: call.edits, runs: call.runs });
    const key = (k) => `${file}#${page.sections[k].id}`;
    const fresh = match.printed.filter((k) => !delivered.has(key(k)));
    if (!fresh.length) continue;
    const top = fresh.filter((k) => page.sections[k].parent === null || !fresh.includes(page.sections[k].parent));
    const topOf = (k) => (top.includes(k) ? k : topOf(page.sections[k].parent));
    const shown = [];
    let tokens = 0;
    const body = [];
    for (const k of top) {
      const id = page.sections[k].id;
      const selection = lib.selectIds(page, [id]);
      if ("error" in selection) continue;
      const size = selection.lines.join("\n").length + 1;
      if (used + size > budget) {
        if (!delivered.has(`named:${key(k)}`)) {
          skipped.push(`${file}: #${id}, ~${selection.tokens}t not shown (the hook's context cap): print it with npm run -s procedure -- ${file}#${id}`);
          keys.push(`named:${key(k)}`);
        }
        continue;
      }
      used += size;
      shown.push(k);
      tokens += selection.tokens;
      body.push(...(body.length ? [""] : []), ...selection.lines);
    }
    if (!shown.length) continue;
    lines.push(...(lines.length ? [""] : []), `${file}: ${shown.map((k) => `#${page.sections[k].id}`).join(", ")}, ~${tokens}t`, "", ...body);
    keys.push(...fresh.filter((k) => shown.includes(topOf(k))).map(key));
  }
  if (skipped.length) lines.push(...(lines.length ? [""] : []), ...skipped);
  return { lines, keys };
}

/** The text a call with tool input `args` writes: a Bash call's whole command, or an edit tool's new text. */
export function writtenText(args) {
  return [args.command, args.content, args.new_string, ...(args.edits ?? []).map((e) => e.new_string)].filter((t) => typeof t === "string").join("\n");
}

/**
 * The warnings due for `call`, whose Bash command is `command` (none for an edit), that `delivered` does not hold, with
 * their keys; `leaf` when a subagent other than a phase owner makes the call, and `written` the text it writes.
 */
export function warningsFor(call, delivered, command, leaf = false, written = command ?? "") {
  const due = WARNINGS.filter(
    (w) =>
      !delivered.has(`warning:${w.id}`) &&
      ((w.applies && call.edits.some(w.applies)) || (w.runs && call.runs.some(w.runs)) || (typeof command === "string" && w.command?.(command)) || w.writes?.(written, call.edits)),
  );
  return { lines: due.map((w) => (leaf && w.leafText) || w.text), keys: due.map((w) => `warning:${w.id}`) };
}

/** The script names of the package.json at `root`, or null when it has none. */
function packageScripts(root) {
  const file = join(root, "package.json");
  if (!existsSync(file)) return null;
  return Object.keys(JSON.parse(readFileSync(file, "utf8")).scripts ?? {});
}

/** The edit distance between `a` and `b`. */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/**
 * A note for each script in `runs` that `scripts` (package.json's names; null when there is none) lacks, naming the
 * nearest one by edit distance with `-` and `:` read as the same, so `lint-meta-docs` finds `lint:meta-docs`.
 */
export function missingScriptNotes(runs, scripts) {
  if (!scripts?.length) return [];
  const plain = (name) => name.replace(/:/g, "-");
  return runs
    .filter((name) => !scripts.includes(name))
    .map((name) => {
      const nearest = scripts.reduce((best, s) => (distance(plain(name), plain(s)) < distance(plain(name), plain(best)) ? s : best));
      return `npm run ${name}: package.json has no such script; nearest: ${nearest}`;
    });
}

/** The text for one call: the warnings, then the sections; null when nothing is due. */
export function textFor(warnings, sections) {
  if (!warnings.lines.length && !sections.lines.length) return null;
  const parts = [...warnings.lines];
  if (sections.lines.length)
    parts.push(
      "Procedure sections tagged for this call, each shown once per session: follow them, and print one again with " +
        "`npm run -s procedure -- PAGE#ID`.\n\n" +
        sections.lines.join("\n"),
    );
  return parts.join("\n\n");
}

/** The hook's answer: `additionalContext`, or a one-time deny when `mode` is `block`. */
export function answer(text, mode) {
  const out = mode === "block" ? { permissionDecision: "deny", permissionDecisionReason: `${text}\n\nThis call was held once so you read the above; make it again.` } : { additionalContext: text };
  return { hookSpecificOutput: { hookEventName: "PreToolUse", ...out } };
}

const STAGE_PAGE = /^docs\/grammar\/(?:beginner|intermediate|advanced)\/([^/]+\.md)$/;
const summaryLines = (text) => text.split("\n").filter((l) => l.trimStart().startsWith("<!-- Agent summary:"));

/** A file's text before and after an edit tool's call; null for a file that is not there yet. */
function editedText(file, tool, args) {
  if (!existsSync(file)) return null;
  const before = readFileSync(file, "utf8");
  if (tool === "Write") return { before, after: String(args.content ?? "") };
  const edits = tool === "MultiEdit" ? (args.edits ?? []) : [args];
  const after = edits.reduce((text, e) => {
    const [old, now] = [String(e.old_string ?? ""), String(e.new_string ?? "")];
    return old === "" ? text : e.replace_all ? text.split(old).join(now) : text.replace(old, () => now);
  }, before);
  return { before, after };
}

/** The summary sentences the grammar files under `root` own on `page`, each with its file (`says` literals, src/grammar/summary-text.ts). */
function ownedOn(root, page) {
  const out = [];
  const dir = join(root, "src/grammar");
  const sentence = new RegExp(`anchor: "${page.replace(/\./g, "\\.")}#[^"]*", (?:name: "[^"]*", )?says: ("(?:[^"\\\\]|\\\\.)*")`, "g");
  for (const name of readdirSync(dir, { recursive: true })) {
    if (!name.endsWith(".ts") || name.endsWith(".test.ts")) continue;
    for (const m of readFileSync(join(dir, name), "utf8").matchAll(sentence)) out.push({ file: `src/grammar/${name.split("\\").join("/")}`, says: JSON.parse(m[1]) });
  }
  return out;
}

/**
 * A note for each stage page whose agent summary lines a call changes by hand: the line is rendered from the grammar
 * files, so the note names the file that owns each sentence changed, or each sentence of the line when none is lost.
 */
export function summaryNotes(call, input) {
  const { tool_name: tool, tool_input: args = {} } = input;
  return call.edits.flatMap((path) => {
    const page = STAGE_PAGE.exec(path)?.[1];
    if (!page) return [];
    const note = (where) => `summary-line: an agent summary on ${path} is rendered from the grammar files, so the build fails a hand edit of it. ${where} Then run \`npm run grammar-rows -- --render --write ${page}\`.`;
    if (tool === "Bash") return /Agent summary:/.test(String(args.command)) ? [note(`Edit the sentence where its owner states it: \`npm run -s grammar-rows -- --summaries ${page}\` lists each with its owner.`)] : [];
    const text = editedText(join(call.root, path), tool, args);
    if (!text) return [];
    const [before, after] = [summaryLines(text.before), summaryLines(text.after)];
    const gone = before.filter((l) => !after.includes(l));
    if (!gone.length && after.every((l) => before.includes(l))) return [];
    const held = ownedOn(call.root, page).filter((s) => gone.some((l) => l.includes(s.says)));
    const lost = held.filter((s) => !after.some((l) => l.includes(s.says)));
    const files = [...new Set((lost.length ? lost : held).map((s) => s.file))];
    return [note(files.length ? `Edit the sentence where its owner states it, in ${files.join(" or ")}.` : "State a new sentence on the row it belongs to, and name it in the section's order list.")];
  });
}

/** The TypeScript the hook needs, through tsx (scripts/lib imports `.js` paths that plain node does not map). */
async function loadLib() {
  const { register } = await import("tsx/esm/api");
  register();
  const sections = await import("../lib/procedure-sections.ts");
  const rules = await import("../lib/project-rules.ts");
  return { loadScopedPages: rules.loadScopedPages, matchSections: sections.matchSections, selectIds: sections.selectIds };
}

/** The answer for hook input `input`, or null; `dir` holds what each context was given, `run` runs git, and `cap` is the most characters of context. */
export async function decide(input, dir, mode, lib = loadLib, run = git, cap = CONTEXT_CAP) {
  const call = callOf(input, run);
  if (!call) return null;
  const file = stateFile(dir, input);
  const delivered = given(file);
  const leaf = Boolean(input.agent_id) && input.agent_type !== "phase-owner";
  const warnings = warningsFor(call, delivered, input.tool_input?.command, leaf, writtenText(input.tool_input ?? {}));
  // Not once per session: each call to a missing script fails, each hand edit of a summary is undone, and neither holds a call in block mode.
  const notes = [...missingScriptNotes(call.runs, packageScripts(call.root)), ...summaryNotes(call, input)];
  // The cap less what goes beside the sections: the notes, the warnings and the sections' header.
  const beside = textFor(warnings, { lines: ["x"] }).length + notes.join("\n").length + 4;
  const pages = await lib();
  // Each page's line and the names of the sections left out come on top of the sections, so these give way until all of it fits.
  let budget = cap - beside;
  let sections = sectionsFor(pages, call, delivered, budget);
  let text = textFor(warnings, sections);
  for (let over; budget > 0 && (over = [...notes, text ?? ""].join("\n\n").length - cap) > 0; ) {
    budget -= over;
    sections = sectionsFor(pages, call, delivered, budget);
    text = textFor(warnings, sections);
  }
  if (text === null) return notes.length ? answer(notes.join("\n"), "context") : null;
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify([...delivered, ...warnings.keys, ...sections.keys]));
  return answer([...notes, text].join("\n\n"), mode);
}

/** The hook's rule (`rules.mjs`), for Bash and the edit tools; `said` is what the rules before it added, which its answer leaves room for. */
export async function rule(input, said) {
  const mode = process.env[MODE_ENV] === "block" ? "block" : "context";
  const out = await decide(input, tmpPath("cache", "procedure-at-edit"), mode, loadLib, git, CONTEXT_CAP - said);
  if (out === null) return null;
  const { permissionDecisionReason: deny, additionalContext: context } = out.hookSpecificOutput;
  return deny ? { deny } : { context };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["procedure-at-edit", rule]]);
