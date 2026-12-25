/**
 * Row 95, soft `zayam` (collectives.md#addressing-several-people: "soft `zayam` hedges whether you really share the
 * act"): the act is claimed of the speaker, and that the listener shares it is left open. The claim is written with the
 * speaker's own term in the place of *we*, and `may(T)` stands beside it, `T` the claim with *we* as `zayan` writes it.
 * So *do I walk?* is *yes* after `zayam vowurol.`, and *do we walk?* is *unknown*.
 *
 * The row reads a claim with no other frame than MAY on it, a clause of an *and* sentence too. Beside any other frame,
 * under a say word or a holder, and in a sentence that is a term (after `darl`, in an *or* sentence), the hedge has no
 * row, and the reading is left (`NoRow`, `Translator.term`).
 * In a question the listener is asked about both of you, so the asked sentence reads the word as `zayan`, and it is
 * denied where the act is denied of the speaker alone ({@link askedWe}).
 */
import { bareFrames, claimTerms, replaceTerm } from "./translate-helpers.js";
import { saidTerm } from "./translate-speech-acts.js";
import type { Ctx, Frames, Why } from "./translate-types.js";
import type { Head, Translator } from "./translate.js";
import type { Claim, Reading, Term } from "./types.js";

type We = Term & { kind: "we" };

export const SOFT_WE_WHY: Why = { construction: "word:softWe", key: "word:softWe", reason: "noRow" };

/** *I*, as a soft *we* says it. */
const meOf = (we: We): Term => ({ kind: "speaker", word: we.word });

export const isSoft = (t: Term): t is We => t.kind === "we" && t.values?.["hedge"] === "share";

/** Whether the reading holds a soft *we* the row reads; its text is set in `ctx.subst`, or why there is no row. */
export function softWeOf(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): We | Why | undefined {
  const we = claimTerms(claim).find(isSoft);
  if (!we) return undefined;
  const said = tr.people.get(we) ?? reading.id;
  if (reading.id === tr.options.asked) {
    ctx.subst.set(we, { text: tr.turnPerson(we, "we", said) });
    return undefined;
  }
  const { may: _may, ...others } = frames;
  if (!bareFrames(others, ctx)) return SOFT_WE_WHY;
  ctx.subst.set(we, { text: tr.turnPerson(meOf(we), "speaker", said) });
  return we;
}

/** An asked soft *we*: we do not both do it where I do not, `holds(neg(T)) :- holds(neg(T[I]))`, beside the question whatever it asks. */
export function askedWe(tr: Translator, reading: Reading, claim: Claim, heads: readonly Head[], ctx: Ctx): void {
  const we = claimTerms(claim).find(isSoft);
  if (!we || reading.id !== tr.options.asked || ctx.wrap) return;
  const me = meOf(we);
  const mine: Ctx = { ...ctx, asserted: false, subst: new Map([...ctx.subst, [we, { text: tr.turnPerson(me, "speaker", tr.people.get(we) ?? reading.id), term: me }]]) };
  for (const h of heads) {
    const denied = `neg(${tr.claim(h.claim, mine)})`;
    tr.witness(ctx, `neg(${h.text})`, "holds", [{ atom: `holds(${denied})`, premise: denied }]);
  }
}

/** Row 95's rule for each head, and each head's claim with the speaker in the place of *we*, as its term is written. */
export function softWeRows(tr: Translator, reading: Reading, we: We, heads: Head[], ctx: Ctx): void {
  const said = tr.people.get(we) ?? reading;
  const both: Ctx = { ...ctx, asserted: false, subst: new Map([...ctx.subst, [we, { text: tr.we(said) }]]) };
  for (const h of heads) {
    const T = saidTerm({ text: tr.claim(h.claim, both), sign: h.sign });
    tr.fromRow({ ...ctx, choice: false, gate: undefined }, 95, { values: { T } });
    h.claim = replaceTerm(h.claim, we, meOf(we));
  }
}
