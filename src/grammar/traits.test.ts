// The agreement test of the scope traits (traits.ts): every family row and member row that states traits agrees with
// today's fields (`seat`, `order`, `operand`, `forms[].reach`, `remark`, `escapes`, `carries`, `asks`), one test over the rules;
// a member is held by its effective traits (its own over its family's). Each rule also has a fixture: a real family
// row given traits that agree passes, and the same row with one field changed fails with a message naming both fields.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "./index.js";
import { effectiveTraits, type TraitOrder, type Traits } from "./traits.js";
import type { FamilyOrder } from "../parse/scope-profiles.js";
import type { FamilyRow, MemberRow } from "./types.js";

/** One row the rules read: a family row, or one of its members with the family it belongs to. */
type Row = { family: FamilyRow; member?: MemberRow };

/** One agreement rule: the messages for each way the row's traits disagree with its fields. */
type Rule = { title: string; check: (row: Row, traits: Partial<Traits>) => string[] };

/** The order trait of a family that takes part in ordering, from its `order` field. */
const ORDER_TRAIT: Record<FamilyOrder, TraitOrder> = { text: "text", covers: "covers", commutes: "free" };

/** The row's name in a message: `family` or `family.member`. */
const nameOf = ({ family, member }: Row) => (member ? `${family.family}.${member.id}` : family.family);

/** Whether the row is carried: its family carries with no member list, or names the member in it. */
function carried({ family, member }: Row): boolean {
  if (!family.carries) return false;
  if (!family.carries.members) return true;
  return member !== undefined && family.carries.members.includes(member.id);
}

/** Today's carry field as a message gives it. */
function carriesField({ family, member }: Row): string {
  const carries = family.carries;
  if (!carries) return "carries is unset";
  if (!carries.members) return `carries is ${carries.slot}`;
  if (!member) return `carries.members is ${carries.members.join(", ")} (not the family)`;
  return carries.members.includes(member.id) ? `carries.members names ${member.id}` : `carries.members leaves out ${member.id}`;
}

const RULES: Rule[] = [
  {
    title: "1. reach sentence iff the family's seat is edge",
    check: (row, { reach }) =>
      reach === undefined || (reach === "sentence") === (row.family.seat === "edge") ? [] : [`${nameOf(row)}: traits.reach is ${reach}, seat is ${row.family.seat}`],
  },
  {
    title: "2. order none iff the family has an operand or no clause-reach form; else its order field maps",
    check: (row, { order }) => {
      if (order === undefined) return [];
      const { family } = row;
      const field = family.operand
        ? "operand is set"
        : family.forms.some((form) => form.reach === "clause")
          ? `order is ${family.order}`
          : `no form has reach clause (${family.forms.map((form) => form.reach).join(", ")})`;
      const want = family.operand || !family.forms.some((form) => form.reach === "clause") ? "none" : ORDER_TRAIT[family.order];
      return order === want ? [] : [`${nameOf(row)}: traits.order is ${order}, ${field}`];
    },
  },
  {
    title: "3. owner speaker iff seat edge, escapes.holder, or a member's escapes list",
    check: (row, { owner }) => {
      if (owner === undefined) return [];
      const { family, member } = row;
      const memberEscapes = member?.escapes ?? [];
      const causes = [
        ...(family.seat === "edge" ? ["seat is edge"] : []),
        ...(family.escapes?.holder ? ["escapes.holder is set"] : []),
        ...(memberEscapes.length > 0 ? [`escapes lists ${memberEscapes.join(", ")}`] : []),
      ];
      if ((owner === "speaker") === causes.length > 0) return [];
      const field = causes.length > 0 ? causes.join(", ") : `seat is ${family.seat}, escapes.holder is unset${member ? ", escapes is empty" : ""}`;
      return [`${nameOf(row)}: traits.owner is ${owner}, ${field}`];
    },
  },
  {
    title: "4. layer remark iff the family sets remark",
    check: (row, { layer }) =>
      layer === undefined || (layer === "remark") === Boolean(row.family.remark)
        ? []
        : [`${nameOf(row)}: traits.layer is ${layer}, remark is ${row.family.remark ? "set" : "unset"}`],
  },
  {
    title: "5. layer ground and carry frame iff the row is carried",
    check: (row, { layer, carry }) => {
      const isCarried = carried(row);
      const out: string[] = [];
      if (layer !== undefined && (layer === "ground") !== isCarried) out.push(`${nameOf(row)}: traits.layer is ${layer}, ${carriesField(row)}`);
      if ((carry === "frame") !== isCarried) out.push(`${nameOf(row)}: traits.carry is ${carry ?? "unset"}, ${carriesField(row)}`);
      return out;
    },
  },
  {
    title: "6. asks implies layer ground",
    check: (row, { layer }) => (layer === undefined || !row.family.asks || layer === "ground" ? [] : [`${nameOf(row)}: traits.layer is ${layer}, asks is true`]),
  },
];

/** Every row of these families that states traits (a member by its effective traits), with those traits. */
function rowsWithTraits(families: readonly FamilyRow[]): { row: Row; traits: Partial<Traits> }[] {
  const out: { row: Row; traits: Partial<Traits> }[] = [];
  for (const family of families) {
    if (family.traits) out.push({ row: { family }, traits: effectiveTraits(family) });
    for (const member of family.members ?? []) {
      const traits = effectiveTraits(family, member);
      if (Object.keys(traits).length > 0) out.push({ row: { family, member }, traits });
    }
  }
  return out;
}

/** The messages one rule gives over these families. */
const failures = (rule: Rule, families: readonly FamilyRow[]) => rowsWithTraits(families).flatMap(({ row, traits }) => rule.check(row, traits));

const ALL_FAMILIES = GRAMMAR_FILES.flatMap((file) => file.families ?? []);

/** The real family row of this name. */
function familyRow(name: string): FamilyRow {
  const row = ALL_FAMILIES.find((f) => f.family === name);
  assert.ok(row, `no family row ${name}`);
  return row;
}

/** A copy of a row with the given fields left out. */
function omit<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Omit<T, K> {
  const out = { ...obj };
  for (const key of keys) delete out[key];
  return out;
}

/** A real family row with these traits, these traits on the members they name, and none on its other members. */
function withTraits(name: string, traits: Traits, members: Record<string, Partial<Traits>> = {}): FamilyRow {
  const family = familyRow(name);
  const out: FamilyRow = { ...family, traits };
  if (family.members) out.members = family.members.map((m) => (members[m.id] ? { ...m, traits: members[m.id]! } : omit(m, "traits")));
  return out;
}

const rule = (n: number) => RULES[n - 1]!;

describe("scope traits agree with the row fields", () => {
  it("every rule holds on every row that states traits", () => {
    assert.deepEqual(
      RULES.map((r) => [r.title, failures(r, ALL_FAMILIES)]),
      RULES.map((r) => [r.title, []]),
    );
  });

  it("rule 1 fails a reach that disagrees with the seat", () => {
    const force = withTraits("force", { reach: "sentence", order: "text", layer: "act", owner: "speaker", carry: "thread", doubling: "intensify" });
    assert.deepEqual(failures(rule(1), [force]), []);
    // Its members inherit the family's reach, so each disagrees with it.
    assert.deepEqual(failures(rule(1), [{ ...force, seat: "body" }]), [
      "force: traits.reach is sentence, seat is body",
      "force.repeat: traits.reach is sentence, seat is body",
      "force.greeting: traits.reach is sentence, seat is body",
    ]);
    const greetingOnly = withTraits("force", force.traits!, { greeting: { reach: "clause" } });
    assert.deepEqual(failures(rule(1), [greetingOnly]), ["force.greeting: traits.reach is clause, seat is edge"]);
  });

  it("rule 2 fails an order that disagrees with the order, operand or forms", () => {
    const call = withTraits("call", { reach: "sentence", order: "free", layer: "act", owner: "speaker", carry: "address", doubling: "free" });
    const contrary = withTraits("contrary", { reach: "operand", order: "none", layer: "remark", owner: "view" });
    const bar = withTraits("bar", { reach: "operand", order: "none", layer: "claim", owner: "view" });
    assert.deepEqual(failures(rule(2), [call, contrary, bar]), []);
    assert.deepEqual(failures(rule(2), [{ ...call, order: "text" }]), ["call: traits.order is free, order is text"]);
    assert.deepEqual(failures(rule(2), [omit(contrary, "operand")]), ["contrary: traits.order is none, order is text"]);
    // Its member (the badge's reach for the bar form) inherits the family's order, so it disagrees too.
    assert.deepEqual(failures(rule(2), [{ ...bar, traits: { ...bar.traits!, order: "text" } }]), [
      "bar: traits.order is text, no form has reach clause (nested)",
      "bar.bar: traits.order is text, no form has reach clause (nested)",
    ]);
  });

  it("rule 3 fails an owner that disagrees with the seat or escapes", () => {
    const attitude = withTraits("attitude", { reach: "clause", order: "text", layer: "remark", owner: "speaker", doubling: "free" });
    const sake = withTraits("sake", { reach: "clause", order: "text", layer: "remark", owner: "view", doubling: "free" }, { feeling: { owner: "speaker" } });
    assert.deepEqual(failures(rule(3), [attitude, sake]), []);
    // Its speaker-attitude member keeps owner speaker by its own escapes list; the family row and its tone member,
    // which lists no escapes, disagree.
    assert.deepEqual(failures(rule(3), [omit(attitude, "escapes")]), [
      "attitude: traits.owner is speaker, seat is body, escapes.holder is unset",
      "attitude.tone: traits.owner is speaker, seat is body, escapes.holder is unset, escapes is empty",
    ]);
    const feelingDropped = withTraits("sake", sake.traits!);
    assert.deepEqual(failures(rule(3), [feelingDropped]), ["sake.feeling: traits.owner is view, escapes lists carried"]);
  });

  it("rule 4 fails a layer that disagrees with remark", () => {
    const mirative = withTraits("mirative", { reach: "clause", order: "text", layer: "remark", owner: "view", doubling: "free" });
    assert.deepEqual(failures(rule(4), [mirative]), []);
    assert.deepEqual(failures(rule(4), [omit(mirative, "remark")]), ["mirative: traits.layer is remark, remark is unset"]);
  });

  it("rule 5 fails a layer or carry that disagrees with carries", () => {
    const stance = withTraits("stance", { reach: "clause", order: "text", layer: "claim", owner: "view", doubling: "nest" }, { channel: { layer: "ground", carry: "frame" } });
    const notional = withTraits("notional", { reach: "clause", order: "text", layer: "ground", owner: "view", carry: "frame" });
    assert.deepEqual(failures(rule(5), [stance, notional]), []);
    assert.deepEqual(failures(rule(5), [withTraits("stance", stance.traits!)]), [
      "stance.channel: traits.layer is claim, carries.members names channel",
      "stance.channel: traits.carry is unset, carries.members names channel",
    ]);
    assert.deepEqual(failures(rule(5), [{ ...notional, traits: omit(notional.traits!, "carry") }]), ["notional: traits.carry is unset, carries is supposition"]);
    assert.deepEqual(failures(rule(5), [omit(notional, "carries")]), [
      "notional: traits.layer is ground, carries is unset",
      "notional: traits.carry is frame, carries is unset",
    ]);
  });

  it("rule 6 fails a question-changing row whose layer is not ground", () => {
    const holder = withTraits("holder", { reach: "clause", order: "covers", layer: "ground", owner: "view", carry: "frame" });
    assert.deepEqual(failures(rule(6), [holder]), []);
    assert.deepEqual(failures(rule(6), [{ ...holder, traits: { ...holder.traits!, layer: "claim" } }]), ["holder: traits.layer is claim, asks is true"]);
  });
});
