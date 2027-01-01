import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import type { OverlayRow, PublishedRow } from "../../src/lexicon-search.js";
import { CHECKS, getCheck, parseVerdict } from "./lexicon-review-checks.js";
import { scoreCalibration, sampleForGold } from "./lexicon-review-calibrate.js";
import {
  clusterPairs,
  cosine,
  countByKind,
  embeddingPairs,
  exactPairs,
  topPairs,
  parseClusterResponse,
} from "./lexicon-review-pairs.js";
import {
  buildTriage,
  describe,
  evaluate,
  rankFindings,
  readTriage,
  serializeTriage,
  TRIAGE_HEADERS,
  withBiasTags,
} from "./lexicon-review-report.js";
import { runCheck, selectSubjects } from "./lexicon-review-runner.js";
import { aggregate, cacheKeyFor, ReviewStore, storedTag } from "./lexicon-review-store.js";
import { compoundSubjects, isCountryRow, loadLexiconData, roleSubjects, rowSubjects, type LexiconData } from "./lexicon-review-subjects.js";
import type { ReviewRecord, Subject } from "./lexicon-review-types.js";
import { onEnding } from "../../src/forms/word-endings.js";
import { ENDING } from "../../src/grammar/jobs.generated.js";
import { asSpelling } from "../../src/forms/spelling.js";
import { ab } from "../../src/ageben-marks.js";

function published(emoji: string, root: string, concrete: string, abstract = "", aliases: string[] = []): PublishedRow {
  return {
    emoji,
    concrete,
    root,
    abstract,
    mnemonic: abstract ? `${concrete} shows ${abstract}` : "",
    englishByPos: "",
    posEnglish: { concrete: {}, abstract: {} },
    englishAliases: aliases,
  };
}

function overlay(senseForm: string, gloss: string): OverlayRow {
  return { senseForm: asSpelling(senseForm), pos: "th", emoji: "", kind: "sake", gloss, definition: "", mnemonic: "", anchor: "x.md#y", job: "fixture" };
}

const data: LexiconData = {
  published: [
    published("A", "aba", "smile", "goodwill"),
    published("B", "abe", "handshake", "goodwill"),
    published("C", "abi", "frown", "displeasure", ["anger"]),
    published("D", "abo", "rage", "anger"),
    published("E", "abu", "toolbox", "readiness"),
  ],
  overlays: [overlay(ab("abum"), "readiness"), overlay("abxm", "autonomy")],
  compounds: [],
  closedWords: [],
};

const subjects = rowSubjects(data);
const leap = getCheck("leap");

test("parseVerdict accepts 1-5 integers and rejects the rest", () => {
  assert.deepEqual(parseVerdict({ score: 4, reason: " fine " }), { score: 4, reason: "fine" });
  assert.deepEqual(parseVerdict({ score: 2, reason: "x", tag: "anchoring" }), { score: 2, reason: "x", tag: "anchoring" });
  assert.throws(() => parseVerdict({ score: 7, reason: "x" }));
  assert.throws(() => parseVerdict({ score: 2.5, reason: "x" }));
  assert.throws(() => parseVerdict("no"));
});

test("every check has a unique id and deterministic, different-variant prompts", () => {
  assert.equal(new Set(CHECKS.map((c) => c.id)).size, CHECKS.length);
  const s = subjects[0]!;
  assert.deepEqual(leap.prompt(s, 0), leap.prompt(s, 0));
  assert.notDeepEqual(leap.prompt(s, 0), leap.prompt(s, 1));
});

test("prompts never contain the Ageben root", () => {
  for (const s of subjects) {
    for (const v of [0, 1] as const) {
      const text = JSON.stringify(leap.prompt(s, v));
      assert.ok(!text.includes(`"${s.label}"`), `root ${s.label} leaked`);
    }
  }
});

test("overlay-hosted roots are protected", () => {
  const byKey = new Map(subjects.map((s) => [s.key, s]));
  assert.equal(byKey.get("E")!.protected, true);
  assert.equal(byKey.get("A")!.protected, false);
});

test("aggregate: flagged needs both passes; unstable on a 2-point gap", () => {
  const rec = (variant: 0 | 1, score: number): ReviewRecord => ({
    check: "leap", key: "A", variant, model: "m", cacheKey: `${variant}`, score, reason: "r", ts: "t",
  });
  assert.equal(aggregate(leap, [rec(0, 1), rec(1, 2)]).status, "flagged");
  assert.equal(aggregate(leap, [rec(0, 1), rec(1, 4)]).status, "unstable");
  assert.equal(aggregate(leap, [rec(0, 2), rec(1, 3)]).status, "ok");
  assert.equal(aggregate(leap, [rec(0, 1), undefined]).status, "missing");
  assert.equal(aggregate(leap, [undefined, undefined]).status, "missing");
  const bias = getCheck("bias-prone");
  assert.equal(aggregate(bias, [rec(0, 5), rec(1, 4)]).status, "flagged");
});

test("runner caches: second run asks nothing; changed row re-asks only that row", async () => {
  const dir = mkdtempSync(join(tmpdir(), "lexrev-"));
  try {
    let calls = 0;
    const ask = async () => {
      calls++;
      return { score: 1, reason: "weak" };
    };
    const store = new ReviewStore("leap", dir);
    const first = await runCheck({ check: leap, subjects, model: "m", store, ask });
    assert.equal(first.asked, 10);
    assert.equal(calls, 10);

    const again = await runCheck({ check: leap, subjects, model: "m", store: new ReviewStore("leap", dir), ask });
    assert.equal(again.asked, 0);
    assert.equal(again.cached, 10);

    const edited = subjects.map((s) => (s.key === "A" ? { ...s, data: { ...s.data, concrete: "grin" } } : s));
    const third = await runCheck({ check: leap, subjects: edited, model: "m", store: new ReviewStore("leap", dir), ask });
    assert.equal(third.asked, 2);

    const findings = evaluate(leap, edited, "m", new ReviewStore("leap", dir));
    assert.ok(findings.every((f) => f.result.status === "flagged"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("runner records an error, retries it next run, and keeps going", async () => {
  const dir = mkdtempSync(join(tmpdir(), "lexrev-"));
  try {
    let fail = true;
    const ask = async () => {
      if (fail) throw new Error("boom");
      return { score: 5, reason: "ok" };
    };
    const one = subjects.slice(0, 2);
    const store = new ReviewStore("leap", dir);
    const first = await runCheck({ check: leap, subjects: one, model: "m", store, ask });
    assert.equal(first.errors, 4);
    fail = false;
    const second = await runCheck({ check: leap, subjects: one, model: "m", store: new ReviewStore("leap", dir), ask });
    assert.equal(second.asked, 4);
    assert.equal(second.errors, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("selectSubjects honors kind, select, only and limit", () => {
  const keys = (options: Partial<Parameters<typeof selectSubjects>[0]>) => selectSubjects({ check: leap, subjects, ...options }).map((s) => s.key);
  assert.deepEqual(
    [keys({}), keys({ only: new Set(["aba", "B"]) }), keys({ limit: 3 }), keys({ check: getCheck("pair-synonym") })],
    [["A", "B", "C", "D", "E"], ["A", "B"], ["A", "B", "C"], []],
  );
});

test("cacheKeyFor depends on model and messages", () => {
  const m = [{ role: "user" as const, content: "hi" }];
  assert.notEqual(cacheKeyFor("a", m), cacheKeyFor("b", m));
  assert.notEqual(cacheKeyFor("a", m), cacheKeyFor("a", [{ role: "user", content: "ho" }]));
});

test("scoreCalibration gates on accuracy and recall, ignoring borderline", () => {
  const items = [
    ...Array.from({ length: 8 }, (_, i) => ({ key: `g${i}`, label: "good" as const, flagged: false })),
    ...Array.from({ length: 4 }, (_, i) => ({ key: `b${i}`, label: "bad" as const, flagged: true })),
    { key: "x", label: "borderline" as const, flagged: true },
  ];
  assert.deepEqual(scoreCalibration(items), { n: 12, accuracy: 1, recall: 1, precision: 1, falsePositives: [], misses: [], verdict: "KEEP" });
  assert.deepEqual(scoreCalibration(items.map((i) => (i.label === "bad" ? { ...i, flagged: false } : i))), {
    n: 12,
    accuracy: 8 / 12,
    recall: 0,
    precision: 0,
    falsePositives: [],
    misses: ["b0", "b1", "b2", "b3"],
    verdict: "REWORK",
  });

  assert.equal(scoreCalibration(items.slice(0, 3)).verdict, "TOO-FEW");
});

test("sampleForGold is seeded, takes suspects first, and labels start empty", () => {
  const pool = selectSubjects({ check: leap, subjects });
  const suspect = (s: Subject) => s.key === "E";
  const a = sampleForGold(pool, ["leap"], 3, 1, suspect);
  assert.deepEqual(a, sampleForGold(pool, ["leap"], 3, 1, suspect));
  const entry = (key: string, root: string, concrete: string, abstract: string) => ({
    check: "leap",
    key,
    label: "",
    note: "",
    view: { root, what: `${concrete} → ${abstract}`, mnemonic: `${concrete} shows ${abstract}` },
  });
  assert.deepEqual(a, [entry("E", "abu", "toolbox", "readiness"), entry("B", "abe", "handshake", "goodwill"), entry("D", "abo", "rage", "anger")]);
});

test("exactPairs finds same-abstract collisions and skips shared aliases", () => {
  // Not C|D: C lists "anger" as an alias and D has it as its abstract, and aliases may repeat.
  // Not E|overlay:abum: E hosts the overlay glossed "readiness", so its own pair is skipped.
  assert.deepEqual(
    [...exactPairs(data)],
    [
      [
        "A|B",
        {
          kind: "pair",
          key: "A|B",
          label: "same-abstract",
          protected: false,
          data: { aText: 'concrete "smile", abstract "goodwill"', bText: 'concrete "handshake", abstract "goodwill"', pairKind: "same-abstract" },
        },
      ],
    ],
  );
});

test("overlay pair is found when a non-host row matches the gloss", () => {
  const extra: LexiconData = {
    ...data,
    published: [...data.published, published("F", "abz", "gear", "readiness")],
  };
  const pairs = exactPairs(extra);
  assert.deepEqual(
    [...pairs.values()].filter((p) => p.data["pairKind"] === "overlay").map((p) => p.key),
    [ab("F|overlay:abum", "abum")],
  );
});

test("cosine and topPairs", () => {
  assert.equal(cosine([1, 0], [1, 0]), 1);
  assert.equal(cosine([1, 0], [0, 1]), 0);
  const vectors = [[1, 0], [0.99, 0.1], [0, 1], [0.05, 1]];
  assert.deepEqual(topPairs(vectors, 10, 0.9).map((n) => [n.i, n.j]), [[2, 3], [0, 1]]);
  assert.deepEqual(topPairs(vectors, 1, 0.9).map((n) => [n.i, n.j]), [[2, 3]]);
});

test(ab("embeddingPairs uses the injected embedder", "embedder"), async () => {
  const vectors: Record<string, number[]> = {
    "clustering: goodwill": [1, 0],
    "clustering: displeasure": [0, 1],
    "clustering: anger": [0.05, 1],
    "clustering: readiness": [1, 1],
    "clustering: autonomy": [-1, 0.2],
  };
  const embed = async (texts: string[]) => texts.map((t) => vectors[t] ?? [0, 0]);
  const map = await embeddingPairs(data, embed, { maxRowPairs: 2, maxOverlayPairs: 0, minSim: 0.95 });
  assert.deepEqual(
    [...map.values()].map((s) => [s.key, s.data["pairKind"], s.data["sim"]]),
    [
      ["A|B", "embedding", "1.000"],
      ["C|D", "embedding", "0.999"],
    ],
  );
});

test("clusterPairs links rows whose abstracts share a group", () => {
  const groups = parseClusterResponse({ groups: [["displeasure", "anger", "nonsense"], ["solo"]] }, new Set(["displeasure", "anger"]));
  assert.deepEqual(groups, [["displeasure", "anger"]]);
  const map = clusterPairs(data, groups);
  assert.deepEqual([...map.keys()], ["C|D"]);
  assert.throws(() => parseClusterResponse({}, new Set()));
});

test("withBiasTags feeds bias-image only for flagged rows", () => {
  const image = getCheck("bias-image");
  const findings = subjects.map((subject) => ({
    subject,
    result: subject.key === "D"
      ? { status: "flagged" as const, meanScore: 5, scores: [5, 5], reasons: ["r"], tag: "anger bias" }
      : { status: "ok" as const, meanScore: 1, scores: [1, 1], reasons: ["r"] },
  }));
  const tagged = withBiasTags(subjects, findings);
  assert.deepEqual(selectSubjects({ check: image, subjects }).map((s) => s.key), []);
  assert.deepEqual(selectSubjects({ check: image, subjects: tagged }).map((s) => s.key), ["D"]);
  assert.match(JSON.stringify(image.prompt(tagged.find((s) => s.key === "D")!, 0)), /anger bias/);
});

test("rankFindings orders flagged before unstable, worst score first", () => {
  const mk = (key: string, status: "flagged" | "unstable" | "ok", scores: number[]) => ({
    subject: subjects.find((s) => s.key === key)!,
    result: { status, meanScore: scores.reduce((a, b) => a + b, 0) / scores.length, scores, reasons: [""] },
  });
  const ranked = rankFindings(leap, [mk("A", "unstable", [1, 4]), mk("B", "flagged", [2, 2]), mk("C", "flagged", [1, 1]), mk("D", "ok", [5, 5])]);
  assert.deepEqual(ranked.map((f) => f.subject.key), ["C", "B", "A", "D"]);
});

test("buildTriage groups by subject, sorts by checks failed, and keeps human decisions", () => {
  const flagged = (key: string, score: number) => ({
    subject: subjects.find((s) => s.key === key)!,
    result: { status: "flagged" as const, meanScore: score, scores: [score, score], reasons: ["weak"] },
  });
  const perCheck = [
    { check: leap, findings: [flagged("A", 1), flagged("B", 2)] },
    { check: getCheck("mnemonic-sound"), findings: [flagged("B", 1)] },
  ];
  const existing = [{
    key: "B", root: "abe", checks_failed: "", check: "leap", status: "flagged", score: "", what: "", reason: "",
    protected: "", human_decision: "rename", notes: "see TODO",
  }];
  const rows = buildTriage(perCheck, existing);
  assert.equal(
    serializeTriage(rows),
    [
      "key,root,checks_failed,check,status,score,what,reason,protected,human_decision,notes",
      "B,abe,2,leap,flagged,2/2,handshake → goodwill,weak,,rename,see TODO",
      "B,abe,2,mnemonic-sound,flagged,1/1,handshake → goodwill,weak,,,",
      "A,aba,1,leap,flagged,1/1,smile → goodwill,weak,,,",
      "",
    ].join("\n"),
  );
});

test("adaptive run asks pass 2 only near the flag boundary", async () => {
  const dir = mkdtempSync(join(tmpdir(), "lexrev-"));
  try {
    const scores: Record<string, number> = { A: 5, B: 3, C: 2, D: 1, E: 4 };
    let calls = 0;
    const ask = async (messages: { content: string }[]) => {
      calls++;
      const key = subjects.find((s) => messages[1]!.content.includes(`"${s.data["concrete"]}"`))!.key;
      return { score: scores[key]!, reason: "r" };
    };
    const store = new ReviewStore("leap", dir);
    const summary = await runCheck({ check: leap, subjects, model: "m", store, ask, adaptive: true });
    // pass 0 for 5 rows; pass 1 for scores 3, 2, 1 (flagged(score±1) holds), not 5 or 4
    assert.equal(summary.asked, 8);
    assert.equal(calls, 8);
    assert.deepEqual(
      evaluate(leap, subjects, "m", store).map((f) => [f.subject.key, f.result.status]),
      [["A", "ok"], ["B", "ok"], ["C", "flagged"], ["D", "flagged"], ["E", "ok"]],
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a lone pass near the boundary stays missing; modelTag separates reasoning settings", async () => {
  const { modelTag } = await import("./lexicon-review-runner.js");
  const rec = (score: number): ReviewRecord => ({ check: "leap", key: "A", variant: 0, model: "m", cacheKey: "k", score, reason: "", ts: "" });
  assert.equal(aggregate(leap, [rec(3), undefined]).status, "missing");
  assert.equal(aggregate(leap, [rec(5), undefined]).status, "ok");
  assert.equal(modelTag("q", "none"), "q@none");
  assert.equal(modelTag("q", "default"), "q");
});

test("the review's model defaults to local, takes LEXICON_REVIEW_MODEL as its id, and refuses the rest", async () => {
  const { NotChatModelError, reviewModel } = await import("./lexicon-review-runner.js");
  const { ModelIdUnsetError, UnknownModelError } = await import("./models/registry.js");
  const at = (env: Record<string, string>) => ({ env, dotenv: {} });
  const local = reviewModel(undefined, at({ LM_STUDIO_MODEL: "openai:q", LM_STUDIO_BASE_URL: "http://h:1/v1/" }));
  assert.deepEqual([local.model.alias, local.model.id, local.config.model, local.config.baseUrl], ["local", "q", "q", "http://h:1/v1"]);
  assert.equal(reviewModel(undefined, at({ LM_STUDIO_MODEL: "q", LEXICON_REVIEW_MODEL: "r" })).config.model, "r");
  assert.equal(reviewModel(undefined, at({ METAPHOR_ASSIGN_MODEL: "m" })).model.id, "m");
  assert.throws(() => reviewModel(undefined, at({})), ModelIdUnsetError);
  assert.throws(() => reviewModel("qwen/qwen3.8-27b", at({ LM_STUDIO_MODEL: "q" })), UnknownModelError);
  assert.throws(() => reviewModel("fast", at({ LM_STUDIO_MODEL: "q" })), NotChatModelError);
  assert.equal(reviewModel("fast", at({ LM_STUDIO_MODEL: "q", MODEL_TIER_FAST: "local" })).model.id, "q");
});

test("a role subject's key ends in its job, which no respelling moves, and its label in the letter", () => {
  const row = { ...published("A", "aba", "smile", "goodwill"), posEnglish: { concrete: { verb: "smile" }, abstract: {} } };
  assert.deepEqual(roleSubjects({ ...data, published: [row] }).map((s) => [s.key, s.label]), [["A#concrete.verb", "aba#concrete.v"]]);
});

test("country and territory flag rows are excluded from loaded lexicon data", () => {
  assert.equal(isCountryRow({ emoji: "🇦🇲" }), true);
  assert.equal(isCountryRow({ emoji: "⚙️" }), false);
  assert.ok(!loadLexiconData().published.some(isCountryRow));
});

test("a malformed review subject or record throws, naming what is missing", () => {
  const pair: Subject = { kind: "pair", key: "A|B", label: "exact", protected: false, data: { aText: "a", bText: "b" } };
  assert.throws(() => countByKind(new Map([["A|B", pair]])), /review subject A\|B \(pair\) has no pairKind/);
  assert.throws(() => describe({ ...pair, data: { aText: "a", pairKind: "exact" } }), /has no bText/);
  assert.equal(describe({ ...pair, data: { aText: "a", bText: "b", pairKind: "exact" } }), "a  ↔  b");
  const base = { check: "leap", key: "A", variant: 0 as const, model: "m", cacheKey: "k", ts: "t" };
  assert.throws(() => aggregate(leap, [base, undefined]), /review record k \(leap A\) has neither an error nor a score and reason/);
  assert.throws(() => aggregate(leap, [{ ...base, score: 3 }, undefined]), /neither an error nor a score and reason/);
  const failed = aggregate(leap, [{ ...base, error: "boom" }, { ...base, variant: 1, score: 3, reason: "r" }]);
  assert.deepEqual([failed.status, failed.reasons], ["error", ["boom"]]);
});

test("storedTag takes the one model tag across the stores, and refuses none or several", async () => {
  const dir = mkdtempSync(join(tmpdir(), "lexrev-"));
  try {
    const ask = async () => ({ score: 5, reason: "ok" });
    assert.deepEqual(storedTag([new ReviewStore("leap", dir)]), {
      refusal: "no model set and no stored results; pass --model (or set LM_STUDIO_MODEL)",
    });
    await runCheck({ check: leap, subjects: subjects.slice(0, 1), model: "q@none", store: new ReviewStore("leap", dir), ask });
    assert.deepEqual(storedTag([new ReviewStore("leap", dir), new ReviewStore("bias-prone", dir)]), { tag: "q@none" });
    const sound = getCheck("mnemonic-sound");
    await runCheck({ check: sound, subjects: subjects.slice(0, 1), model: "p", store: new ReviewStore(sound.id, dir), ask });
    assert.deepEqual(storedTag([new ReviewStore("leap", dir), new ReviewStore(sound.id, dir)]), {
      refusal: "no model set and stored results under several models: p, q@none; pass --model (or set LM_STUDIO_MODEL)",
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a compound member with no published row takes its closed-words English, markup stripped", () => {
  const compound = (left: string, right: string) => ({ stem: `${onEnding(left, ENDING.concrete)}${right}`, left, join: "concrete" as const, right, concrete: "c", abstract: "", mnemonic: "m" });
  const withCompounds: LexiconData = {
    ...data,
    compounds: [compound("aba", ab("al")), compound("abe", "ye")],
    closedWords: [{ form: ab("al"), english: "*additionally*", kind: "discourse-hook", anchor: "hooks.md#discourse-hooks", cue: "add" }],
  };
  const [first, second] = compoundSubjects(withCompounds).map((s) => [s.data["left"], s.data["right"]]);
  assert.deepEqual(first, ["smile", "additionally"]);
  assert.deepEqual(second, ["handshake", ""]);
});

test("readTriage throws naming each column the triage queue lacks", () => {
  const dir = mkdtempSync(join(tmpdir(), "lexrev-"));
  try {
    const path = join(dir, "triage.csv");
    const kept = TRIAGE_HEADERS.filter((h) => h !== "human_decision" && h !== "notes");
    writeFileSync(path, `${kept.join(",")}\n${kept.map(() => "x").join(",")}\n`, "utf8");
    assert.throws(() => readTriage(path), /triage queue has no column human_decision, notes/);
    writeFileSync(path, `${TRIAGE_HEADERS.join(",")}\n${TRIAGE_HEADERS.map((h) => (h === "notes" ? "" : "x")).join(",")}\n`, "utf8");
    assert.equal(readTriage(path)[0]!.notes, "");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
