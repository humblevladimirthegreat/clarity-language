import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { emptyPosEnglish, parseOverlayCsv, parsePublishedCsv, type PublishedRow } from "./lexicon-search.ts";
import { readData } from "./repo-paths.ts";
import { decode, encode, firstConsonant, placeTailRoots } from "./root-tails-place.ts";
import {
  evenSpreadPairs,
  holderClash,
  holderHostForms,
  invertShapeLastVowels,
  planShortLastVowels,
  shapeLastVowelsFromRoots,
  shortRootWithTail,
  tailMetrics,
  tailOf,
  validateRootTails,
  type Shape,
} from "./root-tails.ts";
import { endingPattern, SENSE_FORM_ENDINGS } from "./forms/word-endings.js";
import { ab } from "./ageben-marks.js";

const published = (emoji: string, concrete: string, root: string, kind = "", shape = "", size = ""): PublishedRow =>
  ({ emoji, concrete, root, kind, shape, size, abstract: "", mnemonic: "", englishByPos: "", posEnglish: emptyPosEnglish() });

describe("lexicon-published.csv tails", () => {
  it("gives every three- and five-letter row a kind, a shape and a root in its tail, clear of the holder check", () => {
    const errors = validateRootTails(
      parsePublishedCsv(readData("lexicon-published.csv")),
      holderHostForms(parseOverlayCsv(readData("lexicon-overlays.csv"))),
    );
    assert.deepEqual(errors.map((e) => `${e.key}: ${e.reason}`), []);
  });
});

describe("tails", () => {
  it("spells a tail from kind and shape", () => {
    assert.equal(tailOf("creature", "order"), "zo");
    assert.equal(tailOf("tool", "takes-away"), "wu");
    assert.equal(tailOf("title", "holds"), "na");
  });

  it("rewrites a three-letter last vowel from shape and keeps the first", () => {
    assert.equal(shortRootWithTail("azo", "creature", "one"), "aze");
    assert.equal(shortRootWithTail("azo", "creature", "order"), "azo");
  });

  it("leaves published three-letter one and order roots put when tails already match SHAPE_VOWELS", () => {
    const rows = parsePublishedCsv(readData("lexicon-published.csv"));
    assert.deepEqual(planShortLastVowels(rows).pairs, []);
  });

  it("plans a simultaneous one/order last-vowel swap", () => {
    assert.deepEqual(
      planShortLastVowels([
        { root: "eyo", kind: "person", shape: "one", emoji: "🧑", concrete: "person" },
        { root: "eye", kind: "person", shape: "order", emoji: "🕵️", concrete: "investigate" },
      ]),
      {
        pairs: [
          { emoji: "🧑", literal: "person", oldRoot: "eyo", newRoot: "eye" },
          { emoji: "🕵️", literal: "investigate", oldRoot: "eye", newRoot: "eyo" },
        ],
        destByOld: new Map([
          ["eyo", "eye"],
          ["eye", "eyo"],
        ]),
      },
    );
  });

  it("learns each shape's last vowel from the lexicon", () => {
    const found = shapeLastVowelsFromRoots(parsePublishedCsv(readData("lexicon-published.csv")));
    const vowels: [Shape, string][] = [
      ["one", "e"],
      ["holds", "a"],
      ["takes-away", "u"],
      ["order", "o"],
    ];
    assert.deepEqual(found, new Map(vowels));
    assert.deepEqual(invertShapeLastVowels(found), new Map(vowels.map(([shape, vowel]) => [vowel, shape])));
  });

  it("flags a root that starts with a /th/ holder host form", () => {
    const hosts = holderHostForms(parseOverlayCsv(readData("lexicon-overlays.csv")));
    const host = [...hosts][0]!;
    assert.match(host, new RegExp(`^[aeou][bdghylmnrvwz][aeou]${endingPattern(SENSE_FORM_ENDINGS)}$`));
    assert.ok(holderClash(`${host}u`, hosts));
    assert.ok(!holderClash(`${host.slice(0, 3)}vu`, hosts));
  });

  it("maps a label's first English consonant to its Ageben letter", () => {
    assert.equal(firstConsonant("G L AE1 S AH0 Z"), "g");
    assert.equal(firstConsonant("EH1 R | K IH1 S"), "r");
    assert.equal(firstConsonant("AY1"), null);
    assert.equal(firstConsonant(""), null);
  });

  it("round-trips root codes", () => {
    for (const root of ["ababa", "uzuzu", "ehola"]) assert.equal(decode(encode(root)), root);
  });
});

describe("validateRootTails", () => {
  const good = [
    published("🐈", "cat", "ubeze", "creature", "one", "medium"),
    published("🗡️", "knife", "uhowu", "tool", "takes-away", "medium"),
    published("🤬", "rage", "agamu", "mind", "takes-away"),
    published("🇫🇷", "france-flag", "avranza", "named"),
    published("⭐", "star", "ale", "nature", "one"),
  ];
  const [cat, , rage, france, star] = good as [PublishedRow, PublishedRow, PublishedRow, PublishedRow, PublishedRow];
  const KINDS = "creature, person, mind, body, doing, place, nature, food, tool, sign, counting, title";
  const ONSETS = "b d g h y l m n r v w z";

  it("accepts rows in their tails, and names each broken kind, shape, onset, size or place root", () => {
    const cases: [rows: PublishedRow[], reasons: string[]][] = [
      [good, []],
      [[{ ...cat, kind: "animal" }], [`kind must be one of ${KINDS} (got animal)`]],
      [[{ ...cat, shape: "" }], ["shape must be one of holds, one, order, takes-away (got (empty))"]],
      [[{ ...france, shape: "one" }], ["a named row has no shape (got one)"]],
      [[{ ...star, kind: "" }], [`kind must be one of ${KINDS} (got (empty))`]],
      [[{ ...star, root: "aba" }], ["root aba does not end in its tail le"]],
      // An onset only on a five-letter tail row, one consonant.
      [[{ ...cat, onset: "g" }, { ...rage, onset: "" }], []],
      [[{ ...cat, onset: "th" }], [`onset th is not one of ${ONSETS}`]],
      [[{ ...cat, onset: "a" }], [`onset a is not one of ${ONSETS}`]],
      [[{ ...star, onset: "z" }], ["only a five-letter tail row has an onset (got z)"]],
      [[{ ...france, onset: "v" }], ["only a five-letter tail row has an onset (got v)"]],
      // A size on every kind but mind.
      [[{ ...cat, size: "" }], ["a creature row needs a size"]],
      [[{ ...cat, size: "huge" }], ["size must be one of big, medium, small, none (got huge)"]],
      [[{ ...rage, size: "small" }], ["a mind row has no size (got small)"]],
      [[{ ...france, size: "big" }], ["a named row has no size (got big)"]],
      [[{ ...star, size: "small" }], ["a three-letter row has no size (got small)"]],
      [[published("🏃", "run", "aruvo", "doing", "order")], ["a doing row needs a size"]],
      [[published("🚲", "bicycle", "obavo", "doing", "order", "big"), published("🏃", "run", "aruvo", "doing", "order", "none")], []],
      [[{ ...france, root: "agane" }], ["root agane is not a place-name root"]],
      [[france, published("🇫🇮", "finland-flag", "avranza", "named")], ["place-name root avranza is also 🇫🇷's"]],
      [[{ ...cat, root: "ubeza" }], ["root ubeza does not end in its tail ze"]],
      // Only a five-letter root fuses with a hook, so `abalo` + -l never reads as `aba` + l + hook `el`.
      [[published("🌳", "tree", "abalo", "nature", "order", "big"), star], []],
    ];
    assert.deepEqual(
      cases.map(([rows]) => validateRootTails(rows).map((e) => e.reason)),
      cases.map(([, reasons]) => reasons),
    );
    assert.deepEqual(validateRootTails([{ ...cat, kind: "animal" }]), [{ key: "🐈", reason: `kind must be one of ${KINDS} (got animal)` }]);
  });
});

describe("tailMetrics", () => {
  it("counts same-kind pairs that share their first two letters, and nothing else", () => {
    const m = tailMetrics([
      { root: "abazo", kind: "creature" },
      { root: "abezo", kind: "creature" },
      { root: "abuze", kind: "creature" },
      { root: "ebazo", kind: "creature" },
      { root: "adazo", kind: "creature" },
      { root: "abawo", kind: "tool" },
    ]);
    assert.deepEqual(m, {
      confusing: 3,
      flag: 0,
      nonFlag: 3,
      mixed: 0,
      possible: 10,
      flagPossible: 0,
      nonFlagPossible: 10,
      mixedPossible: 0,
      flagRows: 0,
      nonFlagRows: 6,
      byKind: new Map([
        ["creature", { rows: 5, pairs: 3, possible: 10 }],
        ["tool", { rows: 1, pairs: 0, possible: 0 }],
      ]),
    });
  });

  it("separates flag pairs from other same-kind pairs", () => {
    const m = tailMetrics([
      { root: "abane", kind: "named", concrete: "japan-flag" },
      { root: "abano", kind: "named", concrete: "france-flag" },
      { root: "abanu", kind: "named", concrete: "crest" },
      { root: "ebane", kind: "named", concrete: "spain-flag" },
      { root: "abage", kind: "sign", concrete: "aries" },
      { root: "abege", kind: "sign", concrete: "taurus" },
    ]);
    assert.deepEqual(m, {
      confusing: 4,
      flag: 1,
      nonFlag: 1,
      mixed: 2,
      possible: 7,
      flagPossible: 3,
      nonFlagPossible: 1,
      mixedPossible: 3,
      flagRows: 3,
      nonFlagRows: 3,
      byKind: new Map([
        ["named", { rows: 4, pairs: 3, possible: 6 }],
        ["sign", { rows: 2, pairs: 1, possible: 1 }],
      ]),
    });
  });

  it("floors a kind's pairs at an even spread over the 48 prefixes", () => {
    assert.equal(evenSpreadPairs(48), 0);
    assert.equal(evenSpreadPairs(50), 2);
    assert.equal(evenSpreadPairs(100), 4 * 3 + 44 * 1);
  });
});

describe("placeTailRoots", () => {
  it("places every row in its tail, and apart", () => {
    const rows = [
      ...Array.from({ length: 30 }, (_, i) => ({ kind: "nature" as const, shape: "one" as const, cmu: "" })),
      ...Array.from({ length: 10 }, () => ({ kind: "sign" as const, shape: "order" as const, cmu: "" })),
    ];
    const shortRoots = new Set(["aba", "aga", "ozo"]);
    const { roots, unmet } = placeTailRoots({ rows, shortRoots, compounds: [], steps: 20_000 });
    assert.deepEqual(unmet, []);
    assert.equal(new Set(roots).size, roots.length);
    roots.slice(0, 30).forEach((root) => assert.match(root, /^[aeou][bdghylmnrvwz][aeou]le$/));
    roots.slice(30).forEach((root) => assert.match(root, /^[aeou][bdghylmnrvwz][aeou]go$/));
    // 30 rows of one kind fit in its 48 first-two-letter prefixes, so none share them.
    assert.equal(new Set(roots.slice(0, 30).map((root) => root.slice(0, 2))).size, 30);
  });

  it("keeps size and first consonant over distinctness, and moves only the first vowel", () => {
    // Six small nature rows whose labels start with b: the b cell holds four roots, one per first vowel.
    const rows = Array.from({ length: 6 }, () => ({ kind: "nature" as const, shape: "one" as const, size: "small" as const, cmu: "B AA1 L" }));
    assert.deepEqual(placeTailRoots({ rows, shortRoots: new Set(), compounds: [], steps: 20_000 }), {
      roots: ["obele", "ebele", "azele", "abele", "ayele", "ubele"],
      unmet: [],
    });
  });

  it("aims for the onset cell over the CMU first consonant, and for none when the cell is empty", () => {
    const row = { kind: "nature" as const, shape: "one" as const, size: "small" as const, cmu: "B AA1 L" };
    assert.deepEqual(placeTailRoots({ rows: [{ ...row, onset: "m" }, { ...row }], shortRoots: new Set(), compounds: [], steps: 0 }), {
      roots: ["amele", "abele"],
      unmet: [],
    });
  });

  it("leaves current roots in place on a rerun", () => {
    const rows = Array.from({ length: 60 }, (_, i) => ({ kind: "food" as const, shape: i % 2 ? "holds" as const : "one" as const, size: "medium" as const, cmu: i % 3 ? "B AA1 L" : "D AA1 L" }));
    const first = placeTailRoots({ rows, shortRoots: new Set(), compounds: [], steps: 20_000 }).roots;
    const again = placeTailRoots({ rows: rows.map((row, i) => ({ ...row, current: first[i] })), shortRoots: new Set(), compounds: [], steps: 20_000, seed: 7 }).roots;
    assert.deepEqual(again, first);
  });

  it("keeps every root clear of the holder check", () => {
    // Every counting (`r`) onset's first three letters spell a host + `r`: the placer must skip each one.
    const holderHosts = new Set<string>([ab("abar"), ab("eber"), ab("uzur")]);
    const rows = Array.from({ length: 40 }, () => ({ kind: "counting" as const, shape: "one" as const, cmu: "" }));
    const { roots, unmet } = placeTailRoots({ rows, shortRoots: new Set(), holderHosts, compounds: [], steps: 5_000 });
    assert.deepEqual(unmet, []);
    for (const root of roots) assert.ok(!holderHosts.has(root.slice(0, 4)), root);
  });

  it("never leaves a listed compound with a second split", () => {
    // Every VCV is a three-letter root, so the counting row's stem `VCVro r aba` reads two ways
    // whenever a body / holds row takes `o r aba`; the placer must skip that root.
    const shortRoots = new Set<string>();
    for (const a of "aeou") for (const c of "bdghylmnrvwz") for (const b of "aeou") shortRoots.add(a + c + b);
    const rows = [
      { kind: "counting" as const, shape: "one" as const, cmu: "" },
      ...Array.from({ length: 48 }, () => ({ kind: "body" as const, shape: "holds" as const, cmu: "" })),
    ];
    const { roots, unmet } = placeTailRoots({ rows, shortRoots, compounds: [{ left: 0, join: "r", right: "aba" }], steps: 20_000 });
    assert.deepEqual(unmet, []);
    assert.ok(!roots.includes(`${roots[0]!.slice(4)}raba`), roots[0]!);
  });
});
