import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { CLOSED } from "./closed-roots.js";
import { memberText } from "./forms/set-jobs.js";
import { ENDING } from "./grammar/jobs.generated.js";
import {
  factorizationsForStem,
  type CompoundRow,
  parseCompoundCsv,
  remapTailSuffixVowels,
  retieCompoundRows,
  validateCompoundRows,
} from "./lexicon-compounds.js";
import { parsePublishedCsv } from "./lexicon-search.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const publishedRoots = new Set(
  parsePublishedCsv(readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"))
    .map((row) => row.root)
    .filter(Boolean),
);

describe("lexicon-compounds", () => {
  /** A hook compound's joint, the concrete ending, and its hook. */
  const joint = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete);
  const hook = memberText("parser.HOOK_EXTRA_NOUN", "from");
  /** A stem that two pairs of roots spell, the joint standing in a root of each. */
  const twice = { stem: `unu${joint}u${joint}uhu`, left: `unu${joint}u`, right: `u${joint}uhu`, roots: new Set(["unu", `u${joint}uhu`, `unu${joint}u`, "uhu"]) };

  it("validates the seed lexicon-compounds.csv", () => {
    const csv = readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8");
    const rows = parseCompoundCsv(csv);
    const errors = validateCompoundRows(rows, publishedRoots);
    assert.equal(errors.length, 0, errors.map((e) => e.reason).join("; "));
  });

  const compound = (stem: string, left: string, right: string, join: CompoundRow["join"] = "", mnemonic = "note"): CompoundRow => ({
    stem,
    left,
    join,
    right,
    concrete: "bedroom",
    abstract: "",
    mnemonic,
  });

  it("accepts tail suffixes and a hook right member; rejects each broken shape with its reason", () => {
    const cases: [row: CompoundRow, published: ReadonlySet<string>, glosses: ReadonlySet<string> | undefined, reasons: string[]][] = [
      [compound("ahuyayo", "ahuya", "yo"), new Set(["ahuya"]), undefined, []],
      [compound("ahuyano", "ahuya", "no"), new Set(["ahuya"]), undefined, []],
      [compound(`${CLOSED.walk}${joint}${hook}`, CLOSED.walk, hook, ENDING.concrete), publishedRoots, undefined, []],
      [compound("ahuyayo", "ahuya", "yo"), new Set(["ahuya", "ahuyayo"]), undefined, ["stem is already a published simple root"]],
      [compound("ahuyayo", "ahuye", "yo"), new Set(["ahuya"]), undefined, ["stem must equal left+join+right (ahuyeyo)", "left root not published: ahuye"]],
      [
        compound(twice.stem, "unu", twice.right, "concrete"),
        twice.roots,
        undefined,
        [`ambiguous factorization (unu+${joint}+${twice.right}, ${twice.left}+${joint}+uhu)`],
      ],
      [compound("anayo", "ana", "yo"), new Set(["ana"]), undefined, ["a tail suffix takes a five-letter left root (got ana)"]],
      [
        compound("ahuyalo", "ahuya", "lo"),
        new Set(["ahuya"]),
        undefined,
        [
          "join must be concrete, abstract, named, resume (got (empty))",
          "right root not published: lo",
          "right is not a content root: lo",
          "no legal published-root factorization",
        ],
      ],
      [
        compound(`ana${joint}obe`, "ana", "obe", "concrete"),
        new Set(["ana", "obe"]),
        undefined,
        ["3 + join + 3 is not a listed shape (use a tail suffix or a five-letter member)"],
      ],
      [
        compound(`abede${joint}ohohu`, "abede", "ohohu", "concrete", ""),
        new Set(["abede", "ohohu"]),
        new Set(["bedroom"]),
        ["missing mnemonic", 'gloss "bedroom" is already a published sense'],
      ],
      [compound(`abede${joint}abede`, "abede", "abede", "concrete", "m"), new Set(["abede"]), undefined, ["left and right are the same root (abede)"]],
    ];
    assert.deepEqual(
      cases.map(([row, published, glosses]) => validateCompoundRows([row], published, glosses)),
      cases.map(([row, , , reasons]) => reasons.map((reason) => ({ row: 2, stem: row.stem, reason }))),
    );
  });

  it("lists every factorization of a stem", () => {
    assert.deepEqual(factorizationsForStem(twice.stem, twice.roots), [
      { left: "unu", join: "concrete", right: twice.right },
      { left: twice.left, join: "concrete", right: "uhu" },
    ]);
  });

  const friend: CompoundRow = {
    stem: "ahuyayo",
    left: "ahuya",
    join: "",
    right: "yo",
    concrete: "friend",
    abstract: "",
    mnemonic: "hug + yo (a person characterized by it) is a friend",
  };

  it("leaves a tail suffix put when its vowel already matches SHAPE_VOWELS", () => {
    assert.deepEqual(remapTailSuffixVowels([friend], new Map([["e", "one"], ["o", "order"], ["a", "holds"], ["u", "takes-away"]])), {
      rows: [friend],
      changes: [],
    });
  });

  it("remaps a tail suffix last vowel from a learned shape map", () => {
    assert.deepEqual(remapTailSuffixVowels([friend], new Map([["o", "one"], ["e", "order"]])), {
      rows: [{ ...friend, stem: "ahuyaye", right: "ye", mnemonic: "hug + ye (a person characterized by it) is a friend" }],
      changes: [
        { row: 2, field: "right", from: "yo", to: "ye" },
        { row: 2, field: "stem", from: "ahuyayo", to: "ahuyaye" },
      ],
    });
  });

  it("does not retie a hook right member", () => {
    const row: CompoundRow = { stem: `awala${joint}${hook}`, left: "awala", join: ENDING.concrete, right: hook, concrete: "leave", abstract: "", mnemonic: "note" };
    assert.deepEqual(retieCompoundRows([row], new Map([[hook, "ogogo"]])), { rows: [row], changes: [] });
  });

  it("reties left/right and recomputes stem", () => {
    const row: CompoundRow = { stem: "ebedaluruhe", left: "abede", join: "concrete", right: "ohohu", concrete: "bedroom", abstract: "", mnemonic: "note" };
    assert.deepEqual(retieCompoundRows([row], new Map([["ohohu", "ahaha"]])), {
      rows: [{ ...row, stem: `abede${joint}ahaha`, right: "ahaha" }],
      changes: [
        { row: 2, field: "right", from: "ohohu", to: "ahaha" },
        { row: 2, field: "stem", from: "ebedaluruhe", to: `abede${joint}ahaha` },
      ],
    });
  });
});
