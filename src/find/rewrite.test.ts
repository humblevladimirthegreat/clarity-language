import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { CLOSED } from "../closed-roots.js";
import { classify, morphGlossLine } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { parseWord } from "../forms/word.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { collectPageSpans } from "./examples.js";
import { matchesTerm, parseTerm } from "./query.js";
import {
  parseMap,
  rewriteExample,
  rewriteMarkdownSpans,
  spliceWord,
  type FieldMaps,
} from "./rewrite.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** Two hooks, by job: the tests swap one for the other. */
const [AT, FOR] = [memberText("parser.HOOK_EXTRA_NOUN", "at"), memberText("parser.HOOK_EXTRA_NOUN", "for")];

/** The stacked vowels of `yael` and of `yaol`, by the join series they are, for the maps that name one: an urge's are the same two. */
const [AND_OR, IN_ORDER] = [memberText("parser.JOIN_SERIES", "andOr"), memberText("parser.JOIN_SERIES", "inOrder")];

function lex(raw: string) {
  return classify(parseWord(raw), tables);
}

function maps(...specs: string[]): FieldMaps {
  return specs.map(parseMap).reduce((into, add) => {
    for (const [field, table] of Object.entries(add)) {
      const slot = into[field as keyof FieldMaps] ?? new Map();
      for (const [from, to] of table!) slot.set(from, to);
      into[field as keyof FieldMaps] = slot;
    }
    return into;
  }, {} as FieldMaps);
}

function splice(raw: string, spec: string | FieldMaps) {
  return spliceWord(lex(raw), typeof spec === "string" ? parseMap(spec) : spec);
}

describe("parseMap", () => {
  it("reads one field and several pairs as a swap", () => {
    const { series } = parseMap("series=e:o,o:e");
    assert.deepEqual([...(series ?? [])], [
      ["e", "o"],
      ["o", "e"],
    ]);
  });
  it("reads several fields in one flag", () => {
    const parsed = parseMap("scope=a:u,u:a,answer=e:o");
    assert.equal(parsed.scope?.get("a"), "u");
    assert.equal(parsed.answer?.get("e"), "o");
  });
  it("rejects unknown fields and writing marker glyphs", () => {
    assert.throws(() => parseMap("xFamily=ability:sake"), /bad --map field/);
    assert.throws(() => parseMap("marker=#:_"), /writing glyphs/);
  });
});

describe("spliceWord", () => {
  it("splices each slot the map names on the original word, and leaves a word whose slot it does not name", () => {
    const swap = maps("series=e:o,o:e");
    const pointer = maps("scope=a:u", "pointer=a:e,e:o,o:a");
    const sake = ab(`g${CLOSED.ballot}thal`);
    const markers = maps("marker=re:ro,ro:re");
    const rows: [string, string | FieldMaps, "changed" | "same", string][] = [
      [ab("zol"), swap, "changed", ab("zel")],
      [ab("zel"), swap, "changed", ab("zol")],
      [ab("yael"), `series=${AND_OR}:${IN_ORDER}`, "changed", ab("yaol")],
      [ab("yel"), "series=e:o", "changed", ab("yol")],
      [FOR, `form=${FOR}:${AT}`, "changed", AT],
      [ab("al"), "series=a:o", "same", ab("al")],
      [ab("zol"), `form=${FOR}:${AT}`, "same", ab("zol")],
      [ab("hwuvem"), "answer=e:o", "changed", ab("hwuvom")],
      [ab("hwuvam"), maps("scope=u:a", "answer=a:e"), "changed", ab("hwavem")],
      [ab("zwozeduyol"), "scope=o:e", "changed", ab("zwezeduyol")],
      [ab("dwahar"), pointer, "changed", ab("dwuher")],
      [ab("vuzunoxel"), "stance=e:o", "changed", ab("vuzunoxol")],
      [ab("gazuhothel"), "scope=e:o", "changed", ab("gazuhothol")],
      [ab("gazuhothel"), "stance=e:o", "same", ab("gazuhothel")],
      [ab("grodol"), markers, "changed", ab("gredol")],
      ["g#2", markers, "same", "g#2"],
      [ab("zragexezuyol"), "marker=ra:ru", "changed", ab("zrugexezuyol")],
      [ab("guoxuvuvul"), ab("form=uol:ual", "uol", "ual"), "changed", ab("guaxuvuvul")],
      [ab("zexual"), `form=${AT}:${FOR}`, "changed", ab("zoxual")],
      [ab("zexual"), "series=ua:ue", "changed", ab("zexuel")],
      [ab("zemxuam"), ab("form=em:om", "em", "om"), "changed", ab("zomxuam")],
      [ab("doxar"), `form=${FOR}:${AT}`, "changed", ab("dexar")],
      [ab("wuwathuraer"), `locus=${AND_OR}:${IN_ORDER}`, "changed", ab("wuwathuraor")],
      [ab("wuwathuraer"), "stance=u:a", "changed", ab("wuwatharaer")],
      [sake, "stance=e:o", "same", sake],
    ];
    for (const [raw, spec, kind, out] of rows) assert.deepEqual(splice(raw, spec), { kind, raw: out }, raw);
  });
});

const fixturePath = join(dirname(fileURLToPath(import.meta.url)), "fixtures/map-write.md");

describe("rewrite spans", () => {
  const joinMap = maps("series=e:o,o:e");
  const joinTerm = parseTerm("family=joinMarker,series=e|o");

  it("swaps join series in the fixture and does not rewrite a hook", () => {
    const page = readFileSync(fixturePath, "utf8");
    const { examples } = collectPageSpans(page, tables);
    const mixed = examples.find((e) => e.text.includes(ab("el")) && e.text.includes(ab("zol")));
    assert.ok(mixed);
    const hits = mixed.words.flatMap((w, i) => (matchesTerm(w, joinTerm) ? [i] : []));
    const rewritten = rewriteExample(mixed, hits, joinMap);
    assert.deepEqual(
      rewritten.replacements.map((r) => [r.from, r.to]),
      [
        [ab("zol"), ab("zel")],
        [ab("bel"), ab("bol")],
      ],
    );
    assert.equal(rewritten.nextSource.includes(ab(" ol ")), true);
    assert.match(rewritten.nextSource, ab(/zazozon zel vowurol ol bluwen bol\./));
  });

  it("lists speech ordinals and not writing shorthand", () => {
    const page = readFileSync(fixturePath, "utf8");
    const { examples } = collectPageSpans(page, tables);
    const markerTerm = parseTerm("marker=re|ro");
    const markerMap = maps("marker=re:ro,ro:re");
    const listed: string[][] = [];
    for (const example of examples) {
      const hits = example.words.flatMap((w, i) => (matchesTerm(w, markerTerm) ? [i] : []));
      if (!hits.length) continue;
      listed.push(...rewriteExample(example, hits, markerMap).replacements.map((r) => [r.from, r.to]));
    }
    assert.deepEqual(listed, [[ab("grodol"), ab("gredol")]]);
  });

  it("writes the fixture, updates the morph line, and refuses an unparsable span", () => {
    const page = readFileSync(fixturePath, "utf8");
    const { examples } = collectPageSpans(page, tables);
    const patches = examples.flatMap((example) => {
      const hits = example.words.flatMap((w, i) => (matchesTerm(w, joinTerm) ? [i] : []));
      if (!hits.length) return [];
      const rewritten = rewriteExample(example, hits, joinMap);
      if (rewritten.nextSource === example.source) return [];
      return [{ example, nextSource: rewritten.nextSource }];
    });
    const out = rewriteMarkdownSpans(page, patches, tables);
    assert.equal(out.parseErrors.length, 0);
    assert.match(out.text, ab(/zazozon zel vowurol ol bluwen bol\./));
    assert.match(out.text, ab(/zazozon zel vowurol\./));
    assert.equal(
      out.text.includes(morphGlossLine(ab("zazozon zel vowurol."), tables)),
      true,
    );

    const bad = rewriteMarkdownSpans(
      page,
      patches.map((p) => ({ ...p, nextSource: "not-ageben %%%" })),
      tables,
    );
    assert.ok(bad.parseErrors.length > 0);
    assert.equal(bad.text, page);

    const mixed = rewriteMarkdownSpans(
      page,
      [
        patches[0]!,
        { example: patches[0]!.example, nextSource: "not-ageben %%%" },
      ],
      tables,
    );
    assert.ok(mixed.parseErrors.length > 0);
    assert.match(mixed.text, ab(/zazozon zol vowurol/));
  });

  it("rewrites a teaching-stub hook and keeps the ellipsis", () => {
    const page = `Open with \`${AT} …\` and \`A ${FOR} B\`.\n`;
    const { examples } = collectPageSpans(page, tables);
    const dots = examples.find((e) => e.source.includes("…"));
    const shape = examples.find((e) => e.source.includes("A "));
    assert.ok(dots);
    assert.ok(shape);
    const formAt = parseTerm(`family=hook,form=${AT}`);
    const formFor = parseTerm(`family=hook,form=${FOR}`);
    const dotsHits = dots.words.flatMap((w, i) => (matchesTerm(w, formAt) ? [i] : []));
    const shapeHits = shape.words.flatMap((w, i) => (matchesTerm(w, formFor) ? [i] : []));
    assert.equal(rewriteExample(dots, dotsHits, maps(`form=${AT}:${FOR}`)).nextSource, `${FOR} …`);
    assert.equal(rewriteExample(shape, shapeHits, maps(`form=${FOR}:${AT}`)).nextSource, `A ${AT} B`);
  });

  it("does not review a writing-marker stub when the map is speech-only", () => {
    const page = "`th#N` after a channel.\n";
    const { examples } = collectPageSpans(page, tables);
    const stub = examples.find((e) => e.source === "th#N");
    assert.ok(stub);
    const hits = stub.words.flatMap((w, i) => (matchesTerm(w, parseTerm("marker=re|ro")) ? [i] : []));
    const rewritten = rewriteExample(stub, hits, maps("marker=re:ro,ro:re"));
    assert.equal(rewritten.reviews.length, 0);
    assert.equal(rewritten.replacements.length, 0);
    assert.equal(rewritten.nextSource, "th#N");
  });

  it("rewrites a SELF conversation-length bid in the stored slot", () => {
    const bidOf = (name: string, stance: string): string => onEnding(`${name}x${stance}`, ENDING.named);
    const page = `\`${bidOf("SELF", "e")}\` a few minutes.\n`;
    const { examples } = collectPageSpans(page, tables);
    const bid = examples.find((e) => e.source === bidOf("SELF", "e"));
    assert.ok(bid);
    const hits = bid.words.flatMap((w, i) => (matchesTerm(w, parseTerm("xFamily=ability")) ? [i] : []));
    const rewritten = rewriteExample(bid, hits, maps("stance=e:o"));
    assert.equal(rewritten.reviews.length, 0);
    assert.equal(rewritten.nextSource, bidOf("SELF", "o"));
    assert.deepEqual(
      rewritten.replacements.map((r) => [r.from, r.to]),
      [[bidOf(CLOSED.microphone, "e"), bidOf(CLOSED.microphone, "o")]],
    );
  });
});

const neverPath = join(dirname(fileURLToPath(import.meta.url)), "fixtures/never-rewrite.md");

describe("deliberately wrong examples", () => {
  const joinMap = maps("series=e:o,o:e");
  const joinTerm = parseTerm("family=joinMarker,series=e|o");

  function mapPage(page: string) {
    const { examples } = collectPageSpans(page, tables);
    const rewrites = examples.map((example) => {
      const hits = example.words.flatMap((w, i) => (matchesTerm(w, joinTerm) ? [i] : []));
      return { example, rewritten: rewriteExample(example, hits, joinMap) };
    });
    return { examples, rewrites };
  }

  it("marks a struck-out span and drops a fragment span", () => {
    const { examples } = mapPage(readFileSync(neverPath, "utf8"));
    assert.deepEqual(
      examples.map((e) => [e.source, e.fixed]),
      [
        [ab("zazozon zol vowurol."), undefined],
        [ab("zazozon zol vowurol ol bluwen bel."), "struck out"],
      ],
    );
  });

  it("reviews a struck-out span and gives it no replacement", () => {
    const { rewrites } = mapPage(readFileSync(neverPath, "utf8"));
    const struck = rewrites.find((r) => r.example.fixed);
    assert.ok(struck);
    assert.equal(struck.rewritten.nextSource, struck.example.source);
    assert.deepEqual(struck.rewritten.replacements, []);
    assert.deepEqual(
      struck.rewritten.reviews,
      [ab("zol"), ab("bel")].map((raw) => ({ raw, message: "deliberately wrong: struck out" })),
    );
  });

  it("leaves the struck-out and fragment spans as written on a --map write", () => {
    const page = readFileSync(neverPath, "utf8");
    const { rewrites } = mapPage(page);
    // The struck-out patch is forced past rewriteExample, so the writer's own skip is what holds it.
    const patches = rewrites.map(({ example, rewritten }) => ({
      example,
      nextSource: example.fixed ? ab("zazozon zel vowurol ol bluwen bol.") : rewritten.nextSource,
    }));
    const out = rewriteMarkdownSpans(page, patches, tables);
    assert.deepEqual(out.parseErrors, []);
    assert.match(out.text, ab(/^`zazozon zel vowurol\.`$/m));
    assert.match(out.text, ab(/~~`zazozon zol vowurol ol bluwen bel\.`~~/));
    assert.match(out.text, ab(/<!-- lint: fragment --> `zazozon zol buwen`/));
    assert.equal(out.text.includes(ab("zel vowurol ol")), false);
  });
});
