/**
 * The closed-form retie (`retie-docs --forms MAP`): respells a text from the revision's inventory to the tree's, as the
 * forms map (map.ts) says. Whole words are respelled by parse with the respeller (respell.ts), read under the inventory
 * the map moves from, which still spells them; a fragment, which parses
 * as no word, by its tag (fragments.ts): a tagged fragment takes its tag's member's new spelling, one tagged `none` is
 * never touched, and an untagged one that spells a moved member is left as it is and listed for review.
 *
 * What is read as Ageben is what the lexicon retie reads (retie/markdown.ts, retie/source.ts): a code span or fence
 * line the doc lint classes as a sentence, phrase, word or template, an HTML `<code>` body read the same way, a number
 * word cited alone (`ragel`), a span after a `<!-- lint: fragment -->` marker, an agent summary's spans, and a source
 * literal `rewritableClass` admits. A command, or English, is none of these (`isCommandText`). Any other span that would
 * change is listed for review, never rewritten. Emphasised prose and comments in source are not walked.
 */
import { ENGLISH_IN_CODE } from "../english-in-code.js";
import { classifyAgebenSpan, LINT_MARKER_RE } from "../lint/ageben-docs.js";
import { fillSelf } from "../learner-name.js";
import { NOT_NAMES } from "../lint/stale-names.js";
import { tryParseWord } from "../parse/try-parse.js";
import { followNames, followProse } from "../retie/follow.js";
import { decodeHtmlCode, decodeLiteral, decodeRegexLiteral, encodeValue, isMarkdown, rewritableClass, SOURCE_IDENTIFIERS, sourceLiterals, vueLiterals } from "../retie/source.js";
import { transformMarkdown, type CodeSpanMeta } from "../retie/tokens.js";
import { tagParts } from "./form-tag.js";
import { fragmentLetters, hasNativeLetters, isBareRoot, joinTarget, memberSpelling, tagAfter, type MemberRef } from "./fragments.js";
import { mapInventory, type FormsMap } from "./map.js";
import { UnspelledWord } from "./parts.js";
import { respellTextWord, sourceParser, stemOf, textWords, type Inventory } from "./respell.js";
import { DEFAULT_WORD_PARSER, type WordParser } from "./word.js";
import { ENDING } from "../grammar/jobs.generated.js";

/** How a line of the dry run weighs: `blocking` stops `--write`, `warning` and `review` are read after it. */
export type FormsRetieLevel = "blocking" | "warning" | "review";

/** One line of the dry run about a place in a text. */
export type FormsRetieLine = { level: FormsRetieLevel; index: number; text: string; detail: string };

/** One respelling: `from` at `index` in the text before, written `to`. */
export type FormsRetieChange = { from: string; to: string; index: number };

/** A respelled text: the new text, each respelling, and each line for the dry run. */
export type FormsRetieResult = { text: string; changes: FormsRetieChange[]; lines: FormsRetieLine[] };

/** What a retie under one map needs, built once: the respeller's inventory and each moved member by reference. */
export type FormsRetieContext = {
  inventory: Inventory;
  /** The parser of the inventory the map moves from, which the text is spelled in. */
  source: WordParser;
  /** The tree's own parser, which reads what the retie writes. */
  tree: WordParser;
  /** Each moved member, `"<set>.<job>"` to its old and new spelling. */
  moved: ReadonlyMap<MemberRef, { from: string; to: string }>;
  /** Each removed member, `"<set>.<job>"` to its old spelling. */
  removed: ReadonlyMap<MemberRef, string>;
  /** Each old spelling of a moved member, to the members it spelled. */
  movedBySpelling: ReadonlyMap<string, MemberRef[]>;
  /** Common English words: a source literal holding one is not Ageben. */
  english: ReadonlySet<string>;
};

const REWRITE_CLASSES = new Set(["sentence", "phrase", "word", "template"]);
/** An overlay construction id (`overlay.soThat.adverb`): it names the row's job, which no trade moves. */
const OVERLAY_ID_RE = /^overlay\.([A-Za-z]+)\.([a-z]+)$/;

/** The context for `map`; `english` is the common English list a source literal is checked against, `tree` the tree's parser (the generated one). */
export function formsRetieContext(map: FormsMap, english: ReadonlySet<string>, tree: WordParser = DEFAULT_WORD_PARSER): FormsRetieContext {
  const moved = new Map<MemberRef, { from: string; to: string }>();
  const removed = new Map<MemberRef, string>();
  const movedBySpelling = new Map<string, MemberRef[]>();
  for (const change of map.sets) {
    for (const member of change.moved) {
      const ref = `${change.set}.${member.job}`;
      moved.set(ref, { from: member.from, to: member.to });
      movedBySpelling.set(member.from, [...(movedBySpelling.get(member.from) ?? []), ref]);
    }
    for (const member of change.removed) removed.set(`${change.set}.${member.job}`, member.from);
  }
  const inventory = mapInventory(map, tree);
  return { inventory, source: sourceParser(inventory), tree, moved, removed, movedBySpelling, english };
}

/**
 * The map's own blocking lines, before any text is read: an old spelling the word grammar of the inventory
 * the map moves from cannot read (the respeller would leave every such word as it is), and a member moved onto the
 * old spelling of a member the tree removed (text that meant the removed member would read as the moved one).
 */
export function mapProblems(map: FormsMap, ctx: FormsRetieContext): string[] {
  const out: string[] = [];
  for (const [kind, place] of [["word", ctx.inventory.words], ["sense", ctx.inventory.senses]] as const) {
    for (const old of place.keys()) {
      if (tryParseWord(old, ctx.source) === undefined) out.push(`old ${kind} ${old} is no word the word grammar it moves from reads; it would be left as written`);
    }
  }
  for (const change of map.sets) {
    const removed = new Map(change.removed.map((member) => [member.from, member.job]));
    for (const member of change.moved) {
      const job = removed.get(member.to);
      if (job !== undefined) out.push(`${change.set}.${member.job} moves to ${member.to}, which spelled the removed ${change.set}.${job}`);
    }
  }
  return out;
}

/** Why a word the old grammar does not read is left for a person: it holds a moved spelling, and the tree reads it no more than that grammar does. A bare root holds no form, and a word with a letter Ageben has not, or a common English one, is no Ageben word (`npm`, `name`). */
function unreadLine(word: string, ctx: FormsRetieContext): string | undefined {
  const letters = word.replace(/[^a-z]/g, "");
  if (letters.length < 2 || !hasNativeLetters(word) || isBareRoot(word)) return undefined;
  if (ctx.english.has(letters) || ENGLISH_IN_CODE.has(letters) || tryParseWord(word, ctx.tree) !== undefined) return undefined;
  const held = [...ctx.movedBySpelling].filter(([spelling]) => word.includes(spelling));
  if (held.length === 0) return undefined;
  const moves = held.flatMap(([spelling, refs]) => refs.map((ref) => `${ref} ${spelling} → ${ctx.moved.get(ref)!.to}`));
  const shown = moves.length > 3 ? `${moves.slice(0, 3).join(", ")} and ${moves.length - 3} more` : moves.join(", ");
  return `no word before the move or after it, and it holds a moved spelling (${shown}); left as written`;
}

/**
 * Each word of `text` respelled under the context's inventory as the drill's text is (`respellTextWord`: a resume, a
 * holder compound and a lateral with the word they are built on). A word that parses as no word is kept as written, and
 * so is one whose parts cannot be placed; each gets a review line when `lines` is given, the first only when it holds a
 * moved spelling and the tree does not read it either ({@link unreadLine}).
 */
export function respellWords(text: string, ctx: FormsRetieContext, at = 0, changes: FormsRetieChange[] = [], lines?: FormsRetieLine[]): string {
  let out = "";
  let from = 0;
  const latest = new Map<string, string>(); // each stem as the trade spells it, for a resume (`respellTextWord`)
  for (const { word, start } of textWords(text, undefined, ctx.source.inventory)) {
    const parsed = tryParseWord(word, ctx.source);
    if (!parsed) {
      const detail = lines && unreadLine(word, ctx);
      if (detail) lines.push({ level: "review", index: at + start, text: word, detail });
      continue;
    }
    let next: string;
    try {
      next = respellTextWord(parsed, ctx.inventory, latest);
    } catch (error) {
      if (!(error instanceof UnspelledWord)) throw error;
      lines?.push({ level: "review", index: at + start, text: word, detail: `its parts cannot be placed, so it is not respelled: ${error.message}` });
      continue;
    }
    if (next === parsed.raw) continue;
    changes.push({ from: text.slice(start, start + word.length), to: next, index: at + start });
    out += text.slice(from, start) + next;
    from = start + word.length;
  }
  return out + text.slice(from);
}

/**
 * A fragment by its tag: the tag's member's new spelling, `-` kept, or for a sequence tag each member part's new
 * spelling with each literal part kept; a line when its tag or its letters need a person.
 */
function respellFragment(page: string, span: string, letters: string, index: number, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  const tag = tagAfter(page, index + span.length)?.tag;
  if (tag === undefined) {
    const refs = ctx.movedBySpelling.get(letters);
    if (refs) {
      const moves = refs.map((ref) => `${ref} ${letters} → ${ctx.moved.get(ref)!.to}`).join(", ");
      lines.push({ level: "review", index, text: span, detail: `untagged fragment spells a moved member (${moves}); left as written, tag it and respell it by hand` });
    }
    return span;
  }
  const parts = tagParts(tag);
  const refs = parts.flatMap((part) => ("ref" in part ? [part.ref] : []));
  const gone = refs.find((ref) => ctx.removed.has(ref));
  if (gone !== undefined) {
    const which = parts.length === 1 ? "which" : `whose part ${gone}`;
    lines.push({ level: "review", index, text: span, detail: `tagged ${tag}, ${which} the tree removed; left as written` });
    return span;
  }
  if (!refs.some((ref) => ctx.moved.has(ref))) return span;
  // A sequence tag (form-tag.ts): each member part takes its new spelling, a literal part is kept, in order.
  let before = "";
  let after = "";
  for (const part of parts) {
    if ("literal" in part) {
      before += part.literal;
      after += part.literal;
      continue;
    }
    const move = ctx.moved.get(part.ref);
    const form = move ? undefined : memberSpelling(part.ref);
    if (!move && form === undefined) {
      lines.push({ level: "warning", index, text: span, detail: `tagged ${tag}, whose part ${part.ref} names no member; left as written` });
      return span;
    }
    before += move ? move.from : form!;
    after += move ? move.to : form!;
  }
  const target = joinTarget(before, span, letters);
  if (before !== target) {
    lines.push({ level: "warning", index, text: span, detail: `tagged ${tag}, spelled ${before} before the move, but the span spells ${target}; left as written` });
    return span;
  }
  const next = span.replace(target, after);
  changes.push({ from: span, to: next, index });
  return next;
}

/**
 * Words that a code span holds as a tool's: the `ageben` fence tag, `npm run`, a field named `global`, a step named
 * `then`. Each is spelled like an Ageben word, but none is a word a page could cite: `then` and `global` do not stand
 * alone, and `run` names no digit.
 */
const TOOL_WORDS: ReadonlySet<string> = new Set([...SOURCE_IDENTIFIERS, "global", "run", "then"]);

/** Text in a span that is not the sentence's own: an opaque payload, a cite, and an aside or a call with what fronts it. */
const PAYLOAD_RES = [/<[^<>]*>/g, /\[[^[\]]*\]/g, /(?<![a-z])(?:gl|bl|th|[a-z])[~@^]*\([^()]*\)/g];

/**
 * Whether a span or fence line is a command or English, though the body test may read it as Ageben (a placeholder makes
 * `npm run X -- FILE` a template, and a final period makes an error message a sentence). Its only lowercase words are a
 * tool's ({@link TOOL_WORDS}); or, of more than one word, it holds an option (`--write`), or a word that no grammar
 * reads and that is common English or has a letter Ageben has not (`npm`). Payloads are left out, since a sentence may
 * quote either (`d[tree]`), and so is a label (`bea:`), which a sentence may follow. An English word that Ageben reads
 * decides nothing: many real sentences hold one (`hal`, `gun`).
 */
function isCommandText(text: string, ctx: FormsRetieContext): boolean {
  const lower = text.match(/[A-Za-z]+/g)?.filter((word) => word === word.toLowerCase()) ?? [];
  if (lower.length > 0 && lower.every((word) => TOOL_WORDS.has(word))) return true;
  if (!/\s/.test(text.trim())) return false;
  const own = PAYLOAD_RES.reduce((rest, payload) => rest.replace(payload, " "), text);
  return own.split(/\s+/).some((chunk) => {
    if (/^--[a-z]/.test(chunk)) return true;
    const word = chunk.replace(/^["'“‘(]+|["'”’).,;!?]+$/g, "");
    if (!/^[a-z][a-z-]+$/.test(word) || word === "th") return false;
    if (!ctx.english.has(word) && hasNativeLetters(word)) return false;
    return tryParseWord(word, ctx.source) === undefined && tryParseWord(word, ctx.tree) === undefined;
  });
}

/** Whether a one-word span is a number word cited alone (`ragel`, `zre'ebal`), which the body test, made for words with a role letter and roots, does not know. */
function isLoneNumber(text: string, ctx: FormsRetieContext): boolean {
  const word = text.trim().replace(/[.?!]$/, "");
  if (/[A-Z\s]/.test(word) || ctx.english.has(word)) return false;
  return tryParseWord(word, ctx.source)?.family.kind === "number";
}

/**
 * A Markdown page (or a fixture written as one) respelled: each code span and fence line that reads as Ageben by its
 * words, each fragment by its tag, agent summaries with the page; a span that does not read as Ageben and would change
 * is listed for review, unless all that would change in it is a tool's word (`npm run`). `wordsSeen` collects every word a
 * respelled span holds before the retie.
 */
export function respellMarkdownForms(input: string, ctx: FormsRetieContext, wordsSeen?: Set<string>): FormsRetieResult {
  const changes: FormsRetieChange[] = [];
  const lines: FormsRetieLine[] = [];

  const asAgeben = (text: string, index: number): string => {
    if (wordsSeen) for (const { word } of textWords(text, undefined, ctx.source.inventory)) wordsSeen.add(word);
    return respellWords(text, ctx, index, changes, lines);
  };

  const line = (text: string, index: number): string => {
    if (!text.trim()) return text;
    const command = isCommandText(text, ctx);
    if (!command && (REWRITE_CLASSES.has(classifyAgebenSpan(fillSelf(text))) || isLoneNumber(text, ctx))) return asAgeben(text, index);
    const probe: FormsRetieChange[] = [];
    respellWords(text, ctx, index, probe);
    const words = probe.filter((change) => !TOOL_WORDS.has(change.from));
    if (words.length > 0) {
      const why = command ? "a command, or English" : "does not read as Ageben";
      lines.push({ level: "review", index, text, detail: `${why}; not respelled (${words.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
    }
    return text;
  };

  /** An HTML `<code>` body, read with its entities decoded and written back with them. */
  const htmlCode = (body: string, index: number): string => {
    const decoded = decodeHtmlCode(body);
    const [changed, listed] = [changes.length, lines.length];
    const value = line(decoded.value, 0);
    const out = encodeValue(decoded, value);
    if (out === null) throw new Error(`the retie changed more than words in <code>${body}</code>: ${value}`);
    for (const place of [...changes.slice(changed), ...lines.slice(listed)]) place.index = index + decoded.at[place.index]!;
    return out;
  };

  const code = (text: string, index: number, meta: CodeSpanMeta): string => {
    const marker = meta.marker ? LINT_MARKER_RE.exec(meta.marker)?.[1] : undefined;
    if (marker === "fragment") return asAgeben(text, index);
    if (meta.kind === "html") return htmlCode(text, index);
    if (meta.kind === "inline") {
      const letters = fragmentLetters(text, ctx.source);
      if (letters !== undefined) return respellFragment(input, text, letters, index, ctx, changes, lines);
      const out = line(text, index);
      // A bare old spelling that reads as a root (`owal`, a sense form named alone) is no fragment and no word to move.
      const refs = out === text ? ctx.movedBySpelling.get(text.trim().replace(/^-/, "").replace(/-$/, "")) : undefined;
      if (refs) lines.push({ level: "review", index, text, detail: `spells the old form of ${refs.join(", ")} alone; left as written, respell it by hand` });
      return out;
    }
    const info = meta.info.split(/\s+/)[0] ?? "";
    if (info === "markdown" || info === "md") {
      const inner = respellMarkdownForms(text, ctx, wordsSeen);
      changes.push(...inner.changes.map((c) => ({ ...c, index: c.index + index })));
      lines.push(...inner.lines.map((l) => ({ ...l, index: l.index + index })));
      return inner.text;
    }
    let offset = 0;
    return text
      .split("\n")
      .map((one) => {
        const next = line(one, index + offset);
        offset += one.length + 1;
        return next;
      })
      .join("\n");
  };

  const text = transformMarkdown(input, 0, code, (prose) => prose, { summaries: true, htmlCode: true });
  return { text, changes, lines };
}

const capitalized = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * The English names the respelled words move, old to new (`zazozon` → `zazozol` gives `Azozon` → `Azozol`): a name's
 * English is the name as spelled, on every page, so it moves with the word. Empty unless the map moves the `named`
 * ending. The language's own name and an English word spelled like a name stay (`NOT_NAMES`, lint/stale-names.ts).
 */
export function nameMoves(changes: readonly FormsRetieChange[], ctx: FormsRetieContext): Map<string, string> {
  const names = new Map<string, string>();
  const named = ctx.moved.get(`parser.WORD_ENDING_CONSTRUCTIONS.${ENDING.named}`);
  if (!named) return names;
  for (const word of new Set(changes.map((change) => change.from))) {
    const parsed = tryParseWord(word, ctx.source);
    if (!parsed || (parsed.ending !== ENDING.named && parsed.ending !== ENDING.nameInstance)) continue;
    const { family } = parsed;
    let stem: string | undefined;
    if (family.kind === "content" && family.roots.length === 1) stem = family.roots[0];
    // A compound name is one name in English, spelled as the word with no role letter (`zohuxaluden` → *Ohuxaluden*).
    else if (family.kind === "x" && family.xFamily === "compound") stem = stemOf(word, ctx.source);
    if (stem === undefined || NOT_NAMES.has(capitalized(stem + named.from))) continue;
    names.set(capitalized(stem + named.from), capitalized(stem + named.to));
  }
  return names;
}

/** A page's English with each name in `names` moved: its prose, translations, word banks, morph lines, glosses and agent summaries. */
export function respellEnglishNames(page: string, names: ReadonlyMap<string, string>): { text: string; changes: number } {
  const { text, changes } = followProse(page, { names: new Map(names), words: new Map() });
  return { text, changes: changes.length };
}

/**
 * A source file's literals respelled: a literal `rewritableClass` admits (a sentence, phrase or template with no
 * English word, or in a test one word with a role letter) by its words, and Markdown in a string as a page; an overlay
 * construction id (`overlay.soThat.adverb`) names a job and stays. Row witnesses under `src/grammar/` are literals too.
 * Each name in `names` moves in a literal's English and glosses, as it does on the page a row quotes.
 */
export function respellSourceForms(source: string, fileName: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string> = new Map()): FormsRetieResult {
  const isTest = /\.test\.[mc]?ts$/.test(fileName);
  const changes: FormsRetieChange[] = [];
  const lines: FormsRetieLine[] = [];
  const literals = fileName.endsWith(".vue") ? vueLiterals(source) : sourceLiterals(source, fileName);
  let out = source;
  // From the last literal back, so each one's offset still holds.
  for (const literal of [...literals].sort((a, b) => b.index - a.index)) {
    if (!/[a-z]/.test(literal.body)) continue;
    const decoded = literal.regex ? decodeRegexLiteral(literal.body) : decodeLiteral(literal.body);
    if (!decoded) continue;
    const local: FormsRetieChange[] = [];
    let value = decoded.value;
    if (OVERLAY_ID_RE.test(value)) continue;
    if (isMarkdown(value)) {
      const md = respellMarkdownForms(value, ctx);
      value = md.text;
      local.push(...md.changes);
      lines.push(...md.lines.map((l) => ({ ...l, index: literal.index + (decoded.at[l.index] ?? l.index) })));
    } else if (rewritableClass(value, isTest, ctx, ctx.source)) {
      const unspelled: FormsRetieLine[] = [];
      value = respellWords(value, ctx, 0, local, unspelled);
      lines.push(...unspelled.map((l) => ({ ...l, index: literal.index + (decoded.at[l.index] ?? l.index) })));
    } else {
      const probe: FormsRetieChange[] = [];
      respellWords(value, ctx, 0, probe);
      if (probe.length > 0 && REWRITE_CLASSES.has(classifyAgebenSpan(fillSelf(value)))) {
        lines.push({ level: "review", index: literal.index, text: value, detail: `literal not read as Ageben (one word, or English in it); not respelled (${probe.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
      }
    }
    const followed = isMarkdown(value) ? followProse(value, { names: new Map(names), words: new Map() }) : followNames(value, names);
    value = followed.text;
    local.push(...followed.changes);
    if (local.length === 0) continue;
    const body = encodeValue(decoded, value);
    if (body === null) {
      lines.push({ level: "review", index: literal.index, text: decoded.value, detail: `its escapes cannot be written back; respell it by hand (${local.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
      continue;
    }
    out = out.slice(0, literal.index) + body + out.slice(literal.index + literal.body.length);
    changes.push(...local.map((c) => ({ ...c, index: literal.index + (decoded.at[c.index] ?? c.index) })));
  }
  return { text: out, changes: changes.sort((a, b) => a.index - b.index), lines: lines.sort((a, b) => a.index - b.index) };
}
