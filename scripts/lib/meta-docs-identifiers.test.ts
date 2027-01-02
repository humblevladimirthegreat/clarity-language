/** Tests of the `identifiers` rule of lint:meta-docs: the shapes, the declaration sites, each skip, and the allowlist. */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import {
  declarationsIn,
  declaredIn,
  IDENTIFIER_ALLOW,
  identifierFindings,
  identifierRefs,
  listSources,
  loadDeclared,
  spanRefs,
  type Declared,
} from "./meta-docs-identifiers.ts";
import { ab } from "../../src/ageben-marks.js";

const CODE = ab(`
import assert from "node:assert/strict";
import flatMap from "lodash-es/flatMap.js";
export function stageOf(word: string): number { return word.length; }
export const LIVE_CHANNELS = ["a"];
export interface ViewOptions { actions: string[]; calledAs?: string }
export class Reader { private depth = 0; read(): void { this.depth++; } }
export enum Mode { Denied, Asked }
export type Frame = { values: Record<string, string> };
const rows = [{ id: "reserved.spanSlot" }, { id: "numeric.reserved.onesBand" }];
const frame: Frame = { values: {} };
frame.values.endsCarry = "yes";
const debug = process.env.AGEBEN_DEBUG ?? process.env["AGEBEN_TRACE"];
`, "enum");
const declared = declaredIn([{ file: "src/x.ts", text: CODE }]);

function page(...lines: string[]): { file: string; text: string } {
  return { file: "docs/meta/x.md", text: lines.join("\n") };
}
function found(lines: string[], d: Declared = declared, allow = IDENTIFIER_ALLOW): string[] {
  return identifierFindings([page(...lines)], d, allow).map((f) => `${f.line} ${f.span}: ${f.note}`);
}

describe("spanRefs", () => {
  it("finds the three shapes", () => {
    const refs = spanRefs("stageOf(word) reads LIVE_CHANNELS and ViewOptions.actions", 3);
    assert.deepEqual(
      refs.map((r) => [r.shape, r.token, r.line]),
      [
        ["call", "stageOf(", 3],
        ["upper-snake", "LIVE_CHANNELS", 3],
        ["dotted", "ViewOptions.actions", 3],
      ],
    );
    assert.deepEqual([refs[2]!.first, refs[2]!.name], ["ViewOptions", "actions"]);
  });
  it("takes no one-word call, no capital word without an underscore, no method call, and no path", () => {
    for (const span of ["parse(x)", "NOTIONAL", "Reader()", "x.stageOf(w)", "src/forms/word.ts", "--dry-run", "see-also.x-y"]) {
      assert.deepEqual(
        spanRefs(span, 1).filter((r) => r.shape !== "dotted" || r.skip !== "file").map((r) => r.token),
        span === "x.stageOf(w)" ? ["x.stageOf"] : [],
        span,
      );
    }
  });
  it("finds a chain of three or more segments whole, with its first and last segments", () => {
    const refs = spanRefs("numeric.reserved.onesBand and a.b.c.d", 1);
    assert.deepEqual(
      refs.map((r) => [r.token, r.first, r.name]),
      [
        ["numeric.reserved.onesBand", "numeric", "onesBand"],
        ["a.b.c.d", "a", "d"],
      ],
    );
  });
  it("marks the span-level skips", () => {
    assert.deepEqual(spanRefs("lint-anchors.ts", 1).map((r) => r.skip), []);
    assert.deepEqual(spanRefs("package.json", 1).map((r) => r.skip), ["file"]);
    assert.deepEqual(spanRefs("parser.<EXPORT_NAME>", 1).map((r) => [r.token, r.skip]), [["EXPORT_NAME", "placeholder"]]);
    assert.deepEqual(spanRefs(ab("--construction 'overlay.ubol*'", "ubol"), 1).map((r) => r.skip), ["placeholder"]);
    assert.deepEqual(spanRefs("d-←dog.pinned", 1).map((r) => r.skip), ["gloss"]);
    assert.deepEqual(spanRefs("[z-tag.A+O.name | v-walk]", 1).map((r) => [r.token, r.skip]), [["O.name", "gloss"]]);
  });
});

describe("identifierRefs", () => {
  it("reads inline code spans with 1-based lines and leaves fenced blocks out", () => {
    const refs = identifierRefs(page("plain goneFn() text", "see `goneFn()`", "```", "`alsoGone()` GONE_NAME", "```"));
    assert.deepEqual(refs.map((r) => [r.line, r.token]), [[2, "goneFn("]]);
  });
});

describe("identifierFindings", () => {
  it("passes a method of JavaScript's own types, alone or on a declared name, and still fails a made-up one and an unknown owner", () => {
    assert.deepEqual(found(["`endsWith(`, `ViewOptions.endsWith`", "`endsWithin(`, `ViewOptions.endsWithin`, `Gone.endsWith`"]), [
      "2 endsWithin(: no declaration of endsWithin",
      "2 ViewOptions.endsWithin: no member endsWithin",
      "2 Gone.endsWith: no declaration of Gone",
    ]);
  });

  it("fails a call, an upper-snake name and a dotted pair the code does not declare", () => {
    assert.deepEqual(found(["`goneFn(x)`", "", "`GONE_NAME` and `ViewOptions.gone`, `Gone.actions`"]), [
      "1 goneFn(: no declaration of goneFn",
      "3 GONE_NAME: no declaration of GONE_NAME",
      "3 ViewOptions.gone: no member gone",
      "3 Gone.actions: no declaration of Gone",
    ]);
    const [first] = identifierFindings([page("`goneFn()`")], declared);
    assert.deepEqual(first, { file: "docs/meta/x.md", line: 1, rule: "identifiers", span: "goneFn(", note: "no declaration of goneFn" });
  });
  it("reads a parser set's name as one id, not its last part as a constant", () => {
    assert.deepEqual(identifierRefs(page("`parser.GONE_SERIES`")).map((r) => [r.shape, r.token]), [["dotted", "parser.GONE_SERIES"]]);
  });
  it("passes what is declared: a function, a constant, an env read, a member of a name or of `this`, a dotted id", () => {
    assert.deepEqual(
      found([
        "`stageOf(word)`, `LIVE_CHANNELS`, `AGEBEN_DEBUG=1 npm test`, `AGEBEN_TRACE`",
        "`ViewOptions.actions`, `Mode.Denied`, `this.depth`, `frame.endsCarry`, `reserved.spanSlot`",
      ]),
      [],
    );
  });
  it("resolves a chain of three segments as an id, else by its first segment's name and its last's member", () => {
    assert.deepEqual(found(["`numeric.reserved.onesBand`, `frame.values.endsCarry`, `Reader.read.depth`"]), []);
    assert.deepEqual(found(["`numeric.reserved.gone`, `Gone.values.endsCarry`, `frame.values.gone`"]), [
      "1 numeric.reserved.gone: no declaration of numeric",
      "1 Gone.values.endsCarry: no declaration of Gone",
      "1 frame.values.gone: no member gone",
    ]);
  });
  it("reports one finding for a name twice on a line and one per line", () => {
    assert.deepEqual(found(["`goneFn()` and `goneFn(x)`", "`goneFn()`"]), [
      "1 goneFn(: no declaration of goneFn",
      "2 goneFn(: no declaration of goneFn",
    ]);
  });
  it("fails the old name after a rename, though a comment and a string still hold the word", () => {
    const renamed = declaredIn([
      { file: "src/x.ts", text: '// stageOf was the name\nexport function bandOf(): string { return "stageOf LIVE_CHANNELS"; }' },
    ]);
    assert.deepEqual(found(["`stageOf()` `LIVE_CHANNELS` `bandOf()`"], renamed), [
      "1 stageOf(: no declaration of stageOf",
      "1 LIVE_CHANNELS: no declaration of LIVE_CHANNELS",
    ]);
  });
  it("skips a file name", () => {
    assert.deepEqual(found(["`gone.ts`, `gone.test.ts`, `gone.md`, `claritish.apkg`, `src/gone/gone.mjs`"]), []);
  });
  it("skips a placeholder and a glob", () => {
    assert.deepEqual(found(["`parser.<GONE_NAME>`, `<goneOwner>.gone`, `--construction 'gone.ubol*'`"]), []);
  });
  it("skips a gloss line", () => {
    assert.deepEqual(found([ab("`d-←dog.pinned`, `z-tag.A+O.name`, `[z-←Azozon.instance | v-walk]`")]), []);
    assert.deepEqual(found(["`←dog.pinned`"]), ["1 dog.pinned: no declaration of dog"]);
  });
  it("skips a member of a library or of a JavaScript namespace", () => {
    assert.deepEqual(found(["`assert.match`, `JSON.stringify(data, null, 2)`, `Math.max`"]), []);
    assert.deepEqual(found(["`flatMap.gone`"]), ["1 flatMap.gone: no declaration of flatMap"]);
  });
  it("skips an allowlisted span, on its page only when the entry names one", () => {
    const allow = [
      { span: "goneFn(", why: "a library's" },
      { span: "Gone.member", file: "docs/meta/x.md", why: "a placeholder" },
    ];
    assert.deepEqual(found(["`goneFn()` `Gone.member` `GONE_NAME`"], declared, allow), ["1 GONE_NAME: no declaration of GONE_NAME"]);
    const other = identifierFindings([{ file: "docs/meta/y.md", text: "`goneFn()` `Gone.member`" }], declared, allow);
    assert.deepEqual(other.map((f) => f.span), ["Gone.member"]);
  });
});

describe("declarationsIn", () => {
  it("reads names from declaration sites", () => {
    const d = declarationsIn(
      "src/a.ts",
      [
        "function f1() {}",
        ab("const c1 = 1; let l1 = 2; var v1 = 3;", "var"),
        "const { d1, inner: { d2 }, ...rest1 } = source; const [e1] = list;",
        ab("class C1 {} interface I1 {} type T1 = string; enum E1 { A1 } namespace N1 {}", "enum"),
        "used1(arg1); // word1",
        "import { named1 } from './b.ts';",
      ].join("\n"),
    );
    assert.deepEqual([...d.names].sort(), ["C1", "E1", "I1", "N1", "T1", "c1", "d1", "d2", "e1", "f1", "l1", "rest1", "v1"]);
  });
  it("reads members from keys, parameter properties, assignments and process.env", () => {
    const d = declarationsIn(
      "src/a.ts",
      [
        "interface I { sig1: string; meth1(): void }",
        "class C { prop1 = 1; method1() {} get acc1() { return 1; } constructor(private readonly param1: string, plain1: string) {} }",
        ab("enum E { Member1 }"),
        'const o = { key1: 1, short1, "quoted1": 2, "not-a-name": 3 };',
        "o.assigned1 = 1; o.read1; o.called1();",
        'process.env.ENV_ONE; process.env["ENV_TWO"]; other.env.ENV_NOT;',
      ].join("\n"),
    );
    assert.deepEqual(
      [...d.members].sort(),
      ["ENV_ONE", "ENV_TWO", "Member1", "acc1", "assigned1", "key1", "meth1", "method1", "param1", "prop1", "quoted1", "short1", "sig1"],
    );
  });
  it("reads a whole string literal shaped like a dotted id, and a library from a whole import", () => {
    const d = declarationsIn(
      "src/a.ts",
      [
        'import assert from "node:assert/strict"; import * as ts from "typescript"; import one from "pkg/one.js";',
        'import local from "./local.ts"; import { join } from "node:path";',
        'const a = "reserved.spanSlot"; const b = `number.reserved.stanceMinus`; const c = "see reserved.other here";',
      ].join("\n"),
    );
    assert.deepEqual([...d.ids].sort(), ["number.reserved.stanceMinus", "reserved.spanSlot"]);
    assert.deepEqual([...d.libraries].sort(), ["assert", "ts"]);
  });
  it("reads a plain script, a Vue component's script block and a Peggy grammar's rules", () => {
    assert.deepEqual([...declarationsIn("scripts/a.mjs", "export function mjsFn() {}\nconst MJS_CONST = 1;").names], ["mjsFn", "MJS_CONST"]);
    const vue = declarationsIn("src/A.vue", '<template><p>{{ notDeclared }}</p></template>\n<script setup lang="ts">\nconst vueRef = 1;\n</script>');
    assert.deepEqual([...vue.names], ["vueRef"]);
    const peggy = declarationsIn("src/w.peggy", 'Word\n  = Prefix Root\nPrefix "a prefix" = [a-z]\n{ const notRule = a == b; }');
    assert.deepEqual([...peggy.names], ["Word", "Prefix"]);
  });
});

describe("declaredIn", () => {
  it("joins the sources, and takes no id from the lint's own files, which quote the spans they allow", () => {
    const d = declaredIn([
      { file: "src/a.ts", text: 'export const A_ONE = "row.one";' },
      { file: "scripts/lib/meta-docs-identifiers.ts", text: 'export const SOME_ALLOW = [{ span: "json.dumps" }];' },
      { file: "scripts/lint-meta-docs.test.ts", text: 'const fixture = "gone.member";' },
    ]);
    assert.deepEqual([...d.names].sort(), ["A_ONE", "SOME_ALLOW", "fixture"]);
    assert.deepEqual([...d.ids], ["row.one"]);
  });
});

describe("IDENTIFIER_ALLOW", () => {
  it("holds at most 30 entries, each with its reason and none twice", () => {
    assert.ok(IDENTIFIER_ALLOW.length <= 30, `${IDENTIFIER_ALLOW.length} entries`);
    for (const a of IDENTIFIER_ALLOW) assert.ok(a.why.length > 10, a.span);
    const keys = IDENTIFIER_ALLOW.map((a) => `${a.file ?? ""}\t${a.span}`);
    assert.equal(new Set(keys).size, keys.length);
  });
  it("holds only spans the rule would check", () => {
    for (const a of IDENTIFIER_ALLOW) {
      assert.deepEqual(spanRefs(a.span, 1).map((r) => [r.token, r.skip]), [[a.span, undefined]], a.span);
    }
  });
});

describe("loadDeclared", () => {
  // Reading every source of the tree is lint:meta-docs's own run; the test below reads a tree of its own.
  it("lists the tree's sources, its grammar files included", () => {
    const files = listSources(REPO_ROOT);
    assert.ok(files.includes("scripts/lib/meta-docs-identifiers.ts") && files.includes("src/forms/word.peggy"));
  });

  it("keeps each source's sets in a cache file and returns the same sets cold, warm, and after a source changes", () => {
    const root = mkdtempSync(join(tmpdir(), "meta-docs-declared-"));
    try {
      const write = (file: string, text: string) => {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), text);
      };
      write("src/a.ts", CODE);
      write("src/b.peggy", "start = word\nword \"a word\" = [a-z]+\n");
      write("scripts/lint-meta-docs.ts", `export const quoted = "reserved.spanSlot";\n`);
      write("scripts/gone.ts", "export function goneSoon() {}\n");
      write(".runner/node_modules/story-runner/src/b.ts", "export {};\n");
      const cacheFile = join(root, "tmp/cache/declared.json");
      const sorted = (d: Declared) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, [...(v as Set<string>)].sort()]));
      const uncached = () => sorted(loadDeclared(root));

      assert.deepEqual(sorted(loadDeclared(root, undefined, { cacheFile })), uncached(), "cold");
      const cold = readFileSync(cacheFile, "utf8");
      assert.deepEqual(Object.keys(JSON.parse(cold).files).sort(), [".runner/node_modules/story-runner/src/b.ts", "scripts/gone.ts", "scripts/lint-meta-docs.ts", "src/a.ts", "src/b.peggy"]);
      assert.deepEqual(sorted(loadDeclared(root, undefined, { cacheFile })), uncached(), "warm");
      assert.equal(readFileSync(cacheFile, "utf8"), cold, "a warm run with nothing changed leaves the cache as it was");

      write("src/a.ts", `${CODE}export function addedLater(): void {}\n`);
      rmSync(join(root, "scripts/gone.ts"));
      const changed = sorted(loadDeclared(root, undefined, { cacheFile }));
      assert.deepEqual(changed, uncached(), "after a change");
      assert.ok(changed["names"]!.includes("addedLater") && !changed["names"]!.includes("goneSoon"));
      assert.ok(!("scripts/gone.ts" in JSON.parse(readFileSync(cacheFile, "utf8")).files), "a gone source leaves the cache");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("throws on a source folder that is missing, rather than checking fewer files", () => {
    assert.throws(() => listSources(REPO_ROOT, ["no-such-folder"]), /identifiers: cannot list .*no-such-folder/);
  });
});
