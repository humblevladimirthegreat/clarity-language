/** Surface assembly ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): each gloss node's candidate forms, and the one choice per word that re-glosses to the line. */
import type { ClassifyTables } from "../parse/classify.js";
import type { GlossIndex } from "../parse/gloss-inverse.js";
import { leafCandidates } from "../parse/gloss-leaf.js";
import { type Node, unquote } from "../parse/gloss-tree.js";
import { normalizeMorphLine } from "../parse/morph-gloss-blocks.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { isParseRejection } from "../parse/try-parse.js";
import { frontOfText, frontSpelling } from "./leaf-front.js";

const WRITTEN_BRACKET: Record<string, [string, string]> = {
  CITE: ["[", "]"],
  ASIDE: ["(", ")"],
  OPAQUE: ["<", ">"],
};

/** One step of an assembled line: a word's candidate spellings, a sentence mark or a tone. */
export type Piece = { alts: string[] } | { mark: string } | { tone: string };

/** A gloss no Ageben line spells: a leaf no form glosses as, or no choice of forms that reads back as the gloss. */
export class GlossSpellError extends Error {
  override name = "GlossSpellError";
  /** The leaf no form glosses as, when that is what stopped it. */
  constructor(
    message: string,
    readonly leaf?: string,
  ) {
    super(message);
  }
}

/** Turns gloss tree nodes into pieces: each word's candidate forms in order, with sentence marks and tones; a leaf no form glosses as throws. */
export function assemble(nodes: Node[], index: GlossIndex, tables: ClassifyTables, named = false): Piece[] {
  const out: Piece[] = [];
  for (const node of nodes) {
    if (node.t === "mark") {
      out.push({ mark: node.mark });
      continue;
    }
    if (node.t === "tone") {
      out.push({ tone: node.tone });
      continue;
    }
    if (node.t === "leaf") {
      const quoted = unquote(node.text);
      const alts = quoted !== undefined ? [quoted] : leafCandidates(node.text, index, named);
      if (alts.length === 0) throw new GlossSpellError(`no Ageben form glosses as ${node.text}`, node.text);
      out.push({ alts });
      continue;
    }
    out.push(...groupPieces(node, index, tables));
  }
  return out;
}

function groupPieces(node: Extract<Node, { t: "group" }>, index: GlossIndex, tables: ClassifyTables): Piece[] {
  const { label, prefix, close } = node;
  if (!label) return assemble(node.kids, index, tables);
  if (label === "SCOPE") return [{ alts: ["{"] }, ...assemble(node.kids, index, tables), { alts: ["}"] }];
  if (label === "NAME") return assemble(node.kids, index, tables, true);

  const parts = label.split(".");
  const isNamed = parts[0] === "NAME";
  if (isNamed) parts.shift();
  const type = parts.shift()!;
  const about = parts.includes("about");
  const instance = parts.includes("instance");
  // The group's role letter is a code (`d-QUOTE[…]`), written as the inventory spells it: a span's front is no word
  // the word step (`spellBuilt`) reads, and its payload is a line of words already spelled.
  const front = frontOfText(prefix.replace(/-$/, ""));
  const pos = front === undefined ? "" : frontSpelling(front, index.inventory);

  const [lb, rb] = WRITTEN_BRACKET[type]!;
  const mark = (about ? "~" : "") + (isNamed ? (instance ? "^@" : "@") : "");
  let payload = "";
  if (type === "OPAQUE") {
    const only = node.kids[0];
    payload = only?.t === "leaf" ? (unquote(only.text) ?? only.text) : "";
  } else if (node.kids.length > 0) {
    // Rendered, not joined, so a tone mark inside the cite stays glued to the word after it (`d[?azozon]`).
    const inner = assemble(node.kids, index, tables);
    payload = render(inner, inner.filter((p) => "alts" in p).map(() => 0));
  }
  const spelled = (text: string, gap = "") => `${pos}${mark}${lb}${text}${gap}${close}${rb}`;
  // A close-all `|` closes every span still open, so the spelling that leaves the inner brackets to it comes first
  // (`d[azozon th(hugowul |]`, span-nesting.md#nesting), before the one that closes each (`d[azozon th(hugowul)|]`).
  const alts = [spelled(payload)];
  const open = payload.replace(/[\])]+$/, "");
  if (close.endsWith("|") && open !== payload && /[a-z]$/.test(open)) alts.unshift(spelled(open, " "));
  return [{ alts }];
}

/** Words joined by spaces; sentence marks glue to the word before; `{` `}` edges are spaced tokens. */
function render(pieces: Piece[], choice: number[]): string {
  let out = "";
  let k = 0;
  let glue = false;
  for (const piece of pieces) {
    if ("mark" in piece) out += piece.mark;
    else if ("tone" in piece) {
      out += out ? ` ${piece.tone}` : piece.tone;
      glue = true;
    } else {
      const word = piece.alts[choice[k++]!]!;
      out += out && !glue ? ` ${word}` : word;
      glue = false;
    }
  }
  return out;
}

/**
 * A gloss line marks no period after its last sentence, but a text of two or more sentences ends its last with one
 * (speech-moves.md#turn-y), so a line with a sentence mark gets its final period.
 */
function closeLastSentence(line: string, pieces: Piece[]): string {
  const last = pieces.at(-1);
  return last && !("mark" in last) && pieces.some((piece) => "mark" in piece) ? `${line}.` : line;
}

/** Every line the pieces can spell, one choice of alternatives each, the first alternatives first; at most `limit`. */
export function* spelledLines(pieces: Piece[], limit = 256): Generator<string> {
  const slots = pieces.filter((p): p is { alts: string[] } => "alts" in p);
  const choice = slots.map(() => 0);
  for (let tries = 0; tries < limit; tries++) {
    yield closeLastSentence(render(pieces, choice), pieces);
    let k = choice.length - 1;
    while (k >= 0 && choice[k] === slots[k]!.alts.length - 1) choice[k--] = 0;
    if (k < 0) return;
    choice[k]! += 1;
  }
}

/** Pick one alternative per piece so the whole line re-glosses to `target`. */
export function resolve(pieces: Piece[], tables: ClassifyTables, finish: (words: string[]) => string[], target?: string): string[] {
  const slots = pieces.filter((p): p is { alts: string[] } => "alts" in p);
  const choice = slots.map(() => 0);
  const words = () => {
    let k = 0;
    return slots.map((s) => s.alts[choice[k++]!]!);
  };
  if (target === undefined) return finish(words());
  let tries = 0;
  for (;;) {
    const line = closeLastSentence(render(pieces, choice), pieces);
    try {
      if (normalizeMorphLine(morphGlossLine(line, tables)) === target) return [line];
    } catch (error) {
      // A rejected combination: try the next.
      if (!isParseRejection(error)) throw error;
    }
    let k = choice.length - 1;
    while (k >= 0 && choice[k] === slots[k]!.alts.length - 1) {
      choice[k] = 0;
      k -= 1;
    }
    if (k < 0 || ++tries > 256) break;
    choice[k]! += 1;
  }
  throw new GlossSpellError(`gloss does not round-trip: ${target}`);
}
