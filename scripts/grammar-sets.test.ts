/** Tests for scripts/grammar-sets.ts: set naming, member and job extraction, rendering, and that the file is current. */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { describe, it } from "node:test";

import { buildSync } from "esbuild";

import { memberText } from "../src/forms/set-jobs.ts";
import { onEnding } from "../src/forms/word-endings.ts";
import { ENDING } from "../src/grammar/jobs.generated.ts";
import { GRAMMAR_SETS, membersOf } from "../src/grammar/sets.generated.ts";
import type { FormTable, JobList } from "../src/grammar/claim-types.ts";
import { camelKind, collectRejectionIds, copyErrors, collectSets, DATA_FORMS_OUTPUT, dataForms, dataRows, IDS_OUTPUT, inventorySet, jobErrors, JOBS_OUTPUT, kindSets, listSet, OUTPUT, renderDataForms, renderIds, renderJobs, renderSets, syncSets, tableSet, typeBase, WORD_GRAMMAR, withParserSets, writePasses } from "./grammar-sets.ts";
import { readImportGraph } from "./lib/test-imports.ts";
import { ab } from "../src/ageben-marks.js";

/** A `.js` specifier read as the `.ts` beside it, as tsx maps it. */
const TS_FOR_JS = `--import=data:text/javascript,${encodeURIComponent(
  'import { registerHooks } from "node:module"; registerHooks({ resolve(spec, context, next) { try { return next(spec, context); } catch (error) { if (!spec.endsWith(".js")) throw error; return next(spec.slice(0, -2) + "ts", context); } } });',
)}`;

/**
 * A copy of the files `grammar-sets` loads and reads, under a temp folder: its root. Its modules hold esbuild's
 * JavaScript of each, so that Node runs them as they are: tsx, whose cache has none of them, takes over 10 s.
 */
function sceneCheckout(): string {
  const repo = join(import.meta.dirname, "..");
  const root = mkdtempSync(join(tmpdir(), "grammar-sets-scene-"));
  const put = (file: string, text: string) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  const modules = [...readImportGraph(["scripts/grammar-sets.ts"], repo).keys()];
  // The form tables stay as written: `grammar-sets` reads their comments (`tableSources`), and Node strips their types.
  const typed = modules.filter((file) => file.endsWith(".ts") && !file.startsWith("src/grammar/forms/"));
  const built = buildSync({ absWorkingDir: repo, entryPoints: typed, outdir: root, outbase: repo, format: "esm", write: false, logLevel: "silent" });
  for (const { path, text } of built.outputFiles) put(relative(root, path).replace(/\.js$/, ".ts"), text);
  const asWritten = [...modules.filter((file) => !typed.includes(file)), WORD_GRAMMAR, IDS_OUTPUT, "package.json", "data/closed-words.csv", "data/lexicon-overlays.csv"];
  for (const file of asWritten) put(file, readFileSync(join(repo, file), "utf8"));
  symlinkSync(join(repo, "node_modules"), join(root, "node_modules"));
  return root;
}

describe("grammar-sets --write", () => {
  it("writes the word grammar's hooks from a hook the same run takes in, and leaves nothing for a second run", () => {
    const root = sceneCheckout();
    const run = (...args: string[]) => spawnSync(process.execPath, [TS_FOR_JS, "scripts/grammar-sets.ts", ...args], { cwd: root, encoding: "utf8" });
    try {
      const words = join(root, "data", "closed-words.csv");
      const add = `${memberText("closed.discourseHook", "add")},`;
      const newHook = `${onEnding("ue", ENDING.concrete)},*a new hook*,discourse-hook,hooks.md#discourse-hooks,a cue,newHook`;
      writeFileSync(words, readFileSync(words, "utf8").replace(new RegExp(`^${add}`, "m"), `${newHook}\n${add}`));
      const first = run("--write");
      assert.equal(first.status, 0, first.stderr);
      assert.match(first.stdout, /wrote src\/forms\/word\.peggy/);
      const second = run("--write");
      assert.equal(second.status, 0, second.stderr);
      assert.doesNotMatch(second.stdout, /wrote/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("settles from data files whose spellings moved, though the rows expand against the set file of the old spellings", () => {
    const root = sceneCheckout();
    const run = (...args: string[]) => spawnSync(process.execPath, [TS_FOR_JS, "scripts/grammar-sets.ts", ...args], { cwd: root, encoding: "utf8" });
    try {
      const words = join(root, "data", "closed-words.csv");
      const moved = readFileSync(words, "utf8").replace(ab(/^ael,/m), ab("aen,"));
      assert.match(moved, ab(/^aen,/m));
      writeFileSync(words, moved);
      const check = run();
      assert.equal(check.status, 1);
      assert.match(check.stderr, /sets\.generated\.ts is stale\. Fix/);
      const first = run("--write");
      assert.equal(first.status, 0, first.stderr);
      assert.match(readFileSync(join(root, OUTPUT), "utf8"), ab(/"aen"/));
      const second = run("--write");
      assert.equal(second.status, 0, second.stderr);
      assert.doesNotMatch(second.stdout, /wrote/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("keeps the parser sets of the set file that the inventories lack, and no other set of it", () => {
    const sets = withParserSets([{ name: "closed.turn", members: [ab("yon")], jobs: ["ask"] }], {
      "closed.turn": { members: [ab("yol")], jobs: ["ask"] },
      "closed.gone": { members: [ab("yom")] },
      "parser.NESTED_KINDS": { members: ["quote"] },
    });
    assert.deepEqual(sets, [
      { name: "closed.turn", members: [ab("yon")], jobs: ["ask"] },
      { name: "parser.NESTED_KINDS", members: ["quote"], jobs: [] },
    ]);
  });

  it("runs again while a run writes, and fails when the files never settle", async () => {
    const passes: number[] = [];
    const settling = (last: number) => async (pass: number): Promise<number> => {
      let next: number | undefined;
      passes.push(pass);
      const code = await writePasses(pass, () => Promise.resolve({ wrote: pass < last, code: 0 }), (at) => ((next = at), 0));
      return next === undefined ? code : settling(last)(next);
    };
    assert.equal(await settling(3)(1), 0);
    assert.deepEqual(passes.splice(0), [1, 2, 3]);
    assert.equal(await settling(99)(1), 1);
    assert.deepEqual(passes, [1, 2, 3, 4, 5]);
  });
});

describe("grammar-sets", () => {
  it("names sets by source and camelCased kind, and type bases in PascalCase", () => {
    assert.equal(camelKind("discourse-hook"), "discourseHook");
    assert.equal(typeBase("closed.discourseHook"), "ClosedDiscourseHook");
    assert.equal(typeBase("parser.JOIN_SERIES"), "ParserJoinSeries");
  });

  it("groups data rows by kind, dedupes and sorts members, and keeps jobs only where rows carry them", () => {
    const [include, soleFor] = [memberText("overlay.joinRelation", "include"), memberText("overlay.joinRelation", "soleFor")];
    const sets = kindSets("overlay", [
      { kind: "join_relation", member: soleFor, job: "soleFor" },
      { kind: "join_relation", member: include, job: "include" },
      { kind: "join_relation", member: include, job: "include" },
      { kind: "want", member: "ab" },
    ]);
    assert.deepEqual(sets, [
      { name: "overlay.joinRelation", members: [include, soleFor].sort(), jobs: ["include", "soleFor"] },
      { name: "overlay.want", members: ["ab"], jobs: [] },
    ]);
  });

  it("reads sets, arrays (an object element gives its name) and record keys (with their job fields)", () => {
    assert.deepEqual(inventorySet("S", new Set(["b", "a"])).members, ["a", "b"]);
    assert.deepEqual(inventorySet("A", [{ name: "y" }, "x"]).members, ["x", "y"]);
    assert.deepEqual(inventorySet("R", { u: { job: "not" }, a: { job: "and" }, e: { summary: "s" } }), {
      name: "parser.R",
      members: ["a", "e", "u"],
      jobs: ["and", "not"],
    });
    assert.throws(() => inventorySet("N", 3), /not a set/);
  });

  it("renders unions, SetName, JobId and the map, sorted regardless of input order", () => {
    const sets = [
      { name: "parser.B", members: ["x"], jobs: [] },
      { name: "closed.a", members: ["q", "p"], jobs: ["j"] },
    ];
    assert.deepEqual(renderSets(sets).split("\n"), [
      "// Generated by `npm run grammar-sets -- --write` (scripts/grammar-sets.ts); do not edit.",
      "// Every inventory set a grammar row may name: its members and, where its rows carry jobs, its job ids.",
      "",
      "/** The members of the `closed.a` set. */",
      'export type ClosedAMember = "q" | "p";',
      "/** The job ids the `closed.a` set's rows carry. */",
      'export type ClosedAJob = "j";',
      "",
      "/** The members of the `parser.B` set. */",
      'export type ParserBMember = "x";',
      "",
      "/** Every set name. */",
      'export type SetName = "closed.a" | "parser.B";',
      "",
      "/** Every job id on an inventory row (`closed.*`, `overlay.*`); a form table's jobs keep their own union. */",
      'export type JobId = "j";',
      "",
      "/** Each set's members (and jobs, where it has them), for tools that read them at run time. */",
      "export const GRAMMAR_SETS = {",
      '  "closed.a": {',
      '    members: ["q", "p"],',
      '    jobs: ["j"],',
      "  },",
      '  "parser.B": {',
      '    members: ["x"],',
      "  },",
      "} as const satisfies Record<SetName, { members: readonly string[]; jobs?: readonly string[] }>;",
      "",
      "/** A set's members; throws on a name that is no set, so a typo or a renamed set never reads as empty. */",
      "export function membersOf(set: string): readonly string[] {",
      "  if (!Object.hasOwn(GRAMMAR_SETS, set)) throw new Error(`no grammar set ${set}`);",
      "  return GRAMMAR_SETS[set as SetName].members;",
      "}",
      "",
    ]);
  });

  it("renders each set's job union by name, a form.* part's written out, and a constant in its table's order", () => {
    const tables: FormTable[] = [
      { name: "form.side", members: [{ job: "left", form: "q" }, { job: "back", form: "w" }] },
      { name: "parser.PLACES", members: [{ job: "near", form: "k" }] },
    ];
    const text = renderJobs(
      [
        { name: "closed.turn", members: ["yo"], jobs: ["ask"] },
        { name: "parser.PLACES", members: ["k"], jobs: ["near"] },
        { name: "parser.KINDS", members: ["a"], jobs: ["noTable"] },
      ],
      tables,
      { SIDE: "form.side" },
    );
    assert.ok(text.includes('export type SetJobs = {\n  "closed.turn": ClosedTurnJob;\n  "form.side": "back" | "left";\n  "parser.PLACES": ParserPlacesJob;\n};'), text);
    assert.ok(text.includes('export const SIDE = {\n  left: "left",\n  back: "back",\n} as const satisfies { readonly [J in SetJobs["form.side"]]: J };'), text);
    assert.throws(() => renderJobs([], tables, { SIDE: "form.gone" }), /SIDE names form\.gone, which is no form table/);
  });

  it("writes only with write, and reports staleness", () => {
    const root = mkdtempSync(join(tmpdir(), "grammar-sets-"));
    try {
      mkdirSync(join(root, "src/grammar"), { recursive: true });
      assert.equal(syncSets(root, "a\n", false), false);
      assert.equal(syncSets(root, "a\n", true), false);
      assert.equal(readFileSync(join(root, OUTPUT), "utf8"), "a\n");
      assert.equal(syncSets(root, "a\n", false), true);
      assert.equal(syncSets(root, "b\n", true, IDS_OUTPUT), false);
      assert.equal(readFileSync(join(root, IDS_OUTPUT), "utf8"), "b\n");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("the generated files are current, and every set and table passes (fix: npm run grammar-sets -- --write)", async () => {
    const data = dataForms(dataRows());
    assert.equal(readFileSync(join(import.meta.dirname, "..", DATA_FORMS_OUTPUT), "utf8"), renderDataForms(data));
    const { sets, errors } = await collectSets(data);
    assert.deepEqual(errors, []);
    assert.equal(readFileSync(join(import.meta.dirname, "..", OUTPUT), "utf8"), renderSets(sets));
    assert.equal(readFileSync(join(import.meta.dirname, "..", JOBS_OUTPUT), "utf8"), renderJobs(sets));
  });

  it("fails a member with no job or two, a job on two members, and a job that contains its spelling", () => {
    const [add, rather] = [onEnding("a", ENDING.concrete), onEnding("o", ENDING.concrete)];
    assert.deepEqual(jobErrors("closed.x", [{ member: add, job: "addToEarlier" }, { member: ab("ar"), job: "addToEarlier" }, { member: rather }, { member: add, job: "other" }, { member: ab("uer"), job: "uerSide" }]), [
      ab(`closed.x: job addToEarlier is on ${add} and ar`, "ar"),
      `closed.x: ${rather} has no job`,
      `closed.x: ${add} has two jobs, addToEarlier and other`,
      ab("closed.x: job uerSide contains its spelling uer", "uer"),
    ]);
    assert.deepEqual(jobErrors("overlay.x", [{ member: ab("an"), job: "include" }, { member: ab("an"), job: "include" }]), []);
    assert.deepEqual(jobErrors("parser.X", [{ member: "o", job: "rank/more" }, { member: "ao", job: "in-order" }, { member: "l", job: "Label" }, { member: "e", job: "rankMore" }]), [
      "parser.X: job rank/more is not camelCase",
      "parser.X: job in-order is not camelCase",
      "parser.X: job Label is not camelCase",
    ]);
  });

  it("reads a form table's members through other sets, and fails one that differs from its parser export", () => {
    const data = { "closed.turn": { command: ab("yol") } };
    const table = { name: "parser.T", members: [{ job: "command", same: "closed.turn.command" }, { job: "subject", same: "form.roleLetter.subject" }] } as const;
    const ok = tableSet({ ...table, members: [...table.members] }, data, [ab("yol"), "z"]);
    assert.deepEqual(ok, { set: { name: "parser.T", members: [ab("yol"), "z"], jobs: ["command", "subject"] }, errors: [] });
    assert.deepEqual(tableSet({ ...table, members: [...table.members] }, data, new Set(["z", ab("yol")])).errors, [ab("parser.T: the table gives yol z, the parser export z yol", "yol")]);
    assert.deepEqual(tableSet({ ...table, members: [...table.members] }, data, undefined).errors, []);
  });

  it("fails a form table whose every member is another set's whole member under its job", () => {
    const table = (members: FormTable["members"]): FormTable => ({ name: "parser.T", members });
    const [and, command] = [{ job: "and", same: "parser.JOIN_SERIES.and" }, { job: "command", same: "closed.turn.command" }];
    assert.deepEqual(copyErrors([table([and, command])]), ["parser.T: every member is one of closed.turn, parser.JOIN_SERIES under the same job; write it as a job list (src/forms/job-lists.ts)"]);
    const passes: FormTable["members"][number][] = [
      { job: "that", same: "parser.JOIN_SERIES.and" },
      { job: "own", form: "oe" },
      { job: "madeOf", parts: ["form.vowelSeries.open"] },
      { job: "next", same: "closed.linker.next", part: "rootEnding" },
      { job: "plus", same: "form.numberMarker.plus", written: "form.writtenMarker.plus" },
    ];
    for (const member of passes) assert.deepEqual(copyErrors([table([and, member])]), [], member.job);
  });

  it("gives a job list the spellings of the jobs it names, of one set or several, and fails one that names a job twice", () => {
    const data = { "closed.turn": { command: ab("yol"), question: ab("yel") }, "closed.stance": { please: ab("yom") } };
    const list: JobList = { name: "parser.L", of: [{ set: "closed.turn", jobs: ["command"] }, { set: "closed.stance", jobs: ["please"] }] };
    assert.deepEqual(listSet(list, data), { set: { name: "parser.L", members: [ab("yol"), ab("yom")].sort(), jobs: ["command", "please"] }, errors: [] });
    assert.deepEqual(listSet({ name: "parser.L", of: "closed.turn", jobs: ["command", "command"] }, data).errors, ["parser.L: names a job twice"]);
  });

  it("renders the rejection ids as a sorted union and list, and never with none", () => {
    assert.deepEqual(renderIds(["sakeSlot", "barKind", "sakeSlot"]).split("\n"), [
      "// Generated by `npm run grammar-sets -- --write` (scripts/grammar-sets.ts); do not edit.",
      "// Every rejection id the row registry gives (src/grammar/registry.ts `REJECTIONS`: one per row with a `message`).",
      "",
      "/** A rejection id: the id `ConstructionError` carries. */",
      'export type RejectionId = "barKind" | "sakeSlot";',
      "",
      "/** Every rejection id, sorted by code point. */",
      'export const REJECTION_IDS = ["barKind", "sakeSlot"] as const satisfies readonly RejectionId[];',
      "",
    ]);
    assert.deepEqual(renderIds([]).split("\n").slice(4, 8), [
      "export type RejectionId = never;",
      "",
      "/** Every rejection id, sorted by code point. */",
      "export const REJECTION_IDS = [] as const satisfies readonly RejectionId[];",
    ]);
  });

  it("the generated rejection ids are current (fix: npm run grammar-sets -- --write)", async () => {
    assert.equal(readFileSync(join(import.meta.dirname, "..", IDS_OUTPUT), "utf8"), renderIds(await collectRejectionIds()));
  });
});

describe("membersOf", () => {
  it("returns a set's members", () => {
    assert.equal(membersOf("closed.discourseHook"), GRAMMAR_SETS["closed.discourseHook"].members);
  });

  it("throws naming a set that does not exist, even one Object.prototype has", () => {
    assert.throws(() => membersOf("toString"), /^Error: no grammar set toString$/);
  });
});
