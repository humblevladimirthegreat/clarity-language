/**
 * The closed-form retie of source files and JSON (retie.ts has the pages'): each string literal and pattern respelled by
 * what it is.
 *
 * - **Markdown** in a string, as a page.
 * - **Ageben:** a literal whose every word the old word grammar reads, when one of them is no common English word: a
 *   sentence (`zazozon zol dal.`) or one word (`"yel"`, `"azozon"`), in a test, a row or an engine list alike.
 * - **Ageben spelled as English** (`"hal"`, `"al"`): only in a test or a grammar row, by the Ageben around it
 *   ({@link LiteralReader.byContext}).
 * - **A template's text beside a payload with a gap** (`` `yol dual bl<${folder}> vovonal.` ``), as the same text in a plain
 *   string: each part is read with the payload it cuts given an end ({@link LiteralReader.cutEnds}).
 * - **An ending alone** (`"l"`): only in a test, by the word beside it ({@link LiteralReader.endingBeside}).
 * - **Text that quotes another:** a row's `quote` of a page and a test's pattern on a row's message move as what they
 *   quote moved (moved-text.ts), the part of a claim's quote that a fill's `said` repeats as the quote did, and a heading
 *   id as its heading did.
 * - **A row's reject witness,** which shows a wrong form no word grammar reads, by the shape of that form (witness.ts);
 *   and in a test, any other literal's word that repeats one, as that witness moved.
 * - **A text between `« »`** in a text of another kind, which quotes Ageben: as a sentence, though a word of it is
 *   English too ({@link respellLoneWords}). A text whose only words stand there is one too.
 * - **A sentence beside a label or a sign** (`give: zezuyon dual vowurol.`, `(al el ol ul)`) in a text of another kind: each
 *   stretch between two signs by itself, and a word left beside other Ageben is listed (lone-words.ts).
 * - **A truth rule's pattern** (`{A} {P} th(yel {B} {Q}).`), by its words, one inside an aside too, and the ending a gap
 *   gives its word (`{P:v:thul}`).
 * - **Endings in a row's message** (`takes -l / -m / -r`), in a word group's phrase (``no `-n` ``) or in a test's title
 *   (`a join -l as no blank`), which carry no tag, by the word endings.
 * - **A foreign payload in a row** (`d<onuren>`) that repeats an Ageben word of its own claim or pair (`d[onuren]`), as
 *   that word ({@link LiteralReader.repeatedBeside}); any other keeps its letters.
 *
 * Names move in the English and the glosses of every literal, and so does an Ageben word that a text of another kind
 * quotes ({@link respellLoneWords}). A literal that would change and is none of these is listed
 * for review, never rewritten, and so is a hook of two letters alone (`"ul"`, `/ el /`) in engine code. A test's object key that is an Ageben word (`{ azozon: [] }`) moves with the properties read
 * by it; any other key and a comment are not walked.
 */

import { fillSelf } from "../learner-name.js";
import { classifyAgebenSpan } from "../lint/ageben-docs.js";
import { tryParseWord } from "../parse/try-parse.js";
import { respellRoundGap } from "./elided.js";
import { headingIdRenames } from "../retie/anchors.js";
import { followNames } from "../retie/follow.js";
import { decodeLiteral, decodeRegexLiteral, encodeValue, isMarkdown, rewritableClass, sourceLiterals, vueLiterals, type SourceLiteral } from "../retie/source.js";
import { transformMarkdown } from "../retie/tokens.js";
import { quotesOf } from "./moved-text.js";
import { respellWitness, WitnessRecord } from "./witness.js";
import { followNamesInPage, listOldNameLabels, listSyllables, nameMoves, respellHints, respellMarkdownForms, respellWords, REWRITE_CLASSES, type FormsRetieChange, type FormsRetieContext, type FormsRetieLine, type FormsRetieResult, type WitnessMoves } from "./retie.js";
import { endingMoves, endingSpellings, listStrayEndings, listTextEndings, respellBareEndings, respellTextEndings } from "./bare-endings.js";
import { readingOf, GAP_RE, respellLoneWords, namesForm, CODE_WORDS, ENGLISH_HOOKS } from "./lone-words.js";
import { isTestFile, isGrammarFile, LiteralReader } from "./literal-reader.js";

/** What a source file may quote, as the walk moved it: a page by its name (`restrictors.md`), the rows' messages, and the wrong forms of the rows' witnesses. */
export type MovedQuotes = {
  /** A quote of the page a cite's anchor names, moved with the page, or undefined when it stays. */
  page: (page: string, quote: string) => string | undefined;
  /** Text a message holds, a row's or the code's, moved with the message. */
  message: (text: string) => string | undefined;
  /** The wrong forms of the row files' witnesses, as those moved. */
  witnesses?: WitnessMoves;
};

/** A respelled source file, with each message it changed, a row's or the code's, before and after, and the wrong forms of its rows' witnesses. */
export type SourceFormsResult = FormsRetieResult & { messages: { before: string; after: string }[]; witnesses: WitnessMoves };

const NO_QUOTES: MovedQuotes = { page: () => undefined, message: () => undefined };
/** An overlay construction id (`overlay.soThat.adverb`): it names the row's job, which no trade moves. */
const OVERLAY_ID_RE = /^overlay\.([A-Za-z]+)\.([a-z]+)$/;
/** The hooks of two letters are HTML tags and settings in code (`ul`, `ol`, `on`), so outside a test or a row one alone is only listed. */
const SHORT_HOOK_RE = /^[aeou][ln]$/; // form: the shape of such a name in code, whatever hook it spells
/** The fields of a grammar row whose text names endings bare. */
const MESSAGE_FIELDS: ReadonlySet<string> = new Set(["message", "advice"]);
/** The fields of a grammar row that are English of its own, quoting no page: a bare ending outside their code spans moves. */
const OWN_TEXT_FIELDS: ReadonlySet<string> = new Set(["feature", "note", "why", "untestable", "classNote", "pending"]);

/** A file of the product's code, whose text names endings; in a tool's (`scripts/`), `-n` may be an option of a command. */
const isProductFile = (file: string): boolean => /(?:^|\/)src\//.test(file);
/** The word groups' file, whose phrases quote the pages' text. */
const isGroupsFile = (file: string): boolean => /(?:^|\/)src\/grammar\/word-groups\.ts$/.test(file);

/** The endings the gaps of a pattern give their words (`{P:v:thul}`), a plain ending or a scope word, as the map moves them. */
function respellGapEndings(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[]): string {
  return text.replace(/(?<=\{[A-Z]:[a-z]*:)[a-z]+(?=\})/g, (tail, index: number) => {
    const ending = endingMoves(ctx).get(tail);
    if (ending === undefined) return respellWords(tail, ctx, index, changes);
    changes.push({ from: tail, to: ending, index });
    return ending;
  });
}

/** A role letter and an ending, or one of them, round the gap that a set row's member fills (`d{member}rl`, `z{other}l`). */
const MEMBER_GAP_RE = /(?<![A-Za-z}])(th|[gb]l|[a-z])?\{(?:member|other)\}([^aeou\W\d_A-Z]*)(?![A-Za-z{])/g; // form: the letters of any role letter, ending and vowel

/** The words of a set row's text that its member's gap stands in, respelled round it; one whose letters could be of two forms is listed. */
function respellMemberGaps(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return text.replace(MEMBER_GAP_RE, (whole, front: string | undefined, back: string, index: number) => {
    if (back === "") return whole;
    const next = respellRoundGap({ front: front ?? "", back }, "member", ctx.inventory); // fallback: a gap with no role letter before it
    if (typeof next === "string") lines.push({ level: "review", index, text: whole, detail: "its letters could be of two forms, or of none; left as written, respell it by hand" });
    else if (next.back !== back || next.front !== (front ?? "")) {
      const to = `${next.front}${whole.slice(front?.length ?? 0, whole.length - back.length)}${next.back}`;
      changes.push({ from: whole, to, index });
      return to;
    }
    return whole;
  });
}

/** Why a list of bare endings that holds one the map moves is left for a person, or undefined when it holds none. */
function endingListLine(items: readonly string[], ctx: FormsRetieContext): string | undefined {
  const moves = endingMoves(ctx);
  const moved = [...new Set(items.filter((item) => moves.has(item)))];
  return moved.length === 0 ? undefined : `a list of word endings with no mark; not respelled (${moved.map((item) => `${item} → ${moves.get(item)!}`).join(", ")})`;
}

/** Short words with a comma between, as a help text lists the word endings (*l, n, rl*). */
const LETTER_LIST_RE = /(?<![A-Za-z'-])[a-z]{1,2}(?:, (?:(?:and|or) )?[a-z]{1,2})+(?![A-Za-z'-])/g;

/** Lists each list of the word endings, bare, that holds one the map moves: no tag and no `-` says that its letters are endings. */
function listEndingLists(text: string, ctx: FormsRetieContext): FormsRetieLine[] {
  const endings = endingSpellings(ctx);
  return [...text.matchAll(LETTER_LIST_RE)].flatMap(({ 0: list, index }) => {
    const items = list.split(/, (?:and |or )?/);
    const detail = new Set(items).size > 1 && items.every((item) => endings.has(item)) ? endingListLine(items, ctx) : undefined;
    return detail === undefined ? [] : [{ level: "review" as const, index, text: list, detail }];
  });
}

/** Lists what an HTML comment of a Markdown string holds that the map would move, since a comment is not walked: in a test it may be what the test reads. */
function listInComments(text: string, ctx: FormsRetieContext): FormsRetieLine[] {
  return [...text.matchAll(/<!--(?!\s*(?:gloss|Agent summary):)([\s\S]*?)-->/g)].flatMap((comment) => {
    const moved: FormsRetieChange[] = [];
    respellLoneWords(comment[1]!, ctx, 3, moved, [], comment.index + 4);
    return moved.map(({ from, to, index }) => ({ level: "review" as const, index, text: from, detail: `in a comment, which is not walked; not respelled (${from} → ${to})` }));
  });
}

/** A row's text with each foreign payload that repeats an Ageben word beside it (`repeated`) respelled as that word; one that is English too is listed. */
function respellRepeatedPayloads(text: string, ctx: FormsRetieContext, repeated: (word: string) => boolean, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return text.replace(/(?<=<)[a-z]+(?=>)/g, (word, index: number) => {
    if (!repeated(word) || !tryParseWord(word, ctx.source)) return word;
    if (!ctx.english.has(word)) return respellWords(word, ctx, index, changes);
    const next = respellWords(word, ctx);
    if (next !== word) lines.push({ level: "review", index, text: word, detail: `a foreign payload spelled like English and like a word beside it; not respelled (${word} → ${next})` });
    return word;
  });
}

/** A text that is Ageben, respelled: what stands between `« »` apart from the words around it, whose marks no word holds. */
function respellQuotedWords(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return text.replace(/[^«»]+/g, (part, index: number) => respellWords(part, ctx, index, changes, lines));
}

/**
 * A source or JSON file's literals respelled, as the module says. Row witnesses under `src/grammar/` are literals too.
 * `names` holds each name the walk moved on the pages; the file's own words add theirs.
 */
export function respellSourceForms(source: string, fileName: string, moves: FormsRetieContext, names: ReadonlyMap<string, string> = new Map(), quotes: MovedQuotes = NO_QUOTES): SourceFormsResult {
  const isTest = isTestFile(fileName);
  const isGrammar = isGrammarFile(fileName);
  // A test's text may repeat the wrong forms of the rows' witnesses, and of its own fixtures' rows, which are respelled below first.
  let ctx: FormsRetieContext = isTest && quotes.witnesses ? { ...moves, witnesses: quotes.witnesses } : moves;
  let reader = new LiteralReader(source, fileName, ctx);
  const record = new WitnessRecord();
  const lines: FormsRetieLine[] = [];
  const messages: SourceFormsResult["messages"] = [];
  const headingIds = new Map<string, string>();

  /** A text that quotes another, moved as that one moved: a row's `quote`, the part of a claim's quote its `said` repeats, a test's pattern on a message. */
  const quotedIn = (literal: SourceLiteral, value: string, field: ReturnType<LiteralReader["field"]>): string | undefined => {
    const pageOf = (anchor: string): string => anchor.split("#")[0]!;
    if (field?.name === "quote") return quotes.page(pageOf(field.sibling("anchor") ?? ""), value); // fallback: a quote with no anchor quotes no page
    const cite = field?.name === "said" ? reader.claimCite(literal) : undefined;
    const moved = cite && quotes.page(pageOf(cite.anchor), cite.quote);
    if (moved !== undefined) return quotesOf([{ before: cite!.quote, after: moved }])(value) ?? value; // fallback: a part of the quote that did not move
    return isTest && /\s/.test(value.trim()) ? quotes.message(value) : undefined;
  };

  type Place = { literal: SourceLiteral; decoded: NonNullable<ReturnType<typeof decodeLiteral>>; value: string; local: FormsRetieChange[]; settled: boolean };
  const places: Place[] = [];
  const listAt = ({ literal, decoded }: Place, own: readonly FormsRetieLine[]): void => void lines.push(...own.map((l) => ({ ...l, index: literal.index + (decoded.at[l.index] ?? l.index) })));
  const rejects = new Set<Place>();
  for (const literal of fileName.endsWith(".vue") ? vueLiterals(source) : sourceLiterals(source, fileName)) {
    if (!/[a-z]/.test(literal.body)) continue;
    const decoded = literal.regex ? decodeRegexLiteral(literal.body) : decodeLiteral(literal.body);
    if (!decoded || OVERLAY_ID_RE.test(decoded.value)) continue;
    const place: Place = { literal, decoded, value: decoded.value, local: [], settled: false };
    places.push(place);
    const row = isGrammar && !GAP_RE.test(place.value) && !/\{[a-z]/.test(place.value) ? reader.rejectRow(literal) : undefined;
    if (row === undefined) continue;
    const unspelled: FormsRetieLine[] = [];
    place.value = respellWitness(place.value, row, moves, place.local, unspelled, record);
    listAt(place, unspelled);
    rejects.add(place);
  }
  if (isTest && record.moves.size > 0) {
    ctx = { ...moves, witnesses: new Map([...(quotes.witnesses ?? []), ...record.moves]) };
    reader = new LiteralReader(source, fileName, ctx);
  }

  for (const place of places) {
    if (rejects.has(place)) continue;
    const { literal, value } = place;

    // A candidate's trade takes another member's spelling, so it follows that member.
    const set = reader.tradedSet(literal);
    const traded = set === undefined ? undefined : [...ctx.moved].find(([ref, { from }]) => ref.startsWith(`${set}.`) && from === value)?.[1].to;
    if (traded !== undefined) {
      place.value = traded;
      place.local.push({ from: value, to: traded, index: 0 });
      place.settled = true;
      continue;
    }
    const ending = endingMoves(ctx).get(value);
    if (ending !== undefined && value.length === 1) {
      if (!reader.endingBeside(literal, value)) continue;
      place.value = ending;
      place.local.push({ from: value, to: ending, index: 0 });
      place.settled = true;
      continue;
    }
    const field = isGrammar ? reader.field(literal) : undefined;
    // A group's phrase quotes the pages as a message does, its bare endings with it.
    const isMessage = (field !== undefined && MESSAGE_FIELDS.has(field.name)) || isGroupsFile(fileName);
    const quoted = quotedIn(literal, value, field);
    if (quoted !== undefined) {
      place.value = quoted;
      if (quoted !== value) {
        place.local.push({ from: value, to: quoted, index: 0 });
        listAt(place, listSyllables(value, ctx));
      }
      place.settled = true;
      continue;
    }
    // Read with its cut ends, which are then taken off again: the text up to the `0` of `lead`, and from that of `tail`.
    const { lead, tail } = reader.cutEnds(literal);
    const text = `${lead}${value}${tail}`;
    const own = <T extends { index: number }>(found: readonly T[]): T[] => found.map((one) => ({ ...one, index: one.index - lead.length })).filter(({ index }) => index >= 0 && index < value.length);
    const listed = (found: readonly FormsRetieLine[]): void => listAt(place, own(found));
    const moved: FormsRetieChange[] = [];
    const isTitle = reader.isTitle(literal);
    let respelled = text;
    if (isMarkdown(text)) {
      const md = respellMarkdownForms(text, ctx);
      // In a tool's own text `on` is a setting's value, not the hook.
      if (!isTest && !isGrammar && !fileName.endsWith(".json") && md.changes.length > 0 && md.changes.every((change) => ENGLISH_HOOKS.has(change.from))) {
        listAt(place, [{ level: "review", index: 0, text: value, detail: "a hook spelled like English in a tool's text; not respelled" }]);
        continue;
      }
      moved.push(...md.changes);
      for (const [from, to] of headingIdRenames(text, md.text)) headingIds.set(from, to);
      // The words a test's message or table quotes in its prose, and its untagged endings, are its subject's; in any other
      // file only the prose between `« »` is Ageben.
      const kept: FormsRetieLine[] = [];
      respelled = transformMarkdown(md.text, 0, (code) => code, (prose, at) => respellLoneWords(prose, ctx, isTest || isMessage ? 3 : Infinity, moved, kept, at, text, isTest || isGrammar), { htmlCode: true });
      listed(kept);
      if (isTest) respelled = respellBareEndings(respelled, ctx, moved);
      if (isTest || isGrammar) listed(listInComments(text, ctx));
      // A message's untagged endings are respelled below.
      listed(isTest || isMessage ? md.lines.filter((l) => !/^-[a-z]+$/.test(l.text)) : md.lines);
    } else {
      const reading = reader.reading(literal, value);
      if (reading?.words.length === 1 && ENGLISH_HOOKS.has(reading.words[0]!) && reader.namesJob(literal)) continue;
      const isOwn = isTest || isGrammar || !SHORT_HOOK_RE.test(value.trim());
      const ageben = reading ? (reading.kind === "ageben" && isOwn) || (reading.kind === "spelledSo" && reader.byContext(literal, reading.words)) || reader.usedBeside(literal, value) : rewritableClass(text, isTest, ctx, ctx.source) !== undefined;
      const kept: FormsRetieLine[] = [];
      if (isTest || isGrammar) {
        const stray: FormsRetieLine[] = [];
        listStrayEndings(text, ctx, 0, stray);
        listed(stray);
      }
      if (ageben) {
        respelled = respellQuotedWords(text, text.includes("…") ? { ...ctx, gap: reader.gapHolds(literal) } : ctx, moved, kept);
        listed(kept);
      } else {
        if (!reading || value.includes("«")) respelled = respellLoneWords(text, ctx, isTest ? 2 : isMessage ? 3 : 4, moved, kept, 0, text, isTest || isGrammar);
        listed(kept);
        if (isTitle) respelled = respellBareEndings(respelled, ctx, moved);
        const probe: FormsRetieChange[] = [];
        respellWords(respelled === text ? text : "", ctx, 0, probe);
        // In a text no grammar reads whole, an English word is English.
        const words = own(probe).filter((change) => !CODE_WORDS.has(change.from) && (reading || !ctx.english.has(change.from)));
        if (words.length > 0 && REWRITE_CLASSES.has(classifyAgebenSpan(fillSelf(text.trim())))) {
          lines.push({ level: "review", index: literal.index, text: value, detail: `literal not read as Ageben (English, or a word spelled like it); not respelled (${words.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
        }
      }
    }
    if ((isTest || isGrammar) && !isMarkdown(text)) respelled = respellHints(respelled, ctx, moved);
    // A row's summary starts with the form it is of (`al including`, `yal yel rhetorical question`, `-rl stand-in`).
    if (field?.name === "summary") {
      const forms = value.split(" ").findIndex((word) => !namesForm(word, ctx) && !(word.length === 3 && readingOf(word, ctx)?.kind === "ageben"));
      // `on` and `an` at its start may be the row's hook or English.
      const first = value.split(" ")[0]!;
      if (ENGLISH_HOOKS.has(first) && respellWords(first, ctx) !== first) listAt(place, [{ level: "review", index: 0, text: first, detail: `a hook spelled like English, at the start of a row's summary; not respelled (${first} → ${respellWords(first, ctx)})` }]);
      const head = forms > 0 ? value.split(" ").slice(0, forms).join(" ") : "";
      if (head !== "" && respelled.startsWith(head)) {
        respelled = respellWords(head, ctx, 0, moved) + respelled.slice(head.length);
        for (let at = lines.length - 1; at >= 0 && lines[at]!.index >= literal.index; at -= 1) if (lines[at]!.index < literal.index + head.length) lines.splice(at, 1);
      }
      respelled = respellBareEndings(respelled, ctx, moved);
    }
    listed(listEndingLists(text, ctx));
    place.value = respelled.slice(lead ? respelled.indexOf("0") + 1 : 0, tail ? respelled.lastIndexOf("0") : undefined);
    place.local.push(...own(moved));
    if (isGrammar) {
      const kept: FormsRetieLine[] = [];
      place.value = respellMemberGaps(place.value, ctx, place.local, kept);
      place.value = respellRepeatedPayloads(place.value, ctx, (word) => reader.repeatedBeside(literal, word), place.local, kept);
      listAt(place, kept);
    }
    if (isGrammar && GAP_RE.test(value)) place.value = respellGapEndings(place.value, ctx, place.local);
    if (isMessage) {
      place.value = respellBareEndings(place.value, ctx, place.local);
      if (place.value !== value) messages.push({ before: value, after: place.value });
    } else if (/\S\s+\S/.test(value) && !literal.regex && field?.name !== "summary" && !isTitle && !(isTest && isMarkdown(text))) {
      // A bare ending in any other text of several words: English that the code or its data says, or a title.
      if (!isProductFile(fileName) && !fileName.endsWith(".json")) listAt(place, listTextEndings(place.value, ctx));
      else if (!isGrammar || isTest || OWN_TEXT_FIELDS.has(field?.name ?? "")) { // fallback: a literal that is no field's value
        const own: FormsRetieChange[] = [];
        place.value = respellTextEndings(place.value, ctx, own);
        place.local.push(...own);
        if (own.length > 0 && !isTest) messages.push({ before: value, after: place.value });
      }
    }
  }

  for (const { index, items } of reader.endingArrays()) {
    const detail = endingListLine(items, ctx);
    if (detail !== undefined) lines.push({ level: "review", index, text: items.join(", "), detail });
  }

  const keys: { at: number; from: string; to: string }[] = [];
  for (const name of reader.keys()) {
    const local: FormsRetieChange[] = [];
    const to = respellWords(name.text, ctx, 0, local);
    if (local.length > 0) keys.push({ at: name.getStart(), from: name.text, to });
  }

  // The names the file's own words move, with the pages'.
  const moved = new Map([...names, ...nameMoves(places.flatMap(({ local }) => local), ctx)]);
  const changes: FormsRetieChange[] = [];
  const edits: { at: number; end: number; body: string }[] = keys.map(({ at, from, to }) => ({ at, end: at + from.length, body: to }));
  changes.push(...keys.map(({ at, from, to }) => ({ from, to, index: at })));
  for (const place of places) {
    const { literal, decoded, local } = place;
    const id = /^(.*#)?([a-z0-9-]+)$/.exec(place.value);
    const nextId = id ? headingIds.get(id[2]!) : undefined;
    if (nextId !== undefined && !place.settled) {
      place.value = `${id![1] ?? ""}${nextId}`; // fallback: an id with no page before it
      local.push({ from: id![2]!, to: nextId, index: 0 });
    } else if (!place.settled) {
      const followed = isMarkdown(place.value) ? followNamesInPage(place.value, moved) : followNames(place.value, moved);
      place.value = followed.text;
      local.push(...followed.changes);
      listAt(place, listOldNameLabels(place.value, ctx));
    }
    if (local.length === 0) continue;
    const body = encodeValue(decoded, place.value);
    if (body === null) {
      lines.push({ level: "review", index: literal.index, text: decoded.value, detail: `its escapes cannot be written back; respell it by hand (${local.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
      continue;
    }
    edits.push({ at: literal.index, end: literal.index + literal.body.length, body });
    changes.push(...local.map((c) => ({ ...c, index: literal.index + (decoded.at[c.index] ?? c.index) })));
  }
  // From the last edit back, so each one's offset still holds.
  let out = source;
  for (const { at, end, body } of edits.sort((a, b) => b.at - a.at)) out = out.slice(0, at) + body + out.slice(end);
  return { text: out, changes: changes.sort((a, b) => a.index - b.index), lines: lines.sort((a, b) => a.index - b.index), messages, witnesses: record.moves };
}

/**
 * A text file's lines respelled, a TSV's by cell (a pack's `.gloss`, an engine's cases): a line or cell that reads as
 * Ageben by its words, and in any other the names, which a gloss writes as they are spelled (`z-Azozon | v-walk`).
 */
export function respellTextForms(text: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string>): FormsRetieResult {
  const changes: FormsRetieChange[] = [];
  const lines: FormsRetieLine[] = [];
  let index = 0;
  const cells = text.split(/([\t\n])/).map((cell) => {
    const at = index;
    index += cell.length;
    if (readingOf(cell, ctx)?.kind === "ageben") return respellWords(cell, ctx, at, changes);
    const own: FormsRetieChange[] = [];
    const kept: FormsRetieLine[] = [];
    const followed = followNames(respellLoneWords(cell, ctx, 4, own, kept), names);
    changes.push(...own.map((change) => ({ ...change, index: at + change.index })));
    lines.push(...kept.map((line) => ({ ...line, index: at + line.index })));
    changes.push(...followed.changes.map((change) => ({ ...change, index: at + change.index })));
    lines.push(...listOldNameLabels(followed.text, ctx).map((line) => ({ ...line, index: at + line.index })));
    return followed.text;
  });
  return { text: cells.join(""), changes, lines };
}
