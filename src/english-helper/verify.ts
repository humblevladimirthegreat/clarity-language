/**
 * `--verify`: the parser's existing checks on an Ageben draft, to show beside its English: a
 * sentence parse, the lexicon check (`parse.mjs --check-lexicon`), and the morph gloss the
 * Inspect page shows. With the helper data it also lines up each content word's sense with the
 * English word whose suggestions named its root, so a parse that reads *ladybug* for *lucky*
 * shows up before the round trip. {@link readsOrNoParse} is the eval's back-translation gate.
 */
import { assertNever } from "../assert.js";
import type { ClassifyTables } from "../parse/classify.js";
import { unknownWords, type UnknownWord } from "../parse/lexicon-check.js";
import { promptForPassage } from "../parse/llm-passage.js";
import type { PromptContext } from "../parse/llm-prompt.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { parseWithTables } from "../parse/parse-core.js";
import { isParseRejection } from "../parse/try-parse.js";
import { analyzeEnglish, type Analysis, type HelperData, type Suggestion } from "./analyze.js";
import { memberSpelling, memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { defaultFormInventory } from "../forms/inventory.js";

type Side = "concrete" | "abstract";

/**
 * One content word of the draft: the sense its ending picks, the other side's sense, and the
 * English word that suggested the root. `check` says why to look again: the English matched the
 * root only as a search word (`alias`), only on the other side (`other-side`), in a grammar row
 * that spells it differently (`spelled`, the row's word), or not at all.
 */
export type WordSense = {
  /** The word as the draft spells it. */
  raw: string;
  root: string;
  /** The side its ending picks, and that side's sense. */
  side: Side;
  sense: string;
  /** The other side's sense, when the root has one. */
  other?: string;
  /** The English word that suggested the root. */
  english?: string;
  check?: "alias" | "other-side" | "spelled" | "unmatched";
  /** With `spelled`: the word the grammar row spells. */
  spelled?: string;
  /** Matched by a grammar row that spells this word, not by a root suggestion. */
  row?: true;
};

/** The checks on one Ageben draft beside its English (verifyDraft's result). */
export type Verified = {
  english: string;
  ageben: string;
  /** The morph gloss line, when the draft parses. */
  gloss?: string;
  /** The parse error message, when the draft does not parse. */
  error?: string;
  /** Words the lexicon check does not know. */
  unknown: UnknownWord[];
  /** Each content word's senses; only when helper data was given. */
  words?: WordSense[];
  /** The English gives someone else's stance or feeling, and a draft sentence says it with no holder. */
  missingHolder?: string[];
};

type WordNode = { raw: string; ending?: string; family: { kind: string; roots?: string[]; xFamily?: string }; rootGloss?: { concrete?: string; abstract?: string } };

/** Overlay kinds whose word alone is the speaker's own stance (holder.md#naming-a-holder). */
const OWN_STANCE_KINDS = new Set(["want", "plan", "decision"]);

/** Roots of the WANT, PLAN and DECISION overlays, from the lexicon (`alom` → `alo`). */
function ownStanceRoots(data: HelperData): Set<string> {
  const out = new Set<string>();
  for (const list of data.lexicon.values()) {
    for (const s of list) if (s.tier === "overlay" && s.pos === memberText("form.roleLetter", ROLE.stance) && s.overlayKind && OWN_STANCE_KINDS.has(s.overlayKind)) out.add(s.form.slice(0, -1));
  }
  return out;
}

/** Every word node under `node`. */
function wordNodes(node: unknown, out: WordNode[] = []): WordNode[] {
  if (Array.isArray(node)) node.forEach((n) => wordNodes(n, out));
  else if (node && typeof node === "object") {
    const word = node as Partial<WordNode>;
    if (typeof word.raw === "string" && word.family) out.push(word as WordNode);
    for (const value of Object.values(node)) if (value && typeof value === "object") wordNodes(value, out);
  }
  return out;
}

/**
 * Draft sentences that say a stance with no holder, when the English gives someone else's
 * ({@link Slot.otherStance}): a WANT, PLAN or DECISION word, or a sake (feeling) word, and no
 * holder seam in that sentence. Each is named by its stance word.
 */
function missingHolders(tree: unknown, data: HelperData, analysis: Analysis): string[] {
  if (!analysis.clauses.some((c) => c.slots.some((s) => s.otherStance))) return [];
  const stances = ownStanceRoots(data);
  const bodies = ((tree as { utterances?: { bodies?: unknown[] }[] }).utterances ?? []).flatMap((u) => u.bodies ?? []);
  return bodies.flatMap((body) => {
    const words = wordNodes(body);
    if (words.some((w) => w.family.kind === "x" && w.family.xFamily === "holder")) return [];
    const bare = words.find((w) => (w.family.kind === "content" && w.raw.startsWith(memberText("form.roleLetter", ROLE.stance)) && w.family.roots?.length === 1 && stances.has(w.family.roots[0]!)) || (w.family.kind === "x" && w.family.xFamily === "sake"));
    return bare ? [bare.raw] : [];
  });
}

/** Every one-root content word in the parse tree, in sentence order. */
function contentWords(tree: unknown, ageben: string): WordNode[] {
  const out: WordNode[] = [];
  const walk = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== "object") return;
    const word = node as Partial<WordNode>;
    if (typeof word.raw === "string" && word.family?.kind === "content" && word.family.roots?.length === 1 && word.rootGloss) out.push(word as WordNode);
    for (const value of Object.values(node)) if (value && typeof value === "object") walk(value);
  };
  walk(tree);
  const order = ageben.toLowerCase().split(/[^a-z_+#~-]+/);
  // A shared word sits in the tree more than once (a ranking bracket repeats its scale): keep as many as the draft writes.
  const left = new Map<string, number>();
  for (const raw of order) left.set(raw, (left.get(raw) ?? 0) + 1);
  const once = out.filter((w) => {
    const n = left.get(w.raw) ?? 0;
    left.set(w.raw, n - 1);
    return n > 0;
  });
  return once.sort((a, b) => order.indexOf(a.raw) - order.indexOf(b.raw));
}

type RootMatch = { english: string; side?: Side; alias: boolean };
/** A grammar row's spelled words, and the English word it was suggested for. */
type FormMatch = { english: string; words: string[] };

/** Root → the English words whose suggestions name it, with the side each one meant; and the words grammar rows spell. */
function suggestedRoots(data: HelperData, english: string, analysis = analyzeEnglish(data, english)): { roots: Map<string, RootMatch[]>; forms: FormMatch[] } {
  const roots = new Map<string, RootMatch[]>();
  const forms: FormMatch[] = [];
  const addForm = (text: string, form: string | undefined) => {
    const words = (form ?? "").toLowerCase().split(/\s+/).map((w) => w.replace(/[.,?!]+$/, "")).filter(Boolean);
    if (words.length) forms.push({ english: text, words });
  };
  const add = (root: string, match: RootMatch) => roots.set(root, [...(roots.get(root) ?? []), match]);
  const visit = (text: string, s: Suggestion) => {
    switch (s.kind) {
      case "lexicon":
        return add(s.form, { english: text, ...(s.side ? { side: s.side } : {}), alias: s.tier === "alias" });
      case "role":
        return add(s.root, { english: text, alias: false });
      case "live":
        return s.parts.forEach((p) => add(p.form, { english: text, alias: false }));
      case "class":
        if (s.animal) add(s.animal.form, { english: text, side: "concrete", alias: false });
        return;
      case "job":
      case "entry":
        addForm(text, s.form);
        addForm(text, s.phrase);
        return;
      case "detector":
        addForm(text, s.form);
    }
  };
  for (const clause of analysis.clauses) for (const slot of clause.slots) for (const s of slot.suggestions) visit(slot.text, s);
  return { roots, forms };
}

function senseOf(word: WordNode, suggested: ReturnType<typeof suggestedRoots> | undefined): WordSense | undefined {
  const side: Side | undefined = word.ending === ENDING.concrete ? "concrete" : word.ending === ENDING.abstract ? "abstract" : undefined;
  const root = word.family.roots![0]!;
  const sense = side && word.rootGloss?.[side];
  if (!side || !sense) return undefined;
  const otherSide: Side = side === "concrete" ? "abstract" : "concrete";
  const out: WordSense = { raw: word.raw, root, side, sense, ...(word.rootGloss?.[otherSide] ? { other: word.rootGloss[otherSide] } : {}) };
  if (!suggested) return out;
  const matches = suggested.roots.get(root) ?? [];
  // A match with no side (a live compound's part, a role word) agrees with either ending, unless
  // some English word named only the other side: then the ending is the thing to check.
  const sided = matches.find((m) => !m.alias && m.side === side);
  const otherOnly = !sided && matches.some((m) => !m.alias && m.side === otherSide);
  const same = sided ?? (otherOnly ? undefined : matches.find((m) => !m.alias && !m.side));
  // A grammar row that spells the word (`bazazam grubal` for *yesterday*) suggested it too.
  const exact = suggested.forms.find((f) => f.words.includes(word.raw));
  const other = matches.find((m) => !m.alias && m.side === otherSide);
  const near = suggested.forms.flatMap((f) => f.words.filter((w) => w.includes(root)).map((w) => ({ english: f.english, spelled: w })))[0];
  const alias = matches.find((m) => m.alias);
  if (same) out.english = same.english;
  else if (exact) Object.assign(out, { english: exact.english, row: true });
  else if (other) Object.assign(out, { english: other.english, check: "other-side" });
  else if (near) Object.assign(out, { english: near.english, check: "spelled", spelled: near.spelled });
  else if (alias) Object.assign(out, { english: alias.english, check: "alias" });
  else out.check = "unmatched";
  return out;
}

/** `analysis`: the English's analysis, when the caller already has it. */
export function verifyDraft(english: string, ageben: string, tables: ClassifyTables, data?: HelperData, analysis?: Analysis): Verified {
  let tree: ReturnType<typeof parseWithTables>;
  let gloss: string;
  try {
    tree = parseWithTables(ageben, tables);
    // The gloss can still refuse a word the parse took (one the lexicon cannot gloss).
    gloss = morphGlossLine(ageben, tables);
  } catch (error) {
    // Only a parse rejection is the draft's error; anything else is a bug and throws.
    if (!isParseRejection(error)) throw error;
    return { english, ageben, error: error.message, unknown: [] };
  }
  const unknown = unknownWords(tree);
  const suggested = data ? suggestedRoots(data, english, analysis) : undefined;
  const words = contentWords(tree, ageben).flatMap((w) => senseOf(w, suggested) ?? []);
  const missing = data ? missingHolders(tree, data, analysis ?? analyzeEnglish(data, english)) : [];
  return { english, ageben, gloss, unknown, ...(data ? { words } : {}), ...(missing.length ? { missingHolder: missing } : {}) };
}

/**
 * The back-translation prompt for a draft that parses, or the reading's refusal as `readError`
 * (a body with no verb, say): the eval scores such a draft as a no-parse, not as an error.
 */
export function readsOrNoParse(draft: string, tables: ClassifyTables, context: PromptContext, weights?: Map<string, number>): { prompt: string } | { readError: string } {
  try {
    return { prompt: promptForPassage([draft], tables, { ...context, ...(weights ? { weights } : {}) }, { loose: true }) };
  } catch (error) {
    // Only the reading's rejection scores as a no-parse; anything else is a bug and throws.
    if (!isParseRejection(error)) throw error;
    return { readError: error.message };
  }
}

/** A side's ending as a learner reads it: `-l` on the concrete sense, `-m` on the abstract one. */
const sideEnding = (side: Side): string => `-${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", side === "concrete" ? ENDING.concrete : ENDING.abstract, defaultFormInventory())}`; // default inventory: the tree's spelling, as a learner reads it

/** An alias draft: `-l` on the concrete sense ← *lucky*: a search word for this root; check the sense */
function wordLine(w: WordSense, width: number): string {
  const otherSide: Side = w.side === "concrete" ? "abstract" : "concrete";
  const other = w.other ? ` (${sideEnding(otherSide)} "${w.other}")` : "";
  const head = `  ${w.raw.padEnd(width)}  ${w.root} ${sideEnding(w.side)} "${w.sense}"${other}`;
  switch (w.check) {
    case "alias":
      return `${head}  ← *${w.english}*: a search word for this root; check the sense`;
    case "other-side":
      return `${head}  ← *${w.english}* matched the ${sideEnding(otherSide)} sense "${w.other}"`;
    case "spelled":
      return `${head}  ← *${w.english}*: its grammar row spells \`${w.spelled}\``;
    case "unmatched":
      return `${head}  ← no English word suggested this root`;
    case undefined:
      return `${head}  ← *${w.english}*`;
    default:
      return assertNever(w.check, "word check");
  }
}

export function verifiedLines(v: Verified): string[] {
  const out = [`English: ${v.english}`, `Ageben:  ${v.ageben}`];
  if (v.error) out.push(`parse error: ${v.error}`);
  if (v.gloss) out.push(`gloss:   ${v.gloss}`);
  for (const word of v.unknown) {
    const hint = word.maybeCompound.length > 0 ? ` (unlisted compound? ${word.maybeCompound.join(" / ")})` : "";
    out.push(`not in the lexicon: ${word.raw}${hint}`);
  }
  if (v.words?.length) {
    const width = Math.max(...v.words.map((w) => w.raw.length));
    out.push("senses:", ...v.words.map((w) => wordLine(w, width)));
  }
  for (const raw of v.missingHolder ?? []) out.push(`someone else's stance needs a holder: \`${raw}\` alone is yours (holder.md#naming-a-holder)`);
  const checks = (v.words?.filter((w) => w.check).length ?? 0) + (v.missingHolder?.length ?? 0);
  if (!v.error && v.unknown.length === 0) {
    out.push(`ok: parses, every word is in the lexicon${checks ? `; ${checks} thing${checks === 1 ? "" : "s"} to check above` : ""}`);
  }
  return out;
}
