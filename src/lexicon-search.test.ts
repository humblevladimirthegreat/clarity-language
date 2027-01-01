import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import {
  parseEnglishAliases,
  parseEnglishByPos,
  parseOverlayCsv,
  parsePublishedCsv,
  splitPosPrefixedQuery,
  tokenizeConcrete,
  validateOverlayPublishedHosts,
} from "./lexicon-search.js";
import {
  createLexiconIndex,
  createOverlayIndex,
  searchLexicon,
} from "./lexicon-index.js";
import { ENDING, ROLE, SERIES } from "./grammar/jobs.generated.js";
import { memberText } from "./forms/set-jobs.js";
import { asSpelling } from "./forms/spelling.js";
import { onEnding } from "./forms/word-endings.js";
import { ab } from "./ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const publishedPath = join(rootDir, "data", "lexicon-published.csv");
const overlayPath = join(rootDir, "data", "lexicon-overlays.csv");

describe("tokenizeConcrete", () => {
  it("expands hyphenated literals into searchable tokens", () => {
    assert.equal(tokenizeConcrete("nervous-laugh"), "nervous laugh nervous-laugh");
  });
});

describe("splitPosPrefixedQuery", () => {
  it("strips a PoS letter before a vowel-initial sense-form, and leaves gloss queries and bare stems alone", () => {
    const cases: [string, ReturnType<typeof splitPosPrefixedQuery>][] = [
      [ab("van"), { pos: "v", stem: ab("an") }],
      [ab("huhunum"), { pos: "h", stem: ab("uhunum") }],
      [ab("gan"), { pos: "g", stem: ab("an") }],
      ["hearsay", { pos: null, stem: "hearsay" }],
      [ab("an"), { pos: null, stem: ab("an") }],
      ["uze", { pos: null, stem: "uze" }],
    ];
    assert.deepEqual(
      cases.map(([query]) => [query, splitPosPrefixedQuery(query)]),
      cases,
    );
  });
});

describe("parseEnglishByPos", () => {
  it("treats bare keys as literal and m. as metaphor-only", () => {
    assert.deepEqual(parseEnglishByPos("v:smell; m.v:intuit", { concrete: "nose", abstract: "intuition" }), {
      concrete: { [ROLE.verb]: "smell" },
      abstract: { [ROLE.verb]: "intuit" },
    });
  });

  it("rejects packing that copies the sense lemma", () => {
    assert.throws(() => parseEnglishByPos("v:eye", { concrete: "eye", abstract: "perception" }));
    assert.throws(() =>
      parseEnglishByPos("m.v:perception", { concrete: "eye", abstract: "perception" }),
    );
  });

  it("rejects m. when there is no abstract sense", () => {
    assert.throws(() => parseEnglishByPos("m.v:intuit", { concrete: "hand" }));
  });
});

describe("parseEnglishAliases", () => {
  it("reads ;-separated search cues", () => {
    assert.deepEqual(parseEnglishAliases("say; speak"), ["say", "speak"]);
    assert.deepEqual(parseEnglishAliases(""), []);
  });

  it("rejects a cue that repeats the concrete or abstract sense, duplicates, and empty pieces", () => {
    assert.throws(() => parseEnglishAliases("tell", { concrete: "tell" }), /repeats the concrete or abstract/);
    assert.throws(() => parseEnglishAliases("say; say"), /duplicate/);
    assert.throws(() => parseEnglishAliases("say;;speak"), /empty piece/);
    assert.throws(() => parseEnglishAliases("v:say"), /bad english_aliases/);
  });

  it("makes search find a root by an alias without touching its role English", () => {
    const rows = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
    const row = { ...rows[0]!, concrete: "tell", abstract: "", englishAliases: ["say", "speak"] };
    const hits = searchLexicon(createLexiconIndex([row]), [row], "speak");
    assert.deepEqual(
      hits.map((hit) => [hit.root, hit.matchFields]),
      [[row.root, ["english_aliases", "speak"]]],
    );
  });
});

describe("overlay csv", () => {
  it("parses overlay rows with definition and mnemonic", () => {
    const overlays = parseOverlayCsv(readFileSync(overlayPath, "utf8"));
    const witnessed = overlays.find((row) => /memory evidential/i.test(row.definition) && row.pos === "th")!;
    assert.notEqual(witnessed.mnemonic, "");
  });

  it("throws on an overlay row with an empty sense_form or pos", () => {
    const header = "sense_form,pos,emoji,kind,gloss,definition,mnemonic,anchor";
    assert.throws(
      () => parseOverlayCsv(`${header}\n,th,,hosted,gloss,,,anchor\n`),
      /missing sense_form/,
    );
    assert.throws(
      () => parseOverlayCsv(`${header}\nkath,,,hosted,gloss,,,anchor\n`),
      /missing pos/,
    );
  });

  it("requires a published host for every hosted overlay", () => {
    const published = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
    const overlays = parseOverlayCsv(readFileSync(overlayPath, "utf8"));
    const errors = validateOverlayPublishedHosts(overlays, published);
    assert.equal(errors.length, 0, errors.map((e) => e.reason).join("; "));
  });

  it("flags an overlay emoji with no published row", () => {
    const errors = validateOverlayPublishedHosts(
      [
        {
          job: "fixture",
          senseForm: asSpelling(ab("ewonol")),
          pos: "h",
          emoji: "⛅",
          kind: "evidential",
          gloss: "PATTERN",
          definition: "pattern evidential",
          mnemonic: "",
          anchor: "evidentiality.md#evidentiality",
        },
      ],
      [],
    );
    assert.deepEqual(errors, [
      { row: 2, senseForm: asSpelling(ab("ewonol")), pos: "h", emoji: "⛅", reason: ab("overlay ewonol (⛅) has no published lexicon row for that emoji", "ewonol") },
    ]);
  });
});

describe("searchLexicon", () => {
  const rows = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
  const overlays = parseOverlayCsv(readFileSync(overlayPath, "utf8"));
  const index = createLexiconIndex(rows);
  const overlayIndex = createOverlayIndex(overlays);

  it('finds "laugh" via literal and "down" via hyphen tokenization', () => {
    const results = searchLexicon(index, rows, "laugh", { limit: 50, overlays, overlayIndex });
    assert.ok(results.map((r) => r.concrete).includes("laugh"));
    const down = searchLexicon(index, rows, "down", { limit: 50, overlays, overlayIndex });
    assert.ok(down.map((r) => r.concrete).includes("thumbs-down"));
  });

  it('finds abstract "goodwill" on smile', () => {
    const results = searchLexicon(index, rows, "goodwill", { limit: 20, overlays, overlayIndex });
    assert.ok(results.find((r) => r.concrete === "smile")!.matchFields.includes("abstract"));
  });

  it("finds a published row by its root", () => {
    const smile = rows.find((r) => r.concrete === "smile")!;
    const [top] = searchLexicon(index, rows, smile.root, { limit: 10, overlays, overlayIndex });
    assert.equal(top!.root, smile.root);
    assert.ok(top!.matchFields.includes("root"));
  });

  const fishing = rows.find((r) => r.concrete === "fishing")!;
  const witnessed = overlays.find((row) => /memory evidential/i.test(row.definition) && row.pos === "th")!;

  it("finds evidential sense_form and attaches overlays to fishing row", () => {
    const results = searchLexicon(index, rows, witnessed.senseForm, { limit: 10, overlays, overlayIndex });
    const hit = results.find((r) => r.root === fishing.root);
    assert.ok(hit?.overlays.some((o) => o.senseForm === witnessed.senseForm && o.pos === "th"), `expected fishing/${fishing.root} for ${witnessed.senseForm} query`);
  });

  /** The word a list verb and a join-relation share, without its role letter: `an`, the set join on `-n`. */
  const includes = onEnding(memberText("parser.JOIN_SERIES", SERIES.and), ENDING.named);

  it(ab("finds list verb overlay van without a published row", "van"), () => {
    const results = searchLexicon(index, rows, `v${includes}`, { limit: 10, overlays, overlayIndex });
    const hit = results.find(
      (r) => r.overlayOnly && r.overlays[0]?.senseForm === includes && r.overlays[0]?.pos === "v",
    )!;
    assert.equal(hit.root, includes);
    assert.match(hit.concrete, /includes/i);
    assert.notEqual(hit.mnemonic, "");
  });

  it("shares join stems across v/g/h with distinct pos rows", () => {
    const anRows = overlays.filter((o) => o.senseForm === includes);
    assert.deepEqual(
      anRows.map((o) => o.pos).sort(),
      ["g", "h", "v"],
    );
    const gan = searchLexicon(index, rows, `g${includes}`, { limit: 10, overlays, overlayIndex }).find(
      (r) => r.overlayOnly && r.overlays[0]?.senseForm === includes && r.overlays[0]?.pos === "g",
    );
    assert.equal(gan!.root, includes);
  });

  it("finds evidential via spelled overlay word", () => {
    const spelled = `h${witnessed.senseForm}`;
    const results = searchLexicon(index, rows, spelled, { limit: 10, overlays, overlayIndex });
    const hit = results.find((r) => r.root === fishing.root);
    assert.ok(hit?.overlays.some((o) => o.senseForm === witnessed.senseForm && o.pos === "th"), `expected fishing/${fishing.root} for ${spelled} query`);
  });

  it("finds overlay rows by definition text", () => {
    const results = searchLexicon(index, rows, "hearsay", { limit: 10, overlays, overlayIndex });
    assert.ok(results.some((r) => r.overlays.some((o) => /hearsay/i.test(o.definition))));
  });

  it("finds eye via packed verb English see", () => {
    const results = searchLexicon(index, rows, "see", { limit: 20, overlays, overlayIndex });
    const hit = results.find((r) => r.concrete === "eye")!;
    assert.ok(hit.matchFields.includes("english_by_pos"));
    assert.equal(hit.posEnglish.concrete[ROLE.verb], "see");
  });

  it("finds raccoon metaphor packing steal without treating it as a concrete verb", () => {
    const results = searchLexicon(index, rows, "steal", { limit: 20, overlays, overlayIndex });
    const hit = results.find((r) => r.concrete === "raccoon")!;
    assert.equal(hit.posEnglish.abstract[ROLE.verb], "steal");
    assert.equal(hit.posEnglish.concrete[ROLE.verb], undefined);
  });
});
