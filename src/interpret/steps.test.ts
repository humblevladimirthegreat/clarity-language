import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { readText } from "./read.js";
import { asMember, claimMemberLists, collective, compoundHeads, memberList, openCount, universalInstance, universalSet } from "./steps.js";
import type { Reading, Term } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { claimRoleOfCode } from "./claim-roles.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const read = (gloss: string): Reading => readText(glossToAgeben(gloss, tables, index) + ".", tables)[0]!;
const role = (gloss: string, letter: "z" | "d"): Term => read(gloss).claim.roles[claimRoleOfCode(letter)]!;
const rootOf = (gloss: string): string => {
  const term = role(`z-Azozon | d-${gloss} | v-see`, "d");
  assert.equal(term.kind, "thing");
  return (term as Extract<Term, { kind: "thing" }>).root;
};

describe("steps: widen", () => {
  it("compounds.md#two-roots-one-word: a dictionary compound's head is its right root, in turn; a plain root has none", () => {
    assert.deepEqual(compoundHeads(role("z-Azozon | d-doorbell | v-see", "d"), tables), [rootOf("bell")]);
    assert.deepEqual(compoundHeads(role("z-Azozon | d-firehouse | v-see", "d"), tables), [rootOf("house")]);
    assert.deepEqual(compoundHeads(role("z-Azozon | d-bell | v-see", "d"), tables), []);
  });

  it("compounds.md: an x compound's head is its last root; a tail suffix is no head", () => {
    const x = readText("zazozon duwedaxubudal vayebel.", tables)[0]!.claim.roles.object!;
    assert.deepEqual(compoundHeads(x, tables), [rootOf("butter")]);
    assert.deepEqual(compoundHeads(role("z-Azozon | d-bedroom | v-see", "d"), tables), []);
  });
});

describe("steps: infer", () => {
  it("joins.md: an and-list with members is a member list; a lone name is not", () => {
    assert.ok(memberList(role("[z-Azozon | z-Alazun | z-and] | v-walk", "z")));
    assert.ok(!memberList(role("z-Azozon | v-walk", "z")));
  });

  it("collectives.md: a collective -x verb is collective, a plain verb is not", () => {
    assert.ok(collective(read("[z-Azozon | z-Alazun | z-and] | v-walk-x").claim));
    assert.ok(!collective(read("[z-Azozon | z-Alazun | z-and] | v-walk").claim));
  });

  it("collectives.md#verbs-v: a /v/ join word's -x is collective, on a verb list and on a list verb", () => {
    assert.ok(collective(read("[z-Azozon | z-Alazun | z-and] | [v-sleep | v-walk | v-and-x]").claim));
    assert.ok(collective(read("[z-Azozon | z-Alazun | z-and] | [v-sleep | v-walk | v-something-x]").claim));
    assert.ok(!collective(read("[z-Azozon | z-Alazun | z-and] | [v-sleep | v-walk | v-and]").claim));
    assert.ok(collective(read("z-Azozon | d-apple | v-includes-x").claim));
    assert.ok(!collective(read("z-Azozon | d-apple | v-includes").claim));
    const together = read("[z-Azozon | z-Alazun | z-and] | [v-sleep | v-walk | v-and-x]");
    assert.equal(claimMemberLists(together.claim, together).size, 0);
  });

  it("list-structure.md#respectively: one list, paired lists in one group, unpaired lists none, collective none", () => {
    const one = read("[z-Azozon | z-Alazun | z-and] | v-walk");
    assert.deepEqual([...claimMemberLists(one.claim, one).entries()], [[one.claim.roles.subject, undefined]]);
    const paired = read("[z-Azozon | z-Alazun | z-and] | [d-cat | d-dog | w-respectively | d-and] | v-see");
    const groups = claimMemberLists(paired.claim, paired);
    assert.equal(groups.size, 2);
    assert.ok(groups.get(paired.claim.roles.subject!) !== undefined && groups.get(paired.claim.roles.subject!) === groups.get(paired.claim.roles.object!));
    const unpaired = read("[z-Azozon | z-Alazun | z-and] | [d-cat | d-dog | d-and] | v-see");
    assert.equal(claimMemberLists(unpaired.claim, unpaired).size, 0);
    const together = read("[z-Azozon | z-Alazun | z-and] | v-walk-x");
    assert.equal(claimMemberLists(together.claim, together).size, 0);
  });

  it("collectives.md#verbs-v: a counted object with a plain verb gives no member list; the per-member count keeps it", () => {
    const counted = readText("zazozon zalazun zal dogozelx gragel vayebel.", tables)[0]!;
    assert.ok(openCount(counted.claim));
    assert.equal(claimMemberLists(counted.claim, counted).size, 0);
    const each = readText("zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.", tables)[0]!;
    assert.ok(!openCount(each.claim));
    assert.equal(claimMemberLists(each.claim, each).size, 1);
    const plain = readText("zazozon zalazun zal dogozelx vayebel.", tables)[0]!;
    assert.ok(!openCount(plain.claim));
  });

  it("list-structure.md#a-word-for-the-whole-list: a member takes the SHARED details after the join", () => {
    const list = role("[z-cat | z-dog | z-and | g-small] | v-sleep", "z");
    assert.ok(memberList(list));
    const shared = list.sharedDetails ?? [];
    assert.equal(shared.length, 1);
    const member = asMember(list.members[0]!, list);
    assert.ok("details" in member && member.details?.includes(shared[0]!));
    const bare = role("[z-cat | z-dog | z-and] | v-sleep", "z");
    assert.ok(memberList(bare));
    assert.equal(asMember(bare.members[0]!, bare), bare.members[0]);
  });

  it("universals-domains.md#universals-domains-generics: closed zual + kind gives an instance; open or with leftovers does not", () => {
    const instance = universalInstance(role("[z-everything | g-cat] | v-sleep", "z"));
    assert.ok(instance?.kind === "thing" && instance.root === rootOf("cat"));
    assert.equal(universalInstance(readText("zuam gogozel vezuvel.", tables)[0]!.claim.roles.subject!), undefined);
    assert.equal(universalInstance(readText("zual gogozel zul vezuvel.", tables)[0]!.claim.roles.subject!), undefined);
    assert.equal(universalInstance(role("z-Azozon | v-sleep", "z")), undefined);
  });

  it("universals-domains.md#universals-domains-generics: closed zul + kind (no K) gives the instance its denial covers", () => {
    const none = readText("zul gobozal vewobol.", tables)[0]!.claim.roles.subject!;
    const instance = universalInstance(none, "not");
    assert.ok(instance?.kind === "thing" && instance.root === rootOf("penguin"));
    assert.equal(universalInstance(none), undefined);
    assert.equal(universalInstance(readText("zual gogozel vezuvel.", tables)[0]!.claim.roles.subject!, "not"), undefined);
  });

  const setOf = (text: string) => universalSet(readText(text, tables).at(-1)!.claim.roles.subject!);

  it("joins.md#everything-ua: a closed zual with leftovers or no kind gives its kind, or none, and the items left out", () => {
    const but = setOf("zazozon zual gogozel vezuvel.");
    assert.ok(but?.row === 8 && but.kind.kind === "thing" && but.kind.root === rootOf("cat"));
    assert.equal(but.leftovers.length, 1);
    assert.deepEqual(setOf("zual vezuvel."), { row: 88, leftovers: [] });
    const all = setOf("zalazun zazozon zual vezuvel.");
    assert.ok(all?.row === 88 && all.leftovers.length === 2);
  });

  it("universals-domains.md#kind-domains: a role compound gives its event, its part and the other party", () => {
    const known = setOf("zual gwedanam blayan vezuvel.");
    assert.ok(known?.row === 89 && known.root === "ana" && known.part === "object" && known.party?.kind === "we");
    const who = setOf("zazozon zual gwuzowurol vezuvel.");
    assert.ok(who?.row === 89 && who.root === "owuro" && who.part === "subject" && !who.party);
    assert.equal(who.leftovers.length, 1);
    const told = setOf("zual gwubezuyol vezuvel.");
    assert.ok(told?.row === 89 && told.part === "extraNoun" && !told.party);
  });

  it("hooked-joins.md#hooked-joins: a hook gives its relation and its landmark, a point-back hook its relation on -l", () => {
    const placed = setOf("zexual blohahal vezuvel.");
    assert.ok(placed?.row === 92 && placed.relation === "el" && placed.landmark.kind === "thing" && placed.landmark.root === "ohaha");
    const there = setOf("zazozon vehohel el blohahal. zerxual vezuvel.");
    assert.ok(there?.row === 92 && there.relation === "el" && there.landmark.kind === "pronoun");
  });

  it("universals-domains.md#universals-domains-generics: a plain kind, an open zuam, zul and a name give no set", () => {
    for (const text of ["zual gogozel vezuvel.", "zuam gogozel vezuvel.", "zul gobozal vewobol.", "zazozon vezuvel."]) assert.equal(setOf(text), undefined, text);
  });
});
