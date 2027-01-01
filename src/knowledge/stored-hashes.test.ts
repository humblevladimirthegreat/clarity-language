/** The hashes kept beside the packs (docs/meta/knowledge-store.md#hash-version): the file is current, and an old hash is followed to its new one. */
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { readRequired } from "../fs-required.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { hashOf, HASH_VERSION, hexOf } from "./hash.js";
import { toolHash } from "./names.js";
import { loadPack } from "./pack.js";
import { packFolder, readPack } from "./read-pack.js";
import { currentHash, rehash, storedHashesText, type HashedPack, type StoredHashes } from "./stored-hashes.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const pack = (gloss: string): HashedPack => ({ name: "p", entries: loadPack({ "pack.json": '{"name":"p","layer":"domain","roots":[],"closed":false}', "e.gloss": gloss }, tables).entries });
const none: StoredHashes = { version: 1, senses: [], samples: {}, packs: {}, tools: {}, moved: {} };
const DOG = "@ dog\nz-dog | g-animal\n";
const [hex, other] = ["a".repeat(64), "b".repeat(64)];

describe("data/packs/hashes.json", () => {
  it("holds the hash of every entry and sample, under the code's version", async () => {
    const text = readRequired(join(dirname(packFolder("core")), "hashes.json"));
    const stored = JSON.parse(text) as StoredHashes;
    assert.equal(stored.version, HASH_VERSION);
    const { next, problems } = await rehash(stored, ["core", "methods", "taxonomy", "wizard"].map((name) => ({ name, entries: readPack(name, tables).entries })), tables);
    assert.deepEqual(problems, []);
    assert.ok(storedHashesText(next) === text, "stale: run npm run pack-hashes -- --write");
  });
});

describe("rehashing", () => {
  it("takes a changed text for an edit, and moves nothing", async () => {
    const { next: before } = await rehash(none, [pack(DOG)], tables, { version: 1 });
    const { next, edited, problems } = await rehash(before, [pack("@ dog\nz-dog | g-big\n")], tables, { version: 1 });
    assert.deepEqual([edited, problems, next.moved], [["p: dog"], [], {}]);
    assert.notEqual(next.packs["p"]!["dog"]![0], before.packs["p"]!["dog"]![0]);
  });

  it("refuses another hash for the same text until the version goes up, then follows the old hash through each version", async () => {
    const { next: now } = await rehash(none, [pack(DOG)], tables, { version: 1 });
    const [hash, gloss] = now.packs["p"]!["dog"]!;
    // The file as the canonical form before this one would have written it.
    const stored: StoredHashes = { ...now, version: 2, packs: { p: { dog: [`2.${hex}`, gloss] } }, moved: { [`1.${other}`]: `2.${hex}` } };
    assert.match((await rehash(stored, [pack(DOG)], tables, { version: 2 })).problems.join(), /Raise HASH_VERSION/);
    const { next, problems } = await rehash(stored, [pack(DOG)], tables, { version: 3 });
    const want = hash.replace("1.", "3.");
    assert.deepEqual(problems, []);
    assert.deepEqual(next.moved, { [`1.${other}`]: want, [`1.${hex}`]: want, [`2.${hex}`]: want });
    assert.equal(currentHash(`2.${hex}`, next), want);
    // A hash that no version changed is the same one under the new version.
    assert.equal(currentHash(`1.${"c".repeat(64)}`, next), `3.${"c".repeat(64)}`);
  });

  it("follows a renamed sense, and asks for its new name when nobody gave it", async () => {
    const { next: before } = await rehash(none, [pack(DOG)], tables, { version: 1 });
    const row = [...tables.published].find(([, r]) => r.concrete === "dog")!;
    const later = { ...tables, published: new Map(tables.published).set(row[0], { ...row[1], concrete: "hound" }) };
    // The word is as it was, so it reads as it did: only its gloss has the new name. The copied list has no hash kept for it.
    const [dog] = pack(DOG).entries;
    const packs = [{ name: "p", entries: [{ ...dog!, gloss: "z-hound | g-animal", readings: [...dog!.readings] }] }];
    assert.match((await rehash(before, packs, later, { version: 2 })).problems.join(), /--renamed dog=NEW/);
    const { next, edited, problems } = await rehash(before, packs, later, { version: 2, renamed: new Map([["dog", "hound"]]) });
    assert.deepEqual([edited, problems], [[], []]);
    assert.equal(currentHash(before.packs["p"]!["dog"]![0], next), next.packs["p"]!["dog"]![0]);
    assert.notEqual(await hashOf(packs[0]!.entries[0]!.readings, later), before.packs["p"]!["dog"]![0]);
  });

  it("keeps a tool's own hash, follows it through a new version, and names a tool whose description changed", async () => {
    const binding = JSON.stringify({ application: ab("eguyen"), functions: { open: { protocol: "game", tool: "open", params: { what: { from: "d", as: "handle" } } } } });
    const tool = (result: string): HashedPack => {
      const lines = `@ open.call\nth-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open\n\n@ open.gives\nz-tag.O | ${result} | th-CAUSE | [th-if | bl-that-clause] | z-tag.A | d-←tag.O | v-open\n`;
      return { name: "p", entries: loadPack({ "pack.json": '{"name":"p","layer":"domain","roots":[],"closed":false}', "t.gloss": lines, "t.binding.json": binding }, tables).entries };
    };
    const open = tool("g-openness");
    const { next: now } = await rehash(none, [open], tables, { version: 1 });
    const { open: row } = now.tools["p"]!;
    assert.equal(hexOf(row![0]), hexOf(await toolHash(open.entries, tables)));
    // The canonical form before this one gave a line, and so the tool, another hash.
    const stored: StoredHashes = { ...now, packs: { p: { ...now.packs["p"], "open.call": [`1.${other}`, now.packs["p"]!["open.call"]![1]] } }, tools: { p: { open: [`1.${hex}`, row![1]] } } };
    const { next, tools } = await rehash(stored, [open], tables, { version: 2 });
    assert.deepEqual([tools, currentHash(`1.${hex}`, next)], [[], row![0].replace("1.", "2.")]);
    // A new version alone changes no tool.
    assert.equal(currentHash(row![0], (await rehash(now, [open], tables, { version: 2 })).next), row![0].replace("1.", "2."));
    const changed = await rehash(now, [tool("g-big")], tables, { version: 1 });
    assert.deepEqual([changed.edited, changed.tools, changed.next.moved], [["p: open.gives"], ["open"], {}]);
  });

  it("shows two entries whose hashes are one now", async () => {
    const both = pack(`${DOG}\n@ again\ng-animal | z-dog\n`);
    const { next } = await rehash(none, [both], tables, { version: 1 });
    const { dog, again } = next.packs["p"]!;
    const stored = { ...next, packs: { p: { dog: dog!, again: [`1.${hex}`, again![1]] as const } } };
    assert.deepEqual((await rehash(stored, [both], tables, { version: 2 })).equal, [["p: dog", "p: again"]]);
  });
});
