import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { collectEnglishEntries } from "../find/english.js";
import { memberText } from "../forms/set-jobs.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { buildCueIndex, COUNT_SLOT, matchCues, RANK_SLOT, type CueIndex } from "./cues.js";
import { cueWords } from "./tag.js";
import { ab } from "../ageben-marks.js";

const page = ab(`# Saying it

## One English word, many jobs {#many-jobs}

### *by*

| English itch | Ageben job | Teach |
|--------------|------------|-------|
| tool (*writes by a hammer*) | hook **\`ael\`** + \`/b/\` | [Hooks](hooks.md#extra-noun) |
| place (*by the station*) | hook **\`om\`** + \`/b/\` | [Hooks](hooks.md#extra-noun) |

## Everyday words {#everyday-words}

### Place {#place}

| English itch | Ageben job | Teach |
|--------------|------------|-------|
| *next to* / *beside* (*sits beside me*) | hook **\`om\`** + \`/b/\` | [Here](hooks.md#deixis) |
| *X and Y, respectively* | **\`wubam\`** | [Respectively](list-structure.md#respectively) |

### Practice {#practice}

| English | Ageben | Cue |
|---------|--------|-----|
| *dog* | \`odozel\` | 🐕 |
`);

const entries = collectEnglishEntries(page, "docs/grammar/english.md", loadDefaultTables());
const index = buildCueIndex(entries, cueWords);

describe("buildCueIndex", () => {
  it("lists each cue's jobs in table order, linked to Teach, from an English cell's italics, skipping placeholders and word banks", () => {
    assert.deepEqual(
      [...index].map(([cue, jobs]) => [cue, jobs.map((j) => [j.form, j.link, j.itch])]),
      [
        [
          "by",
          [
            [ab("ael + /b/"), "hooks.md#extra-noun", "tool (writes by a hammer)"],
            [ab("om + /b/", "om"), "hooks.md#extra-noun", "place (by the station)"],
          ],
        ],
        ["next to", [[ab("om + /b/", "om"), "hooks.md#deixis", "next to / beside (sits beside me)"]]],
        ["beside", [[ab("om + /b/", "om"), "hooks.md#deixis", "next to / beside (sits beside me)"]]],
      ],
    );
  });
});

describe("buildCueIndex with section titles", () => {
  const hooks = ab(`# Hooks

### Including (\`am\` / \`al\`)
<a id="including"></a>

### Except (\`ul\`)
<a id="except"></a>

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **a** | add a member | *including*: A, including B | **a** ≈ add |
| **u** | subtract | *except*: A except B | **u** ≈ undo |
`);
  const sections = new Map([
    [ab("hooks.md#including-am--al", "am", "al"), { title: ab("Including (am / al)", "am", "al") }],
    ["hooks.md#including", { title: ab("Including (am / al)", "am", "al") }],
    ["hooks.md#except", { title: ab("Except (ul)", "ul") }],
  ]);
  const named = buildCueIndex(collectEnglishEntries(hooks, "docs/grammar/hooks.md", loadDefaultTables()), cueWords, sections);

  it("links a recap row to the same-page section named for its cue, with that section's forms", () => {
    assert.deepEqual([named.get("including")![0]!.link, named.get("including")![0]!.form], ["hooks.md#including", ab("am / al", "am", "al")]);
    assert.deepEqual([named.get("except")![0]!.link, named.get("except")![0]!.form], ["hooks.md#except", ab("ul")]);
  });
});

describe("matchCues", () => {
  it("takes the longest run first and lets a one-word cue match a lemma", () => {
    const normals = ["sits", "next", "to", "it", "by", "cars"];
    const lemmas = ["sit", "next", "to", "it", "by", "car"];
    assert.deepEqual(matchCues(index, normals, lemmas).map((m) => [m.start, m.end, m.key]), [[1, 3, "next to"], [4, 5, "by"]]);
  });

  it("matches a cue's written number against any number in its place", () => {
    const numbered: CueIndex = new Map([["at least #n", []], ["#o through last", []]]);
    const normals = ["sees", "at", "least", "seven", "and", "the", "3rd", "through", "last"];
    const numbers = [undefined, undefined, undefined, COUNT_SLOT, undefined, undefined, RANK_SLOT, undefined, undefined];
    assert.deepEqual(matchCues(numbered, normals, normals, numbers).map((m) => [m.start, m.end, m.key]), [[1, 4, "at least #n"], [6, 9, "#o through last"]]);
    assert.deepEqual(matchCues(numbered, normals, normals), []);
  });

  it("lets a longer cue match on its first word's lemma", () => {
    const led: CueIndex = new Map([["want to", []]]);
    assert.deepEqual(matchCues(led, [ab("azozon"), "wanted", "to", "walk"], [ab("azozon"), "want", "to", "walk"]).map((m) => [m.start, m.end, m.key]), [[1, 3, "want to"]]);
    assert.deepEqual(matchCues(led, ["to", "wanted"], ["to", "want"]), []);
  });
});

describe("fragment tags", () => {
  it("a tagged section title names its forms as the untagged one", () => {
    const [amid, inside] = (["amid", "in"] as const).map((job) => memberText("parser.HOOK_EXTRA_NOUN", job));
    const hooks = "# Hooks\n\n## Joins {#joins}\n\n| Ageben | Use | English | Cue |\n|--------|-----|---------|-----|\n| **a** | add | *including*: A, including B | **a** |\n";
    const sections = new Map([["hooks.md#including", { title: `Including (\`${amid}\`{data-form=a.b} / \`${inside}\`{data-form=a.c})` }]]);
    const idx = buildCueIndex(collectEnglishEntries(hooks, "docs/grammar/hooks.md", loadDefaultTables()), cueWords, sections);
    assert.equal(idx.get("including")![0]!.form, `${amid} / ${inside}`);
  });
});
