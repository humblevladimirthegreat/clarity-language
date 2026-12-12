import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CliRefusal } from "../src/define-cli.mjs";
import {
  checkLedger,
  cli,
  dormantChanges,
  gitHasCommit,
  gitIsShallow,
  LEDGER_PATH,
  main,
  openLines,
  opportunityLines,
  parseLedger,
  setLedgerStatus,
  setOpportunityStatus,
  triageLines,
} from "./optimization-ledger.ts";
import { git } from "./lib/git-run.ts";
import { gitCalls, gitFail, mockGit } from "./lib/git-mock.ts";
import type { ProbeEvidence } from "./lib/ledger-probe.ts";

const KNOWN = new Set(["abc1234", "def5678", "1234abc"]);
const known = (sha: string) => KNOWN.has(sha);

const entry = (heading: string, status: string, extra: Partial<Record<string, string>> = {}) => {
  const fields: Record<string, string> = {
    Tier: "unattended",
    Applied: "2026-12-01, `abc1234`, `tips-from_alpha.md` #2",
    Cause: "workers reread the outline",
    Change: "`scripts/outline.ts`, `docs/meta/code-layout.md`",
    Expected: "300k weighted tokens per run",
    Watch: "outline calls per worker in the token report",
    Harm: "workers miss a section",
    Probe: "",
    Status: status,
    Runs: "",
    ...extra,
  };
  const written = Object.entries(fields).filter(([k, v]) => k !== "Probe" || v);
  return [`### ${heading}`, "", ...written.map(([k, v]) => `- **${k}:**${v ? ` ${v}` : ""}`)].join("\n");
};

const opportunity = (key: string, status: string, notified = "none") =>
  [
    `### ${key}`,
    "",
    "- **Cause:** the build runs twice",
    "- **Estimate:** 600k per run, 2 retros, 1.2M in total",
    "- **Fix size:** small, one script",
    "- **Source:** `tips-from_alpha.md`, `tips-from_beta.md`",
    `- **Notified:** ${notified}`,
    `- **Status:** ${status}`,
  ].join("\n");

const page = (opportunities: string[], entries: string[]) =>
  ["# Optimization ledger", "", "Intro.", "", "## Opportunities", "", "<!--", "### <cause key>", "-->", "", ...opportunities, "", "## Entries", "", ...entries, ""].join(
    "\n",
  );

const FIXTURE = page(
  [
    opportunity("double-build", "open", "2026-12-02, 1.2M"),
    opportunity("slow-sweep", "queued"),
    opportunity("long-briefs", "dismissed"),
    opportunity("stale-cache", "done"),
  ],
  [
    entry("OPT-001 Trim outlines", "trial", {
      Runs: "\n  - lexicon-review 2026-12-02: held, 40 fewer outline calls\n  - grammar-map 2026-12-03: unclear, too few workers",
    }),
    entry("OPT-002 Cache the sweep", "kept", { Tier: "user-applied", Applied: "2026-11-20, `def5678`, by hand" }),
    entry("OPT-003 Batch probes", "deferred: until a plan runs more than 20 probes"),
    entry("OPT-004 Shorter digests", "reverted `1234abc` 2026-12-03: workers broke the reserved list"),
    entry("OPT-005 Skip round-trip", "`regressed`"),
    entry("OPT-006 Old outline trim", "superseded by OPT-001"),
  ],
);

describe("parseLedger", () => {
  it("reads every field and status of the fixture", () => {
    const ledger = parseLedger(FIXTURE);
    assert.deepEqual(ledger.problems, []);
    assert.deepEqual(checkLedger(ledger, known), []);
    assert.deepEqual(
      ledger.opportunities.map((o) => o.status),
      ["open", "queued", "dismissed", "done"],
    );
    const [first] = ledger.opportunities;
    assert.equal(first!.key, "double-build");
    assert.equal(first!.cause, "the build runs twice");
    assert.equal(first!.fixSize, "small, one script");
    assert.deepEqual(first!.source, ["tips-from_alpha.md", "tips-from_beta.md"]);
    assert.deepEqual(first!.notified, { date: "2026-12-02", total: "1.2M" });
    assert.equal(ledger.opportunities[1]!.notified, null);

    assert.deepEqual(
      ledger.entries.map((e) => [e.id, e.status?.kind]),
      [
        ["OPT-001", "trial"],
        ["OPT-002", "kept"],
        ["OPT-003", "deferred"],
        ["OPT-004", "reverted"],
        ["OPT-005", "regressed"],
        ["OPT-006", "superseded"],
      ],
    );
    const [opt1, opt2, opt3, opt4, , opt6] = ledger.entries;
    assert.equal(opt1!.title, "Trim outlines");
    assert.equal(opt1!.tier, "unattended");
    assert.deepEqual(opt1!.applied, { date: "2026-12-01", commit: "abc1234", source: "tips-from_alpha.md #2" });
    assert.deepEqual(opt1!.change, ["scripts/outline.ts", "docs/meta/code-layout.md"]);
    assert.equal(opt1!.expected, "300k weighted tokens per run");
    assert.equal(opt1!.watch, "outline calls per worker in the token report");
    assert.equal(opt1!.harm, "workers miss a section");
    assert.deepEqual(
      opt1!.runs.map(({ plan, date, verdict, evidence }) => ({ plan, date, verdict, evidence })),
      [
        { plan: "lexicon-review", date: "2026-12-02", verdict: "held", evidence: "40 fewer outline calls" },
        { plan: "grammar-map", date: "2026-12-03", verdict: "unclear", evidence: "too few workers" },
      ],
    );
    assert.equal(opt2!.tier, "user-applied");
    assert.deepEqual(opt3!.status, { kind: "deferred", detail: "until a plan runs more than 20 probes", trigger: "until a plan runs more than 20 probes" });
    assert.deepEqual(opt4!.status, {
      kind: "reverted",
      detail: "1234abc 2026-12-03: workers broke the reserved list",
      commit: "1234abc",
      date: "2026-12-03",
      reason: "workers broke the reserved list",
    });
    assert.deepEqual(opt6!.status, { kind: "superseded", detail: "by OPT-001", by: "OPT-001" });
  });

  it("lists the open items", () => {
    const ledger = parseLedger(FIXTURE);
    assert.deepEqual(openLines(ledger), [
      "OPT-001 trial: Trim outlines; watch: outline calls per worker in the token report",
      "OPT-003 deferred (until a plan runs more than 20 probes): Batch probes; watch: outline calls per worker in the token report",
      "OPT-005 regressed: Skip round-trip; watch: outline calls per worker in the token report",
      "opportunity double-build: 600k per run, 2 retros, 1.2M in total; fix size: small, one script",
    ]);
    assert.deepEqual(opportunityLines(ledger), [
      "double-build: 600k per run, 2 retros, 1.2M in total; fix size: small, one script; notified: 2026-12-02, 1.2M",
    ]);
  });

  it("fails a duplicate id", () => {
    const ledger = parseLedger(page([], [entry("OPT-001 One", "kept"), entry("OPT-001 Two", "kept")]));
    assert.equal(ledger.problems.length, 1);
    assert.match(ledger.problems[0]!, /duplicate id OPT-001/);
  });

  it("fails a missing field", () => {
    const text = entry("OPT-001 One", "kept").replace(/\n- \*\*Watch:\*\*.*/, "");
    const problems = parseLedger(page([], [text])).problems;
    assert.equal(problems.length, 1);
    assert.match(problems[0]!, /OPT-001 One: no \*\*Watch:\*\* field/);
  });

  it("fails an unknown status", () => {
    const entryProblems = parseLedger(page([], [entry("OPT-001 One", "paused")])).problems;
    assert.equal(entryProblems.length, 1);
    assert.match(entryProblems[0]!, /unknown status `paused`/);
    const oppProblems = parseLedger(page([opportunity("x", "pending")], [])).problems;
    assert.equal(oppProblems.length, 1);
    assert.match(oppProblems[0]!, /unknown status `pending`/);
  });

  it("fails a malformed status, run, heading or a dangling supersede", () => {
    const problems = parseLedger(
      page(
        [],
        [
          entry("OPT-001 One", "deferred"),
          entry("OPT-002 Two", "reverted yesterday"),
          entry("OPT-003 Three", "superseded by OPT-009"),
          entry("OPT-004 Four", "kept", { Runs: "\n  - lexicon-review: held" }),
          entry("Five", "kept"),
        ],
      ),
    ).problems;
    assert.equal(problems.length, 5, problems.join("\n"));
  });

  it("fails a commit git does not know", () => {
    const problems = checkLedger(parseLedger(FIXTURE), (sha) => sha !== "def5678");
    assert.equal(problems.length, 1);
    assert.match(problems[0]!, /OPT-002: Applied commit def5678 is not a commit git knows/);
  });
});

describe("queued: <story id>", () => {
  it("reads the story id, and a bare queued has none", () => {
    const ledger = parseLedger(page([opportunity("a", "queued: refill-optimization-3"), opportunity("b", "`queued`")], []));
    assert.deepEqual(ledger.problems, []);
    assert.deepEqual(
      ledger.opportunities.map((o) => [o.status, o.story]),
      [
        ["queued", "refill-optimization-3"],
        ["queued", null],
      ],
    );
  });

  it("fails a queued status that names no story id", () => {
    const ledger = parseLedger(page([opportunity("a", "queued: the user asked for it")], []));
    assert.equal(ledger.problems.length, 1, ledger.problems.join("\n"));
    assert.match(ledger.problems[0]!, /queued: <story id>/);
  });
});

describe("**Probe:**", () => {
  it("is optional, and parses when present", () => {
    const ledger = parseLedger(page([], [entry("OPT-001 One", "trial"), entry("OPT-002 Two", "trial", { Probe: "`worker: bash /engine-diff/` or `hook deny-prettier`" })]));
    assert.deepEqual(checkLedger(ledger, known), []);
    const [none, two] = ledger.entries;
    assert.equal(none!.probe, null);
    assert.equal(none!.probeText, "");
    assert.deepEqual(
      two!.probe!.clauses.map((c) => [c.kind, c.agentType]),
      [
        ["bash", "worker"],
        ["hook", null],
      ],
    );
  });

  it("fails --check on a malformed probe", () => {
    const ledger = parseLedger(page([], [entry("OPT-001 One", "trial", { Probe: "`grep /x/`" })]));
    assert.deepEqual(ledger.problems, []);
    assert.equal(ledger.entries[0]!.probe, null);
    const problems = checkLedger(ledger, known);
    assert.equal(problems.length, 1, problems.join("\n"));
    assert.match(problems[0]!, /OPT-001: bad probe: `grep \/x\/`: unknown kind `grep`/);
  });
});

/** Runs sub-items with these verdicts, one a day from 2026-11-01. */
const runs = (...verdicts: string[]) => verdicts.map((v, i) => `\n  - plan-${i} 2026-11-${String(i + 1).padStart(2, "0")}: ${v}, evidence`).join("");
const idle = (n: number) => Array<string>(n).fill("not exercised");
const PROBE = "`worker: bash /engine-diff/`";

describe("dormant", () => {
  it("parses `dormant (was …)` with its earlier status, and --open leaves it out", () => {
    const ledger = parseLedger(
      page(
        [],
        [
          entry("OPT-001 One", "dormant (was trial)", { Probe: PROBE }),
          entry("OPT-002 Two", "dormant (was deferred: a later retro finds another)", { Probe: PROBE }),
          entry("OPT-003 Three", "trial"),
        ],
      ),
    );
    assert.deepEqual(ledger.problems, []);
    const [one, two] = ledger.entries;
    assert.deepEqual(one!.status, { kind: "dormant", detail: "was trial", was: { kind: "trial", detail: "" }, wasText: "trial" });
    assert.equal(two?.status?.kind === "dormant" && two.status.was.kind, "deferred");
    assert.equal(two?.status?.kind === "dormant" && two.status.wasText, "deferred: a later retro finds another");
    assert.deepEqual(
      openLines(ledger).map((l) => l.split(" ")[0]),
      ["OPT-003"],
    );
  });

  it("refuses a dormant status with no earlier status, or one that was not trial or deferred", () => {
    const problems = parseLedger(page([], [entry("OPT-001 One", "dormant"), entry("OPT-002 Two", "dormant (was kept)")])).problems;
    assert.equal(problems.length, 2, problems.join("\n"));
    assert.match(problems[0]!, /dormant needs `dormant \(was <earlier status>\)`/);
    assert.match(problems[1]!, /was trial or deferred, not kept/);
  });

  it("sets an entry with a probe on its tenth trailing not exercised, not its ninth, and never one with no probe", () => {
    const ledger = parseLedger(
      page(
        [],
        [
          entry("OPT-001 Ten", "trial", { Probe: PROBE, Runs: runs("helped", ...idle(10)) }),
          entry("OPT-002 Nine", "trial", { Probe: PROBE, Runs: runs("helped", ...idle(9)) }),
          entry("OPT-003 No probe", "trial", { Runs: runs(...idle(12)) }),
          entry("OPT-004 Deferred", "deferred: until a plan runs 20 probes", { Probe: PROBE, Runs: runs(...idle(10)) }),
          entry("OPT-005 Broken", "trial", { Runs: runs(...idle(9), "no effect", "not exercised") }),
          entry("OPT-006 Kept", "kept", { Probe: PROBE, Runs: runs(...idle(10)) }),
        ],
      ),
    );
    assert.deepEqual(ledger.problems, []);
    assert.deepEqual(dormantChanges(ledger), [
      { id: "OPT-001", from: "trial", to: "dormant (was trial)" },
      { id: "OPT-004", from: "deferred: until a plan runs 20 probes", to: "dormant (was deferred: until a plan runs 20 probes)" },
    ]);
  });

  it("brings a dormant entry back to its earlier status when its last run is exercised", () => {
    const ledger = parseLedger(
      page(
        [],
        [
          entry("OPT-001 Back", "dormant (was deferred: a later retro)", { Probe: PROBE, Runs: runs(...idle(10), "helped") }),
          entry("OPT-002 Still", "dormant (was trial)", { Probe: PROBE, Runs: runs(...idle(11)) }),
          entry("OPT-003 No runs", "dormant (was trial)", { Probe: PROBE }),
        ],
      ),
    );
    assert.deepEqual(dormantChanges(ledger), [{ id: "OPT-001", from: "dormant (was deferred: a later retro)", to: "deferred: a later retro" }]);
  });

  it("is the --dormant flag, which rewrites only those Status lines", () => {
    const dir = mkdtempSync(join(tmpdir(), "optimization-ledger-dormant-"));
    try {
      const file = join(dir, "ledger.md");
      const before = page(
        [opportunity("x", "open")],
        [
          entry("OPT-001 Ten", "trial", { Probe: PROBE, Runs: runs(...idle(10)) }),
          entry("OPT-002 Back", "dormant (was trial)", { Probe: PROBE, Runs: runs(...idle(10), "no effect") }),
          entry("OPT-003 Nine", "trial", { Probe: PROBE, Runs: runs(...idle(9)) }),
        ],
      );
      writeFileSync(file, before);
      const out: string[] = [];
      assert.equal(main(["--dormant"], { file, print: (l) => out.push(l), commitExists: known }), 0);
      assert.deepEqual(out, ["OPT-001: trial -> dormant (was trial)", "OPT-002: dormant (was trial) -> trial"]);
      const after = readFileSync(file, "utf8");
      const old = before.split("\n");
      const changed = after.split("\n").flatMap((line, i) => (line === old[i] ? [] : [[old[i], line]]));
      assert.deepEqual(changed, [
        ["- **Status:** trial", "- **Status:** dormant (was trial)"],
        ["- **Status:** dormant (was trial)", "- **Status:** trial"],
      ]);
      out.length = 0;
      assert.equal(main(["--dormant"], { file, print: (l) => out.push(l), commitExists: known }), 0);
      assert.deepEqual(out, []);
      assert.equal(readFileSync(file, "utf8"), after);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("setOpportunityStatus", () => {
  let dir = "";
  let file = "";
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "optimization-ledger-set-"));
    file = join(dir, "ledger.md");
    writeFileSync(file, FIXTURE);
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("rewrites only that opportunity's Status line", () => {
    setOpportunityStatus("double-build", "queued: fix-double-build", file);
    const after = readFileSync(file, "utf8");
    const before = FIXTURE.split("\n");
    const changed = after.split("\n").flatMap((line, i) => (line === before[i] ? [] : [[before[i], line]]));
    assert.deepEqual(changed, [["- **Status:** open", "- **Status:** queued: fix-double-build"]]);
    const o = parseLedger(after).opportunities.find((x) => x.key === "double-build")!;
    assert.deepEqual([o.status, o.story], ["queued", "fix-double-build"]);
    setOpportunityStatus("double-build", "done", file);
    assert.equal(parseLedger(readFileSync(file, "utf8")).opportunities[0]!.status, "done");
  });

  it("refuses an unknown key or status and leaves the page alone", () => {
    assert.throws(() => setOpportunityStatus("no-such-cause", "done", file), /no opportunity no-such-cause/);
    assert.throws(() => setOpportunityStatus("double-build", "pending", file), /unknown status/);
    assert.equal(readFileSync(file, "utf8"), FIXTURE);
  });

  it("is the --set flag, which takes the words after the key as the status", () => {
    const out: string[] = [];
    assert.equal(main(["--set", "slow-sweep", "queued:", "speed-up-sweep"], { file, print: (l) => out.push(l) }), 0);
    assert.equal(parseLedger(readFileSync(file, "utf8")).opportunities[1]!.story, "speed-up-sweep");
    assert.equal(main(["--set", "nope", "done"], { file, print: (l) => out.push(l) }), 1);
    assert.throws(() => main(["--set", "slow-sweep"], { file, print: (l) => out.push(l) }), /--set wants a status/);
  });
});

describe("setLedgerStatus", () => {
  let dir = "";
  let file = "";
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "optimization-ledger-set-entry-"));
    file = join(dir, "ledger.md");
    writeFileSync(file, FIXTURE);
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const set = (...argv: string[]) => {
    const out: string[] = [];
    const code = main(["--set", ...argv], { file, print: (l) => out.push(l) });
    return { code, out };
  };

  it("is --set on an entry id, which rewrites only that entry's Status line", () => {
    assert.deepEqual(set("OPT-006", "kept"), { code: 0, out: ["OPT-006: kept"] });
    const after = readFileSync(file, "utf8");
    const before = FIXTURE.split("\n");
    const changed = after.split("\n").flatMap((line, i) => (line === before[i] ? [] : [[before[i], line]]));
    assert.deepEqual(changed, [["- **Status:** superseded by OPT-001", "- **Status:** kept"]]);
    assert.equal(parseLedger(after).entries.find((e) => e.id === "OPT-006")!.status!.kind, "kept");
    assert.equal(set("OPT-001", "reverted", "abc1234", "2026-12-05:", "no fewer outline calls").code, 0);
    const reverted = parseLedger(readFileSync(file, "utf8")).entries[0]!.status!;
    assert.deepEqual(reverted.kind === "reverted" && [reverted.commit, reverted.date], ["abc1234", "2026-12-05"]);
  });

  it("refuses dormant, a status missing its details, an unknown status or id, and leaves the page alone", () => {
    const dormant = set("OPT-001", "dormant", "(was", "trial)");
    assert.equal(dormant.code, 1);
    assert.match(dormant.out[0]!, /only --dormant sets dormant/);
    assert.match(set("OPT-001", "reverted").out[0]!, /reverted needs `reverted <commit> <YYYY-MM-DD>: <reason>`/);
    assert.match(set("OPT-001", "superseded", "by", "OPT-009").out[0]!, /superseded by OPT-009, which is not another entry/);
    const bogus = set("OPT-001", "bogus");
    assert.equal(bogus.code, 1);
    assert.deepEqual(bogus.out, ["OPT-001: unknown status `bogus` (known: trial, kept, deferred, reverted, regressed, superseded)"]);
    assert.match(set("OPT-099", "kept").out[0]!, /no entry or opportunity OPT-099/);
    assert.throws(() => setLedgerStatus("no-such-cause", "done", file), /no entry or opportunity no-such-cause/);
    assert.throws(() => setLedgerStatus("double-build", "pending", file), /unknown status `pending` \(known: open, queued, dismissed, done\)/);
    assert.throws(() => setLedgerStatus("double-build", "kept", file), /unknown status/);
    assert.equal(readFileSync(file, "utf8"), FIXTURE);
  });

  it("refuses a key found twice, as an entry and an opportunity", () => {
    writeFileSync(file, page([opportunity("OPT-001", "open")], [entry("OPT-001 One", "trial")]));
    assert.throws(() => setLedgerStatus("OPT-001", "kept", file), /OPT-001 appears 2 times/);
  });
});

describe("gitHasCommit", () => {
  it("asks git whether the commit is there, in the checkout it is given", () => {
    const run = mockGit({ "cat-file -e abc1234^{commit}": "", "cat-file -e 0000000^{commit}": gitFail("Not a valid object name") });
    assert.equal(gitHasCommit("abc1234", "/repo", run), true);
    assert.equal(gitHasCommit("0000000", "/repo", run), false);
    assert.deepEqual(gitCalls(run), ["cat-file -e abc1234^{commit}", "cat-file -e 0000000^{commit}"]);
    assert.equal(run.mock.calls[0]?.arguments[0], "/repo");
  });
});

describe("gitIsShallow", () => {
  it("reads git's answer, and a failed command is not shallow", () => {
    assert.equal(gitIsShallow("/repo", mockGit({ "rev-parse --is-shallow-repository": "true" })), true);
    assert.equal(gitIsShallow("/repo", mockGit({ "rev-parse --is-shallow-repository": "false" })), false);
    assert.equal(gitIsShallow("/repo", mockGit({ "rev-parse": gitFail("not a git repository") })), false);
  });
});

describe("the git wiring", () => {
  it("knows a commit of a real repository, and that it is not shallow", () => {
    const dir = mkdtempSync(join(tmpdir(), "ledger-git-"));
    try {
      assert.equal(git(dir, "init", "-q").ok, true);
      const made = git(dir, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "x");
      assert.equal(made.ok, true);
      const head = git(dir, "rev-parse", "HEAD");
      assert.equal(head.ok && gitHasCommit(head.out, dir), true);
      assert.equal(gitHasCommit("0000000deadbeef", dir), false);
      assert.equal(gitIsShallow(dir), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("triageLines", () => {
  const EVIDENCE: ProbeEvidence = {
    agentTypes: ["conductor", "worker"],
    hooks: [],
    bash: Array.from({ length: 7 }, (_, i) => ({ command: `npm run engine-diff -- --diff ${i}`, agentType: "worker" })),
    reads: [],
    edits: [{ path: "scripts/outline.ts", agentType: "worker" }],
    reportLines: [],
  };
  const TRIAGE = page(
    [],
    [
      entry("OPT-001 Trim outlines", "trial", { Probe: "`worker: edit scripts/*.ts`" }),
      entry("OPT-002 Cache the sweep", "kept", { Probe: "`agent worker`" }),
      entry("OPT-003 Batch probes", "deferred: until a plan runs more than 20 probes", { Probe: "`bash /reading\\.mjs probe/`" }),
      entry("OPT-005 Skip round-trip", "regressed"),
      entry("OPT-007 Scope engine-diff", "dormant (was trial)", { Probe: "`bash /engine-diff/`", Watch: "engine-diff runs per unit", Harm: "a unit misses a diff" }),
      entry("OPT-008 Fewer style passes", "dormant (was deferred: a later retro finds another)", { Probe: "`agent style-editor`" }),
    ],
  );
  const lines = triageLines(parseLedger(TRIAGE), EVIDENCE, "alpha");
  const section = (id: string) => {
    const from = lines.findIndex((l) => l.startsWith(`### ${id} `));
    if (from < 0) return null;
    const to = lines.indexOf("", from + 2);
    return lines.slice(from, to);
  };

  it("lists a matched entry with its Watch, Harm and the evidence", () => {
    assert.equal(lines[0], "## Ledger triage");
    assert.deepEqual(section("OPT-001"), [
      "### OPT-001 Trim outlines",
      "",
      "- **Status:** trial",
      "- **Watch:** outline calls per worker in the token report",
      "- **Harm:** workers miss a section",
      "- **Probe:** `worker: edit scripts/*.ts`",
      "- **Matched:**",
      "  - edit (worker): scripts/outline.ts",
    ]);
  });

  it("prints a dormant entry's status as the page writes it", () => {
    assert.equal(section("OPT-007")![2], "- **Status:** dormant (was trial)");
    const deferred = triageLines(parseLedger(TRIAGE), { ...EVIDENCE, agentTypes: ["style-editor"] }, "alpha");
    assert.ok(deferred.includes("- **Status:** dormant (was deferred: a later retro finds another)"), deferred.join("\n"));
  });

  it("names the story's sessions with no transcript under the heading, and nothing when none is missing", () => {
    assert.equal(lines[2], "Entries to judge (a probe matched, or no probe):");
    const missing = triageLines(parseLedger(TRIAGE), { ...EVIDENCE, missing: ["c1000000", "d2000000"] }, "alpha");
    assert.deepEqual(missing.slice(0, 4), ["## Ledger triage", "", '2 sessions of alpha have no transcript on this machine (c1000000, d2000000): a "not exercised" below may be wrong', ""]);
  });

  it("gives an entry its probe rules out the ready not exercised line, and lists nothing else for it", () => {
    assert.ok(lines.includes("OPT-003: not exercised, probe matched nothing"));
    assert.ok(lines.includes("OPT-008: not exercised, probe matched nothing"));
    assert.equal(section("OPT-003"), null);
    assert.ok(lines.indexOf("OPT-003: not exercised, probe matched nothing") > lines.indexOf("Ruled out by their probes:"));
  });

  it("lists an entry with no probe as no probe", () => {
    assert.deepEqual(section("OPT-005")?.slice(2), ["- **Status:** regressed", "- **Watch:** outline calls per worker in the token report", "- **Harm:** workers miss a section", "- **Probe:** no probe"]);
  });

  it("lists a dormant entry whose probe matches, its evidence capped at 5 lines", () => {
    const dormant = section("OPT-007")!;
    assert.deepEqual(dormant.slice(2, 5), ["- **Status:** dormant (was trial)", "- **Watch:** engine-diff runs per unit", "- **Harm:** a unit misses a diff"]);
    assert.equal(dormant.filter((l) => l.startsWith("  - bash (worker): ")).length, 5);
    assert.equal(dormant.at(-1), "  - … 2 more left out");
  });

  it("runs no probe of a kept entry, and never judges an entry", () => {
    assert.equal(section("OPT-002"), null);
    assert.ok(!lines.some((l) => l.startsWith("OPT-002")));
    assert.ok(!lines.some((l) => /\b(helped|no effect|promote)\b|harm:/i.test(l.replace(/\*\*Harm:\*\*/, ""))), lines.join("\n"));
  });
});

describe("main", () => {
  const run = (argv: string[], file?: string) => {
    const out: string[] = [];
    const code = main(argv, { file, print: (line) => out.push(line), commitExists: known, isShallow: () => false });
    return { code, out };
  };

  // The ledger's shape, not this checkout's history: git's answers are no test's state (testing.md#lean-tests).
  it("passes --check on the live ledger, git knowing each commit it names", () => {
    const out: string[] = [];
    const code = main(["--check"], { file: LEDGER_PATH, print: (line) => out.push(line), commitExists: () => true, isShallow: () => false });
    assert.equal(code, 0, out.join("\n"));
  });

  it("looks up no commit in a shallow clone, and says so in a note line", () => {
    const dir = mkdtempSync(join(tmpdir(), "optimization-ledger-"));
    try {
      const file = join(dir, "ledger.md");
      writeFileSync(file, page([], [entry("OPT-001 One", "kept")]));
      const out: string[] = [];
      const check = (isShallow: () => boolean) => main(["--check"], { file, print: (l) => out.push(l), isShallow, commitExists: () => false });
      assert.equal(check(() => true), 0, out.join("\n"));
      assert.equal(out.length, 2, out.join("\n"));
      assert.match(out[0]!, /: commits not checked: shallow clone$/);
      assert.match(out[1]!, /^OK .*: 1 entries, 0 opportunities$/);
      out.length = 0;
      assert.equal(check(() => false), 1);
      assert.equal(out.length, 1, out.join("\n"));
      assert.match(out[0]!, /OPT-001: Applied commit abc1234 is not a commit git knows$/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("exits 1 with one line per problem", () => {
    const dir = mkdtempSync(join(tmpdir(), "optimization-ledger-"));
    try {
      const file = join(dir, "ledger.md");
      writeFileSync(file, page([opportunity("x", "pending")], [entry("OPT-001 One", "kept"), entry("OPT-001 Two", "paused")]));
      const { code, out } = run(["--check"], file);
      assert.equal(code, 1);
      assert.equal(out.length, 3, out.join("\n"));
      const ok = run(["--open", "--opportunities"], file);
      assert.equal(ok.code, 0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("refuses no flag that reads the ledger, or --set or --triage beside another", () => {
    for (const argv of [[], ["--ledger", "x.md"], ["--open", "--set", "k", "done"], ["--triage", "a", "--check"]]) {
      assert.throws(() => run(argv), CliRefusal, argv.join(" "));
    }
  });

  it("reads --set's key and every word after it, and --open, --opportunities, --check and --dormant together", () => {
    assert.deepEqual(cli.read(["--set", "OPT-001", "reverted", "abc1234", "2026-01-02:", "slower"]).flags.set, ["OPT-001", "reverted", "abc1234", "2026-01-02:", "slower"]);
    assert.deepEqual(cli.read(["--set", "k", "queued:", "alpha", "--ledger", "/x.md"]).flags.set, ["k", "queued:", "alpha"]);
    const { flags } = cli.read(["--dormant", "--open", "--opportunities", "--check"]);
    assert.ok(flags.dormant && flags.open && flags.opportunities && flags.check);
  });

  it("is the --triage flag, which takes one story id", () => {
    const dir = mkdtempSync(join(tmpdir(), "optimization-ledger-"));
    try {
      const file = join(dir, "ledger.md");
      writeFileSync(file, page([], [entry("OPT-001 Trim outlines", "trial", { Probe: "`agent planner`" })]));
      const asked: string[] = [];
      const none: ProbeEvidence = { agentTypes: ["worker"], hooks: [], bash: [], reads: [], edits: [], reportLines: [] };
      const out: string[] = [];
      const code = main(["--triage", "alpha"], { file, print: (line) => out.push(line), storyEvidence: (id) => (asked.push(id), none) });
      assert.equal(code, 0);
      assert.deepEqual(asked, ["alpha"]);
      assert.equal(out[0], "## Ledger triage");
      assert.equal(out.at(-1), "OPT-001: not exercised, probe matched nothing");
      const failed: string[] = [];
      const missing = main(["--triage", "nope"], { file, print: (line) => failed.push(line), storyEvidence: () => { throw new Error("token-report: no story nope"); } });
      assert.equal(missing, 1);
      assert.deepEqual(failed, ["token-report: no story nope"]);
      const gone: string[] = [];
      assert.equal(main(["--triage", "alpha"], { file, print: (line) => gone.push(line), storyEvidence: () => ({ ...none, missing: ["c1000000"] }) }), 0);
      assert.equal(gone[2], '1 sessions of alpha have no transcript on this machine (c1000000): a "not exercised" below may be wrong');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reads and writes the file --ledger names, anywhere on the line, over options.file", () => {
    const dir = mkdtempSync(join(tmpdir(), "optimization-ledger-"));
    try {
      const file = join(dir, "copy.md");
      const other = join(dir, "other.md");
      const PROBE = "`agent planner`";
      const idle = runs(...Array.from({ length: 10 }, () => "not exercised"));
      writeFileSync(file, page([], [entry("OPT-001 Ten", "trial", { Probe: PROBE, Runs: idle }), entry("OPT-002 Bare", "trial", { Runs: idle })]));
      const evidence: ProbeEvidence = { agentTypes: ["planner"], hooks: [], bash: [], reads: [], edits: [], reportLines: [] };
      const triage = (argv: string[]) => {
        const out: string[] = [];
        const code = main(argv, { file: other, print: (line) => out.push(line), storyEvidence: () => evidence });
        return { code, out };
      };
      for (const argv of [["--ledger", file, "--triage", "alpha"], ["--triage", "alpha", "--ledger", file]]) {
        const { code, out } = triage(argv);
        assert.equal(code, 0, out.join("\n"));
        assert.ok(out.includes("### OPT-001 Ten") && out.includes("### OPT-002 Bare"), out.join("\n"));
        assert.ok(out.includes("- **Probe:** no probe"), out.join("\n"));
      }
      const checked = run(["--check", "--ledger", file], other);
      assert.equal(checked.code, 0, checked.out.join("\n"));
      assert.match(checked.out[0]!, /^OK .*copy\.md: 2 entries/);
      const dormant = run(["--ledger", file, "--dormant"], other);
      assert.deepEqual(dormant, { code: 0, out: ["OPT-001: trial -> dormant (was trial)"] });
      assert.match(readFileSync(file, "utf8"), /\*\*Status:\*\* dormant \(was trial\)/);
      const missing = run(["--check", "--ledger", other]);
      assert.equal(missing.code, 1);
      assert.match(missing.out.join("\n"), /other\.md: missing$/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
