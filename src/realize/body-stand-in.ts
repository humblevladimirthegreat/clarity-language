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
  /** The stand-in word for a clause hosted on `/b/`, its clause kept for after the body; undefined for any other phrase. */
  phrase: (term: MeaningTerm, part: string) => string | undefined;
  /** The stand-in word on `letter` (`b`, or `bl` for a hinge's condition) for a hosted clause, its clause kept for after the body. */
  clause: (term: Extract<MeaningTerm, { kind: "clause" }>, letter: string) => string;
  /** Files each stand-in link whose clause no hook wrote as a gap. */
  skipUnwritten: () => void;
  /** Throws unless the stand-in word ends the words before its clause. */
  check: (body: readonly string[]) => void;
};

/**
 * The stand-in words (hooks.md#extra-noun, dependents.md#dependent-clauses): a clause an extra noun or a hinge hosts
 * is its stand-in word on `/b/` (`ul barl`, `thahul blarl`), and the clause, written by `write`, last, after the body.
 */
export function standInWords(view: MeaningReading, write: (reading: MeaningReading) => string): StandInWords {
  const links = view.links.filter((link) => link.kind === "standIn" && link.to !== undefined && link.values?.gloss);
  const trailing: string[] = [];
  const written = new Set<string>();
  let word = "";
  const clause = (term: Extract<MeaningTerm, { kind: "clause" }>, letter: string): string => {
    const link = links.find((one) => one.to === term.reading.id);
    if (!link) throw new Unrealized("noRule", "a hosted clause with no stand-in word");
    if (written.size) throw new Unrealized("noRule", "two stand-in clauses");
    written.add(link.to!);
    trailing.push(write(term.reading));
    return (word = `${letter}-${link.values!.gloss}`);
  };
  return {
    trailing,
    phrase: (term, part) => (term.kind === "clause" && part === "b" ? clause(term, "b") : undefined),
    clause,
    skipUnwritten: () => {
      for (const link of links) if (!written.has(link.to!)) skip(link.key, new Unrealized("noRule", `a ${link.kind} link`));
    },
    // The stand-in word's clause follows the body, so the stand-in must end it (the word right before the clause).
    check: (body) => {
      if (trailing.length && !body.at(-1)?.replace(/\]+$/, "").endsWith(word)) throw new Unrealized("noRule", "a stand-in word that does not end the body");
    },
  };
}
