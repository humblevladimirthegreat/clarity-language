import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { DECISION_CLASSES, fileDecisions, hasAnswer, hasOpenDecision, optionAnswer, parseDecisions, sectionDepartures, withAnswer, withReady } from "./backlog-decisions.ts";

const SECTION = [
  "1. **Where the flag goes.** The runner needs one place.",
  "   - (a) On the record.",
  "   - (b) In the file,",
  "     beside the body.",
  "",
  "   **Class:** blocking, Maintainability.",
  "   **Recommendation (high):** (a), since the store owns run state.",
  "   *If accepted:* nothing else changes.",
  "",
  "2. **What a lint checks.** Two ways to count.",
  "   - (a) Count lines.",
  "   - (b) Count bytes.",
  "",
  "   **Class:** blocking, Weaker checks.",
  "   **Recommendation (medium):** (a), count lines,",
  "   because the build already does.",
  "",
  "3. **A name.** No basis to choose.",
  "   - (a) `x`.",
  "   - (b) `y`.",
  "",
  "   **Class:** review later, Names.",
  "   **Recommendation (low):** (b), it is shorter.",
  "   **Settled by:** a reader test.",
  "",
].join("\n");

describe("parseDecisions", () => {
  it("reads numbered decisions in the shape, with their recommendations and confidences, and finds no departure", () => {
    const got = parseDecisions(SECTION);
    assert.deepEqual(
      got.map((d) => [d.n, d.recommendation, d.confidence]),
      [
        [1, "(a), since the store owns run state.", "high"],
        [2, "(a), count lines, because the build already does.", "medium"],
        [3, "(b), it is shorter.", "low"],
      ],
    );
    assert.equal(got[0]!.text, SECTION.slice(3, SECTION.indexOf("\n\n2.")));
    assert.deepEqual(sectionDepartures(SECTION), []);
    assert.deepEqual([parseDecisions("  \n"), parseDecisions("*None.*"), sectionDepartures("*None.*")], [[], [], []]);
  });

  it("reads each option with its continuation lines, and --pick's answer from its letter", () => {
    const [first] = fileDecisions(`## Open decisions\n\n${SECTION}`);
    assert.deepEqual([first!.title, first!.options], ["Where the flag goes", [{ letter: "a", text: "On the record." }, { letter: "b", text: "In the file, beside the body." }]]);
    assert.deepEqual([optionAnswer(first!, "B"), optionAnswer(first!, "c")], ["(b) In the file, beside the body.", null]);
  });
});

/** A one-item section: an open decision in the shape with `edit` applied to its lines. */
const one = (edit: (lines: string[]) => string[]): string => edit(SECTION.split("\n").slice(0, 9)).join("\n");

describe("sectionDepartures", () => {
  it("reports each way a section departs from the shape, with the decision it is in", () => {
    const table: [string, string, string][] = [
      ["prose", "The phase cannot go on.\n\n**Recommendation (low):** drop it.\n", "it holds text but no numbered item, where it holds numbered items or *none*"],
      ["a ### decision", "### Which way\n\n**Recommendation (high):** (a).\n", "a heading inside the section, where each decision is a numbered item"],
      ["text first", `Two are open.\n\n${SECTION}`, "text before the first numbered item"],
      ["numbering", SECTION.replace("2. **What", "4. **What"), "decision 2: it is numbered 4, where 2 comes next"],
      ["no title", one((l) => [l[0]!.replace("**Where the flag goes.**", "Where the flag goes."), ...l.slice(1)]), "decision 1: its first line opens with no bold title"],
      ["two answers", `${SECTION}   **User decision (2026-12-10):** (a).\n   **User decision (2026-12-11):** (b).\n`, "decision 3: it has 2 **User decision (date):** lines, where one is the answer"],
      ["another answer", one((l) => [...l, "   **Decided 2026-12-07 (user):** (a)."]), "decision 1: an answer is written in another spelling than **User decision (YYYY-MM-DD):**"],
      ["column 0", one((l) => [...l, "More prose at the edge."]), "decision 1: a line at column 0 inside the item, where its lines are indented"],
      ["no class", one((l) => l.filter((x) => !x.includes("**Class:**"))), "decision 1: it has no **Class:** line"],
      ["unknown class", one((l) => l.map((x) => x.replace("blocking, Maintainability", "urgent"))), "decision 1: its class `urgent` is not one of blocking, review later, autonomous"],
      ["no test", one((l) => l.map((x) => x.replace("blocking, Maintainability.", "blocking."))), "decision 1: its blocking class names no test, as **Class:** blocking, Weaker checks."],
      ["test of another class", one((l) => l.map((x) => x.replace("Maintainability", "Names"))), "decision 1: `Names` is not a test of the blocking class"],
      ["owner", one((l) => [l[0]!, "", "   **Class:** autonomous, Stated by an owner."]), "decision 1: a decision of *Stated by an owner* has no **Settled by owner:** line"],
      ["one option", one((l) => l.filter((x) => !x.includes("(b)") && !x.includes("beside"))), "decision 1: it has fewer than two lettered options, `- (a) …`"],
      ["bold options", one((l) => l.map((x) => x.replace(/- \(([ab])\)/, "- **($1)**"))), "decision 1: it has fewer than two lettered options, `- (a) …`"],
      ["letters", one((l) => l.map((x) => x.replace("- (b)", "- (c)"))), "decision 1: its options are lettered (a), (c), where they run from (a) in order"],
      ["no recommendation", one((l) => l.filter((x) => !x.includes("Recommendation"))), "decision 1: it has no **Recommendation (high|medium|low):** line"],
      ["recommendation spelling", one((l) => l.map((x) => x.replace("**Recommendation (high):** (a)", "**Recommendation (high)** (a)"))), "decision 1: its recommendation is written in another spelling than **Recommendation (high|medium|low):**"],
      ["no confidence", one((l) => l.map((x) => x.replace("**Recommendation (high):** (a)", "**Recommendation:** (a)"))), "decision 1: its recommendation states no confidence: write **Recommendation (high|medium|low):**"],
      ["no letter", one((l) => l.map((x) => x.replace("(high):** (a),", "(high):** the record,"))), "decision 1: its recommendation opens with no option letter of the item, nor with *none*"],
      ["unsettled low", one((l) => l.map((x) => x.replace("(high)", "(low)"))), "decision 1: a low-confidence recommendation has no **Settled by:** line"],
    ];
    const got = table.map(([name, section]) => [name, sectionDepartures(section).map((d) => `${d.item === null ? "" : `decision ${d.item}: `}${d.reason}`)]);
    assert.deepEqual(got, table.map(([name, , want]) => [name, [want]]));
  });

  it("checks an answered item only for its title and its one answer line, and an owner's item for its Settled by owner line", () => {
    const answered = "1. **Split it.** Old layout, no options.\n\n   **Recommendation:** (high) no.\n   **Decided: (a).**\n\n   **User decision (2026-12-08):** no.\n";
    const owner = "1. **Name the anchor.** The page leaves it out.\n\n   **Class:** autonomous, Stated by an owner.\n   **Settled by owner:** `clause.md#order`, its first sentence.\n";
    const none = "1. **Pick.** Neither fits.\n   - (a) One.\n   - (b) Two.\n\n   **Class:** blocking, Scope.\n   **Recommendation (medium):** none, both drop a section.\n";
    assert.deepEqual([sectionDepartures(answered), sectionDepartures(owner), sectionDepartures(none)], [[], [], []]);
  });
});

describe("hasOpenDecision", () => {
  it("reads a ### decision with no answer, prose, and an answer in another spelling as open; *none* and answered items as closed", () => {
    const body = (section: string): string => `The part.\n\n## Open decisions\n\n${section}\n## Notes\n\nMore.\n`;
    const answer = (line: string): string => one((l) => [...l, "", line]);
    assert.deepEqual(
      [
        hasOpenDecision("Body.\n\n## Open decisions\n\n### Which way\n\n**Recommendation:** (high) (a).\n"),
        hasOpenDecision(body("The parser rejects `x`.")),
        hasOpenDecision(body(answer("   **Decided 2026-12-07 (user):** (a)."))),
        hasOpenDecision(body(answer("   **Decided: (a).**"))),
        hasOpenDecision(body(answer("   **User decision (2026-12-07):** (a)."))),
        hasOpenDecision(body("*None.*")),
        hasOpenDecision("Intro.\n\n**Open decisions:** none.\n\n**Scope:** small.\n"),
      ],
      [true, true, true, true, false, false, false],
    );
  });
});

const DATE = "2026-12-10";
const ANSWERED = (answer: string): string => `\n\n   **User decision (2026-12-10):** ${answer}\n`;

describe("withAnswer", () => {
  const decisions = parseDecisions(SECTION);
  const second = decisions[1]!;

  it("writes the answer under a decision the story body already holds, found by its title, and tells an answered decision", () => {
    const body = `Intro.\n\n## Open decisions\n\n${SECTION}\n## Notes\n\nMore.\n`;
    assert.equal(hasAnswer(body, second), false);
    const out = withAnswer(body, { decision: second, answer: "count lines", date: DATE, epic: null });
    assert.equal(out, body.replace("   because the build already does.\n", `   because the build already does.${ANSWERED("count lines")}`));
    assert.deepEqual([hasAnswer(out, second), hasAnswer(out, { text: "**What a lint checks.** Reworded." }), hasAnswer(out, decisions[0]!)], [true, true, false]);
    let all = out;
    for (const d of decisions) all = withAnswer(all, { decision: d, answer: "yes", date: DATE, epic: null });
    assert.equal(hasOpenDecision(all), false);
  });

  it("writes each answer once, at the end of the file, in a section it makes, in a section of none, and in an epic with its Status clause", () => {
    const epic = `# An epic\n\n**Status:** REFINING, 2026-12-01.\n\n## Open decisions\n\n${SECTION}`;
    const third = decisions[2]!;
    const thirdText = SECTION.slice(SECTION.indexOf("3. ")).trimEnd().replace(/^3\./, "1.");
    const table: [string, Parameters<typeof withAnswer>[1], string][] = [
      [`## Open decisions\n\n${SECTION}`, { decision: third, answer: "keep it", date: DATE, epic: null }, `## Open decisions\n\n${SECTION.trimEnd()}${ANSWERED("keep it")}`],
      [
        "Intro.\n\n## Scope\n\nThings.\n",
        { decision: second, answer: "count lines", date: DATE, epic: null },
        `Intro.\n\n## Scope\n\nThings.\n\n## Open decisions\n\n1. ${second.text}\n\n   **User decision (2026-12-10):** count lines\n`,
      ],
      [
        "Intro.\n\n**Open decisions:** none.\n\n**Scope:** small.\n",
        { decision: third, answer: "keep it", date: DATE, epic: null },
        `Intro.\n\n**Open decisions:**\n\n${thirdText}\n\n   **User decision (2026-12-10):** keep it\n\n**Scope:** small.\n`,
      ],
      [
        "# E\n\n## Open decisions\n<a id=\"open-decisions\"></a>\n\nNone.\n",
        { decision: third, answer: "keep it", date: DATE, epic: null },
        `# E\n\n## Open decisions\n<a id="open-decisions"></a>\n\n${thirdText}\n\n   **User decision (2026-12-10):** keep it\n`,
      ],
      [
        epic,
        { decision: decisions[0]!, answer: "(a)", date: DATE, epic: "s1" },
        epic
          .replace("**Status:** REFINING, 2026-12-01.", "**Status:** REFINING, 2026-12-01. User decision (2026-12-10), s1, decision 1: (a).")
          .replace("nothing else changes.\n", `nothing else changes.${ANSWERED("(a)")}`),
      ],
    ];
    const outs = table.map(([body, input]) => withAnswer(body, input));
    assert.deepEqual(outs, table.map(([, , want]) => want));
    assert.deepEqual(table.map(([, input], i) => withAnswer(outs[i]!, input)), outs);
  });

  it("numbers a second park's decision after the file's last, though the park numbers it 1", () => {
    const first = `## Open decisions\n\n1. ${decisions[0]!.text}${ANSWERED("(a)")}`;
    const again = { ...decisions[1]!, n: 1 };
    const out = withAnswer(first, { decision: again, answer: "count lines", date: DATE, epic: null });
    assert.equal(out, `${first}\n2. ${again.text}${ANSWERED("count lines")}`);
    assert.deepEqual(fileDecisions(out).map((d) => [d.n, d.answer !== null]), [[1, true], [2, true]]);
    assert.equal(withAnswer(out, { decision: again, answer: "count lines", date: DATE, epic: null }), out);
  });
});

describe("withReady", () => {
  it("makes a REFINING epic READY with the date once no decision is open, and leaves it while one is", () => {
    const epic = (section: string): string => `# E\n\n**Status:** REFINING, 2026-12-01. User decision (2026-12-02), e, decision 1: x.\n\n## Open decisions\n\n${section}`;
    const answered = one((l) => [...l, "", "   **User decision (2026-12-02):** (a)."]);
    assert.equal(withReady(epic(answered), DATE), epic(answered).replace("REFINING, 2026-12-01.", `READY, ${DATE}.`));
    assert.equal(withReady(epic(SECTION), DATE), epic(SECTION));
    assert.equal(withReady("# E\n\n**Status:** REFINING.\n\nBody.\n", DATE), `# E\n\n**Status:** READY, ${DATE}.\n\nBody.\n`);
  });
});

describe("DECISION_CLASSES", () => {
  it("is the classes and the bold test names of conducting.md#decision-classes and #audited-runs", () => {
    const lines = readFileSync(join(REPO_ROOT, "docs/meta/procedures/conducting.md"), "utf8").split("\n");
    const slice = (id: string, stop: RegExp): string[] => {
      const at = lines.indexOf(`<a id="${id}"></a>`);
      assert.ok(at > 0, id);
      const end = lines.findIndex((l, i) => i > at && stop.test(l));
      return lines.slice(at, end < 0 ? undefined : end);
    };
    const tests: Record<string, string[]> = {};
    let current: string[] | null = null;
    for (const l of slice("decision-classes", /^### /)) {
      const head = l.match(/^\*\*(.+?)\*\* decisions:$/);
      if (head) tests[head[1]!.toLowerCase()] = current = [];
      const lead = l.match(/^- \*\*(.+?)[.:]?\*\*/);
      if (lead && current) current.push(lead[1]!);
    }
    const table = slice("decision-classes", /^#### /).flatMap((l) => l.match(/^\| \*\*(.+?)\*\* \|/)?.[1]?.toLowerCase() ?? []);
    const audited = slice("audited-runs", /^#### /)
      .filter((l) => l.startsWith("- "))
      .flatMap((l) => [...l.matchAll(/\*\*(.+?)[.:]?\*\*/g)].map((m) => m[1]!));
    assert.deepEqual(table.sort(), Object.keys(DECISION_CLASSES).sort());
    assert.deepEqual({ ...tests, blocking: [...new Set([...tests["blocking"]!, ...audited])] }, DECISION_CLASSES);
  });
});
