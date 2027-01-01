import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { BUILD_JOBS, jobLabels } from "./build-jobs.ts";
import { BROWSER_ENTRIES_TEST, changedScope, ENGINE_PINS, GRAMMAR_REGISTRY, JOB_DATA, LINT_JOBS, NOT_SCOPED, ONE_SHARD_TESTS, partialJobs, passedBlockKeys, regeneratedBlockKeys, ROUND_TRIP_RATCHET_TEST, rowFilesOf, scopedJobs, staleBlockFixes, testJob, TSC_PROJECTS, type ChangedScope } from "./changed-scope.ts";
import { directImporterIndex, readProject } from "./deps.ts";
import { isSceneFile } from "./git-scene.ts";
import { jobKeys } from "./verify.ts";

const DATA = fileURLToPath(new URL("../../data/", import.meta.url));

/** The three fields the earlier tests compare. */
const core = (s: ChangedScope) => ({ pages: s.pages, tests: s.tests, corpus: s.corpus });
/** A scope for a code change that touches no tracked doc, with a change in every `tsc -p` project. */
const full = (s: { pages: string[]; tests: string[]; corpus: boolean }): ChangedScope => ({ ...s, code: true, docs: [], projects: [...TSC_PROJECTS] });

/** A working tree holding exactly these files. */
const tree = (...files: string[]) => {
  const set = new Set(files);
  return (rel: string) => set.has(rel);
};

describe("changedScope", () => {
  it("a page edit selects the page for lint ageben and no tests", () => {
    const page = "docs/grammar/basics/nouns.md";
    assert.deepEqual(core(changedScope([page], tree(page))), { pages: [page], tests: [], corpus: false });
  });

  it("a src/ edit with a sibling test selects that test", () => {
    const exists = tree("src/forms/word.ts", "src/forms/word.test.ts");
    assert.deepEqual(core(changedScope(["src/forms/word.ts"], exists)), { pages: [], tests: ["src/forms/word.test.ts"], corpus: false });
  });

  it("a src/ code edit also selects the browser-entries test; a scripts/ edit does not", () => {
    const exists = tree("src/interpret/read.ts", "scripts/lib/x.ts", BROWSER_ENTRIES_TEST);
    assert.deepEqual(changedScope(["src/interpret/read.ts"], exists).tests, [BROWSER_ENTRIES_TEST]);
    assert.deepEqual(changedScope(["scripts/lib/x.ts"], exists).tests, []);
  });

  it("a code edit to the realizer adds the round-trip ratchet test; a test edit under the reader alone does not", () => {
    const exists = tree("src/realize/x.ts", "src/interpret/x.test.ts", ROUND_TRIP_RATCHET_TEST);
    assert.deepEqual(changedScope(["src/realize/x.ts"], exists).tests, [ROUND_TRIP_RATCHET_TEST]);
    assert.deepEqual(changedScope(["src/interpret/x.test.ts"], exists).tests, ["src/interpret/x.test.ts"]);
  });

  it("a code edit to the parser or the grammar rows adds the round-trip ratchet test, as a trip reads through both", () => {
    const exists = tree("src/parse/x.ts", "src/grammar/rows/x.ts", ROUND_TRIP_RATCHET_TEST);
    assert.deepEqual(changedScope(["src/parse/x.ts"], exists).tests, [ROUND_TRIP_RATCHET_TEST]);
    assert.deepEqual(changedScope(["src/grammar/rows/x.ts"], exists).tests, [ROUND_TRIP_RATCHET_TEST]);
  });

  it("a code edit to the engine adds every test that pins what it writes; in a wave, the round-trip ratchet alone", () => {
    const pins = ENGINE_PINS.map((pin) => pin.test);
    const exists = tree("src/interpret/x.ts", "src/forms/x.ts", ...pins);
    const scope = (path: string, wave: boolean) => changedScope([path], exists, undefined, undefined, undefined, undefined, undefined, wave).tests;
    for (const path of ["src/interpret/x.ts", "src/forms/x.ts"]) {
      assert.deepEqual(scope(path, false), [...pins].sort());
      assert.deepEqual(scope(path, true), [ROUND_TRIP_RATCHET_TEST]);
    }
  });

  it("a page, a script and a source outside the engine add none of the tests that pin what the engine writes", () => {
    const paths = ["docs/grammar/beginner/a.md", "scripts/lib/x.ts", "src/game/x.ts"];
    assert.deepEqual(changedScope(paths, tree(...paths, ...ENGINE_PINS.map((pin) => pin.test))).tests, []);
  });

  it("each test that pins what the engine writes is on disk", () => {
    for (const { test } of ENGINE_PINS) assert.ok(existsSync(join(DATA, "..", test)), test);
  });

  it("a src/ edit without a sibling test selects nothing", () => {
    assert.deepEqual(core(changedScope(["src/forms/word.ts"], tree("src/forms/word.ts"))), { pages: [], tests: [], corpus: false });
  });

  it("a changed test file runs once, even beside its changed source", () => {
    const files = ["scripts/lib/changed-scope.ts", "scripts/lib/changed-scope.test.ts"];
    assert.deepEqual(changedScope(files, tree(...files)).tests, ["scripts/lib/changed-scope.test.ts"]);
  });

  it("a .mjs edit selects its sibling test", () => {
    const exists = tree("scripts/hooks/edit-advice.mjs", "scripts/hooks/edit-advice.test.ts");
    assert.deepEqual(changedScope(["scripts/hooks/edit-advice.mjs"], exists).tests, ["scripts/hooks/edit-advice.test.ts"]);
  });

  it("a .vitepress edit selects its sibling test and is no page", () => {
    const files = ["docs/grammar/.vitepress/lib/sidebar.ts", "docs/grammar/.vitepress/lib/sidebar.test.ts", "docs/grammar/.vitepress/notes.md"];
    assert.deepEqual(core(changedScope([files[0]!, files[2]!], tree(...files))), { pages: [], tests: ["docs/grammar/.vitepress/lib/sidebar.test.ts"], corpus: false });
  });

  it("a data-only edit selects no page and no test", () => {
    const exists = tree("data/lexicon.json", "docs/meta/interpreter.md");
    assert.deepEqual(core(changedScope(["data/lexicon.json", "docs/meta/interpreter.md"], exists)), { pages: [], tests: [], corpus: false });
  });

  it("a deleted file selects nothing", () => {
    assert.deepEqual(core(changedScope(["src/gone.ts"], tree("src/gone.test.ts"))), { pages: [], tests: [], corpus: false });
  });

  it("a page with a Practice section turns on the whole-corpus lint", () => {
    const pages = ["docs/grammar/basics/nouns.md", "docs/grammar/basics/verbs.md"];
    const scope = changedScope(pages, tree(...pages), (rel) => rel.endsWith("verbs.md"));
    assert.deepEqual(core(scope), { pages, tests: [], corpus: true });
  });

  it("the drill allowlist or a core column turns on the whole-corpus lint", () => {
    for (const path of ["docs/meta/procedures/drill-generation.md", "data/lexicon-published.csv", "data/lexicon-compounds.csv"]) {
      assert.deepEqual(core(changedScope([path], tree(path))), { pages: [], tests: [], corpus: true }, path);
    }
  });

  it("a form table, deleted or not, or a data file with a job column turns on the whole-corpus lint", () => {
    const withJobs = readdirSync(DATA).filter((file) => file.endsWith(".csv") && /^[^\n]*\bjob\b/.test(readFileSync(join(DATA, file), "utf8")));
    assert.deepEqual(withJobs.map((file) => `data/${file}`), [...JOB_DATA]);
    for (const path of ["src/grammar/forms/join-series.ts", ...JOB_DATA]) assert.equal(changedScope([path], tree()).corpus, true, path);
  });

  it("a deleted grammar page turns on the whole-corpus lint", () => {
    assert.deepEqual(core(changedScope(["docs/grammar/gone.md"], tree())), { pages: [], tests: [], corpus: true });
  });

  it("a test file outside src/, scripts/ and .vitepress is not run", () => {
    assert.deepEqual(changedScope(["tools/x.test.ts"], tree("tools/x.test.ts")).tests, []);
  });
});

describe("LINT_JOBS", () => {
  const repo = fileURLToPath(new URL("../../", import.meta.url));
  const lints = LINT_JOBS.map((j) => j.label);

  it("runs every label the build reports or names it in NOT_SCOPED, never both, and only root tsc besides", () => {
    const left = Object.keys(NOT_SCOPED);
    assert.deepEqual([...lints, ...left].sort(), ["tsc", ...jobLabels()].sort());
  });

  it("runs the build's command for a job, and for a part of one the script whose build job it is", () => {
    for (const { label, cmd, args } of LINT_JOBS) {
      const job = BUILD_JOBS.find((j) => j.label === label);
      if (job) assert.deepEqual([cmd.replace("node_modules/.bin/", ""), args], [job.command, job.args], label);
      const script = args.find((arg) => !arg.startsWith("--") && /\.(?:ts|mjs)$/.test(arg));
      if (script) assert.ok(existsSync(join(repo, script)), script);
    }
  });
});

describe("scopedJobs", () => {
  /** The arguments the build starts `lint ageben` with, the preload that seeds its parser included. */
  const agebenArgs = BUILD_JOBS.find((job) => job.label === "lint ageben")!.args;

  it("runs only the lints when nothing is scoped", () => {
    assert.deepEqual(
      scopedJobs(full({ pages: [], tests: [], corpus: false })).map((j) => j.label),
      LINT_JOBS.map((j) => j.label),
    );
  });

  it("adds lint ageben on the pages, then one-shard tests on the files", () => {
    const jobs = scopedJobs(full({ pages: ["docs/grammar/a.md"], tests: ["src/a.test.ts"], corpus: false }));
    const [ageben, test] = jobs.slice(-2);
    assert.deepEqual(ageben!.args, [...agebenArgs, "docs/grammar/a.md"]);
    assert.equal(ageben!.env?.["INIT_CWD"], "", "the repo-relative pages resolve against the job's cwd");
    assert.equal(test!.label, "test");
    assert.deepEqual(test!.args, ["test", "--silent", "--", "src/a.test.ts"]);
    assert.equal(test!.env?.["TEST_SHARDS"], "1");
  });

  it("runs the tests in one shard up to the limit, and in three above it, two of them for the files that import the parser", () => {
    const shards = (count: number) => testJob(Array.from({ length: count }, (_, i) => `src/a${i}.test.ts`)).env?.["TEST_SHARDS"];
    assert.equal(shards(ONE_SHARD_TESTS), "1");
    assert.equal(shards(ONE_SHARD_TESTS + 1), "3");
  });

  it("pads spoiler blanks on the changed pages first", () => {
    const [pad] = scopedJobs(full({ pages: ["docs/grammar/a.md"], tests: [], corpus: false }));
    assert.equal(pad!.label, "pad spoiler blanks");
    assert.deepEqual(pad!.args, ["scripts/pad-exercise-spoiler-blanks.ts", "docs/grammar/a.md"]);
    assert.equal(pad!.env?.["INIT_CWD"], "");
    assert.ok(!scopedJobs(full({ pages: [], tests: [], corpus: false })).some((j) => j.label === "pad spoiler blanks"));
  });

  it("runs lint ageben with no page arguments for a checkpoint change, even with no pages", () => {
    for (const pages of [["docs/grammar/a.md"], []]) {
      const ageben = scopedJobs(full({ pages, tests: [], corpus: true })).find((j) => j.label === "lint ageben");
      assert.deepEqual(ageben?.args, agebenArgs);
    }
  });

  it("counts lint ageben as partial only when it ran on pages", () => {
    assert.deepEqual([...partialJobs(full({ pages: ["docs/grammar/a.md"], tests: [], corpus: false }))].sort(), ["lint ageben", "test"]);
    assert.deepEqual([...partialJobs(full({ pages: ["docs/grammar/a.md"], tests: [], corpus: true }))], ["test"]);
  });

  it("never writes cheat sheet blocks and runs no site build, game lint, eslint or flashcards", () => {
    const jobs = scopedJobs(full({ pages: ["docs/grammar/a.md"], tests: ["src/a.test.ts"], corpus: false }));
    assert.ok(!jobs.some((j) => j.args.includes("--write")));
    for (const label of ["docs:publish", "lint game", "eslint", "flashcards"]) {
      assert.ok(!jobs.some((j) => j.label === label), label);
    }
  });
});

describe("regeneratedBlockKeys", () => {
  const head = "cheat sheet blocks | Cheat sheet generated blocks (N)";
  const foot = "cheat sheet blocks | Run `npm run cheat-sheet-blocks -- --write` to refresh";
  const stale = (sheet: string, source: string) => `${head} | ${sheet}: generated \`${source}\` block is stale`;
  const closed = stale("to-english.md", "closed-words");

  it("explains a stale block whose data input changed, with the job's header and footer", () => {
    const keys = [head, closed, foot, "lint anchors | x"];
    assert.deepEqual([...regeneratedBlockKeys(keys, ["data/closed-words.csv"])].sort(), [closed, foot, head].sort());
  });

  it("explains a stale block when a grammar page changed, since its links show section titles", () => {
    const block = stale("hooks.md", "boundaries");
    assert.ok(regeneratedBlockKeys([head, block, foot], ["docs/grammar/beginner/topic.md"]).has(block));
  });

  it("does not explain a block whose inputs the change leaves alone", () => {
    assert.equal(regeneratedBlockKeys([head, closed, foot], ["data/lexicon-overlays.csv", "src/forms/word.ts"]).size, 0);
  });

  it("does not explain a stale block on a sheet the change edited", () => {
    assert.equal(regeneratedBlockKeys([head, closed, foot], ["data/closed-words.csv", "docs/grammar/cheat-sheets/to-english.md"]).size, 0);
  });

  it("keeps the header and footer when another block error stays", () => {
    const broken = `${head} | pronouns.md: anchor x.md#y lands in no section`;
    const got = regeneratedBlockKeys([head, closed, broken, foot], ["data/closed-words.csv"]);
    assert.deepEqual([...got], [closed]);
  });

  it("does not count a cheat sheet page as a changed grammar page", () => {
    const block = stale("hooks.md", "boundaries");
    assert.equal(regeneratedBlockKeys([head, block, foot], ["docs/grammar/cheat-sheets/other.md"]).size, 0);
  });

  it("throws on a stale block whose source has no inputs entry", () => {
    const block = stale("hooks.md", "no-such-source");
    assert.throws(() => regeneratedBlockKeys([head, block, foot], ["data/closed-words.csv"]), /no-such-source.*BLOCK_INPUTS/);
  });
});

describe("regeneratedBlockKeys: grammar-rows blocks", () => {
  const head = "grammar rows | Grammar row blocks (N)";
  const foot = "grammar rows | Run `npm run grammar-rows -- --render --write` to refresh";
  const summary = "grammar rows | grammar-rows --check";
  const stale = (page: string) => `${head} | ${page}: grammar-rows blocks or trait badges are stale`;
  const holder = stale("docs/grammar/intermediate/holder.md");
  const missing = `${head} | docs/grammar/beginner/joins.md: N trait badge(s) missing`;

  it("explains a stale block when a row file changed and its page did not, with the header, footer and summary", () => {
    const keys = [summary, head, holder, foot, "lint anchors | x"];
    assert.deepEqual([...regeneratedBlockKeys(keys, ["src/grammar/knowing/holder.ts"])].sort(), [foot, head, holder, summary].sort());
  });

  it("explains a missing badge as it does a stale page, but not on a page the change edited", () => {
    const keys = [summary, head, holder, missing, foot];
    assert.deepEqual([...regeneratedBlockKeys(keys, ["src/grammar/hooks/joined.ts"])].sort(), [...keys].sort());
    assert.ok(!regeneratedBlockKeys(keys, ["src/grammar/hooks/joined.ts", "docs/grammar/beginner/joins.md"]).has(missing));
  });

  it("does not explain a block on a page the change edited, nor one with no row or inventory change, only the frame", () => {
    assert.deepEqual([...regeneratedBlockKeys([head, holder, foot], ["src/grammar/knowing/holder.ts", "docs/grammar/intermediate/holder.md"])].sort(), [foot, head].sort());
    assert.deepEqual([...regeneratedBlockKeys([head, holder, foot], ["src/forms/word.ts"])].sort(), [foot, head].sort());
  });

  it("keeps a check finding when the blocks are explained", () => {
    const finding = "grammar rows | findings: | src/grammar/knowing/holder.ts x [cite] y";
    assert.ok(!regeneratedBlockKeys([summary, finding, head, holder, foot], ["data/closed-words.csv"]).has(finding));
  });

  it("leaves only a real finding beside the judged-page lines, whatever changed", () => {
    const finding = "grammar rows | no verdict on a judged page (back it by a row's cite, or add a prose.noise or prose.pending entry): | docs/grammar/intermediate/x.md:N #holder [unquoted] It always holds.";
    const judged = ["intermediate/aa.md", "advanced/bb.md", "beginner/cc.md"].map((p) => `grammar rows | grammar-rows --prose ${p} (judged)`);
    const summaries = ["grammar rows | grammar-rows --prose summaries", "grammar rows | grammar-rows --prose summaries dd.md (judged)", "grammar rows | list in tmp/logs/grammar-rows-summaries.txt"];
    const keys = [summary, "grammar rows | grammar-rows --prose", ...judged, "grammar rows | list in tmp/logs/grammar-rows-prose.txt", ...summaries, finding];
    for (const changed of [["docs/grammar/intermediate/x.md"], ["src/grammar/knowing/holder.ts"]]) {
      const got = regeneratedBlockKeys(keys, changed);
      assert.deepEqual(keys.filter((k) => !got.has(k)), [finding]);
    }
  });
});

describe("regeneratedBlockKeys: read-by blocks and --prose lines, keyed as verify keys them", () => {
  const readersFoot = "Fix: run `npm run page-readers -- --write` for a missing or stale block; fix a registry or anchor problem at its source.";
  const readers = (...pages: string[]) =>
    jobKeys({ label: "page readers", ok: false, lines: [`Read-by blocks (${pages.length}):`, ...pages.map((p) => `  ${p}`), readersFoot] });
  const proseLines = (n: number) => [
    `grammar-rows --prose: ${n} judged page(s); entries: 3 noise, 1 pending`,
    // Page names differ in letters, as real ones do: digits fold to N in a key.
    ...Array.from({ length: n }, (_, i) => `grammar-rows --prose intermediate/page-${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26))}.md (judged): 4 sentence(s) with an absolute; 4 backed, 0 noise, 0 pending; 0 with no verdict (0 …, 0 …, 0 …)`),
    "list in tmp/logs/grammar-rows-prose.txt",
  ];
  const rows = (pages: string[], extra: string[] = []) =>
    jobKeys({
      label: "grammar rows",
      ok: false,
      lines: [
        `Grammar row blocks (${pages.length}):`,
        ...pages.map((p) => `  ${p}: grammar-rows blocks or trait badges are stale`),
        "Run `npm run grammar-rows -- --render --write` to refresh.",
        ...proseLines(45),
        ...extra,
      ],
    });
  const x = "docs/grammar/intermediate/x.md";
  const y = "docs/grammar/advanced/y.md";
  const anchors = "lint anchors | docs/grammar/z.md | #gone lands nowhere";
  // R6 call 43 of the speech-dependents run: a src/grammar/ change, stale blocks on pages it left alone.
  const r6 = () => [...readers(`${x}: read-by block stale`, `${y}: read-by block stale`), ...rows([x, y]), anchors];

  it("explains every stale-block key and frame line of a src/grammar/ change but the unrelated key (R6 call 43)", () => {
    const keys = r6();
    const got = regeneratedBlockKeys(keys, ["src/grammar/dependents/hinges.ts"]);
    assert.deepEqual(keys.filter((k) => !got.has(k)), [anchors]);
  });

  it("does not explain the read-by block of a page the change edited, nor its job's frame", () => {
    const keys = r6();
    const got = regeneratedBlockKeys(keys, ["src/grammar/dependents/hinges.ts", x]);
    const left = keys.filter((k) => k.startsWith("page readers | ") && !got.has(k));
    assert.deepEqual(left.sort(), ["page readers | Fix", "page readers | Read-by blocks (N)", `page readers | Read-by blocks (N) | ${x}: read-by block stale`].sort());
    assert.ok(got.has(`page readers | Read-by blocks (N) | ${y}: read-by block stale`));
  });

  it("explains no read-by key for a change with no src/ path", () => {
    const got = regeneratedBlockKeys(r6(), ["docs/meta/interpreter.md"]);
    assert.ok(![...got].some((k) => k.startsWith("page readers | ")));
  });

  it("keeps a missing block and its job's frame, and a prose finding but not the grammar-rows frame", () => {
    const keys = [
      ...readers(`${x}: read-by block stale`, `${y}: read-by block missing`),
      ...rows([x], ["no verdict on a judged page (back it by a row's cite, or add a prose.noise or prose.pending entry):", `  ${x}:12 #holder [unquoted] It always holds.`]),
    ];
    const got = regeneratedBlockKeys(keys, ["src/grammar/dependents/hinges.ts"]);
    const left = keys.filter((k) => !got.has(k));
    assert.ok(left.includes(`page readers | Read-by blocks (N) | ${y}: read-by block missing`));
    assert.ok(left.includes("page readers | Read-by blocks (N)") && left.includes("page readers | Fix"));
    assert.ok(left.some((k) => k.startsWith("grammar rows | no verdict on a judged page") && k.endsWith("It always holds.")));
    const frame = ["grammar rows | Grammar row blocks (N)", "grammar rows | grammar-rows --prose", "grammar rows | list in tmp/logs/grammar-rows-prose.txt"];
    assert.ok(!left.some((k) => frame.includes(k) || k.includes("(judged)")));
  });

  it("explains the list-past-the-cap line unless a changed grammar page could be among the unprinted ones", () => {
    const more = "  … 12 more; full list in tmp/logs/page-readers.log";
    const keys = jobKeys({ label: "page readers", ok: false, lines: ["Read-by blocks (13):", `  ${x}: read-by block stale`, more, readersFoot] });
    const moreKey = keys.find((k) => k.includes(" more; "))!;
    assert.ok(regeneratedBlockKeys(keys, ["src/grammar/dependents/hinges.ts"]).has(moreKey));
    assert.ok(!regeneratedBlockKeys(keys, ["src/grammar/dependents/hinges.ts", y]).has(moreKey));
  });
});

describe("passedBlockKeys and staleBlockFixes: a unit worktree and an owner's checkout", () => {
  const x = "docs/grammar/intermediate/x.md";
  const readersFoot = "Fix: run `npm run page-readers -- --write` for a missing or stale block; fix a registry or anchor problem at its source.";
  const keys = [
    ...jobKeys({ label: "page readers", ok: false, lines: ["Read-by blocks (1):", `  ${x}: read-by block stale`, readersFoot] }),
    ...jobKeys({ label: "grammar rows", ok: false, lines: ["Grammar row blocks (1):", `  ${x}: grammar-rows blocks or trait badges are stale`, "Run `npm run grammar-rows -- --render --write` to refresh."] }),
  ];
  const changed = ["src/grammar/dependents/hinges.ts"];

  it("in a unit worktree passes every stale block the change explains, as regeneratedBlockKeys does", () => {
    assert.deepEqual([...passedBlockKeys(keys, changed, true)].sort(), [...regeneratedBlockKeys(keys, changed)].sort());
    assert.deepEqual(keys.filter((k) => !passedBlockKeys(keys, changed, true).has(k)), []);
  });

  it("elsewhere keeps the stale read-by and grammar-rows blocks, passing only the grammar-rows frame, and names each --write", () => {
    const left = keys.filter((k) => !passedBlockKeys(keys, changed, false).has(k));
    assert.ok(left.includes(`page readers | Read-by blocks (N) | ${x}: read-by block stale`));
    assert.ok(left.includes(`grammar rows | Grammar row blocks (N) | ${x}: grammar-rows blocks or trait badges are stale`));
    assert.ok(!left.some((k) => k.startsWith("grammar rows | Run ")));
    assert.deepEqual(staleBlockFixes(left), ["fix: npm run grammar-rows -- --render --write", "fix: npm run page-readers -- --write"]);
  });

  it("names the cheat-sheet write, and for stale stamps the render of their pages", () => {
    const sheet = "cheat sheet blocks | Stale blocks | closed-words.md: generated `closed-words` block is stale";
    const stamps = jobKeys({
      label: "grammar rows",
      ok: false,
      lines: [
        "Section stamps the rows no longer match; read each section's prose and summary, then run `npm run grammar-rows -- --confirm PAGE#ID` (list in tmp/logs/grammar-rows-stamps.txt):",
        "docs/grammar/intermediate/holder.md#holder (src/grammar/knowing/holder.ts): the rows changed since the stamp (confirmed by agent 2026-12-01)",
        "  confirm: npm run grammar-rows -- --confirm holder.md#holder",
        "docs/grammar/beginner/joins.md#lists (src/grammar/joins/lists.ts): the rows changed since the stamp (first stamp by user 2026-11-02)",
      ],
    });
    const fixes = staleBlockFixes([sheet, ...stamps]);
    assert.equal(fixes[0], "fix: npm run cheat-sheet-blocks -- --write");
    assert.match(fixes[1]!, /^fix: npm run grammar-rows -- --render holder\.md joins\.md \(/);
    assert.deepEqual(staleBlockFixes(["lint anchors | x"]), []);
  });
});

describe("changedScope: row files and the registry's importers", () => {
  const solveFns = "src/interpret/solve-fns.test.ts";
  const row = "src/grammar/joins/clauses.ts";
  const importers = (source: string) => (source === GRAMMAR_REGISTRY ? [solveFns] : []);
  const rows = rowFilesOf('import { writeTraitFiles } from "./expand.js";\nimport { grammar as joinClauses } from "./joins/clauses.js";\n');

  it("reads the row files off the registry's imports, and finds them in the real one", () => {
    assert.deepEqual([...rows], [row]);
    const root = fileURLToPath(new URL("../../", import.meta.url));
    const real = rowFilesOf(readFileSync(join(root, GRAMMAR_REGISTRY), "utf8"));
    assert.ok(real.has(row) && real.size > 30 && [...real].every((file) => existsSync(join(root, file))));
  });

  it("selects the tests that import the registry for a change to one row file, and not for another src/grammar/ file", () => {
    assert.ok(changedScope([row], tree(row, solveFns), undefined, undefined, importers, undefined, rows).tests.includes(solveFns));
    assert.ok(!changedScope(["src/grammar/types.ts"], tree("src/grammar/types.ts", solveFns), undefined, undefined, importers, undefined, rows).tests.includes(solveFns));
  });
});

describe("changedScope: a test's git scenes", () => {
  it("a change to the module a scene calls selects the test that replays the scene (shared-store.ts, verify-reuse.test.ts)", () => {
    // verify-reuse.test.ts reaches shared-store.ts only through its scene file, so its own imports alone missed a change to it.
    const root = fileURLToPath(new URL("../../", import.meta.url));
    const test = "scripts/lib/verify-reuse.test.ts";
    const index = directImporterIndex([test], readProject(join(root, "tsconfig.json")).options, root, undefined, isSceneFile);
    const importers = (source: string) => [...(index.get(source) ?? [])];
    assert.deepEqual(changedScope(["scripts/lib/shared-store.ts"], tree("scripts/lib/shared-store.ts", test), undefined, undefined, importers).tests, [test]);
  });
});

describe("changedScope: docs and code", () => {
  it("a Markdown-only change skips tsc and runs the tests that read the docs", () => {
    const notes = "docs/meta/interpreter.md";
    const reader = "src/interpret/classes.test.ts";
    const scope = changedScope([notes], tree(notes, reader), undefined, (docs) => (docs.includes(notes) ? [reader, "src/gone.test.ts"] : []));
    assert.deepEqual(scope, { pages: [], tests: [reader], corpus: false, code: false, docs: [notes], projects: [] });
    assert.ok(!scopedJobs(scope).some((j) => j.label === "tsc"));
    assert.deepEqual(scopedJobs(scope).at(-1)!.args.slice(-1), [reader]);
  });

  it("a code change runs tsc and the tests that recorded reading a changed file, a JSON file's readers here", () => {
    const version = "scripts/lib/full-check-passes.json";
    const reader = "scripts/lib/full-check-run.test.ts";
    let asked: readonly string[] = ["unset"];
    const scope = changedScope([version, "src/a.ts"], tree(version, "src/a.ts", reader), undefined, (paths) => ((asked = paths), [reader]));
    assert.deepEqual([scope.code, asked, scope.tests], [true, [version, "src/a.ts"], [reader]]);
    assert.ok(scopedJobs(scope).some((j) => j.label === "tsc"));
  });

  it("a change under the vitepress project runs its tsc job, and a change elsewhere does not", () => {
    const labels = (path: string) => scopedJobs(changedScope([path], tree(path))).map((j) => j.label).filter((l) => l.startsWith("tsc "));
    assert.deepEqual(labels("docs/grammar/.vitepress/theme/index.ts"), ["tsc vitepress"]);
    assert.deepEqual(labels("docs/grammar/.vitepress/components/GlossOverlay.vue"), ["tsc vitepress"]);
    const site = scopedJobs(changedScope(["docs/grammar/.vitepress/theme/Layout.vue"], tree("docs/grammar/.vitepress/theme/Layout.vue"))).find((j) => j.label === "tsc vitepress");
    assert.equal(site?.cmd, "node_modules/.bin/vue-tsc");
    assert.deepEqual(labels("src/a.ts"), []);
  });

  it("a source edit selects the tests that import it directly, besides its sibling", () => {
    const src = "src/grammar/hooks/discourse.ts";
    const importers = (source: string) => (source === src ? ["src/grammar/expand.test.ts", "src/gone.test.ts"] : []);
    const scope = changedScope([src], tree(src, "src/grammar/hooks/discourse.test.ts", "src/grammar/expand.test.ts"), undefined, undefined, importers);
    assert.deepEqual(scope.tests, ["src/grammar/expand.test.ts", "src/grammar/hooks/discourse.test.ts"]);
  });

  it("a new file selects the tests that list its folder, and a file in another folder does not", () => {
    const lister = "src/realize/meaning.test.ts";
    const folders = (dir: string, recursive: boolean) => (!recursive && dir === "src/realize" ? [lister, "src/gone.test.ts"] : []);
    const scoped = (path: string) => changedScope([path], tree(path, lister), undefined, undefined, undefined, folders).tests;
    assert.deepEqual(scoped("src/realize/x.ts"), [lister]);
    assert.deepEqual(scoped("src/realize/fixtures/x.json"), []);
    assert.deepEqual(scoped("src/interpret/x.ts"), []);
  });

  it("a file in a subfolder of a recursively listed folder selects that folder's recursive listers", () => {
    const walker = "src/interpret/standing.test.ts";
    const plain = "src/realize/meaning.test.ts";
    const folders = (dir: string, recursive: boolean) => (dir === "docs/grammar" ? (recursive ? [walker] : [walker, plain]) : []);
    const scoped = (path: string) => changedScope([path], tree(path, walker, plain), undefined, undefined, undefined, folders).tests;
    assert.deepEqual(scoped("docs/grammar/public/a.svg"), [walker]);
    assert.deepEqual(scoped("docs/grammar/.vitepress/theme/a/b.css"), [walker]);
    assert.deepEqual(scoped("docs/grammar/a.json"), [walker, plain]);
    assert.deepEqual(scoped("docs/meta/a.json"), []);
  });

  it("asks for the changed file's folder, then each parent recursively", () => {
    const asked: string[] = [];
    changedScope(["src/a/b/c.ts"], tree("src/a/b/c.ts"), undefined, undefined, undefined, (dir, recursive) => (asked.push(`${dir}${recursive ? " (recursive)" : ""}`), []));
    assert.deepEqual(asked, ["src/a/b", "src/a (recursive)", "src (recursive)", ". (recursive)"]);
  });

  it("a changed test or Markdown file asks for no folder listers", () => {
    const asked: string[] = [];
    const paths = ["src/a.test.ts", "docs/grammar/a.md"];
    changedScope(paths, tree(...paths), undefined, undefined, undefined, (dir) => (asked.push(dir), []));
    assert.deepEqual(asked, []);
  });

  it("a changed test file asks for no importers", () => {
    const asked: string[] = [];
    const test = "src/a.test.ts";
    changedScope([test], tree(test), undefined, undefined, (source) => (asked.push(source), []));
    assert.deepEqual(asked, []);
  });

  it("a deleted doc still selects its readers", () => {
    const scope = changedScope(["docs/meta/gone.md"], tree("src/r.test.ts"), undefined, () => ["src/r.test.ts"]);
    assert.deepEqual([scope.docs, scope.tests, scope.code], [["docs/meta/gone.md"], ["src/r.test.ts"], false]);
  });
});
