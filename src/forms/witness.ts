/**
 * The reject witnesses of the grammar rows under a closed-form retie (retie.ts). A witness shows a wrong form
 * (`hwuvan`, a say word on **-n**), which no word grammar reads as what it is, so its parts are not found by parse: they
 * are those its row's `wordShape` states, each part the member of a set. A witness that the respelling would give another
 * fault, or none, is left as written, with a line that names its row.
 */
import { ROLE } from "../grammar/jobs.generated.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { MorphWord } from "../parse/types.js";
import { holderHostStems } from "./drill-sets.js";
import { respellWordAlone, DEFAULT_INVENTORY, spellSlot, type TradeSlot } from "./respell.js";
import { respellWords, type FormsRetieChange, type FormsRetieContext, type FormsRetieLine, type WitnessMoves } from "./retie.js";
import { memberSpelling } from "./set-jobs.js";
import type { WordParser } from "./word.js";
import { endsOn, SENSE_FORM_ENDINGS } from "./word-endings.js";
import { matchWordShape, setForms, wordShapeMembers } from "./word-shape.js";
import { shapeRows, type WordShapeRow } from "./word-shape-rows.js";

/** The slot whose map spells the members of each set a word shape names; a set of letters or marks moves by its own members alone. */
const SLOT_OF_SET: Readonly<Record<string, TradeSlot>> = {
  "form.roleLetter": "pos",
  "form.vowelSeries": "seamVowel",
  "parser.EXTRA_NOUN_HOOKS": "hook",
  "parser.JOIN_SERIES": "series",
  "parser.WORD_ENDING_CONSTRUCTIONS": "ending",
};

/** The letters of a member of `set`, as the map moves them. */
function respellMember(set: string, letters: string, ctx: FormsRetieContext): string {
  const slot = SLOT_OF_SET[set];
  if (slot !== undefined) return spellSlot(slot, letters, ctx.inventory);
  const job = Object.entries(setForms(set, ctx.source.inventory)).find(([, form]) => form === letters)?.[0];
  return ctx.moved.get(`${set}.${job}`)?.to ?? letters; // fallback: a member the map does not move
}

/** Whether a word names a holder: a host's stem on a graded ending, then what reads as a noun (`theyom` + `azozon`), as `parser` spells them. */
function namesHolder(raw: string, parser: WordParser): boolean {
  const { inventory } = parser;
  const stance = memberSpelling("form.roleLetter", ROLE.stance, inventory);
  const noun = memberSpelling("form.roleLetter", ROLE.subject, inventory);
  for (const stem of holderHostStems(inventory)) {
    if (!raw.startsWith(stance + stem)) continue;
    const end = stance.length + stem.length + 1;
    if (endsOn(raw.slice(0, end), SENSE_FORM_ENDINGS, inventory) && tryParseWord(noun + raw.slice(end), parser)) return true;
  }
  return false;
}

/** Whether `next` is on the tree the kind of word, or of no word, that `old` was in the text's own spelling. */
function readsAlike(old: MorphWord | undefined, word: string, next: string, ctx: FormsRetieContext): boolean {
  return old?.family.kind === tryParseWord(next, ctx.tree)?.family.kind && namesHolder(word, ctx.source) === namesHolder(next, ctx.tree);
}

/** A wrong form by the shape of `row`: each part's member respelled, the letters between as they are; the first way the shape lays that keeps the fault. */
function byShape(word: string, old: MorphWord | undefined, row: WordShapeRow, ctx: FormsRetieContext): string | undefined {
  for (const members of wordShapeMembers(row.wordShape, word, { inventory: ctx.source.inventory })) {
    let next = "";
    let at = 0;
    for (const { from, to, set } of members) {
      next += word.slice(at, from) + respellMember(set, word.slice(from, to), ctx);
      at = to;
    }
    next += word.slice(at);
    if (matchWordShape(row.wordShape, next, { inventory: ctx.tree.inventory }) && readsAlike(old, word, next, ctx)) return next;
  }
  return undefined;
}

/** Whether `word` is a word as the text spells it, or a wrong form that some row's `wordShape` states; a word of English or of a test's own is neither. */
export function isWordOrWrongForm(word: string, { source }: FormsRetieContext): boolean {
  return tryParseWord(word, source) !== undefined || shapeRows().some((row) => !row.wordShapeMiss && matchWordShape(row.wordShape, word, { inventory: source.inventory }));
}

/** What the wrong forms of some witnesses moved to, gathered as they are respelled; a form that two witnesses move apart is one to leave. */
export class WitnessRecord {
  private readonly forms = new Map<string, string | undefined>();

  get moves(): WitnessMoves {
    return this.forms;
  }

  add(word: string, next: string | undefined): void {
    this.forms.set(word, this.forms.has(word) && this.forms.get(word) !== next ? undefined : next);
  }

  addAll(moves: WitnessMoves): void {
    for (const [word, next] of moves) this.add(word, next);
  }
}

/** A reject witness of the row `id` respelled: a wrong form by its shape, the row's own before another's, and any other word as `respellWords` does. Each line names the row; with no `id` the text is no row's (a test's, `written`), every row's shape stands alike, and a root no lexicon lists is one the test made up (`zululom`), unless it starts with a published three-letter root (`vanalul`). `record` takes each wrong form, moved or left. */
export function respellWitness(text: string, id: string | undefined, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[], record = new WitnessRecord()): string {
  const rows = [...shapeRows()].sort((a, b) => Number(b.id === id) - Number(a.id === id));
  const own: FormsRetieLine[] = [];
  const respelled = respellWords(text, ctx, 0, changes, own, (word, index) => {
    // A name in a gloss (`z-Azozon`), a sentence's first word or a name slot: no wrong form is written with a capital.
    if (/[A-Z]/.test(text.slice(index, index + word.length))) return undefined;
    const old = tryParseWord(word, ctx.source);
    const known = old?.family.kind === "content" && old.family.roots.every((root) => ctx.inventory.isRoot?.(root) || (id === undefined && !ctx.inventory.isRoot?.(root.slice(0, 3))));
    if (!known) {
      // A shape of a word that parses is one of a lexicon miss (`wordShapeMiss`).
      for (const row of rows) {
        if ((old !== undefined) !== (row.wordShapeMiss === true)) continue;
        const next = byShape(word, old, row, ctx);
        if (next === undefined) continue;
        record.add(word, next);
        return next;
      }
    }
    const next = old ? respellWordAlone(word, DEFAULT_INVENTORY, ctx.inventory) : word;
    if (readsAlike(old, word, next, ctx)) return undefined;
    own.push({ level: "review", index, text: word, detail: `${next === word ? "as written" : `respelled ${next}`}, it would no longer show its fault; left as written, respell it by hand` });
    return word;
  });
  for (const line of own) record.add(line.text, undefined);
  lines.push(...(id === undefined ? own : own.map((line) => ({ ...line, detail: `a reject witness of ${id}: ${line.detail}` }))));
  return respelled;
}
