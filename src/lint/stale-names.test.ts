import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { createClassifyTablesFromRows } from "../parse/classify.js";
import { emptyPosEnglish } from "../lexicon-search.js";

import { lintStaleNames } from "./stale-names.js";
import { ab } from "../ageben-marks.js";

const tables = createClassifyTablesFromRows(
  ["uzoze", "ame"].map((root) => ({
    emoji: "",
    concrete: root,
    abstract: "",
    root,
    mnemonic: "",
    englishByPos: "",
    posEnglish: emptyPosEnglish(),
  })),
  [], [],
);

/** A name of a root the tables above do not hold. */
const STALE = onEnding("Azawa", ENDING.named);

const names = (text: string) => lintStaleNames(text, tables).map((issue) => issue.name);

describe("lintStaleNames", () => {
  it("passes names of current roots, the language's name, English words and foreign names", () => {
    assert.deepEqual(names(ab('"Uzozen walks." Amen. Ageben. Even so. Hamlet, Sam, UZOZEN, *some Uzozens*', "Uzozen", "UZOZEN", "Uzozens")), []);
  });

  it("flags a name whose root is not in the lexicon, in prose, morph lines and code", () => {
    assert.deepEqual(names(`*${STALE}* \`z-${STALE} | v-walk\` \`z-←${STALE}\` *some ${STALE}s* ${STALE.toUpperCase()}`), [
      STALE,
      STALE,
      STALE,
      `${STALE}s`,
      STALE.toUpperCase(),
    ]);
  });

  it("skips foreign payloads", () => {
    assert.deepEqual(names(ab(`\`z@<${STALE}>\` <code>z@&lt;${STALE}&gt;</code> b-NAME.OPAQUE["${STALE}"]`)), []);
  });
});
