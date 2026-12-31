/** Reads a morph gloss line into a syntax tree, the first step of turning a gloss back into Ageben (`gloss-inverse.ts`). */
import { frontPattern } from "../forms/leaf-front.js";

/** The morph gloss syntax tree ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): leaves, labeled brackets, sentence marks and tones, read by `GlossReader`. */
export type Node =
  | { t: "leaf"; text: string }
  | { t: "group"; prefix: string; label: string; close: string; kids: Node[] }
  | { t: "mark"; mark: string }
  | { t: "tone"; tone: string };

/** A gloss line whose brackets do not pair, so it has no tree. */
export class GlossBracketError extends Error {
  override name = "GlossBracketError";
}

/** A labeled bracket's opening: its front with the hyphen, then its label; built on first use, from the fronts' codes. */
let labelPattern: RegExp | undefined;
const labelRe = (): RegExp => (labelPattern ??= new RegExp(String.raw`^(${frontPattern()}-)?((?:NAME\.)?(?:CITE|ASIDE|OPAQUE|SCOPE|NAME)(?:\.[a-z]+)*)\[`));

/** A one-pass reader over a morph gloss line: `seq(false)` returns the line's top-level nodes, and a malformed bracket throws. */
export class GlossReader {
  pos = 0;
  constructor(private src: string) {}

  seq(inGroup: boolean): Node[] {
    const out: Node[] = [];
    for (;;) {
      if (this.pos >= this.src.length) return out;
      if (inGroup && this.src[this.pos] === "]") return out;
      if (this.src.startsWith(" | ", this.pos)) {
        this.pos += 3;
        continue;
      }
      const mark = this.src.slice(this.pos).match(/^ ([.?!])(?: |$)/);
      if (mark) {
        out.push({ t: "mark", mark: mark[1]! });
        this.pos += mark[0].length;
        continue;
      }
      out.push(this.item());
    }
  }

  item(): Node {
    // Tone mark before a word / group; its own ` | ` slot = free-standing (sentence scope).
    const tone = this.src.slice(this.pos).match(/^([!?%&;]+)( \| )?/);
    if (tone) {
      this.pos += tone[0].length;
      return { t: "tone", tone: tone[2] ? `${tone[1]} ` : tone[1]! };
    }
    const rest = this.src.slice(this.pos);
    const labeled = rest.match(labelRe());
    if (labeled || rest.startsWith("[")) {
      this.pos += labeled ? labeled[0].length : 1;
      const kids = this.seq(true);
      if (this.src[this.pos] !== "]") throw new GlossBracketError(`unclosed bracket in gloss: ${this.src}`);
      this.pos += 1;
      let close = "";
      while (this.src[this.pos] === "#" || (this.src[this.pos] === "|" && this.src[this.pos + 1] !== " ")) {
        close += this.src[this.pos];
        this.pos += 1;
      }
      // `]|` directly before ` | ` is close-all, then separator.
      if (this.src[this.pos] === "|" && this.src.startsWith("| ", this.pos) && !this.src.startsWith(" | ", this.pos - 1)) {
        close += "|";
        this.pos += 1;
      }
      return { t: "group", prefix: labeled?.[1] ?? "", label: labeled?.[2] ?? "", close, kids };
    }
    let end = this.pos;
    let quoted = false;
    while (end < this.src.length) {
      const ch = this.src[end]!;
      if (ch === '"') quoted = !quoted;
      if (!quoted) {
        if (ch === "]") break;
        if (this.src.startsWith(" | ", end)) break;
        if (/^ [.?!](?: |$)/.test(this.src.slice(end))) break;
      }
      end += 1;
    }
    // An empty leaf would never advance: a stray `]` (`d-[red | dog]`, a role letter on a bracket) is malformed.
    if (end === this.pos) throw new GlossBracketError(`unbalanced bracket in gloss: ${this.src}`);
    const text = this.src.slice(this.pos, end);
    this.pos = end;
    return { t: "leaf", text };
  }
}

/** The text inside a `"…"` quoted gloss leaf with doubled quotes undone, or undefined when the leaf is not quoted. */
export function unquote(text: string): string | undefined {
  const m = text.match(/^"((?:[^"]|"")*)"$/);
  return m ? m[1]!.replace(/""/g, '"') : undefined;
}
