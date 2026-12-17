import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

import { CliRefusal } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { clip } from "./lib/build-output.ts";
import {
  checkLedger,
  dormantChanges,
  LEDGER_PATH,
  main,
  openLines,
  opportunityLines,
  parseLedger,
  setLedgerStatus,
  setOpportunityStatus,
  triageLines,
} from "./optimization-ledger.ts";
import { replay } from "./lib/git-replay.ts";
import { SCENES } from "./lib/git-scenes/optimization-ledger.ts";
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
    entry("OPT-002 Cache the sweep", "kept", { Tier: "user-applied", Applied: "2026-11-20, `def5678`, by hand", Probe: "`worker: bash /engine-diff/` or `hook deny-prettier`" }),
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
    const [first, second] = ledger.opportunities;
    assert.deepEqual([first!.key, first!.cause, first!.fixSize, first!.source, first!.notified, second!.notified], [
      "double-build",
      "the build runs twice",
      "small, one script",
      ["tips-from_alpha.md", "tips-from_beta.md"],
      { date: "2026-12-02", total: "1.2M" },
      null,
    ]);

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
    const { title, tier, applied, change, expected, watch, harm, probe, probeText } = opt1!;
    assert.deepEqual({ title, tier, applied, change, expected, watch, harm, probe, probeText }, {
      title: "Trim outlines",
      tier: "unattended",
      applied: { date: "2026-12-01", commit: "abc1234", source: "tips-from_alpha.md #2" },
      change: ["scripts/outline.ts", "docs/meta/code-layout.md"],
      expected: "300k weighted tokens per run",
      watch: "outline calls per worker in the token report",
      harm: "workers miss a section",
      probe: null,
      probeText: "",
    });
    assert.deepEqual(
      opt1!.runs.map(({ plan, date, verdict, evidence }) => ({ plan, date, verdict, evidence })),
      [
        { plan: "lexicon-review", date: "2026-12-02", verdict: "held", evidence: "40 fewer outline calls" },
        { plan: "grammar-map", date: "2026-12-03", verdict: "unclear", evidence: "too few workers" },
      ],
    );
    assert.deepEqual(
      [opt2!.tier, opt2!.probe!.clauses.map((c) => [c.kind, c.agentType])],
      [
        "user-applied",
        [
          ["bash", "worker"],
          ["hook", null],
        ],
      ],
    );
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
      "OPT-003 deferred: until a plan runs more than 20 probes: Batch probes; watch: outline calls per worker in the token report",
      "OPT-005 regressed: Skip round-trip; watch: outline calls per worker in the token report",
      "opportunity double-build: 600k per run, 2 retros, 1.2M in total; fix size: small, one script",
    ]);
    assert.deepEqual(opportunityLines(ledger), [
      "double-build: 600k per run, 2 retros, 1.2M in total; fix size: small, one script; notified: 2026-12-02, 1.2M",
    ]);
  });

  it("fails each malformed entry and opportunity with one problem", () => {
    const pages: [string, string[]][] = [
      [page([], [entry("OPT-001 One", "kept"), entry("OPT-001 Two", "kept")]), ["line 25: duplicate id OPT-001 (first at line 14)"]],
      [page([], [entry("OPT-001 One", "kept").replace(/\n- \*\*Watch:\*\*.*/, "")]), ["line 14: OPT-001 One: no **Watch:** field"]],
      [page([opportunity("x", "pending")], [entry("OPT-001 One", "paused")]), [
        "line 18: x: unknown status `pending` (known: open, queued, dismissed, done)",
        "line 31: OPT-001 One: unknown status `paused` (known: trial, kept, deferred, reverted, regressed, superseded, dormant)",
      ]],
      [page([opportunity("a", "queued: the user asked for it")], []), ["line 18: a: queued names a story as `queued: <story id>`, not `the user asked for it`"]],
      [page([], [entry("OPT-001 One", "dormant"), entry("OPT-002 Two", "dormant (was kept)")]), [
        "line 23: OPT-001 One: dormant needs `dormant (was <earlier status>)`",
        "line 34: OPT-002 Two: a dormant entry was trial or deferred, not kept",
      ]],
      [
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
        [
        "line 23: OPT-001 One: deferred needs its trigger",
        "line 34: OPT-002 Two: reverted needs `reverted <commit> <YYYY-MM-DD>: <reason>`",
        "line 58: OPT-004 Four: a run is `<plan> <YYYY-MM-DD>: <verdict>, <evidence>`",
        "line 59: entry heading `Five` is not `OPT-NNN <short title>`",
        "line 36: OPT-003: superseded by OPT-009, which is not another entry",
      ],
      ],
    ];
    assert.deepEqual(
      pages.map(([text]) => parseLedger(text).problems),
      pages.map(([, problems]) => problems),
    );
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

});

describe("**Probe:**", () => {
  it("fails --check on a malformed probe", () => {
    const ledger = parseLedger(page([], [entry("OPT-001 One", "trial", { Probe: "`grep /x/`" })]));
    assert.deepEqual([ledger.problems, ledger.entries[0]!.probe], [[], null]);
    assert.deepEqual(checkLedger(ledger, known), ["line 14: OPT-001: bad probe: `grep /x/`: unknown kind `grep` (known: agent, hook, bash, read, edit, report)"]);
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
    assert.deepEqual(two!.status, {
      kind: "dormant",
      detail: "was deferred: a later retro finds another",
      was: { kind: "deferred", detail: "a later retro finds another", trigger: "a later retro finds another" },
      wasText: "deferred: a later retro finds another",
    });
    assert.deepEqual(
      openLines(ledger).map((l) => l.split(" ")[0]),
      ["OPT-003"],
    );
  });

  it("sets an entry with a probe on its tenth trailing not exercised, not its ninth, never one with no probe, and brings one back when its last run is exercised", () => {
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
          entry("OPT-007 Back", "dormant (was deferred: a later retro)", { Probe: PROBE, Runs: runs(...idle(10), "helped") }),
          entry("OPT-008 Still", "dormant (was trial)", { Probe: PROBE, Runs: runs(...idle(11)) }),
          entry("OPT-009 No runs", "dormant (was trial)", { Probe: PROBE }),
        ],
      ),
    );
    assert.deepEqual(ledger.problems, []);
    assert.deepEqual(dormantChanges(ledger), [
      { id: "OPT-001", from: "trial", to: "dormant (was trial)" },
      { id: "OPT-004", from: "deferred: until a plan runs 20 probes", to: "dormant (was deferred: until a plan runs 20 probes)" },
      { id: "OPT-007", from: "dormant (was deferred: a later retro)", to: "deferred: a later retro" },
    ]);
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

  it("refuses dormant, a status missing its details, an unknown status or id, and leaves the page alone; and a key found twice", () => {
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
    assert.throws(() => set("double-build"), /--set wants a status/);
    assert.equal(readFileSync(file, "utf8"), FIXTURE);
    writeFileSync(file, page([opportunity("OPT-001", "open")], [entry("OPT-001 One", "trial")]));
    assert.throws(() => setLedgerStatus("OPT-001", "kept", file), /OPT-001 appears 2 times/);
  });
});

describe("gitHasCommit and gitIsShallow", () => {
  it("know the head and not a made-up commit, and read a shallow clone; a folder that is no repo is not shallow", () => {
    assert.deepEqual(replay(SCENES, "known").result, { head: true, unknown: false, shallow: false, clone: true });
    assert.equal(replay(SCENES, "noRepo").result, false);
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

  it("lists each matched or probeless entry with its Watch, Harm and evidence capped at 5, then the entries its probe rules out; runs no probe of a kept entry", () => {
    assert.deepEqual(lines, [
      "## Ledger triage",
      "",
      "Entries to judge (a probe matched, or no probe):",
      "",
      "### OPT-001 Trim outlines",
      "",
      "- **Status:** trial",
      "- **Watch:** outline calls per worker in the token report",
      "- **Harm:** workers miss a section",
      "- **Probe:** `worker: edit scripts/*.ts`",
      "- **Matched:**",
      "  - edit (worker): scripts/outline.ts",
      "",
      "### OPT-005 Skip round-trip",
      "",
      "- **Status:** regressed",
      "- **Watch:** outline calls per worker in the token report",
      "- **Harm:** workers miss a section",
      "- **Probe:** no probe",
      "",
      "### OPT-007 Scope engine-diff",
      "",
      "- **Status:** dormant (was trial)",
      "- **Watch:** engine-diff runs per unit",
      "- **Harm:** a unit misses a diff",
      "- **Probe:** `bash /engine-diff/`",
      "- **Matched:**",
      "  - bash (worker): npm run engine-diff -- --diff 0",
      "  - bash (worker): npm run engine-diff -- --diff 1",
      "  - bash (worker): npm run engine-diff -- --diff 2",
      "  - bash (worker): npm run engine-diff -- --diff 3",
      "  - bash (worker): npm run engine-diff -- --diff 4",
      "  - … 2 more left out",
      "",
      "Ruled out by their probes:",
      "",
      "OPT-003: not exercised, probe matched nothing",
      "OPT-008: not exercised, probe matched nothing",
    ]);
  });

  it("prints a dormant entry's status as the page writes it", () => {
    const deferred = triageLines(parseLedger(TRIAGE), { ...EVIDENCE, agentTypes: ["style-editor"] }, "alpha");
    assert.ok(deferred.includes("- **Status:** dormant (was deferred: a later retro finds another)"), deferred.join("\n"));
  });

  it("names the story's sessions with no transcript under the heading", () => {
    const missing = triageLines(parseLedger(TRIAGE), { ...EVIDENCE, missing: ["c1000000", "d2000000"] }, "alpha");
    assert.deepEqual(missing.slice(0, 4), ["## Ledger triage", "", '2 sessions of alpha have no transcript on this machine (c1000000, d2000000): a "not exercised" below may be wrong', ""]);
  });

  it("says when the story resolves to no session, and says nothing when the count is not known", () => {
    const none = triageLines(parseLedger(TRIAGE), { ...EVIDENCE, sessions: 0 }, "alpha");
    assert.deepEqual(none.slice(0, 4), ["## Ledger triage", "", 'alpha resolves to no session on this machine: every "not exercised" below is unverified', ""]);
    assert.equal(triageLines(parseLedger(TRIAGE), { ...EVIDENCE, sessions: 2 }, "alpha")[2], triageLines(parseLedger(TRIAGE), EVIDENCE, "alpha")[2]);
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
      const lines = () => out.map((l) => l.replace(/^(OK )?\S*ledger\.md/, "$1ledger.md"));
      assert.equal(check(() => true), 0, out.join("\n"));
      assert.deepEqual(lines(), ["ledger.md: commits not checked: shallow clone", "OK ledger.md: 1 entries, 0 opportunities"]);
      out.length = 0;
      assert.equal(check(() => false), 1);
      assert.deepEqual(lines(), ["ledger.md: line 14: OPT-001: Applied commit abc1234 is not a commit git knows"]);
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
      // Each line starts with the page's path from the repo, whose length (the checkout's and the temp folder's) clips it.
      const label = relative(REPO_ROOT, file);
      assert.deepEqual([code, out], [
        1,
        [
          "line 18: x: unknown status `pending` (known: open, queued, dismissed, done)",
          "line 42: OPT-001 Two: unknown status `paused` (known: trial, kept, deferred, reverted, regressed, superseded, dormant)",
          "line 33: duplicate id OPT-001 (first at line 22)",
        ].map((line) => clip(`${label}: ${line}`)),
      ]);
      assert.equal(run(["--open", "--opportunities"], file).code, 0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("refuses no flag that reads the ledger, or --set or --triage beside another", () => {
    for (const argv of [[], ["--ledger", "x.md"], ["--open", "--set", "k", "done"], ["--triage", "a", "--check"]]) {
      assert.throws(() => run(argv), CliRefusal, argv.join(" "));
    }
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
      assert.deepEqual([code, asked, out[0], out.at(-1)], [0, ["alpha"], "## Ledger triage", "OPT-001: not exercised, probe matched nothing"]);
      const failed: string[] = [];
      const missing = main(["--triage", "nope"], { file, print: (line) => failed.push(line), storyEvidence: () => { throw new Error("token-report: no story nope"); } });
      assert.equal(missing, 1);
      assert.deepEqual(failed, ["token-report: no story nope"]);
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
