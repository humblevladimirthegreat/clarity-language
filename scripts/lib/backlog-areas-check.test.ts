// The warning on a story whose areas leave out one that its files are in (scripts/lib/backlog-areas-check.ts).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { areaWarnings, filesOf } from "./backlog-areas-check.ts";

type Input = Parameters<typeof areaWarnings>[0];
type Story = Input["stories"][number];

const BODY = "The part.\n\n**Files:** `src/parse/types.ts:3-9`, `scripts/find.mjs`, and\n`docs/backlog/follow-ups.md`, by `areaOf`.\n\nNot `.runner/project.json`.\n";
const story = (over: Partial<Story>): Story => ({ id: "s", epic: null, areas: ["language"], body: BODY, done: false, ...over }) as Story;
const warnings = (over: Partial<Story>, epics: Input["epics"] = new Map()): string[] => areaWarnings({ stories: [story(over)], epics });

describe("areaWarnings", () => {
  it("reads the paths under each Files lead alone", () => {
    assert.deepEqual(filesOf(`${BODY}\n**Files:** \`data/a.csv\`\n`), ["src/parse/types.ts", "scripts/find.mjs", "docs/backlog/follow-ups.md", "areaOf", "data/a.csv"]);
  });

  it("names an area that owns a listed path and that the story leaves out", () => {
    const lines = warnings({});
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, /^warning: test data: story s leaves out the area tooling, which owns scripts\/find\.mjs under .* areas s --set language,tooling$/);
  });

  it("says nothing of a story that names them all, by itself or by its epic, nor of a done one", () => {
    assert.deepEqual(warnings({ areas: ["language", "tooling"] }), []);
    assert.deepEqual(warnings({ done: true }), []);
    const { areas: _own, ...bare } = story({ epic: "e.md" } as Partial<Story>);
    const epics = new Map([["e.md", { areas: ["language", "tooling"] }]]) as unknown as Input["epics"];
    assert.deepEqual(areaWarnings({ stories: [bare as Story], epics }), []);
  });
});
