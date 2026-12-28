import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { runProcedure } from "../procedure.ts";
import { tagTargets, taskNames } from "../../../scripts/lib/meta-docs-tasks.ts";
import type { MetaPage } from "./meta-docs-types.ts";
import { matchSections } from "./procedure-sections.ts";
import { parseTogether, rulesProblems } from "./project-rules.ts";

const GENERAL: MetaPage = {
  file: "docs/meta/procedures/things.md",
  text: `# Things

| Task | When |
|------|------|
| \`write\` | You write. |
| \`sort\` | You sort. |

## Always
<a id="always"></a>

The general core.

## Writing
<a id="writing"></a>
<!-- when: task=write; edits=docs/** -->

The general way to write.

### Fields
<a id="fields"></a>

The general fields.

## Sorting
<a id="sorting"></a>
<!-- when: task=sort -->

The general way to sort.
`,
};
const RULES: MetaPage = {
  file: ".runner/rules/things.md",
  text: `# Things: this project

## Our core
<a id="our-core"></a>

The project's core.

## Our writing
<a id="our-writing"></a>
<!-- when: replaces=writing -->

The project's way to write.

## Our sorting
<a id="our-sorting"></a>
<!-- when: adds=sorting -->

What the project adds on sorting.
`,
};

const root = mkdtempSync(join(tmpdir(), "project-rules-"));
after(() => rmSync(root, { recursive: true }));
for (const { file, text } of [GENERAL, RULES]) {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
}
/** What a call prints on stdout; it must succeed with nothing on stderr. */
function call(...args: string[]): string {
  const { lines, errors, code } = runProcedure(args, root);
  assert.deepEqual({ errors, code }, { errors: [], code: 0 });
  return lines.join("\n");
}

describe("procedure with a project's rules", () => {
  it("prints the general sections, then the project's, without a replaced one or its subsections", () => {
    const text = call("things", "write", "sort");
    const order = ["The general core.", "The general way to sort.", ".runner/rules/things.md: this project's rules", "The project's core.", "The project's way to write.", "What the project adds on sorting."];
    assert.deepEqual(order.map((s) => text.indexOf(s)).toSorted((a, b) => a - b), order.map((s) => text.indexOf(s)));
    assert.ok(order.every((s) => text.includes(s)));
    assert.doesNotMatch(text, /The general way to write|The general fields/);
    assert.match(text, /#our-writing replaces the general rule #writing/);
  });
  it("prints a rule only for the tasks of the section it belongs to", () => {
    const text = call("things", "sort", "--no-core");
    assert.match(text, /What the project adds on sorting/);
    assert.doesNotMatch(text, /The project's way to write\.|The project's core/);
  });
  it("answers a general id with the rule in its place or beside it", () => {
    assert.match(call("things#writing"), /The project's way to write/);
    assert.doesNotMatch(call("things#writing"), /The general way to write/);
    assert.match(call("things#fields"), /replaces the general rule #writing[^]*The project's way to write/);
    assert.match(call("things#sorting"), /The general way to sort[^]*What the project adds on sorting/);
    assert.doesNotMatch(call("things#always"), /this project's rules/);
  });
  it("answers an id of the rules page alone, and refuses one neither page has", () => {
    assert.doesNotMatch(call("things#our-sorting"), /The general way/);
    assert.equal(runProcedure(["things#nothing"], root).code, 2);
  });
  it("names the rules file of a page with no tasks, which is read whole", () => {
    const plain = mkdtempSync(join(tmpdir(), "project-rules-plain-"));
    after(() => rmSync(plain, { recursive: true, force: true }));
    for (const [file, text] of [["docs/meta/procedures/plain.md", "# Plain\n\n## Sorting\n\nHow.\n"], [".runner/rules/plain.md", "# Plain: this project\n\n## Ours\n<!-- when: adds=sorting -->\n\nHere.\n"]] as const) {
      mkdirSync(dirname(join(plain, file)), { recursive: true });
      writeFileSync(join(plain, file), text);
    }
    assert.match(runProcedure(["plain"], plain).lines.join("\n"), /read it whole[^]*\.runner\/rules\/plain\.md: this project's rules for it/);
  });
  it("matches a rule by the files of the section it replaces", () => {
    const matched = parseTogether([GENERAL, RULES]).flatMap((page) => matchSections(page, { edits: ["docs/a.md"] }).printed.map((k) => page.sections[k]!.id));
    assert.deepEqual(matched, ["our-writing"]);
  });
});

describe("the lints on a rules page", () => {
  it("takes its tasks from the general page, and passes a sound pair", () => {
    assert.deepEqual(taskNames([GENERAL, RULES]), []);
    assert.deepEqual(tagTargets([GENERAL, RULES], [], ["docs/a.md"]), []);
  });
  it("names a target the general page lacks, a general page with a rule's key, and a rules page with no general one", () => {
    const wrong = { ...RULES, text: RULES.text.replace("adds=sorting", "adds=sortign") };
    assert.deepEqual(rulesProblems(parseTogether([GENERAL, wrong])).map((p) => p.span), ["sortign"]);
    const general = { ...GENERAL, text: GENERAL.text.replace("task=sort -->", "task=sort; adds=writing -->") };
    assert.deepEqual(rulesProblems(parseTogether([general])).map((p) => p.span), ["writing"]);
    assert.deepEqual(rulesProblems(parseTogether([RULES])).map((p) => p.note), ["a rules file belongs to a general page, and there is no docs/meta/procedures/things.md"]);
  });
});
