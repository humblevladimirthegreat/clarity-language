/**
 * Lists as role terms (joins.md#and-lists-a): the `TERM_REALIZERS` entry for the `list` kind, and the writers a
 * list's members and shared words are written with (lists.ts).
 */
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { hostedStyle, type MemberWriter, type ListStyle, type ListWriters, listGloss } from "./lists.js";
import { termEntry } from "./entries.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { hookWord, type DetailWriters } from "./details.js";
import { Unrealized } from "./gaps.js";
import { sharedNumberLeaf, hNumberLeaf } from "./numbers.js";
import { plainWord, landmarkOf, roleTerm, unit } from "./terms.js";
import { besideHost } from "./rows.js";
import { relationWord } from "./details-likeness.js";
import { sayGloss } from "./frames-say.js";
import type { Ending } from "./words.js";
import { isTimeHinge, timeHingeGloss } from "./details-hinge.js";
import { hingeGloss, isHinge } from "./frames-hinge.js";
import type { HostedWriters } from "./frames.js";
import { frontText, HOSTED, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";
import { extraNounHookLabel } from "../parse/morph-gloss-labels.js";

/**
 * A list's writers (lists.ts): its members by `member`; a SHARED word on its own letter, an `/h/` adverb or a `/ɡ/`
 * word (list-structure.md#a-word-for-the-whole-list); a hooked join's landmark as a `b` term on `bl-`, the letter of a
 * word that completes the one before it (hooked-joins.md#hooked-joins).
 */
export function listWriters(member: MemberWriter, tables: ClassifyTables, style: ListStyle): ListWriters {
  return {
    member,
    tables,
    // A vague amount on a scale (vague-amounts.md: `zol gral`, *more*) is a number word; a factor on the scale word
    // (comparative-arity.md#factor) is an `/h/` number right after it. The difference a scale word hosts is the `bl-`
    // word right after it (comparative-arity.md#amount-scale: `zol gral blragel`, *three more*).
    shared: (detail) => {
      // An extra-noun hook that describes each member (of-relations.md: `zual ul banaham`, *everything from a town*):
      // its hook word and its landmark as a `b-` phrase, as the claim writes an extra noun (details-place.ts).
      if (detail.key === "hookJob:extraNoun" && detail.values["role"] === "distribute") return sharedHook(detail, tables, style);
      if (detail.key === "lexReading:number" && !detail.values["built"]) {
        const { hosted, ...word } = detail;
        if (!hosted || detail.values["scale"] === undefined) return sharedNumberLeaf(detail);
        // The `bl-` word on the side of its scale word that `reading.amountScale` names (`afterHost`).
        return unit(besideHost("reading.amountScale", [sharedNumberLeaf(word)], [landmarkOf(hosted, tables, style)]));
      }
      // A likeness word as the quality a rank join places its members on (`zazozon zalazun zol hewem bladozal`), written
      // as the likeness relation word before a verb is (details-likeness.ts), its model the `bl-` word right after it.
      if (detail.key === "overlay:likeness:adverb") {
        return relationWord(detail, ROLE.adverb, { degree: (d) => plainWord(d, ROLE.nextDescriber, d.values["root"], tables, hostedStyle(style)), landmark: (term) => landmarkOf(term, tables, style) });
      }
      // A say word in that place (`bahelan balazun baol hwubar`) is written from the say frame the reader keeps on it,
      // as the say word that covers a clause is (frames-say.ts).
      if (detail.key === "wordFamily:say") return sharedSay(detail, tables, style);
      // A hinge on the clause after a verb join (dependents.md#time-hinges: `vowurol vul halam blarl`, *not walk after
      // that*; dependents.md#hinges: `vul hahom blarl`) is written as the claim's own hinge is, its condition the `bl-`
      // word right after it: a hosted clause the turn's stand-in word (`style.clause`), its clause after the body.
      if (isTimeHinge(detail)) return timeHingeGloss(detail, [ROLE.adverb], (term) => landmarkOf(term, tables, style), (d) => plainWord(d, ROLE.nextDescriber, d.values["root"], tables, hostedStyle(style)));
      if (detail.frames?.some((frame) => frame.family === "hinge")) return sharedHinge(detail, tables, style);
      const factors = (detail.details ?? []).filter((d) => d.kind === "amount" && d.key === "lexReading:number");
      const word = factors.length ? { ...detail, details: detail.details!.filter((d) => !factors.includes(d)) } : detail;
      return [plainWord(word, detail.key === "unit:adverb" ? ROLE.adverb : ROLE.adjective, detail.values["root"], tables, hostedStyle(style)), ...factors.map(hNumberLeaf)].join(" | ");
    },
    landmark: (term) => landmarkOf(term, tables, style),
  };
}

/**
 * A SHARED extra-noun hook (`ul banaham` after `zual`): `[from | bl-town]`, the landmark on the ending its new-member
 * frame records (`style.hostedEndings`). A hook on -n, the second of *from X to Y*, or one on the left of anything but a
 * landmark list (`el blodozel blogozel bal el blohahal`) has no rule here.
 */
function sharedHook(detail: MeaningDetail, tables: ClassifyTables, style: ListStyle): string {
  const hosted = detail.hosted;
  if (!hosted) throw noRule("a shared extra-noun hook with no landmark");
  const { onLeft, fromTo, ending } = detail.values;
  if ((onLeft && !style.landmark) || fromTo || ending === ENDING.named) throw noRule("a shared extra-noun hook on the left, on -n, or in a from-to pair");
  const writers: DetailWriters = {
    phrase: (term, part, own) => {
      if (part !== ROLE.extraNoun) throw noRule(`a shared hook hosting a /${frontText(part)}/ phrase`);
      return roleTerm(term, part, own, tables, style);
    },
    degree: (degree) => plainWord(degree, ROLE.nextDescriber, degree.values["root"], tables, hostedStyle(style)),
    endingOf: (term) => style.hostedEndings?.get(term),
  };
  return unit([hookWord(detail, extraNounHookLabel, writers), landmarkOf(hosted, tables, style, style.hostedEndings?.get(hosted))]);
}

/**
 * A SHARED say word (permission-consent.md#say-words): its one `say` frame, written by `sayGloss`. A say word with
 * anything else on it has no rule here.
 */
function sharedSay(detail: MeaningDetail, tables: ClassifyTables, style: ListStyle): string {
  const frames = detail.frames ?? [];
  if (frames.length !== 1 || frames[0]!.family !== "say" || detail.hosted || detail.details?.length || detail.content) {
    throw noRule("a shared say word with parts of its own");
  }
  return sayGloss(frames[0]!, tables, hostedStyle(style));
}

/**
 * A SHARED hinge word (dependents.md#hinges: `vul hahom blarl`): its one hinge frame, written by `hingeGloss`, its
 * condition a `bl-` landmark the list's style writes (a hosted clause as the turn's stand-in word). A frame word that is
 * no hinge, or with anything else on it, has no rule here.
 */
function sharedHinge(detail: MeaningDetail, tables: ClassifyTables, style: ListStyle): string {
  const frames = detail.frames ?? [];
  if (frames.length !== 1 || frames[0]!.key !== detail.key || !isHinge(frames[0]!) || detail.hosted || detail.details?.length || detail.content) {
    throw noRule(`a shared ${detail.key} that is not a lone hinge`);
  }
  const landmark = (term: MeaningTerm, letter: LeafFront): string => {
    if (letter !== HOSTED) throw noRule(`a shared hinge's condition on /${frontText(letter)}/`);
    return landmarkOf(term, tables, style);
  };
  const writers: HostedWriters = { clause: landmark, cite: landmark, opaque: landmark, style: hostedStyle(style) };
  return hingeGloss(frames[0]!, tables, writers);
}

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** A list term: each member under the list's letter, then its join (lists.ts). */
function listRoleWord(term: Extract<MeaningTerm, { kind: "list" }>, pos: ClaimRole, ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  return listGloss(term, pos, ending, listWriters((m, own) => roleTerm(m, pos, own, tables, style), tables, style), style);
}

export const LIST_TERMS = termEntry(["list"], listRoleWord);
