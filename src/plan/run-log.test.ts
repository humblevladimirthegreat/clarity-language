/** A run's log in Ageben, made from its record (docs/meta/plan-executor.md#run-log). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { worldManifest } from "../game/application.js";
import { buildApplicationData } from "../game/build.js";
import type { Manifest } from "../generic-ui/manifest.js";
import type { Site } from "../generic-ui/sites.js";
import { readText } from "../interpret/read.js";
import { hashesOf } from "../knowledge/names.js";
import { readPack } from "../knowledge/read-pack.js";
import { readRun, usedGloss } from "../knowledge/runs.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { RecordLine } from "./record.js";
import { hashOfTool, runLog, seenGloss } from "./run-log.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
let manifest: Manifest;
before(() => void (manifest = worldManifest(buildApplicationData(), tables)));

const HOLDS = "z-speaker | d-book | v-hold";
const GIVEN = "z-{lion} | d-book | v-hold";
const call = (name: string, query?: true): RecordLine => ({ kind: "call", at: "plan:0.0", call: { application: manifest.application, name, tool: name, args: {}, basis: "allowed" } as Extract<RecordLine, { kind: "call" }>["call"], ...(query ? { query } : {}) });
const result = (found: "seen" | "not confirmed" | "contradicted", gloss?: string): RecordLine => ({ kind: "result", at: "plan:0.0", result: "what the\ntool claims", found, ...(gloss === undefined ? {} : { gloss }) });
const START: RecordLine = { kind: "run", plan: ab("yol danal velobal."), zone: "UTC" };
const log = (lines: readonly RecordLine[], goal?: string): Promise<string> => runLog([START, ...lines], [manifest], tables, goal);
const hash = (name: string) => hashOfTool(manifest.functions.find((f) => f.name === name)!, tables);

describe("a run's log", () => {
  it("knows each tool by the hash that a store gives it", async () => {
    const { entries } = readPack("wizard", tables);
    const hashes = await hashesOf(entries, tables);
    const stored = new Map(entries.flatMap((e, i) => (e.tool === undefined ? [] : [[e.tool, hashes[i]!]])));
    assert.deepEqual(new Map(await Promise.all(manifest.functions.map(async (f) => [f.name, await hashOfTool(f, tables)] as const))), stored);
  });

  it("names each tool once, a query's too, and what was seen, in the order it happened", async () => {
    const text = await log([call("carry"), call("hold", true), result("seen", HOLDS), call("give"), call("hold", true), result("seen", GIVEN)]);
    const [carry, hold, give] = await Promise.all(["carry", "hold", "give"].map(hash));
    const { application } = manifest;
    assert.equal(text, [`@ used.${application}.carry\n${usedGloss(carry!)}`, `@ used.${application}.hold\n${usedGloss(hold!)}`, `@ seen.1\n${HOLDS}`, `@ used.${application}.give\n${usedGloss(give!)}`, `@ seen.2\n${GIVEN}`].map((e) => `${e}\n`).join("\n"));
    assert.deepEqual(readRun(text, tables), { uses: new Set([carry, hold, give]), reached: false });
  });

  it("says nothing of a result that was not confirmed or not so, and a comment for one that no Ageben says", async () => {
    const WANT = "z-speaker | th-WANT-these-days | d-book | v-hold";
    // A record gives a gloss to what was seen alone; one on another result is no word of the log either.
    const unseen = await log([result("not confirmed", HOLDS), result("contradicted", HOLDS)], WANT);
    assert.equal(unseen, `@ goal\n${WANT}\n`);
    assert.equal(readRun(unseen, tables).reached, false);
    assert.equal(await log([result("seen")]), "# seen.1: no Ageben says it: what the tool claims\n");
    assert.deepEqual(readRun(await log([result("seen")]), tables), { uses: new Set(), reached: false });
    assert.equal(readRun(await log([result("seen", HOLDS)], WANT), tables).reached, true);
    assert.equal(readRun(await log([result("seen", GIVEN)], WANT), tables).reached, false);
  });

  it("takes no goal that wants nothing, since it would stand there as seen", async () => {
    for (const goal of [HOLDS, "z-nothing-has-this-sense | v-see"]) await assert.rejects(log([], goal), /a goal says that its speaker wants/);
  });
});

describe("a thing that only the application's own text names", () => {
  const saidIn = (text: string, site: Site, label: string): string | undefined => {
    const step = readText(text, tables)[0]!;
    return seenGloss({ claim: step.claim, denied: false, values: { [site]: { type: "handle", application: "wizard", id: "wizard:x", label } } }, step, tables, ab("ezuyon"));
  };

  it("stands in the line by that text, in any role and as a landmark", () => {
    assert.equal(saidIn(ab("z<it> danal vohurol."), "subject", "a bell"), 'z-OPAQUE["a bell"] | d-book | v-hold');
    assert.equal(saidIn(ab("zezuyon d<it> vohurol."), "object", "a bell"), 'z-speaker | d-OPAQUE["a bell"] | v-hold');
    assert.equal(saidIn(ab("zezuyon danal vewal b<it>."), "extraNoun", "a bell"), 'z-speaker | d-book | v-give | b-OPAQUE["a bell"]');
    assert.equal(saidIn(ab("zanal el bl<it>."), "place", "a room"), 'z-book | [at | bl-OPAQUE["a room"]]');
  });

  it("writes no line of its own, and stops no run, whatever its text", async () => {
    const said = (label: string) => saidIn(ab("zezuyon d<it> vohurol."), "object", label);
    const forged = `\n@ used.x\n${usedGloss(`1.${"a".repeat(64)}`)}\n`;
    for (const label of ["notes [draft].txt", "it's a | b", "@ x", "two\n lines", "x]\n\n@ seen.9\nz-speaker | v-walk"]) {
      const text = await log([result("seen", said(label))]);
      assert.match(text, /^@ seen\.1\nz-speaker \| d-OPAQUE\[".+"\] \| v-hold\n$/, label);
      assert.deepEqual(readRun(text, tables), { uses: new Set(), reached: false });
    }
    for (const label of ['a 6" nail', "a > b", "a {lion}", " ", `a bell"] | v-hold\n${forged}`]) assert.equal(said(label), undefined, label);
  });
});
