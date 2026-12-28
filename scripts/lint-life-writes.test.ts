import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { COMMANDS_MODULE, lifeWrites, TABLE_MODULE, TRANSITIONS_MODULE, transitionsIn } from "./lint-life-writes.ts";

const LIFE = `export type StoryRun<L = Life> = { life: L };
export function narrow(run: StoryRun): StoryRun { return run; }
export function toTodo(run: StoryRun<Open>): StoryRun<Todo> { return { ...run, life: { status: "todo" } }; }
export function phaseOf(life: Life): string | null { return null; }
function withLife(run: StoryRun, life: Life): StoryRun { return { ...run, life }; }
`;
const TABLE = "export function moveLife(run: StoryRun, event: string, change: Change): StoryRun { return { ...run, life: change(run).life }; }\n";
const COMMANDS = `import { toTodo } from "./run-queue-life.ts";
import { moveLife } from "./story-states.ts";
function changedLife(record: StoryRecord, change: Change): Life { return moveLife({ life: record.life }, "e", change).life; }
export const given = (record: StoryRecord) => ({ ...record, life: changedLife(record, (r) => ({ ...r, life: toTodo(r).life })) });
`;

/** The lint's findings, as \`file:line message\`, on the three modules and \`files\`. */
const found = (files: Record<string, string>): string[] =>
  lifeWrites(new Map(Object.entries({ [TRANSITIONS_MODULE]: LIFE, [TABLE_MODULE]: TABLE, [COMMANDS_MODULE]: COMMANDS, ...files }))).map((f) => `${f.file}:${f.line} ${f.message}`);

const WRITE = /a story's life put together outside runner\/src\/lib\/backlog-commands\.ts: send the store a command/;

describe("lint life writes", () => {
  it("takes the exported functions from a run to a run for the transitions, less the reads", () => {
    assert.deepEqual(transitionsIn(LIFE), ["toTodo"]);
  });

  it("passes the modules of the table, and a file that reads a life or copies a record's", () => {
    assert.deepEqual(found({ "scripts/a.ts": 'import { narrow, phaseOf } from "../runner/src/lib/run-queue-life.ts";\nexport const row = (record: R) => ({ life: record?.life ?? { status: "todo" as const }, phase: phaseOf(narrow(record).life) });\n' }), []);
  });

  it("fails on a transition or moveLife imported by any other module, under another name too", () => {
    const [first, second, ...more] = found({ "scripts/a.ts": 'import { phaseOf, toTodo as back } from "../runner/src/lib/run-queue-life.ts";\nimport { moveLife } from "../runner/src/lib/story-states.ts";\n' });
    assert.match(first!, /^scripts\/a\.ts:1 `toTodo` changes a story's life, and is called only by runner\/src\/lib\/backlog-commands\.ts/);
    assert.match(second!, /^scripts\/a\.ts:2 `moveLife` changes/);
    assert.deepEqual(more, []);
  });

  it("fails on a life put together, set or changed in place, and passes one that says why", () => {
    const lines = found({
      "scripts/a.ts": `export const one = (record: R, life: Life) => ({ ...record, life });
export const two = (record: R) => ({ ...record, life: { ...record.life, phase: "2" } });
export const three = (record: R) => { record.life.phase = "2"; };
export const four = (record: R, next: Life) => { record.life = next; };
// life write: a preview, never stored
export const five = (record: R, life: Life) => ({ ...record, life });
export const six = (run: R) => ({ ...run, life: other(run).life });
`,
    });
    assert.deepEqual(lines.map((l) => l.split(" ")[0]), [1, 2, 3, 4, 7].map((n) => `scripts/a.ts:${n}`));
    for (const line of lines) assert.match(line, WRITE);
  });

  it("fails on a marker with no reason", () => {
    const lines = found({ "scripts/a.ts": "// life write:\nexport const one = (record: R, life: Life) => ({ ...record, life });\n" });
    assert.match(lines[0]!, /:1 a `\/\/ life write:` marker with no reason$/);
    assert.match(lines[1]!, WRITE);
  });

  it("fails on a life the commands' module makes past the table", () => {
    const lines = found({ [COMMANDS_MODULE]: `${COMMANDS}export const past = (record: StoryRecord) => ({ ...record, life: toTodo(record).life });\n` });
    assert.deepEqual(lines, ["runner/src/lib/backlog-commands.ts:5 a life that does not come from `changedLife`, so no row of the table allows it"]);
  });

  it("lets the store's upgrade steps, and what only tests import, write a life", () => {
    const write = "export const one = (store: S, record: R, life: Life) => store.put(1, { ...record, life });\n";
    assert.deepEqual(found({ "runner/src/lib/backlog-store.ts": write }), []);
    assert.equal(found({ "scripts/lib/other.ts": write }).length, 1);
    assert.deepEqual(found({ "scripts/lib/seed.ts": write, "scripts/a.test.ts": 'import { one } from "./lib/seed.ts";\none();\n' }), []);
  });

  it("throws when a module it reads is gone", () => {
    assert.throws(() => lifeWrites(new Map([[TRANSITIONS_MODULE, LIFE]])), /no module runner\/src\/lib\/story-states\.ts/);
  });
});
