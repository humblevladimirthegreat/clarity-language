/**
 * The cases of the laws (laws.ts, docs/meta/truth-check.md#laws): from each statement, the second one its law speaks of. The
 * rule that picks a partner is beside the function that makes each law's cases.
 */
import { invariant } from "../assert.js";
import { familyRoots } from "../english-helper/coverage.js";
import { CORPUS_PARSER, parseExample } from "../find/examples.js";
import type { FoundWord } from "../find/query.js";
import { memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { GrammarFile } from "../grammar/types.js";
import { canonicalText } from "../interpret/equal.js";
import { checkedDenialOf, isStatement, questionOf } from "../interpret/self-answer.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { nameKey } from "../parse/resolve.js";
import { unlessRejected } from "../parse/try-parse.js";
import type { LawCase } from "./laws.js";

/** A sentence that claims something, with what the laws read of it. */
export type Statement = { from: string; text: string; reading: Reading; words: readonly FoundWord[]; /** The roots of the names in its noun roles. */ names: readonly string[]; /** Its plain act words. */ acts: readonly string[]; roots: ReadonlySet<string> };

/** The roots of the names that stand in for *someone new*, in the order they are taken; none is the speaker's (`askSolver`). */
const CAST = ["azozo", "alazu", "ahela", "alo"] as const;
/** The name the check's statements are said under, which no swap takes. */
const SPEAKER_ROOT = "olowo";
/** How many people and acts of a statement the short questions name. */
const [PEOPLE, ACTS] = [2, 2];
/** How many partners *order* gives each statement. */
const ORDER_PARTNERS = 3;
/** A plain sentence that names nobody: one that reads otherwise beside a statement shows that the statement reaches past its period. */
const PLAIN = "zebayol vozuyel.";

const NOUN_ROLES: ReadonlySet<string | undefined> = new Set([ROLE.subject, ROLE.object, ROLE.extraNoun]);

const rootsOf = ({ word }: FoundWord): readonly string[] => familyRoots(word.family);

/** The sentence read, or undefined when the parser rejects it, or it claims nothing. */
export function statementOf(from: string, text: string, tables: ClassifyTables): Statement | undefined {
  const parsed = parseExample(text, "sentence", tables, CORPUS_PARSER);
  const reading = parsed?.readings[0];
  if (!parsed || !reading || !isStatement(reading)) return undefined;
  const words = parsed.words.filter(({ position }) => position >= 0);
  const names = words.flatMap((found) => (NOUN_ROLES.has(found.word.pos) && rootsOf(found).length === 1 && !found.word.plural ? (nameKey(found.word) ?? []) : []));
  const acts = words.filter(({ word }) => word.pos === ROLE.verb && word.family.kind === "content" && word.ending === ENDING.concrete && !word.plural).map(({ word }) => word.raw);
  return { from, text, reading, words, names: [...new Set(names)], acts: [...new Set(acts)], roots: new Set(words.flatMap(rootsOf)) };
}

/** Someone the statement does not name. */
const someoneNew = (names: readonly string[]): string => {
  const root = CAST.find((one) => !names.includes(one));
  invariant(root, `a statement names all of ${CAST.join(", ")}`);
  return root;
};

/** The short questions about a statement: whether each of the first people it names, and someone it does not, does each of its first acts. */
function shortQuestions(names: readonly string[], acts: readonly string[]): string[] {
  const people = names.slice(0, PEOPLE);
  return [...people, someoneNew(people)].flatMap((name) => acts.slice(0, ACTS).map((act) => `${onEnding(`${memberText("form.roleLetter", ROLE.subject)}${name}`, ENDING.named)} ${act}.`));
}

/** The questions asked after a statement: its own, then the short ones. */
const questionsAbout = (one: Statement, tables: ClassifyTables): string[] => [questionOf(one.text, one.reading, tables), ...shortQuestions(one.names, one.acts)];

const alike = (asked: readonly string[]): [string, string][] => [...new Set(asked)].map((question) => [question, question]);

/** The text with two names swapped wherever a word is built on one of them: named, resumed, or a holder's. */
export function swapNames(text: string, one: string, other: string): string {
  return text.replaceAll(new RegExp(`${one}|${other}`, "g"), (root) => (root === one ? other : one));
}

/** *Names*: each statement that names someone, with that name and the next one swapped, or someone new put in for the only one. */
export function namesCases(statements: readonly Statement[], tables: ClassifyTables): LawCase[] {
  return statements.flatMap((one) => {
    const [first, second = someoneNew(one.names)] = one.names.filter((name) => name !== SPEAKER_ROOT);
    if (first === undefined) return [];
    const swapped = (text: string) => swapNames(text, first, second);
    return [{ law: "names" as const, from: one.from, sides: [one.text, swapped(one.text)] as const, asks: questionsAbout(one, tables).map((asked) => [asked, swapped(asked)] as const) }];
  });
}

/** Whether a statement points at nothing outside it, forward or back: no word of it resumes what it does not hold, and a plain sentence after it, or before it, reads as it does alone. */
function standsAlone({ text, reading, words }: Statement, tables: ClassifyTables): boolean {
  if (reading.links.some(({ kind, to }) => kind === "anaphor" && !to)) return false;
  // *Does the same with Azozon* (`vazozor`, resume-sense.md#resuming-in-a-different-role) resumes an act by a name in it, and has no link.
  const resumes = words.some((found, i) => found.word.ending === ENDING.resume && found.word.pos === ROLE.verb && !words.slice(0, i).some((before) => rootsOf(before).some((root) => rootsOf(found).includes(root))));
  return !resumes && readAsAlone(text, PLAIN, tables) && readAsAlone(PLAIN, text, tables);
}

/** Whether two sentences read, one after the other, as each does alone. */
function readAsAlone(first: string, second: string, tables: ClassifyTables): boolean {
  const read = (text: string) => unlessRejected(() => canonicalText(text, tables).sentences);
  const [both, one, other] = [read(`${first} ${second}`), read(first), read(second)];
  return !!both && !!one && !!other && JSON.stringify(both) === JSON.stringify([...one, ...other]);
}

const sharesRoot = (one: Statement, other: Statement): boolean => [...other.roots].some((root) => one.roots.has(root));

/** The statements after the one at `at`, round to it again. */
function* after<T>(all: readonly T[], at: number): Generator<T> {
  for (let k = 1; k < all.length; k++) yield all[(at + k) % all.length]!;
}

/**
 * *Order* and *more said*, over the statements that point at nothing outside them. *Order* takes each with the next ones
 * that share a root with it, since two that share none have nothing to disagree on, where both orders read as each
 * sentence does alone. *More said* takes each with the next one that shares no root, said after it and before it.
 */
export function pairCases(statements: readonly Statement[], tables: ClassifyTables): LawCase[] {
  const alone = statements.filter((one) => standsAlone(one, tables));
  return alone.flatMap((one, at) => {
    const cases: LawCase[] = [];
    const about = questionsAbout(one, tables);
    for (const other of after(alone, at)) {
      if (other.text === one.text || !sharesRoot(one, other)) continue;
      if (!readAsAlone(one.text, other.text, tables) || !readAsAlone(other.text, one.text, tables)) continue;
      cases.push({ law: "order", from: one.from, sides: [`${one.text} ${other.text}`, `${other.text} ${one.text}`], asks: alike([...about, ...questionsAbout(other, tables)]) });
      if (cases.length === ORDER_PARTNERS) break;
    }
    for (const other of after(alone, at)) {
      if (sharesRoot(one, other)) continue;
      for (const said of [`${one.text} ${other.text}`, `${other.text} ${one.text}`]) cases.push({ law: "more", from: one.from, sides: [one.text, said], asks: alike(about) });
      break;
    }
    return cases;
  });
}

/** *Clashes*: each statement with its own denial, in either order. */
export function clashCases(statements: readonly Statement[], tables: ClassifyTables): LawCase[] {
  return statements.flatMap(({ from, text, reading }) => {
    const denial = checkedDenialOf(text, reading, tables);
    if (denial === undefined) return [];
    return [{ law: "clashes" as const, from, sides: [`${text} ${denial}`, `${denial} ${text}`] as const, asks: alike([questionOf(text, reading, tables)]) }];
  });
}

/** The sentences of a text: split after a period outside every bracket. */
export function sentencesOf(text: string): string[] {
  const out: string[] = [];
  let [depth, from] = [0, 0];
  for (const [i, char] of [...text].entries()) {
    if ("[<".includes(char)) depth++;
    else if ("]>".includes(char)) depth--;
    else if (!depth && ".?!".includes(char) && text[i + 1] === " ") out.push(text.slice(from, (from = i + 2) - 1));
  }
  return [...out, text.slice(from)];
}

/**
 * A sentence with each resume in it said out as the word it resumes, once on each ending, where the text says the root in both
 * its senses (resume-sense.md#resume-sense). A resume that is asked picks its sense after what the text said, so only the word
 * itself asks which sense the text's own resume had.
 */
function sensesAsked(one: Statement, said: readonly FoundWord[], tables: ClassifyTables): string[] {
  const senses = [ENDING.concrete, ENDING.abstract] as const;
  return one.words.flatMap(({ word }) => {
    if (word.ending !== ENDING.resume || word.family.kind !== "content" || word.family.roots.length !== 1 || word.plural) return [];
    const root = word.family.roots[0]!;
    const stem = word.raw.slice(0, word.raw.indexOf(root) + root.length);
    if (!senses.every((sense) => said.some((found) => found.word.ending === sense && found.word.family.kind === "content" && rootsOf(found).join() === root))) return [];
    return senses.flatMap((sense) => statementOf(one.from, one.text.replace(word.raw, onEnding(stem, sense)), tables) ?? []).map(({ text, reading }) => questionOf(text, reading, tables));
  });
}

/** The questions about a text that may be several sentences: each sentence that claims something, asked, with its resumes said out where the text has both senses of one, and the short ones about all of it. */
function questionsOfText(from: string, text: string, tables: ClassifyTables): string[] {
  const read = sentencesOf(text).flatMap((sentence) => statementOf(from, sentence, tables) ?? []);
  if (!read.length) return [];
  // A sentence that a hook opens reads only after the one before it, so its people and acts come from the whole text.
  const said = [...read, ...[statementOf(from, text, tables) ?? []].flat()];
  const words = said.flatMap((one) => one.words);
  return [...read.flatMap((one) => [questionOf(one.text, one.reading, tables), ...sensesAsked(one, words, tables)]), ...shortQuestions([...new Set(said.flatMap(({ names }) => names))], [...new Set(said.flatMap(({ acts }) => acts))])];
}

/** *Same* and *differ*: the pairs of texts the grammar rows hold under those names (`files` expanded), each once, where both claim something. */
export function rowCases(files: readonly GrammarFile[], tables: ClassifyTables): LawCase[] {
  const seen = new Set<string>();
  const parses = (text: string) => unlessRejected(() => canonicalText(text, tables)) !== undefined;
  return files.flatMap((file) => file.constructions ?? []).flatMap((row) =>
    (["same", "differ"] as const).flatMap((law) =>
      (row[law] ?? []).flatMap(([a, b]): LawCase[] => {
        const key = `${law}\n${a}\n${b}`;
        if (seen.has(key)) return [];
        seen.add(key);
        const [ofA, ofB] = [questionsOfText(row.id, a, tables), questionsOfText(row.id, b, tables)];
        // A question that only one side's words let the parser read is not asked: the two have no answer to compare.
        const asks = alike([...ofA, ...ofB]).filter(([question]) => parses(`${a} ${question}`) && parses(`${b} ${question}`));
        return ofA.length && ofB.length && asks.length ? [{ law, from: row.id, sides: [a, b], asks }] : [];
      }),
    ),
  );
}

/** Every case of every law, over statements of distinct texts and the rows' pairs. */
export const lawCases = (statements: readonly Statement[], files: readonly GrammarFile[], tables: ClassifyTables): LawCase[] => [
  ...namesCases(statements, tables),
  ...pairCases(statements, tables),
  ...clashCases(statements, tables),
  ...rowCases(files, tables),
];
