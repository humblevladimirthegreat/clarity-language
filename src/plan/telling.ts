/**
 * What the planner says in English (docs/meta/plan-planner.md#command): the descriptions' own English, with the things of
 * a step in place of their tags. Browser-safe: no Node APIs.
 */
import { thirdPerson } from "../english-verb.js";
import { memberText } from "../forms/set-jobs.js";
import { slotOf, type UiFunction } from "../generic-ui/manifest.js";
import { valueKey, type Value } from "../generic-ui/values.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import type { ActionEntry, ActionTag, Tagged } from "../interpret/actions.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { project } from "../realize/meaning.js";
import { realize } from "../realize/realize.js";
import type { Ground, Track, Wanted } from "./relevance.js";
import { wordingOf } from "./sayings.js";
import { clausesOf, type Clause, type Rules } from "./trial-copy.js";
import type { Names } from "./write-plan.js";

export type Telling = {
  /** A thing. */
  thing: (thing: Value) => string;
  /** A line of a description about the things of a step. */
  line: (entry: ActionEntry, things: Tagged<Value> | Track["things"]) => string;
  /** The call a step makes. */
  step: (step: Ground) => string;
  /** That something is so, or isn't. */
  fact: (wanted: Wanted) => string;
};

const TAGS: readonly ActionTag[] = [VOWEL.open, VOWEL.back, VOWEL.front, VOWEL.close];
const letterOf = (tag: ActionTag): string => memberText("form.vowelSeries", tag).toUpperCase();
/** *An animal, A,* says what A is as it names it. */
const NAMED_FIRST = /\b(?:an?|some|the) [\w-]+, ([A-Z])(?:,(?= )|(?=\.))/gi;
const sentence = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** English about tags, with a thing for each letter. */
const filled = (english: string, things: ReadonlyMap<string, string>): string => english.replace(/\b[A-Z]\b/g, (letter) => things.get(letter) ?? letter);

/** What a line of a description says in English of one fact, by its saying and whether it is so: *A holds O*, with the tags in the saying's order. */
type Phrases = ReadonlyMap<string, { phrase: string; tags: readonly ActionTag[] }>;

/** *E hold O*, of *that makes E hold O*, as a sentence of its own: *E holds O*. A verb is said of its things by what it does, and anything else with *is*. */
function statement(made: string, { says }: Clause): string | undefined {
  const [, who, not, rest] = /^([A-Z]) (not )?(.+)$/.exec(made) ?? [];
  if (!who || !rest) return undefined;
  if (!says.claim.verb || says.sites.includes("place")) return `${who} is ${not ?? ""}${rest.replace(/^be /, "")}`;
  return not ? `${who} does not ${rest}` : `${who} ${rest.replace(/^\S+/, (verb) => (verb === "have" ? "has" : thirdPerson(verb)))}`;
}

/** The needs, their cases, the rules' causes and the results that are one fact about tags alone. */
function phrasesOf(tools: readonly UiFunction[], rules: Rules): Phrases {
  const out = new Map<string, { phrase: string; tags: ActionTag[] }>();
  const note = (clauses: readonly Clause[] | undefined, said: string | undefined, isMade = false): void => {
    const [clause] = clauses ?? [];
    if (!clause || clauses!.length > 1 || said === undefined) return;
    const phrase = isMade ? statement(said, clause) : said;
    if (phrase === undefined) return;
    const tags = clause.of.flatMap((slot) => ("tag" in slot ? [slot.tag] : []));
    const key = `${clause.so} ${clause.says.key}`;
    if (tags.length === clause.of.length && !out.has(key)) out.set(key, { phrase, tags });
  };
  const found = (entry: ActionEntry, form: RegExp): string | undefined => form.exec(entry.english ?? "")?.[1];
  for (const { record } of tools)
    for (const { entry, condition, when } of record.needs) {
      note(clausesOf(condition), found(entry, / only if (.+)\.$/));
      if (when?.length === 1) note(clausesOf(when[0]!), found(entry, /^If ([^,]+), /));
    }
  for (const { entry, when } of rules.list) note(when, found(entry, /^If (.+?), that makes /));
  const MADE = / that makes (.+?)(?:, if .+)?\.$/;
  for (const { record } of tools) for (const { entry, result } of record.gives) note(clausesOf(result), found(entry, MADE), true);
  for (const { entry, result } of rules.list) note([result], found(entry, MADE), true);
  // *O is hidden*, where a line says only that it is not.
  for (const [key, { phrase, tags }] of [...out]) {
    const [so, ...says] = key.split(" ");
    const other = `${so !== "true"} ${says.join(" ")}`;
    if (!out.has(other) && / is /.test(phrase)) out.set(other, { phrase: / is not /.test(phrase) ? phrase.replace(" is not ", " is ") : phrase.replace(" is ", " is not "), tags });
  }
  return out;
}

export function tellingOf({ tools, rules, names, tables }: { tools: readonly UiFunction[]; rules: Rules; names: Pick<Names, "english" | "word">; tables: ClassifyTables }): Telling {
  const phrases = phrasesOf(tools, rules);
  const thing = names.english;
  /** `said`: the tags whose thing the act only says the word of. */
  const line = ({ english, text }: ActionEntry, things: Tagged<Value> | Track["things"], said: ReadonlySet<ActionTag> = new Set()): string => {
    if (english === undefined) return `«${text}»`;
    const by = new Map(TAGS.flatMap((tag): [string, string][] => { const v = (things as Tagged<Value>)[tag]; return v ? [[letterOf(tag), said.has(tag) ? `«${names.word(v)}»` : thing(v)]] : []; }));
    return sentence(filled(english.replace(/^Suppose (?:that )?/, "").replace(NAMED_FIRST, "$1"), by));
  };
  /** The claim's morph gloss, for what no line says by itself. */
  const glossed = ({ says, of, so }: Wanted): string => {
    const reading: Reading = { id: "said:0.0", source: undefined as never, frames: [...says.frames], order: [], unordered: [], claim: wordingOf(tables).claim(says, of, so), links: [], unread: [] };
    const said = realize(project([reading], tables)[0]!, tables);
    return "gloss" in said ? of.reduce((text, v) => text.replaceAll(`OPAQUE["${valueKey(v)}"]`, `{${thing(v)}}`), said.gloss) : says.key;
  };
  return {
    thing,
    line: (entry, things) => line(entry, things),
    step: ({ tool, call, step }) => {
      const words = new Set(Object.values(tool.binding.params).flatMap((p) => (p.word ? [p.from] : [])));
      const said = new Set(call.roles.flatMap((role) => (role.tag && words.has(slotOf(role)) ? [role.tag] : [])));
      return line(call.entry, step.things, said);
    },
    fact: (wanted) => {
      const said = phrases.get(`${wanted.so} ${wanted.says.key}`);
      return said ? filled(said.phrase, new Map(said.tags.map((tag, i) => [letterOf(tag), thing(wanted.of[i]!)]))) : glossed(wanted);
    },
  };
}
