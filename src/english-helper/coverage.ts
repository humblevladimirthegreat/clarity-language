/**
 * What the English helper's reference shows a writer of glosses: whether a sentence's labels are all in it. A label
 * is covered when the reference shows it (`label`), or shows one that differs in a single part and shows that part too
 * (`shape`: `role-agent-learn` by `role-agent-teach` and `learn`). `moreWords` closes what the tables leave open with the doc
 * examples themselves, so a form the grammar teaches by an example is always in the reference; the checkpoint answers,
 * which it never reads, then measure whether that is enough (coverage.test.ts).
 */
import { leafLabel } from "../forms/leaf-front.js";
import { memberJobs } from "../forms/set-jobs.js";
import type { Band } from "../lint/bands.js";
import { GlossReader, type Node } from "../parse/gloss-tree.js";
import type { ExamplePair } from "../parse/llm-prompt.js";
import { stems, type ReferenceRow, type TranslationReference } from "./reference.js";

export type Coverage = "label" | "shape" | "missing";

/** The labels of a gloss line's words: no front, plural mark or resume arrow, and a labeled bracket's own label (`CITE`). */
export function lineLabels(gloss: string): string[] {
  const walk = (nodes: readonly Node[]): string[] =>
    nodes.flatMap((n) => {
      if (n.t === "leaf") return n.text.startsWith('"') ? [] : [leafLabel(n.text.replace(/^\?/, "")).replace(/^←/, "").replace(/(?<=[^-])-x$/, "")];
      return n.t === "group" ? [...(n.label ? [n.label] : []), ...walk(n.kids)] : [];
    });
  return walk(new GlossReader(gloss).seq(false));
}

/** The labels a text's backtick spans show; a span that is not a gloss (notation) shows none. */
function spanLabels(text: string): string[] {
  return [...text.matchAll(/`([^`]+)`/g)].flatMap((m) => (/^[a-z]+$|\s\|\s|-/.test(m[1]!) && balanced(m[1]!) ? lineLabels(m[1]!) : []));
}
const balanced = (span: string): boolean => {
  let depth = 0;
  for (const ch of span) if ((depth += ch === "[" ? 1 : ch === "]" ? -1 : 0) < 0) return false;
  return depth === 0;
};

/** A name of the cast, which a gloss writes as it is. */
const PROPER = /^[A-Z][a-z]+$/;

const SPLIT = /(?<=[-.←_])|(?=[-.←_])/;
const SAKES: readonly string[] = memberJobs("overlay.sake");

/** What a reference shows. Grows as `moreWords` adds examples. */
export class ShownLabels {
  private labels = new Set<string>();
  private parts = new Set<string>();
  /** Each shown label with its open words as `*`. */
  private shapes = new Set<string>();
  /** Each shown label with one run of its parts left open: the frame the run stands in. */
  private frames = new Set<string>();
  /** Words that stand for one another inside a longer label: every root's senses, and the sakes. */
  private open: ReadonlySet<string>;

  constructor(vocabulary: readonly string[], closed: readonly string[]) {
    for (const label of vocabulary) this.labels.add(label);
    this.open = new Set([...vocabulary, ...SAKES]);
    for (const label of closed) this.add(label);
  }

  add(label: string): void {
    this.labels.add(label);
    const parts = this.partsOf(label);
    for (const part of parts) this.parts.add(part);
    this.shapes.add(parts.join(""));
    for (const { frame } of runs(parts)) this.frames.add(frame);
  }

  /** A label's parts and the marks between them: a word of the open sort, a name, a number and a letter code each as `*`, since any other could stand there. */
  private partsOf(label: string): string[] {
    const parts = label.split(SPLIT);
    const out: string[] = [];
    for (let k = 0; k < parts.length; ) {
      let end = parts.length - (k === 0 ? 1 : 0);
      while (end > k && !this.open.has(parts.slice(k, end).join(""))) end--;
      if (end > k) {
        out.push("*");
        k = end;
        continue;
      }
      const part = parts[k]!;
      out.push(PROPER.test(part) || (parts[k - 1] === "_" && /^[a-zθɡ]+$/.test(part)) ? "*" : part.replace(/[\d,]+(?:st|nd|rd|th)?$/, "#"));
      k++;
    }
    return out;
  }

  /** A shape is shown when a shown label has it, or is one run of parts away and that run is itself shown. */
  cover(label: string): Coverage {
    if (this.labels.has(label) || PROPER.test(label)) return "label";
    const parts = this.partsOf(label);
    if (this.shapes.has(parts.join(""))) return "shape";
    const known = (run: string[]) => this.labels.has(run.join("")) || (run.length === 1 && this.parts.has(run[0]!));
    return runs(parts).some(({ frame, run }) => this.frames.has(frame) && known(run)) ? "shape" : "missing";
  }
}

/** Each way to leave one run of a label's parts open, but never the whole label. */
function runs(parts: readonly string[]): { frame: string; run: string[] }[] {
  const out: { frame: string; run: string[] }[] = [];
  for (let start = 0; start < parts.length; start++) {
    for (let end = start + 1; end <= parts.length; end++) {
      if (end - start === parts.length || MARK.test(parts[start]!) || MARK.test(parts[end - 1]!)) continue;
      out.push({ frame: [...parts.slice(0, start), "…", ...parts.slice(end)].join(""), run: parts.slice(start, end) });
    }
  }
  return out;
}
const MARK = /^[-.←_]$/;

/** What the reference shows, the added examples included. */
export function shownLabels(reference: Pick<TranslationReference, "closed" | "vocabulary"> & { more?: readonly ReferenceRow[] }): ShownLabels {
  const rows = [...reference.closed.flatMap((t) => t.rows), ...(reference.more ?? [])];
  return new ShownLabels(
    reference.vocabulary.flatMap((v) => v.labels),
    rows.flatMap((r) => spanLabels(r.text)),
  );
}

/** Doc examples, in reading order, that show a word or shape the tables do not: one row each, the first that shows it. */
export function moreWords(reference: Pick<TranslationReference, "closed" | "vocabulary">, examples: readonly ExamplePair[], bandOf: (pair: ExamplePair) => Band | undefined): ReferenceRow[] {
  const shown = shownLabels(reference);
  return examples.flatMap((pair) => {
    const labels = lineLabels(pair.gloss);
    if (labels.every((label) => shown.cover(label) !== "missing")) return [];
    for (const label of labels) shown.add(label);
    const band = bandOf(pair);
    return [{ text: `\`${pair.gloss}\` — *${pair.sentence}*`, cues: [...new Set(stems(pair.sentence))], ...(band ? { band } : {}) }];
  });
}
