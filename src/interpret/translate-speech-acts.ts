/**
 * Row 74, the speaker's own speech act (stand-in-roles.md#speech-act-verbs): a speech-act verb lets you make the act
 * or report it, and with yourself as its `/z/` you make it.
 * - `zuwen varn zalazun vehohel.` (*I state that Alazun sits*) and `zuwen vaorn …` (*I confirm …*) claim the sentence
 *   after the verb, as row 1 writes it, beside the verb's own term (row 64).
 * - `zuwen vuorn zalazun vehohel.` (*I deny that Alazun sits*) claims the sentence's denial, `neg(T)` as row 2 writes
 *   it, so it clashes with a claim of the sentence.
 * The other six verbs (an instruction, a question, a request, a suggestion, a rule, a ban) claim nothing of their
 * sentence, and neither does any verb with another `/z/` or with none: those report an act, and row 64 writes them.
 * The row reads a plain statement only: a question, a denied verb, and a frame, wrap or channel on the clause stay
 * row 64's. So does a sentence after the verb that is not a plain clause (a frame, a denial or a list of its own).
 */
import { verbContent } from "./match.js";
import { pool } from "./translate-conditions.js";
import { claimTerms, isEmptyClaim, termFrames } from "./translate-helpers.js";
import type { Ctx } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Reading } from "./types.js";

/** The speaker's own act: the sentence after the verb, and whether the act claims it (`1`) or its denial (`-1`). */
export type OwnAct = { content: Reading; sign: 1 | -1 };

/** What a verb claims of its sentence when the speaker is its `/z/`, by its series vowels: `varn`, `vaorn`, `vuorn`. */
const OWN_ACTS: Readonly<Record<string, 1 | -1>> = { a: 1, ao: 1, uo: -1 };

/**
 * Row 74: the reading's own act, when it is a plain statement (`plain`: no frame, wrap, channel or MAY choice on it)
 * whose `/z/` is the speaker alone and whose verb is `varn`, `vaorn` or `vuorn` with a plain clause after it;
 * undefined for any other reading, which row 64 writes alone.
 */
export function ownActOf(tr: Translator, reading: Reading, plain: boolean): OwnAct | undefined {
  if (!plain || tr.options.question === reading.id || reading.stanceLists?.length) return undefined;
  const z = reading.claim.roles.z;
  if (z?.kind !== "speaker" || z.values?.["plural"] || z.details?.length || z.frames?.length) return undefined;
  const content = verbContent(reading.claim)?.content?.[0];
  const link = content && reading.links.find((l) => l.kind === "standIn" && l.to === content.id);
  const series = link?.values?.["ending"] === "rn" ? link.values["series"] : undefined;
  const sign = series === undefined ? undefined : OWN_ACTS[series];
  if (!content || !sign) return undefined;
  if (content.frames.some((f) => f.key !== "slot:newMember") || content.stanceLists?.length || tr.unrowed(content) || isEmptyClaim(content.claim)) return undefined;
  if (claimTerms(content.claim).some((t) => t.kind === "list" || termFrames(t).length)) return undefined;
  return { content, sign };
}

/** Row 74's rule: the sentence the act claims, or its denial, written as the verb's content is and pooled for `fits`. */
export function ownActRow(tr: Translator, act: OwnAct, ctx: Ctx): void {
  const text = tr.claim(act.content.claim, { ...ctx, reading: act.content, asserted: false });
  tr.fromRow(ctx, 74, { when: act.sign > 0 ? "claim" : "deny", values: { T: text } });
  pool(tr, act.content, text, act.content.claim, act.sign);
}
