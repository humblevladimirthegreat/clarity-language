/**
 * An exact form and its looser twin: whoever is at a house is near it, and three cats are about three. "Open `-m` makes
 * the hook a looser version of its `-l` relation" (extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m), so the
 * exact one says the looser one and never the other way round (locative-relations.md#locative-relations).
 */
import { columnHookText, HOOK_MEMBER_SETS, hookParts, type HookMembers, type HookParts } from "../forms/hook-members.js";
import { membersOfText } from "../forms/set-jobs.js";
import { ENDING, VOWEL } from "../grammar/jobs.generated.js";
import { hingeSense } from "../parse/scope.js";
import type { LexWord } from "../parse/types.js";
import type { Detail } from "./types.js";

/** The hook sets' members a word is: a free hook, or the hook a hooked join holds in its own word. */
export function hookMembersOf(word: LexWord | undefined): HookMembers | undefined {
  const family = word?.family;
  return family?.kind === "hook" ? family.members : family?.kind === "joinMarker" ? family.hook : undefined;
}

/** Whether a hook on `-m` is the looser version of another: the same vowels on `-l`, but for `om` *used by*, "the one hook whose `-m` isn't a looser version" (extra-noun-hooks.md#extra-noun-purpose-tool-stance). */
const loosens = (asked: HookParts, said: HookParts): boolean => asked.ending === ENDING.abstract && said.ending === ENDING.concrete && asked.column === said.column && asked.column !== VOWEL.back;

const partsOfText = (hook: string): HookParts => hookParts(membersOfText(HOOK_MEMBER_SETS, hook));

/** The exact hook a looser one loosens (`em` → `el`), or undefined for any other hook. */
export function exactHook(hook: string): string | undefined {
  const { column, ending } = partsOfText(hook);
  return ending === ENDING.abstract && column !== VOWEL.back ? columnHookText(column) : undefined;
}

/** Whether a hook asked for is the one said, or its looser version. */
export const hookFits = (asked: string | undefined, said: string | undefined): boolean =>
  asked === said || (asked !== undefined && said !== undefined && loosens(partsOfText(asked), partsOfText(said)));

/** The details one hook word makes: a free hook with its landmark, and the hook of a range (ranges.md#ranges: `oem` "only blurs where the end falls"). */
const HOOK_DETAILS: ReadonlySet<string> = new Set(["hookJob:extraNoun", "hookJob:span"]);

/** What the key of every time hinge starts with, before its gloss (`overlay:clause_hinge:*:while`). */
export const TIME_HINGE = "overlay:clause_hinge:*:";

/** The key of *while* (`herom`, `gerom`). */
export const WHILE = `${TIME_HINGE}while`;

/** A detail's key with a closed time hinge read as the plain one it narrows: that of *only while* (`herol`) is that of *while* (`herom`). */
export const openKey = (key: string): string => (key.startsWith(TIME_HINGE) ? `${TIME_HINGE}${hingeSense(key.slice(TIME_HINGE.length))}` : key);

/**
 * Whether a detail is *while* and the other is *only while*, which says it and more: "A closed hinge keeps its own
 * reading and adds *and B is the only one*" (because-and-iff.md#closed-hinges: `herol`, `gerol`), and so does the
 * same-role word (same-role-words.md#same-role-while: `erol`). What each is during is the matcher's.
 */
export function opensHinge(query: Detail, target: Detail): boolean {
  if (target.key !== query.key) return openKey(target.key) === query.key;
  const during = [query, target].every((d) => d.key === "lexReading:sameRole" && d.values["gloss"] === "while");
  return during && query.values["ending"] === ENDING.abstract && target.values["ending"] === ENDING.concrete;
}

/** Whether a hook's detail is the looser version of another's. With a time stand-in the hooks have readings of their own (`am blarl` *in the thick of it*, hooked-joins.md#hooked-joins-time). */
export function looserDetail(query: Detail, target: Detail): boolean {
  if (query.key !== target.key || !HOOK_DETAILS.has(query.key) || query.words.length !== 1 || target.words.length !== 1) return false;
  const landmark = target.hosted;
  if (landmark?.kind === "pronoun" && (landmark.word.ending === ENDING.standInLocked || landmark.word.ending === ENDING.standInOpen)) return false;
  const [asked, said] = [hookMembersOf(query.words[0]), hookMembersOf(target.words[0])];
  return !!asked && !!said && loosens(hookParts(asked), hookParts(said));
}
