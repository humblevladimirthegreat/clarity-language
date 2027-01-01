/** The sentences a claim is for, and what `grammar-rows -- --check` says of a claimed page (scripts/lib/grammar-rows-claims.ts). */
import assert from "node:assert/strict";
import { test } from "node:test";

import { claimsOf } from "../../src/grammar/claims.js";
import type { GrammarFile } from "../../src/grammar/types.js";
import type { Claim } from "../../src/grammar/claim-types.js";
import { claimFindings, lacksClaim, needsClaim, sentenceLines, sentencesOf } from "./grammar-rows-claims.ts";
import { ab } from "../../src/ageben-marks.js";

const PAGE = ab(`# Fixture

## Hooks
<a id="hooks"></a>

A hook takes every noun, as \`al\` does. It never takes \`gelazem\`. No row quotes that \`al\` is always short.
Every hook is short. \`el\` works the same way. Only \`ul\` is old.

## See also

\`al\` is on every page.
`);
const ALL = ab("A hook takes every noun, as `al` does.");
const NEVER = ab("It never takes `gelazem`.");
const OLD = ab("Only `ul` is old.");
const cite = (quote: string) => ({ anchor: "fixture.md#hooks", quote });

/** Rows that quote three rule sentences and one that names no form. */
const ROWS = {
  file: "src/grammar/fixture.ts",
  constructions: [
    { id: "hook.noun", status: "allowed", cite: [cite(ALL), cite("Every hook is short.")], accept: ["a one.", "a two.", { text: "a three.", teaching: true }, "a four."], reject: [] },
    { id: "hookNoAdjective", status: "closed", rejection: "hookNoAdjective", cite: [cite(NEVER), cite(OLD)], accept: [], reject: ["b one.", { text: "b two.", rejection: "otherRule" }] },
  ],
  prose: { judged: [], pending: [], noise: [{ ...cite(OLD), why: "it is about history" }] },
} as unknown as GrammarFile;
const claimed = (claims: Claim[] = [], more: Partial<GrammarFile> = {}): GrammarFile[] => [{ ...ROWS, claims, claimedPages: ["fixture.md"], ...more }];
const claimOn = (quote: string): Claim => ({ cite: cite(quote), untestable: "a fixture" });
const readPage = (page: string): string | undefined => (page === "fixture.md" ? PAGE : undefined);
const listed = (files: GrammarFile[]) => sentencesOf(files, claimsOf(files))("fixture.md", PAGE);

test("a rule sentence names a form, is quoted by a row and speaks of a whole group; a likeness needs no row", () => {
  assert.deepEqual(
    listed([ROWS]).map(({ text, rule, likeness }) => [text, rule, likeness]),
    [[ALL, true, false], [NEVER, true, false], [ab("`el` works the same way."), false, true], [OLD, true, false]],
  );
});

test("a sentence with no claim is printed with the rows that quote it, and one with a claim or a noise verdict is not missing one", () => {
  const sentences = listed([{ ...ROWS, claims: [claimOn(ALL)] }]);
  assert.deepEqual(sentences.filter(needsClaim).map(({ text }) => text), [NEVER, ab("`el` works the same way.")]);
  // A likeness needs a claim, and is no rule sentence.
  assert.deepEqual(sentences.filter(lacksClaim).map(({ text }) => text), [NEVER]);
  const lines = sentences.map((sentence) => sentenceLines(sentence, () => "READING"));
  assert.equal(lines[0], `fixture.md#hooks\n    ${ALL}\n    - (src/grammar/fixture.ts) READING`);
  assert.equal(lines[1], `fixture.md#hooks NO CLAIM\n    ${NEVER}\n    row hookNoAdjective\n      refuses by hookNoAdjective: \`b one.\`\n      refuses by otherRule: \`b two.\``);
  assert.equal(lines[3], `fixture.md#hooks\n    ${OLD}\n    noise: it is about history`);
  // A row with many witnesses shows the first few.
  assert.match(sentenceLines(listed([ROWS])[0]!, () => ""), /row hook\.noun\n {6}takes `a one\.` `a two\.` `a three\.` and 1 more$/);
});

test("the check fails on a rule sentence of a claimed page with neither, and prints what `--claims` prints", () => {
  const found = (files: GrammarFile[]) => claimFindings(files, files, readPage).flatMap(({ lines }) => lines);
  const missing = listed([ROWS]).filter((sentence) => sentence.text === NEVER).map((sentence) => sentenceLines(sentence, () => ""));
  assert.equal(missing.length, 1);
  assert.deepEqual(found(claimed([claimOn(ALL)])), missing);
  assert.deepEqual(found(claimed([claimOn(ALL), claimOn(NEVER)])), []);
  // A page nobody lists fails nothing, and one that is no page fails.
  assert.deepEqual(found([ROWS]), []);
  assert.match(found(claimed([], { claimedPages: ["gone.md"] })).join(), /lists gone\.md, which is no page/);
  assert.match(found([{ ...ROWS, claims: [claimOn("A hook takes every noun")] }]).join(), /whole sentences/);
});

test("a page whose text changes between two checks is read again: its sections, its sentences and its tags", () => {
  const files = [{ ...ROWS, claims: [claimOn(ALL)] }];
  const found = (page: string) => claimFindings(files, files, () => page).map(({ lines }) => lines.length);
  const changed = {
    reworded: PAGE.replace("takes every noun", "takes each noun"),
    // The same sentence stands further on, in a section that now starts later.
    moved: PAGE.replace("# Fixture\n", "# Fixture\n\nA line of more text, which moves every section.\n"),
    tagged: PAGE.replace(ab("as `al`"), ab("as `al`{data-form=a.b}")),
    gone: PAGE.replace("## Hooks\n<a id=\"hooks\"></a>", "## Nouns"),
  };
  for (const text of Object.values(changed)) assert.notEqual(text, PAGE);
  assert.deepEqual(found(PAGE), [0, 0, 0]);
  assert.deepEqual(found(changed.reworded), [1, 0, 0]);
  assert.deepEqual(found(changed.moved), [0, 0, 0]);
  assert.deepEqual(found(changed.tagged), [0, 1, 0]);
  assert.deepEqual(found(changed.gone), [1, 0, 0]);
  assert.deepEqual(found(PAGE), [0, 0, 0]);
});
