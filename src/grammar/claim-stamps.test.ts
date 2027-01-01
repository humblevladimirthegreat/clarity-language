import assert from "node:assert/strict";
import { test } from "node:test";
import { comparedNow, confirmed, parseStamps, stampState, stampsText } from "./claim-stamps.js";
import type { FiledClaim } from "./claims.js";
import type { Claim, WordGroup } from "./claim-types.js";
import { ab } from "../ageben-marks.js";

const filed = (quote: string, works: Extract<Claim, { works: string }>["works"]): FiledClaim => ({ file: "src/grammar/topic.ts", claim: { cite: { anchor: "topic.md#topic", quote }, works, fill: [{ group: "noun", as: "subject" }] } });
const GROUPS = { noun: { phrases: ["noun"], places: ["subject"], pick: { family: ["content"] } } } satisfies Record<string, WordGroup>;
const CLAIMS = [filed("Any noun goes first.", ab("… vowurol.")), filed("A noun is a word.", ab("zazozon … vowurol."))];
const all = (claims: readonly FiledClaim[], stamps: Parameters<typeof stampState>[1], groups: Record<string, WordGroup> = GROUPS) => stampState(comparedNow(claims, groups), stamps);

test("a changed sentence, a changed claim and a changed group each wait until they are confirmed", () => {
  const now = comparedNow(CLAIMS, GROUPS);
  assert.deepEqual(now.map((c) => c.of), ["group:noun", "topic.md#topic", "topic.md#topic"]);
  const { stamps } = confirmed(now, [], ["topic.md", "group:noun"], "agent", "2026-12-24");
  assert.deepEqual(all(CLAIMS, stamps), { unconfirmed: [], stale: [] });
  assert.deepEqual(parseStamps(stampsText(stamps), "claim-stamps.csv").map((s) => s.hash).sort(), stamps.map((s) => s.hash).sort());
  const waits = (claims: readonly FiledClaim[], groups?: Record<string, WordGroup>) => {
    const { unconfirmed, stale } = all(claims, stamps, groups);
    return [unconfirmed.map((c) => c.says), stale.map((s) => s.says)];
  };
  // The sentence changed, then its claim, then the group: the one changed waits, and its old stamp is stale.
  assert.deepEqual(waits([filed("Any noun goes last.", ab("… vowurol.")), CLAIMS[1]!]), [["Any noun goes last."], ["Any noun goes first."]]);
  assert.deepEqual(waits([filed("Any noun goes first.", ab("… vezuvel.")), CLAIMS[1]!]), [["Any noun goes first."], ["Any noun goes first."]]);
  assert.deepEqual(waits(CLAIMS, { noun: { ...GROUPS.noun, pick: { family: ["number"] } } }), [["noun"], ["noun"]]);
  assert.deepEqual(waits(CLAIMS, { noun: { ...GROUPS.noun, phrases: ["nouns"] } }), [["nouns"], ["noun"]]);
  const changed = comparedNow([filed("Any noun goes last.", ab("… vowurol.")), CLAIMS[1]!], GROUPS);
  const after = confirmed(changed, stamps, ["topic.md#topic"], "user", "2026-12-25");
  assert.deepEqual([after.confirmed.map((c) => c.says), stampState(changed, after.stamps)], [["Any noun goes last."], { unconfirmed: [], stale: [] }]);
  assert.throws(() => confirmed(now, stamps, ["clause.md"], "agent", "2026-12-24"), /no claimed sentence and no word group is of clause\.md/);
});
