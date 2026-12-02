/**
 * Stand-in words for the realizer (hooks.md#extra-noun, dependents.md#dependent-clauses): a clause an extra noun or a
 * hinge hosts is its stand-in word on `/b/`, which ends the body, and the clause after the body (the `standInClause` position,
 * body-order.ts); reading them ties the two again.
 */
import { Unrealized, skip } from "./gaps.js";
import type { MeaningTerm, MeaningReading } from "./meaning.js";

/** The stand-in words a body writes: each one's word, the clause it hosts, and the checks on them. */
export type StandInWords = {
  /** The clause after the body (the `standInClause` position). */
  trailing: string[];
  /**
   * The stand-in word for a clause hosted on `/b/`, its clause kept for after the body, or a point-back's word in a role;
   * undefined for any other phrase.
   */
  phrase: (term: MeaningTerm, part: string) => string | undefined;
  /** The stand-in word on `letter` (`b`, or `bl` for a hinge's condition) for a hosted clause, its clause kept for after the body. */
  clause: (term: Extract<MeaningTerm, { kind: "clause" }>, letter: string) => string;
  /**
   * Whether a role term is a clause with a stand-in word: if so, its word on the role's letter and the clause both go
   * after the body (the `standInClause` position), and the role is written nowhere else.
   */
  role: (term: MeaningTerm, letter: string) => boolean;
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
export function standInWords(view: MeaningReading, write: (reading: MeaningReading) => string): StandInWords {
  const links = view.links.filter((link) => link.kind === "standIn" && link.to !== undefined && link.values?.gloss);
  const backs = view.links.filter((link) => link.kind === "standInBack" && link.to !== undefined && link.values?.gloss);
  const trailing: string[] = [];
  const written = new Set<string>();
  let word = "";
  // A role's stand-in word is written in the `standInClause` position, right before its clause, so it ends the body.
  let own = false;
  const clause = (term: Extract<MeaningTerm, { kind: "clause" }>, letter: string): string => {
    const link = links.find((one) => one.to === term.reading.id);
    if (!link) throw new Unrealized("noRule", "a hosted clause with no stand-in word");
    if (written.size) throw new Unrealized("noRule", "two stand-in clauses");
    written.add(link.to!);
    trailing.push(write(term.reading));
    return (word = `${letter}-${link.values!.gloss}`);
  };
  // A point-back on `-rth` (stand-in-vowels.md#pointing-back: `darth`, *that same claim*) is its link's word on the
  // role's letter; reading it ties it to the earlier clause again.
  const pointBack = (term: MeaningTerm, part: string): string | undefined => {
    if (term.kind !== "pronoun" || term.values?.ending !== "rth" || term.antecedent || term.details?.length || term.frames?.length) return undefined;
    if (part !== "z" && part !== "d" && part !== "b" && part !== "bl") return undefined;
    const link = backs.find((one) => one.values!.series === term.values!.series && one.values!.ending === "rth");
    return link ? `${part}-${link.values!.gloss}` : undefined;
  };
  return {
    trailing,
    phrase: (term, part) => (term.kind === "clause" && part === "b" ? clause(term, "b") : pointBack(term, part)),
    clause,
    role: (term, letter) => {
      if (term.kind !== "clause" || !links.some((link) => link.to === term.reading.id)) return false;
      const word = clause(term, letter);
      trailing.unshift(word);
      own = true;
      return true;
    },
    skipUnwritten: () => {
      for (const link of links) if (!written.has(link.to!)) skip(link.key, new Unrealized("noRule", `a ${link.kind} link`));
    },
    // The stand-in word's clause follows the body, so the stand-in must end it (the word right before the clause); a
    // landmark writes its `b-` word on `bl-` (relations.md).
    check: (body) => {
      const last = body.at(-1)?.replace(/\]+$/, "") ?? "";
      if (trailing.length && !own && !last.endsWith(word) && !last.endsWith(word.replace(/^b-/, "bl-"))) throw new Unrealized("noRule", "a stand-in word that does not end the body");
    },
  };
}
