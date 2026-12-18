// The scope traits (traits.ts): the profile fields they derive equal the fields the rows wrote by hand, family for
// family, and the channel's derived cases equal its written ones; each derivation rule has a fixture, a real family row
// with one trait changed; and the fields still written (`carries`, a member's `escapes`) agree with the traits.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "./index.js";
import { deriveFamilyRow, effectiveTraits, groundCases, type Traits } from "./traits.js";
import type { FamilyRow, MemberRow } from "./types.js";

const ALL_FAMILIES = GRAMMAR_FILES.flatMap((file) => file.families ?? []);

/** The real family row of this name. */
function familyRow(name: string): FamilyRow {
  const row = ALL_FAMILIES.find((f) => f.family === name);
  assert.ok(row, `no family row ${name}`);
  return row;
}

/** A real family row with these traits laid over its own. */
const withTraits = (name: string, traits: Partial<Traits>): FamilyRow => ({ ...familyRow(name), traits: { ...familyRow(name).traits, ...traits } });

/** A family's derived profile fields as one line: seat, order, and the remark, holder escape and asks it has. */
function fieldsLine(row: FamilyRow): string {
  const d = deriveFamilyRow(row, ALL_FAMILIES);
  const extra = [d.remark && `remark ${d.remark.anchor}`, d.escapes && `escapes.holder ${d.escapes.holder.anchor}`, d.asks && "asks"].filter(Boolean);
  return [`${d.family}: ${d.seat} ${d.order}`, ...extra].join(", ");
}

describe("scope traits derive the profile fields", () => {
  it("gives every family the fields its row wrote by hand", () => {
    // The fields as the family rows wrote them before the traits derived them.
    assert.deepEqual(ALL_FAMILIES.map(fieldsLine).sort(), [
      "ability: body text",
      "attitude: body text, remark feelings.md#speaker-attitude, escapes.holder holder.md#what-the-holder-covers",
      "bar: body text",
      "binder: body text",
      "call: edge commutes",
      "contrary: body text, remark contrary-to.md#contrary-to-stance",
      "force: edge text",
      "hinge: body text",
      "holder: body covers, asks",
      "intention: body text",
      "mirative: body text, remark mirative.md#mirative",
      "notional: body text, asks",
      "occasion: body text",
      "phase: body text",
      "polarity: body text",
      "quote: body text",
      "residue: body text",
      "sake: body text, remark for-a-sake.md#whose-stake",
      "say: body text",
      "stance: body text",
      "unknown: body text",
    ]);
  });

  it("gives the channel the cases its row wrote by hand, after any written case", () => {
    const channel = deriveFamilyRow(familyRow("stance"), ALL_FAMILIES).members?.find((m) => m.id === "channel");
    assert.deepEqual(
      channel?.cases?.map((c) => `${c.with} ${c.order} ${c.cites.map((cite) => cite.anchor).join(" ")}`),
      [
        "attitude commutes evidentiality.md#evidence-clause",
        "mirative commutes evidentiality.md#evidence-clause",
        "sake commutes evidentiality.md#evidence-clause",
        "hinge over evidentiality.md#evidence-clause usually-vs-must.md#how-things-work",
      ],
    );
  });

  it("derives the seat from reach, the order from order, and asks from layer ground", () => {
    assert.equal(fieldsLine(withTraits("say", { reach: "sentence" })), "say: edge text");
    assert.equal(fieldsLine(withTraits("call", { order: "text" })), "call: edge text");
    assert.equal(fieldsLine(withTraits("bar", { order: "none" })), "bar: body text");
    assert.equal(fieldsLine(withTraits("holder", { layer: "claim" })), "holder: body covers");
    // An order other than text needs the cite of its order.
    assert.throws(() => deriveFamilyRow(withTraits("hinge", { order: "covers" }), ALL_FAMILIES), /family hinge: order covers gives order covers, so the row states `orderCite`/);
  });

  it("derives a remark from layer remark and the holder escape from owner speaker in the body, each with its cite", () => {
    // An edge word is outside the body, so no holder owns it and it has no holder escape to cite.
    assert.equal(fieldsLine(withTraits("attitude", { reach: "sentence" })), "attitude: edge text, remark feelings.md#speaker-attitude");
    assert.equal(fieldsLine(withTraits("attitude", { owner: "view" })), "attitude: body text, remark feelings.md#speaker-attitude");
    assert.throws(() => deriveFamilyRow(withTraits("hinge", { layer: "remark" }), ALL_FAMILIES), /family hinge: layer remark derives remark, so the row states `layerCite`/);
    assert.throws(() => deriveFamilyRow(withTraits("hinge", { owner: "speaker" }), ALL_FAMILIES), /family hinge: owner speaker in the body derives escapes.holder, so the row states `ownerCite`/);
  });

  it("derives a ground member's cases against each remark whose operand its family is not, and the hinge", () => {
    const stance = familyRow("stance");
    const channel = stance.members!.find((m) => m.id === "channel")!;
    // `contrary` is a remark, but its operand is the stance word right after it, one frame with it.
    assert.deepEqual(
      groundCases(stance, channel, ALL_FAMILIES).map((c) => `${c.with} ${c.order}`),
      ["attitude commutes", "mirative commutes", "sake commutes", "hinge over"],
    );
    // A member of a ground family, or one whose layer is not ground, derives none: its family's order orders it.
    assert.deepEqual(groundCases({ ...stance, traits: { ...stance.traits, layer: "ground" } }, channel, ALL_FAMILIES), []);
    assert.deepEqual(groundCases(stance, { ...channel, traits: { carry: "frame" } }, ALL_FAMILIES), []);
    const { sake: _sake, ...others } = channel.caseCites!;
    const uncited: MemberRow = { ...channel, caseCites: others };
    assert.throws(
      () => deriveFamilyRow({ ...stance, members: [uncited] }, ALL_FAMILIES),
      /family stance member channel: its layer ground derives a case with sake, so its caseCites cite it/,
    );
  });
});

/** Every row with its effective traits: each family, and each member with its family's traits under its own. */
type Row = { name: string; family: FamilyRow; member?: MemberRow; traits: Partial<Traits> };
const rows: Row[] = ALL_FAMILIES.flatMap((family): Row[] => [
  { name: family.family, family, traits: effectiveTraits(family) },
  ...(family.members ?? []).map((member) => ({ name: `${family.family}.${member.id}`, family, member, traits: effectiveTraits(family, member) })),
]);

describe("the fields still written agree with the traits", () => {
  it("layer ground and carry frame iff the row is carried", () => {
    const carried = ({ family, member }: Row): boolean =>
      family.carries !== undefined && (family.carries.members === undefined ? true : member !== undefined && family.carries.members.includes(member.id));
    const wrong = rows.filter((row) => (row.traits.layer === "ground") !== carried(row) || (row.traits.carry === "frame") !== carried(row));
    assert.deepEqual(
      wrong.map((row) => `${row.name}: layer ${row.traits.layer}, carry ${row.traits.carry ?? "unset"}, carries ${row.family.carries?.slot ?? "unset"}`),
      [],
    );
  });

  it("a member that lists escapes is owned by the speaker, and one owned by the speaker in a family of the view lists them", () => {
    const wrong = rows.filter(({ family, member, traits }) => {
      if (!member) return false;
      const lists = (member.escapes?.length ?? 0) > 0;
      return (lists && traits.owner !== "speaker") || (traits.owner === "speaker" && family.traits.owner === "view" && !lists);
    });
    assert.deepEqual(
      wrong.map((row) => `${row.name}: owner ${row.traits.owner}, escapes ${row.member?.escapes?.join(", ") ?? "unset"}`),
      [],
    );
  });
});
