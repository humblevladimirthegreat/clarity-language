/**
 * What a question asks beside its claim (docs/meta/solver.md#marks): the marks its words write (row 100,
 * translate-marks.ts). A held atom answers *yes* only when one reading that states it carries each of them.
 */
import { negOf, type Model } from "./solve-clingo.js";
import { fallsShort, inView, isClosing, isCompared, shifts } from "./translate-marks.js";
import { claimIds, type TermSource, type Translation } from "./translate-types.js";
import type { ReadingId } from "./types.js";

type Sources = Pick<Translation, "readings" | "marks" | "terms">;

/**
 * The readings that state an atom: those that write it, and those behind the premises of a generic rule that does. An answer
 * before a body is one by its own id ({@link claimIds}), since its marks are not the body's.
 */
export function statedBy(model: Model, translation: Sources, atom: string): Set<ReadingId> {
  const readings = new Set(translation.readings.flatMap(claimIds));
  const out = new Set<ReadingId>();
  const seen = new Set<string>();
  const queue = [atom];
  while (queue.length) {
    const c = queue.pop()!;
    if (seen.has(c)) continue;
    seen.add(c);
    for (const id of model.fired.get(c) ?? []) {
      if (readings.has(id)) out.add(id);
      else queue.push(...(model.used.get(`${id}|${c}`) ?? []));
    }
  }
  return out;
}

/** The claims a held atom stands for, `term` being what it says inside its wrap and its denial: the first one written, and each later one whose own reading states the atom, so that *a tall Azozon walks* is held beside *Azozon walks*, in either order. */
export function sourcesOf(model: Model, translation: Sources, held: string, term: string): TermSource[] {
  const first = translation.terms.get(term);
  if (!first?.also) return first ? [first] : [];
  const by = statedBy(model, translation, held);
  return [first, ...first.also.filter(({ reading }) => by.has(reading))];
}

/**
 * What the readings that state a held link (`cause(E, R)`) say of one of its sides: a term leaves out how strongly it is
 * so, so *very tired* and *tired* are one term, and only the sentence with the link says which of them the link is of.
 */
export function sideSources(model: Model, translation: Sources, held: string, term: string): TermSource[] {
  const first = translation.terms.get(term);
  if (!first?.also) return first ? [first] : [];
  const all = [first, ...first.also];
  const by = [...statedBy(model, translation, held)];
  const own = all.filter(({ reading }) => by.some((id) => reading === id || reading.startsWith(`${id}/`)));
  // A side from another sentence (*therefore*'s, a stand-in's before a period) is as any sentence that states it says.
  return own.length ? own : all;
}

/** Whether a mark concerns what an atom says: a person with their people (`with(R, P)`) and the people called (`addressed(R, P)`) only an atom about them, so of two joined claims the other asks nothing of it; any other mark every atom. */
const concerns = (mark: string, atom: string): boolean => {
  const person = /^(?:with|addressed)\(\w+,(.*)\)$/.exec(mark)?.[1];
  return person === undefined || atom.includes(person);
};

/** Whether a held atom denies something, inside a view too (`view(H, neg(T))`). */
const denies = (atom: string): boolean => negOf(atom) !== undefined || (atom.startsWith("view(") && atom.includes(",neg("));

/**
 * One part's answers with what the question asks beside its claim: a *yes* from a reading that carries it all, and a
 * *no* but from a denial of the other time, or from a claim that lacks it where the question denies. A closed list
 * (`closed(P)`) is asked only of a *yes* that follows: the list denied as an open one is denied as a closed one too, and
 * what could be so (`could`) could be all there is. A reading measured from another now answers only a question that is
 * measured from it too ({@link shifts}), and an atom in the view of its own word, which no question without the word asks
 * for, is answered as one that carries the mark ({@link inView}). A hinge's gist and the looser of two orders are asked
 * of nothing, and keep back only the *yes* to a question that says more ({@link fallsShort}). A
 * claim that has lapsed, since a later turn says *no longer*, answers no question.
 */
export function marked<Hits extends { yes: string[]; by: string[]; no: string[] }>(model: Model, translation: Sources, question: ReadingId | undefined, hits: Hits, could = false): Hits {
  const asked = (question === undefined ? undefined : translation.marks.get(question)) ?? new Set<string>();
  /** Whether a reading measured from now, or from the question's own snapshot, states an atom; a *yes* that follows takes one that says no less than it asks. */
  const now = (yes: boolean) => (atom: string): boolean => {
    const plain = translation.terms.has(negOf(atom) ?? atom);
    const by = statedBy(model, translation, atom);
    return !by.size || [...by].some((id) => ![...(translation.marks.get(id) ?? [])].some((m) => (!asked.has(m) && !inView(m, atom) && shifts(m, plain)) || (yes && !plain && fallsShort(m, asked))));
  };
  // Row 72: a claim that a later turn says is no longer so answers nothing about now.
  const lapsed = (atom: string): boolean => model.atoms.has(`lapsed(${atom})`);
  hits = { ...hits, yes: hits.yes.filter((a) => !lapsed(a)), no: hits.no.filter((a) => !lapsed(a)) };
  const whole = (id: ReadingId): boolean => could || ![...(translation.marks.get(id) ?? [])].some((m) => fallsShort(m, asked));
  hits = translation.marks.size ? { ...hits, yes: hits.yes.filter(now(!could)), by: hits.by.filter(whole), no: hits.no.filter(now(false)) } : hits;
  const added = [...asked].filter((m) => !isClosing(m) && !isCompared(m));
  if (!asked.size) return hits;
  const carries = (marks: Iterable<string>, atom?: string) => (id: ReadingId): boolean => [...marks].every((m) => (atom !== undefined && (!concerns(m, atom) || inView(m, atom))) || translation.marks.get(id)?.has(m));
  const all = could ? added : [...asked].filter((m) => !isCompared(m));
  const from = (atom: string): ReadingId[] => [...statedBy(model, translation, atom)];
  const other = asked.has("past") ? "present" : asked.has("present") ? "past" : undefined;
  const apart = (atom: string): boolean => other !== undefined && from(atom).every((id) => translation.marks.get(id)?.has(other));
  return {
    ...hits,
    yes: hits.yes.filter((atom) => from(atom).some(carries(all, atom))),
    by: hits.by.filter(carries(all)),
    no: added.length ? hits.no.filter((atom) => !apart(atom) && (denies(atom) || from(atom).some(carries(added, atom)))) : hits.no,
  };
}
