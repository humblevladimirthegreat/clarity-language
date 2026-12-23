/**
 * Stand-in words for the realizer (hooks.md#extra-noun, dependents.md#dependent-clauses): a clause an extra noun or a
 * hinge hosts is its stand-in word on `/b/`, which ends the body, and the clause after the body (the `standInClause` position,
 * body-order.ts); reading them ties the two again.
 */
import { built, frontParts } from "../forms/built.js";
import { Unrealized, skip } from "./gaps.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { MeaningLink, MeaningTerm, MeaningReading } from "./meaning.js";
import type { ClassifyTables } from "../parse/classify.js";
import { closedGloss } from "../parse/gloss-inverse.js";
import { preferOf } from "./rows.js";
import { viewEnding, viewSeries, hostedUnit } from "./words.js";
import { adjectives } from "./terms.js";
import { standInLeaf } from "./terms-stand-in.js";
import { frontLeaf, frontPattern, HOSTED, type LeafFront } from "../forms/leaf-front.js";

/**
 * The leaf gloss (`v-confirm`) of the speech-act verb with a view's `series` and `ending` (`vaorn`,
 * stand-in-roles.md#speech-act-verbs), from the gloss index's closed forms, as act words' are (acts.ts); undefined on
 * any other ending.
 */
export function speechActGloss(series: string, ending: string, tables: ClassifyTables): string | undefined {
  return ending === ENDING.standInNamed ? closedGloss(built(frontParts(ROLE.verb), viewSeries(series), viewEnding(ending)), tables) : undefined;
}

/** The stand-in words a body writes: each one's word, the clause it hosts, and the checks on them. */
export type StandInWords = {
  /** The clause after the body (the `standInClause` position). */
  trailing: string[];
  /**
   * The stand-in word for a clause hosted on `/b/`, its clause kept for after the body, or a point-back's word in a role;
   * undefined for any other phrase.
   */
  phrase: (term: MeaningTerm, part: LeafFront) => string | undefined;
  /** The stand-in word on `letter` (the extra noun, or `HOSTED` for a hinge's condition) for a hosted clause, its clause kept for after the body. */
  clause: (term: Extract<MeaningTerm, { kind: "clause" }>, letter: LeafFront) => string;
  /**
   * Whether a role term is a clause with a stand-in word: if so, its word on the role's letter and the clause both go
   * after the body (the `standInClause` position), and the role is written nowhere else. A stand-in for the next sentence
   * goes there alone, since the period comes right after it.
   */
  role: (term: MeaningTerm, letter: LeafFront) => boolean;
  /**
   * A verb that takes the following sentence as its content (stand-in-roles.md#speech-act-verbs: `vaorn`, *confirm
   * that*): its leaf, by its link's vowels and ending, with the clause kept for right after it; undefined for any
   * other verb.
   */
  verb: (term: MeaningTerm, tables: ClassifyTables) => string | undefined;
  /** Files each stand-in link whose clause no hook wrote as a gap. */
  skipUnwritten: () => void;
  /** Throws unless the stand-in word ends the words before its clause. */
  check: (body: readonly string[]) => void;
};

/**
 * The stand-in words (hooks.md#extra-noun, dependents.md#dependent-clauses): a clause an extra noun or a hinge hosts
 * is its stand-in word on `/b/` (`ul barl`, `thahul blarl`), and the clause, written by `write`, last, after the body. A
 * clause in a role (stand-in-roles.md#stand-in-words: `balazun darl zalazun vehohel`, `gamahum zarl …`) is its stand-in
 * word on the role's letter, which ends the body, right before the clause.
 */
export function standInWords(view: MeaningReading, write: (reading: MeaningReading) => string, tables: ClassifyTables): StandInWords {
  // A stand-in right before a period points to the next sentence (sentence-linkers.md#past-a-period), which is realized
  // on its own: the bare word before the period ties the two again, so that link writes no clause.
  const tied = view.links.filter((link) => link.kind === "standIn" && link.to !== undefined && link.values?.["gloss"]);
  const inside = (link: MeaningLink): boolean => link.to!.startsWith(`${view.id}/`);
  const links = tied.filter(inside);
  const rests = tied.filter((link) => !inside(link));
  // A point-back with no earlier clause to tie to (`zazozon vaorn darth.` alone) is still its word; reading it ties none.
  const backs = view.links.filter((link) => link.kind === "standInBack" && link.values?.["gloss"]);
  const trailing: string[] = [];
  const written = new Set<string>();
  let word = "";
  // A role's stand-in word is written in the `standInClause` position, right before its clause, so it ends the body.
  let own = false;
  const clause = (term: Extract<MeaningTerm, { kind: "clause" }>, letter: LeafFront): string => {
    const link = links.find((one) => one.to === term.reading.id);
    if (!link) throw new Unrealized("noRule", "a hosted clause with no stand-in word");
    if (written.size) throw new Unrealized("noRule", "two stand-in clauses");
    written.add(link.to!);
    trailing.push(write(term.reading));
    // The open stand-in's `/ɡ/` word (stand-in-vowels.md#stand-in: `darm gohevem`) is its link's detail, written
    // beside it as its adjective, on the side its row names (`overlay.unpicked.adjective`'s `preferSlot`: right after it).
    const marks = (link.details ?? []).map((detail) => {
      if (detail.kind !== "unpicked" || !detail.values?.["gloss"]) throw new Unrealized("noRule", `a stand-in word's ${detail.kind} detail`);
      return frontLeaf(ROLE.adjective, detail.values["gloss"]);
    });
    word = frontLeaf(letter, link.values!["gloss"]!);
    // The clause's own `/ɡ/` words describe it as a noun's do, right after its stand-in word (dependents.md#dependent-clauses:
    // `darl gamahum`, `[d-that-clause | g-challenge]`).
    const own = adjectives(term.details, tables);
    if (!marks.length && !own.length) return word;
    const side = marks.length ? preferOf("overlay.unpicked.adjective").preferSlot : "afterHost";
    if (side !== "afterHost" && side !== "beforeHost") throw new Unrealized("noRule", `a stand-in word's adjective in the place ${side ?? "(none)"}`);
    word = `[${(side === "afterHost" ? [word, ...marks, ...own] : [...marks, word, ...own]).join(" | ")}`;
    return `${word}]`;
  };
  // A point-back on `-rth` (stand-in-vowels.md#pointing-back: `darth`, *that same claim*) is its link's word on the
  // role's letter; reading it ties it to the earlier clause again.
  const back = ENDING.standInBack;
  const pointBack = (term: MeaningTerm, part: LeafFront): string | undefined => {
    if (term.kind !== "pronoun" || term.values?.["ending"] !== back || term.antecedent || term.details?.length || term.frames?.length) return undefined;
    if (part !== ROLE.subject && part !== ROLE.object && part !== ROLE.extraNoun && part !== HOSTED) return undefined;
    const link = backs.find((one) => one.values!["series"] === term.values!["series"] && one.values!["ending"] === back);
    return link ? frontLeaf(part, link.values!["gloss"]!) : undefined;
  };
  return {
    trailing,
    phrase: (term, part) => (term.kind === "clause" && part === ROLE.extraNoun ? clause(term, ROLE.extraNoun) : pointBack(term, part)),
    clause,
    role: (term, letter) => {
      if (term.kind === "pronoun" && !term.details?.length && rests.some((link) => (["series", "ending"] as const).every((key) => link.values![key] === term.values?.[key]))) {
        const leaf = standInLeaf(term.values!, letter, tables);
        if (leaf) trailing.push(leaf);
        return leaf !== undefined;
      }
      if (term.kind !== "clause" || !links.some((link) => link.to === term.reading.id)) return false;
      const word = clause(term, letter);
      trailing.unshift(word);
      own = true;
      return true;
    },
    verb: (term, tables) => {
      if (term.kind !== "thing") return undefined;
      // A speech-act verb with no following-sentence detail (`zazozon vaorn darth`, `varn darth`) is its speech-act
      // gloss all the same, not a join on `-rn`.
      if (!term.details.length && !term.frames?.length && term.values?.["ending"] === ENDING.standInNamed && term.values["series"]) return speechActGloss(term.values["series"], ENDING.standInNamed, tables);
      if (term.details.length !== 1) return undefined;
      const [detail] = term.details;
      const reading = detail!.key === "slot:dependent" && detail!.content?.length === 1 ? detail!.content[0]! : undefined;
      const link = reading && links.find((one) => one.to === reading.id);
      if (!link) return undefined;
      if (term.frames?.length) throw new Unrealized("noRule", "a speech-act verb with its own frame");
      const gloss = speechActGloss(link.values!["series"]!, link.values!["ending"]!, tables);
      if (!gloss) throw new Unrealized("noRule", "a speech-act verb with no gloss");
      if (written.size) throw new Unrealized("noRule", "two stand-in clauses");
      written.add(link.to!);
      trailing.push(write(reading));
      return (word = gloss);
    },
    skipUnwritten: () => {
      for (const link of links) if (!written.has(link.to!)) skip(link.key, new Unrealized("noRule", `a ${link.kind} link`));
    },
    // The stand-in word's clause follows the body, so the stand-in must end it (the word right before the clause); a
    // landmark writes its `b-` word on `bl-` (relations.md). A CLUES bar's grounds (stance-bars.md: `zanal theyom blarl zol
    // garolem zanal gamezem.`) ends the bar's own unit, inside the last piece, the piece's other words after it.
    check: (body) => {
      const whole = body.at(-1) ?? "";
      const last = whole.replace(/\]+$/, "");
      const landmark = hostedUnit(word);
      const inBar = new RegExp(`\\[${frontPattern([ROLE.stance, ROLE.adverb])}-[^|[\\]]* \\| ${landmark.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]`).test(whole);
      if (trailing.length && !own && !last.endsWith(word) && !last.endsWith(landmark) && !inBar) throw new Unrealized("noRule", "a stand-in word that does not end the body");
    },
  };
}
