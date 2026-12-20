/**
 * A passage's annotations as the elements the markup draws (docs/meta/structure-highlighting.md#marks), and a passage
 * of several spans read as one text, its elements handed back to each span. Browser-safe.
 */
import { assertNever } from "../assert.js";
import type { Annotation, Stretch } from "./annotate.js";
import type { MarkElement } from "./markup.js";
import type { TextRange } from "./ranges.js";

/** The `data-` attributes of a fence's underline: its series (the hue), solid or dashed, and its stacking depth. */
function fenceData(a: { series: string; open: boolean; depth: number }): Record<string, string> {
  return { series: a.series, line: a.open ? "open" : "closed", depth: String(a.depth) };
}

/**
 * The elements of a passage's annotations, ranges in the passage's text. Each antecedent stretch gets one element and
 * an id from `newId`, which each pronoun that points to it lists in `data-to`.
 */
export function annotationMarks(annotations: readonly Annotation[], newId: () => string): MarkElement[] {
  const out: MarkElement[] = [];
  const antecedents = new Map<string, string>();
  const antecedent = (s: Stretch): string => {
    const key = `${s.range.start}-${s.range.end}`;
    let id = antecedents.get(key);
    if (!id) {
      id = newId();
      antecedents.set(key, id);
      out.push({ range: s.range, className: "ab-antecedent", data: { "ab-id": id } });
    }
    return id;
  };
  for (const a of annotations) {
    switch (a.mark) {
      case "fence":
        out.push({ range: a.range, className: "ab-fence", data: { list: a.list, ...fenceData(a) } });
        break;
      case "clauseFence":
        for (const segment of a.segments) out.push({ range: segment.range, className: "ab-fence ab-clause", data: fenceData(a) });
        break;
      case "topic":
        out.push({ range: a.range, className: "ab-topic", data: { opening: a.opening } });
        // A clearing linker leaves no topic standing, so its stretch gets no rule.
        if (a.opening !== "clear") {
          for (const s of a.sentences) out.push({ range: s.range, className: "ab-topic-line", data: { opening: a.opening } });
        }
        break;
      case "pronoun":
        out.push({ range: a.range, className: "ab-pronoun", data: { sort: a.sort, to: a.to.map(antecedent).join(" ") } });
        break;
      default:
        return assertNever(a, "annotation mark");
    }
  }
  return out;
}

/** The part of `mark` inside `own`, its range counted from `own`'s start; none when they do not meet. */
function pieceOf(mark: MarkElement, own: TextRange): MarkElement | null {
  const from = Math.max(mark.range.start, own.start);
  const to = Math.min(mark.range.end, own.end);
  return from < to ? { ...mark, range: { start: from - own.start, end: to - own.start } } : null;
}

/**
 * Each span's share of a passage's elements, its ranges in the span's own text: `spans` are where each span starts in
 * the passage and how long it is. An element over two spans is split, each span drawing its own part.
 */
export function splitMarks(marks: readonly MarkElement[], spans: readonly { start: number; length: number }[]): MarkElement[][] {
  return spans.map(({ start, length }) => marks.flatMap((mark) => pieceOf(mark, { start, end: start + length }) ?? []));
}

/**
 * Each token's share of a text's elements, its ranges in the token's own text (the Inspect page draws each word in a
 * box of its own): `tokens` are each token's range in the text. A topic's sentence rule goes on the first token it
 * meets only, so the stretch has one rule at its left edge, as on a grammar page, not one before every word.
 */
export function tokenMarks(marks: readonly MarkElement[], tokens: readonly TextRange[]): MarkElement[][] {
  const ruled = new Set<MarkElement>();
  return tokens.map((own) =>
    marks.flatMap((mark) => {
      const piece = pieceOf(mark, own);
      if (!piece) return [];
      if (mark.className === "ab-topic-line") {
        if (ruled.has(mark)) return [];
        ruled.add(mark);
      }
      return [piece];
    }),
  );
}

/**
 * The elements of one text of several sentences (the Inspect page's passage): of `whole`, its annotations read whole,
 * or, when the whole reads to nothing, of each sentence read alone by `read`, shifted into the text, so a sentence that
 * does not parse or whose words do not map draws nothing and the others keep their marks. `ends` are where each
 * sentence ends in the text (after its end mark); the text after the last end is a sentence too.
 */
export function textMarks(
  text: string,
  whole: readonly Annotation[],
  ends: readonly number[],
  read: (text: string) => Annotation[],
  newId: () => string,
): MarkElement[] {
  if (whole.length) return annotationMarks(whole, newId);
  const starts = [0, ...ends.filter((end) => end > 0 && end < text.length)];
  const sentences = starts.map((start, i) => ({ start, end: starts[i + 1] ?? text.length }));
  if (sentences.length < 2) return [];
  return sentences.flatMap(({ start, end }) => {
    const sentence = text.slice(start, end);
    if (!sentence.trim()) return [];
    return annotationMarks(read(sentence), newId).map((mark) => ({ ...mark, range: { start: mark.range.start + start, end: mark.range.end + start } }));
  });
}

const inside = (s: Stretch, own: TextRange): boolean => s.range.start >= own.start && s.range.end <= own.end;

/**
 * The annotations that lie wholly inside `own`, shifted so `own` starts at 0: a fragment's, read with sample context
 * around it, the context never drawn. A pronoun keeps only its antecedents inside `own`, and is dropped when none is
 * left; a topic stretch keeps its sentences inside `own`.
 */
export function clipAnnotations(annotations: readonly Annotation[], own: TextRange): Annotation[] {
  const shift = <S extends Stretch>(s: S): S => ({ ...s, range: { start: s.range.start - own.start, end: s.range.end - own.start } });
  return annotations.flatMap((a): Annotation[] => {
    if (!inside(a, own)) return [];
    switch (a.mark) {
      case "fence":
        return [shift(a)];
      case "clauseFence":
        return [{ ...shift(a), segments: a.segments.map(shift) }];
      case "topic":
        return [{ ...shift(a), sentences: a.sentences.filter((s) => inside(s, own)).map(shift) }];
      case "pronoun": {
        const to = a.to.filter((s) => inside(s, own)).map(shift);
        return to.length ? [{ ...shift(a), to }] : [];
      }
      default:
        return assertNever(a, "annotation mark");
    }
  });
}

/**
 * The elements of a passage of several spans read as one text, each span's own, in span order: the spans joined by a
 * space and read by `read` (`highlight` with the tables). When the whole reads to nothing while a span alone reads to
 * something (the joined text does not parse, or its words do not map), each span is read alone.
 */
export function passageMarks(spans: readonly string[], read: (text: string) => Annotation[], newId: () => string): MarkElement[][] {
  if (spans.length === 1) return [annotationMarks(read(spans[0]!), newId)];
  const whole = read(spans.join(" "));
  if (whole.length === 0) {
    const alone = spans.map(read);
    if (alone.some((annotations) => annotations.length)) return alone.map((annotations) => annotationMarks(annotations, newId));
  }
  let start = 0;
  const places = spans.map((text) => {
    const place = { start, length: text.length };
    start += text.length + 1;
    return place;
  });
  return splitMarks(annotationMarks(whole, newId), places);
}
