/**
 * Rows 64 and 74 (stand-in-roles.md#speech-act-verbs): the sentence after a speech-act verb, and the speaker's own act.
 *
 * Row 64, the sentence's own term ({@link sentenceTerm}): a sentence that is another sentence's term, after a
 * speech-act verb or as a stand-in's dependent, is written `cl(T)`, and `T` is the sentence's own term, not its
 * claim alone:
 * - a plain clause is its claim, as row 1 writes it;
 * - a clause with a denial on its verb (`zazozon varn zalazun vehohel vul.`) is `neg(T)` over the claim without the
 *   denial, as row 2 writes it;
 * - a joined sentence (`zazozon varn zalazun vehohel xal zahelan veruvol.`) is the group term row 62 gives a list of
 *   clauses, `grp(Id, K)` (translate-links.ts `sentenceGroup`);
 * - a standalone stance join on it (`zuwen varn zalazun thul vehohel.`) says how to take the claim and leaves it
 *   untouched (verb-and-stance-joins.md#standalone-stance-joins): it is used, and `T` is the same without it.
 *
 * Row 74, the speaker's own act: a speech-act verb lets you make the act or report it, and with yourself as its `/z/`
 * you make it.
 * - `zuwen varn zalazun vehohel.` (*I state that Alazun sits*) and `zuwen vaorn …` (*I confirm …*) claim the sentence
 *   after the verb, as row 1 writes it, beside the verb's own term (row 64).
 * - `zuwen vuorn zalazun vehohel.` (*I deny that Alazun sits*) claims the sentence's denial, `neg(T)` as row 2 writes
 *   it, so it clashes with a claim of the sentence.
 * - The sentence is claimed by its own term: a denied sentence as its denial (`zuwen varn zalazun vehohel vul.`:
 *   `neg(ehohe(z(alazu)))`; with `vuorn`, the claim itself), and a joined one as its group, whose rules give each
 *   clause.
 * The other six verbs (an instruction, a question, a request, a suggestion, a rule, a ban) claim nothing of their
 * sentence, and neither does any verb with another `/z/` or with none: those report an act, and row 64 writes them.
 * The row reads a plain statement only: a question, a denied verb, and a frame, wrap or channel on the clause stay
 * row 64's. So does a sentence after the verb with a frame other than a standalone stance join, with a list other
 * than its verb's denial and the join between its clauses, or with a word that leaves it unclaimed (`hogugem`, `hunom`).
 */
import { isMemberJob, memberText } from "../forms/set-jobs.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { verbContent } from "./match.js";
import { pool } from "./translate-conditions.js";
import { claimTerms, isEmptyClaim, termFrames } from "./translate-helpers.js";
import { joinedSentence, sentenceGroup, verbDenial } from "./translate-links.js";
import { clauseAbility } from "./translate-ability.js";
import { type Ctx, type Why, wrapText } from "./translate-types.js";
import { marginRows } from "./translate-margin.js";
import { deniedMemberRows, memberRows } from "./translate-members.js";
import type { Translator } from "./translate.js";
import type { Series } from "../parse/types.js";
import type { Claim, Frame, Reading } from "./types.js";
import { possibly, unclaimed, wholeDetails } from "./value.js";

/**
 * A sentence with no row, met where no caller can leave its reading (inside a term): `Translator.reading` catches it
 * and leaves the reading it was writing, with `why`.
 */
export class NoRow extends Error {
  constructor(readonly why: Why) {
    super(`no row: ${why.construction}`);
  }
}

/** R1-9: a standalone stance join (`thul` with no stance word before it), which leaves the claim untouched. */
export const standaloneJoin = (f: Frame): boolean => isMemberJob("parser.JOIN_SERIES", /^joinSeries:(\w+):standalone$/.exec(f.key)?.[1]);

/**
 * A sentence's own term: `text` without its denial, `sign` below 0 when the sentence is denied, and `claim` the
 * claim `text` stands for (a group has none: its slot fits only its own term).
 */
export type SentenceTerm = { text: string; sign: 1 | -1; claim?: Claim };

/** The term as the sentence says it, and as its denial does. */
export const saidTerm = (t: SentenceTerm, sign: 1 | -1 = 1): string => (t.sign * sign < 0 ? `neg(${t.text})` : t.text);

/** A sentence's term as a stand-in's content (stand-in-vowels.md#stand-in): `cl(T)` a statement, and `cl(V, T)` another kind, `V` the stand-in's vowel (`o`, `e`, `u`). */
export const contentText = (text: string, { content }: { content?: Series }): string => `cl(${content ? `${memberText("parser.JOIN_SERIES", content)},` : ""}${text})`;

/**
 * Row 64: the own term of `content`, a sentence that is a term of the reading `ctx` writes (the head comment lists
 * its shapes). A joined sentence that is no group has no row: {@link NoRow}, `noRow clauseJoin`. `place`: the role of a
 * stand-in that points back at `content`, which is no part of the reading, so its group is keyed as the group of a
 * sentence said in that role is.
 */
export function sentenceTerm(tr: Translator, content: Reading, ctx: Ctx, place?: string): SentenceTerm {
  const at: Ctx = { ...ctx, reading: content, asserted: false };
  tr.use(...content.frames.filter(standaloneJoin));
  if (content.claim.clauses) {
    const text = sentenceGroup(tr, content, at, place);
    if (text === undefined) throw new NoRow({ construction: "clauseJoin", reason: "noRow" });
    return { text, sign: 1 };
  }
  // Row 61: what the sentence says can be, it doesn't say is, so its term is `able(V, T)`.
  const able = clauseAbility(tr, content);
  if (able && "reason" in able) throw new NoRow(able);
  const denial = verbDenial(content.claim, ctx.subst);
  if (!denial) return { text: wrapText(able, tr.claim(content.claim, at)), sign: 1, claim: content.claim };
  tr.use(denial, ...(denial.frames ?? []));
  const item = tr.substituted(content.claim, denial, denial.members[0]!, at);
  return { ...item, text: wrapText(able, item.text), sign: -1 };
}

/** The speaker's own act: the sentence after the verb, and whether the act claims it (`1`) or its denial (`-1`). */
export type OwnAct = { content: Reading; sign: 1 | -1 };

/** What a verb claims of its sentence when the speaker is its `/z/`, by its series vowels: `varn`, `vaorn`, `vuorn`. */
const OWN_ACTS: Readonly<Record<string, 1 | -1>> = { [SERIES.and]: 1, [SERIES.inOrder]: 1, [SERIES.rankLess]: -1 };

/**
 * Row 74: the reading's own act, when it is a plain statement (`plain`: no frame, wrap, channel or MAY choice on it)
 * whose `/z/` is the speaker alone and whose verb is `varn`, `vaorn` or `vuorn` with a sentence after it that
 * {@link sentenceTerm} writes with nothing left: no frame but a first mention's and a standalone stance join, and no
 * list but its verb's denial or the join between its clauses. Undefined for any other reading, which row 64 writes
 * alone.
 */
export function ownActOf(tr: Translator, reading: Reading, plain: boolean): OwnAct | undefined {
  if (!plain || tr.options.question === reading.id || reading.stanceLists?.length) return undefined;
  const z = reading.claim.roles.subject;
  if (z?.kind !== "speaker" || z.values?.["plural"] || z.details?.length || z.frames?.length) return undefined;
  const content = verbContent(reading.claim)?.content?.[0];
  const link = content && reading.links.find((l) => l.kind === "standIn" && l.to === content.id);
  const series = link?.values?.["ending"] === ENDING.standInNamed ? link.values["series"] : undefined;
  const sign = series === undefined ? undefined : OWN_ACTS[series];
  if (!content || !sign) return undefined;
  if (content.frames.some((f) => f.key !== "slot:newMember" && !standaloneJoin(f)) || content.stanceLists?.length) return undefined;
  if (content.claim.clauses) return joinedSentence(tr, content) ? { content, sign } : undefined;
  if (tr.unrowed(content) || isEmptyClaim(content.claim)) return undefined;
  // *I state that Alazun may be sitting* (`hogugem`, `hunom`) does not state that he sits.
  if (wholeDetails(content.claim).some((d) => possibly(d) || unclaimed(d))) return undefined;
  const denial = verbDenial(content.claim);
  if (claimTerms(content.claim).some((t) => (t.kind === "list" && t !== denial) || (t !== denial && termFrames(t).length))) return undefined;
  return { content, sign };
}

/**
 * Row 74's rule: the sentence the act claims, or its denial, by the sentence's own term ({@link sentenceTerm}) as the
 * verb's content is written, and pooled for `fits`. A denied sentence that the act denies is claimed as it stands
 * without its denial.
 */
export function ownActRow(tr: Translator, act: OwnAct, ctx: Ctx): void {
  const own = sentenceTerm(tr, act.content, ctx);
  const sign = own.sign === act.sign ? 1 : -1;
  tr.fromRow(ctx, 74, { when: sign > 0 ? "claim" : "deny", values: { T: own.text } });
  if (own.claim) pool(tr, act.content, own.text, own.claim, sign);
  // *Say* over a denied clause claims the denial; *deny* over a plain one denies the sentence as a whole, and no part of it.
  const denial = own.sign < 0 ? verbDenial(act.content.claim) : undefined;
  if (own.claim && sign < 0 && denial) deniedMemberRows(tr, act.content, { text: own.text, claim: own.claim, sign: -1 }, [denial], { ...ctx, reading: act.content, asserted: false });
  if (!own.claim || sign < 0) return;
  memberRows(tr, act.content, own.text, own.claim, ctx);
  marginRows(tr, act.content, own.text, own.claim, { ...ctx, reading: act.content, asserted: false });
}
