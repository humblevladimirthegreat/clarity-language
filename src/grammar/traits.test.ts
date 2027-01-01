// The scope traits (traits.ts): the profile fields, `carries` and `inShortReply` they derive equal the fields the rows
// wrote by hand, family for family, and the channel's derived cases equal its written ones; each derivation rule has a
// fixture, a real family row with one trait changed; each override is one the rule does not give; and the field still
// written (a member's `escapes`) agrees with the traits.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "./index.js";
import { carriesOf, claimsApart, deriveFamilyRow, effectiveTraits, groundCases, shortReplyOf, shortReplyOfLayer, type Traits } from "./traits.js";
import type { FamilyRow, MemberRow } from "./solver-types.js";
import { ab } from "../ageben-marks.js";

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
        "stance commutes evidentiality.md#hand-depth",
        "attitude commutes evidentiality.md#evidence-clause",
        "mirative commutes evidentiality.md#evidence-clause",
        "sake commutes evidentiality.md#evidence-clause",
        "hinge over evidentiality.md#evidence-clause usually-vs-must.md#how-things-work word-reach.md#boxes",
      ],
    );
  });

  it("derives the seat from reach, the order from order, and asks from layer ground", () => {
    assert.equal(fieldsLine(withTraits("say", { reach: "sentence" })), "say: edge text");
    assert.equal(fieldsLine(withTraits("call", { order: "text" })), "call: edge text");
    assert.equal(fieldsLine(withTraits(ab("bar"), { order: "none" })), "bar: body text");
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

  it("puts a claim member of a remark family under the act word, with its cite", () => {
    const sake = familyRow("sake");
    const prescription = sake.members!.find((m) => m.id === "prescription")!;
    assert.deepEqual(sake.members!.filter((m) => claimsApart(sake, m)), [prescription]);
    assert.equal(claimsApart({ ...sake, traits: { ...sake.traits, layer: "claim" } }, prescription), false);
    const { layerCite: _cite, ...uncited } = prescription;
    assert.throws(() => deriveFamilyRow({ ...sake, members: [uncited] }, ALL_FAMILIES), /family sake member prescription: layer claim in a family of remarks puts it under the act word, so the row states `layerCite`/);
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

/** A family's derived carry and short-reply fields as one line. */
function carryLine(row: FamilyRow): string {
  const d = deriveFamilyRow(row, ALL_FAMILIES);
  const carries = d.carries && `carries ${[d.carries.slot, ...(d.carries.members ?? [])].join(" ")} ${d.carries.cite.anchor}`;
  return [`${d.family}: ${d.inShortReply}`, ...(carries ? [carries] : [])].join(", ");
}

describe("scope traits derive carries and inShortReply", () => {
  it("gives every family the fields its row wrote by hand", () => {
    assert.deepEqual(ALL_FAMILIES.map(carryLine).sort(), [
      "ability: carried",
      "attitude: dropped",
      "bar: dropped",
      "binder: carried",
      "call: dropped",
      "contrary: carried",
      "force: dropped",
      "hinge: dropped",
      "holder: dropped, carries carriedFrame holder.md#naming-a-holder",
      "intention: carried",
      "mirative: dropped",
      "notional: dropped, carries supposition notional.md#notional-as-if-framing",
      "occasion: carried",
      "phase: carried",
      "polarity: carried",
      "quote: carried",
      "residue: carried",
      "sake: carried",
      "say: carried",
      "stance: dropped, carries carriedFrame channel dated-channel.md#counting-from-now",
      "unknown: carried",
    ]);
  });

  it("carries a layer ground with carry frame in carriedFrame, on the family or its members, with its cite", () => {
    assert.equal(carryLine(withTraits("holder", { carry: "thread" })), "holder: dropped");
    assert.equal(carryLine(withTraits("holder", { layer: "claim" })), "holder: carried");
    const { carryCite: _cite, ...uncited } = familyRow("holder");
    assert.throws(() => carriesOf(uncited), /family holder: layer ground with carry frame derives carries, so the row states `carryCite`/);
    // NOTIONAL's traits are the holder's: its override names the supposition.
    const { carrySlot: _slot, ...plain } = familyRow("notional");
    assert.throws(() => carriesOf(plain), /family notional: .* states `carryCite`/);
  });

  it("drops a frame from a short reply unless its layer is claim, and keeps each override the rule does not give", () => {
    assert.deepEqual(
      (["act", "remark", "ground", "claim"] as const).map(shortReplyOfLayer),
      ["dropped", "dropped", "dropped", "carried"],
    );
    const overridden = ALL_FAMILIES.filter((f) => f.shortReply).map((f) => `${f.family} ${f.traits.layer} ${shortReplyOf(f)}`);
    assert.deepEqual(overridden.sort(), ["bar claim dropped", "contrary remark carried", "hinge claim dropped", "sake remark carried", "stance claim dropped"]);
    const redundant = ALL_FAMILIES.filter((f) => f.shortReply && f.shortReply.value === shortReplyOfLayer(f.traits.layer)).map((f) => f.family);
    assert.deepEqual(redundant, []);
  });
});

/** Every row with its effective traits: each family, and each member with its family's traits under its own. */
type Row = { name: string; family: FamilyRow; member?: MemberRow; traits: Partial<Traits> };
const rows: Row[] = ALL_FAMILIES.flatMap((family): Row[] => [
  { name: family.family, family, traits: effectiveTraits(family) },
  ...(family.members ?? []).map((member) => ({ name: `${family.family}.${member.id}`, family, member, traits: effectiveTraits(family, member) })),
]);

describe("the field still written agrees with the traits", () => {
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
