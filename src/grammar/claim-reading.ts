// A claim in plain English, written from the claim alone (grammar-tables.md#claims-reading), so that whoever compares it
// with its sentence reads what the build tries and not what its author meant. A limit is read from its slot, beside the
// words of the sentence it quotes. With a run (`tryClaim`), the reading names the words left out by each rule and gives
// an example of each, and how many were tried.
import { assertNever } from "../assert.js";
import { groupOf, isGroupPick, limitSlot, placeOf } from "./claim-words.js";
import { filled, framesOf, isTried, picksOf, spelledFrame, type ClaimRun, type LeftOut, type TriedClaim } from "./claims.js";
import { roleSpellings, slotString } from "./render.js";
import type { Slot } from "./types.js";
import type { Claim, Fill, GroupPick, Limit, WordPick } from "./claim-types.js";

/** Where a pick's words stand, for a group whose words may stand in several places. */
function placeText(pick: GroupPick): string {
  if (groupOf(pick).places.length === 1) return "";
  const place = placeOf(pick);
  if (place === "bare") return "";
  if (place === "hosted") return " as a `bl-` word";
  if (place === "beforeNoun") return " as a `gl-` word";
  return ` under \`/${roleSpellings([place])[0]}/\``;
}

/** A limit, by its slot, with the words of the sentence it stands for. */
const limitText = (limit: Limit): string => {
  const slot = slotString(limitSlot(limit) as Slot);
  return limit.said === undefined ? `the forms the sentence names (${slot})` : `"${limit.said}" (${slot})`;
};

/** The words of a pick: every one of a group, or the one word its slot picks out. */
function pickText(pick: WordPick): string {
  if (!isGroupPick(pick)) return `the one word ${slotString(pick as Slot)}`;
  return `every ${groupOf(pick).phrases[0]}${placeText(pick)}${pick.only?.length ? `, limited to ${pick.only.map(limitText).join(" and ")}` : ""}`;
}

const fillText = (fill: Fill): string => picksOf(fill).map(pickText).join(" followed by ");

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const list = (items: readonly string[]): string => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

/** The comma that closes a limit before the verb. */
const limited = (claim: TriedClaim): string => ((claim.fill.flatMap(picksOf).at(-1) as GroupPick).only?.length ? "," : "");

/** Why the parser refuses a claim's texts: by a rule, or for the fault of one word of the frame, which a run finds. */
function refusedText({ by }: Extract<TriedClaim, { refused: string }>, fault: string | undefined): string {
  if (by !== "noWord" && by !== "notInDictionary") return `by \`${by}\``;
  const word = fault === undefined ? "one word of it" : `\`${fault}\``;
  return `since ${by === "noWord" ? `${word} is no word` : `the dictionary lacks ${word}`}${fault?.includes("…") ? ", whichever of these stands in the gap" : ""}`;
}

/** What a claim with `widen` counts on beside what is said. */
const WIDENED = "The solver is asked with its `widen` switch on: a compound, or a root with a numeric prefix that keeps the kind, also counts as the kind its last root names.";

/** What a claim says of the words it tries. */
function saysText(claim: TriedClaim, run?: ClaimRun): string {
  const words = list(claim.fill.map(fillText));
  const verb = claim.fill.length > 1 ? "work" : "works";
  if ("works" in claim) return `${capital(words)}${limited(claim)} ${verb} in \`${claim.works}\``;
  if ("refused" in claim) return `The parser refuses \`${claim.refused}\` with ${words}, ${refusedText(claim, run?.fault)}`;
  if ("worksIn" in claim) return `What works in \`${claim.worksIn}\` works in \`${claim.soWorksIn}\` too, for ${words}`;
  if ("follows" in claim) return `Whoever says \`${claim.given}\` says that \`${claim.follows}\`, with ${words}`;
  if ("notFollows" in claim) return `Whoever says \`${claim.given}\` ${claim.answer === "no" ? "rules out that" : "leaves open whether"} \`${claim.notFollows}\`, which does follow from \`${claim.yesFrom}\`, with ${words}`;
  return assertNever(claim);
}

/** {@link saysText} with each gap that names an ending as a page writes it (`…-r`), and what it stands for. */
function spelledText(claim: TriedClaim, run?: ClaimRun): string {
  const says = spelledFrame(saysText(claim, run));
  const gaps = [...new Set(says.match(/…-[a-z]+/g))];
  return `${says}${gaps.map((gap) => `, where \`${gap}\` is the same word on \`${gap.slice(1)}\``).join("")}.`;
}

/** A word of a fill as its frame shows it, with the letter the frame writes before the gap (`xahol` in `x\u2026 zalazun vezuyol.`). */
function shownWord(claim: TriedClaim, fill: string): string {
  const gap = framesOf(claim).flatMap((frame) => frame.split(/\s+/)).find((word) => word.includes("\u2026"))!;
  return `\`${filled(gap, fill).replace(/[.?!,]+$/, "")}\``;
}

/** The words each rule or reason leaves out, with the first of them; the rules alone when there is no run. */
function leftText(claim: TriedClaim, by: readonly string[] | undefined, left: Record<string, LeftOut> | undefined, say: (by: string) => string): string[] {
  return (by ?? []).map((id) => {
    const words = left?.[id]?.words[0];
    return `words ${say(id)}${words === undefined ? "" : `, such as ${shownWord(claim, words)}`}`;
  });
}

/** A claim in plain English; with a run, the words left out have examples, and the words tried are counted. */
export function claimReading(claim: Claim, run?: ClaimRun): string {
  if (!isTried(claim)) return `Not tried: ${claim.untestable}`;
  const left = [
    ...leftText(claim, "worksIn" in claim ? claim.firstLeavesOut : [], run?.first, (id) => `that \`${id}\` refuses in the first sentence`),
    ...leftText(claim, claim.leftOut, run?.leftOut, (id) => `that \`${id}\` refuses${"worksIn" in claim ? " in the second sentence" : ""}`),
    ...leftText(claim, "given" in claim ? claim.unanswered?.map(({ why }) => why) : [], run?.unanswered, (why) => `the solver can't answer for (${why})`),
  ];
  return [
    spelledText(claim, run),
    ...("given" in claim && claim.widen ? [WIDENED] : []),
    ...(left.length ? [`Left out: ${left.join("; ")}.`] : []),
    ...(run ? [`${run.tried} tried, such as ${run.words.slice(0, 3).map((words) => shownWord(claim, words)).join(", ")}.`] : []),
    ...(claim.pending === undefined ? [] : [`False today, and waits for the user: ${claim.pending}`]),
  ].join(" ");
}
