import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { workaroundFindings } from "./workarounds.ts";

const HELPER = "scripts/lib/git-run.ts";
const helper = "export function git() {}\nexport const gitRaw = () => {};\nexport class Runner { run() {} }\n";
const mark = (target: string, why = "it trims the start") => `const x = 1;\n// works around: ${target}: ${why}\nx;\n`;
const logged = [`- 2026-12-24 (story P2): \`${HELPER}#git\` trims the start.\n`];
/** The rules found over the helper and `files`, each with its place. */
const found = (files: Record<string, string>, backlog = logged) =>
  workaroundFindings(new Map(Object.entries({ [HELPER]: helper, ...files })), backlog).map((f) => `${f.file}:${f.line} ${f.rule}`);

describe("workaround markers", () => {
  it("passes one logged marker, and text in a string or a block comment", () => {
    assert.deepEqual(found({ "scripts/a.ts": mark(`${HELPER}#git`) }), []);
    assert.deepEqual(found({ "scripts/a.ts": 'const s = "// works around: x";\n/** works around: y */\n' }), []);
  });

  it("refuses a second marker for one function, naming every place, and not one for another", () => {
    const both = { "scripts/a.ts": mark(`${HELPER}#git`), "scripts/b.mjs": mark(`${HELPER}#git`, "it drops a space") };
    assert.deepEqual(found(both), ["scripts/a.ts:2 second", "scripts/b.mjs:2 second"]);
    const two = { "scripts/a.ts": mark(`${HELPER}#git`), "scripts/b.ts": mark(`${HELPER}#gitRaw`) };
    assert.deepEqual(found(two, [...logged, `\`${HELPER}#gitRaw\``]), []);
  });

  it("refuses a marker nothing in the backlog names, a longer name not counting", () => {
    assert.deepEqual(found({ "scripts/a.ts": mark(`${HELPER}#git`) }, [`\`${HELPER}#gitRaw\` keeps it`]), ["scripts/a.ts:2 not-logged"]);
    assert.deepEqual(found({ "scripts/a.ts": mark(`${HELPER}#git`) }, []), ["scripts/a.ts:2 not-logged"]);
  });

  it("refuses a marker with no target or no reason, a file that is not there, and a name the file does not declare", () => {
    const files = { "scripts/a.ts": "// works around: git trims\n", "scripts/b.ts": `// works around: ${HELPER}#git:\n`, "scripts/c.ts": mark("scripts/gone.ts#git"), "scripts/d.ts": mark(`${HELPER}#trim`) };
    assert.deepEqual(found(files), ["scripts/a.ts:1 shape", "scripts/b.ts:1 shape", "scripts/c.ts:2 no-such-name", "scripts/d.ts:2 no-such-name"]);
    assert.deepEqual(found({ "scripts/a.ts": mark(`${HELPER}#run`) }, [`${HELPER}#run`]), [], "a method is a name too");
  });
});
