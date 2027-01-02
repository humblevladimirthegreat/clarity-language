// The templates that write an agent summary's sentence from a row's structured fields (grammar-tables.md#rows): an
// `agentText` entry `{ anchor, template }` names one, and the row's own fields fill it, spelled through the form tables
// and the inventory. A template throws {@link MissingField} on a field it has no words for (`templateProblem` names it)
// and never says less than its fields hold. No sentence here depends on a row's `summary`, `message` or another string
// written by hand.
//
// Pure, with no Node API: the caller gives the inventory.
import { invariant } from "../assert.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { memberJobs, memberSpelling } from "../forms/set-jobs.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import type { HookJob } from "../parse/hook-jobs.js";
import { KIND_SERIES_JOBS } from "./forms/kind-series.js";
import { HOSTED_KINDS, JOB_KINDS } from "./hosted-kinds.js";
import { roleSpellings, slotForms, type Inventory } from "./render.js";
import type { SayTemplate } from "./summary-text.js";
import { effectiveTraits, FRAME_REACH_LEVELS, type TraitOrder, type TraitReach } from "./traits.js";
import type { ConstructionRow, Count, Ending, GrammarFile, HostedJob, Partner, Position, Scope, SetName, Slot, SlotRoot, TemplateKind, WordKind } from "./types.js";
import type { FamilyRow } from "./solver-types.js";

type Fields = Pick<ConstructionRow, "id" | "slots" | "slotsList" | "seats" | "endings" | "hosted" | "partner" | "at" | "notAt" | "atOnly" | "count" | "dependsOn" | "predicate" | "rejection" | "message" | "reads">;
/** What a template reads: the row's fields, the file's English for parser set members, the family rows, and the inventory. */
export type TemplateInput = { row: Fields; file: Pick<GrammarFile, "memberEnglish">; families: readonly FamilyRow[]; inventory: Inventory };
/** What a template reads: with no inventory, the row check asks only whether the row's fields fill the template. */
type Input = Omit<TemplateInput, "inventory"> & { inventory: Inventory | undefined };

/** A field a template lacks on a row, or has no words for: the rule stays owned text until the field or the words exist. */
class MissingField extends Error {}
const lacks = (what: string): never => {
  throw new MissingField(what);
};

const list = (items: readonly string[], word: "or" | "and"): string => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${word} ${items.at(-1)}`);
const capital = (text: string): string => text.replace(/^\p{Ll}/u, (c) => c.toUpperCase());

// default inventory: the page's spellings, which retie respells by their tags
const spelled = <S extends Parameters<typeof memberSpelling>[0]>(set: S, job: Parameters<typeof memberSpelling<S>>[1], before = ""): string => `\`${before}${memberSpelling(set, job, defaultFormInventory())}\`{data-form=${set}.${job}}`;
/** An ending as a summary writes it, with its fragment tag. */
const endingText = (e: Ending): string => spelled("parser.WORD_ENDING_CONSTRUCTIONS", e, "-");
const vowelText = (v: VowelJob): string => spelled("form.vowelSeries", v);
/** A role letter by its sound, as the pages write it (`/ɡ/` with the sound's own sign). */
const letterText = (role: NonNullable<Slot["roles"]>[number]): string => (role === "adjective" ? "`/ɡ/`" : `\`/${roleSpellings([role])[0]}/\``);
const PLURAL = "`-x`{data-form=form.pluralMark.plural}";
const HOSTED_B = "`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}";

// ---- the English of the closed lists

const HOOK_WORDS: Record<HookJob, string | undefined> = {
  discourse: "discourse hook",
  clause: "in-clause hook",
  extraNoun: "extra-noun hook",
  genitive: undefined,
  stray: undefined,
  plainLandmark: undefined,
  span: "range hook",
  resume: "point-back hook",
  zone: undefined,
};
const KIND_WORDS: Record<WordKind, string> = { hook: "hook", act: "act word", standIn: "stand-in", linker: "linker" };
/** The parser sets a slot names by kind; the members of any other parser set are codes, not words. */
const SET_WORDS: Partial<Record<SetName, string>> = { "parser.JOIN_SERIES": "join word", "parser.STAND_IN_CONSTRUCTIONS": "stand-in", "parser.LIVE_CHANNELS": "LIVE channel", "parser.MEMORY_CHANNELS": "MEMORY channel" };
/** Where the row's word stands: the positions of {@link Position}. At `hosted` the row's word is the host, or the `/b/`, and no field says which. */
const POSITION_WORDS: Record<Position, string | undefined> = {
  turn: "before the clause in a turn",
  sentenceStart: "at the start of a sentence",
  leftEdge: "at the front of a sentence", // before or right after an act word, which the sentence need not have
  afterJoin: "at the start of a joined clause",
  afterLinker: "right after a linker",
  afterStandIn: "right after a stand-in",
  afterTopic: "right after a topic word",
  clauseStart: "first in a clause",
  beforeVerb: "before the verb",
  afterVerb: "right after the verb",
  afterFreeWord: "right after an `/h/` word or a point-back hook, in a sentence with a verb",
  beforeJoin: "right before a clause join",
  clauseEnd: "last in a clause",
  listFirst: "first in a list",
  listLast: "right before a list's join word",
  afterListJoin: "right after a list's join word",
  hosted: undefined,
  anywhere: "anywhere in a clause",
};
/** What a partner or a count reads: how far its rule reaches. */
const SCOPE_WORDS: Record<Scope, string> = { unitList: "clause or island", clause: "clause", listPart: "part of a list", island: "island", sentence: "sentence", talk: "conversation" };

// ---- slots in words

/** A slot's words: a head and what follows it (`hook` + `in -n`), or the forms it names. */
type SlotWords = { head: string; after: string[]; forms?: undefined } | { forms: string[]; after: string[] };
/** The most forms a sentence lists for one slot; a longer set needs a name of its own. */
const MAX_FORMS = 8;

/** Slots that differ only in their join series, as one: the series in `roots`. */
type SlotGroup = { slot: Slot; roots?: SlotRoot[] };
function grouped(slots: readonly Slot[]): SlotGroup[] {
  const groups = new Map<string, SlotGroup>();
  for (const slot of slots) {
    const { root, ...rest } = slot;
    if (slot.set !== "parser.JOIN_SERIES" || root === undefined) {
      groups.set(JSON.stringify(slot), { slot });
      continue;
    }
    const key = `series ${JSON.stringify(rest)}`;
    const held = groups.get(key);
    if (held) held.roots!.push(root);
    else groups.set(key, { slot, roots: [root] });
  }
  return [...groups.values()];
}

/** Reads a slot field by field, so that a field no line below takes is a missing word and not a condition left unsaid. */
function slotWords({ slot, roots }: SlotGroup, input: Input): SlotWords {
  const left = new Set(Object.keys(slot));
  const take = <K extends keyof Slot>(key: K): Slot[K] => {
    left.delete(key);
    return slot[key];
  };
  const after: string[] = [];
  const letters = slot.roles?.length ? `${list(slot.roles.map(letterText), "or")} ` : "";
  let head: string | undefined;
  let forms: string[] | undefined;
  if (slot.set === "parser.KIND_SERIES") {
    take("set");
    head = `${letters}join word`;
    take("roles");
    after.push(`with the vowel ${list(KIND_SERIES_JOBS.jobs.map(joinVowel), "or")}`);
  } else if (slot.set?.startsWith("parser.")) {
    head = `${letters}${SET_WORDS[slot.set] ?? lacks(`a name for the words of \`${slot.set}\``)}`;
    take("roles");
    const vowels = roots ?? (slot.root === undefined ? [] : [slot.root]);
    if (vowels.length) {
      take("root");
      if (slot.set !== "parser.JOIN_SERIES") lacks(`words for one member of \`${slot.set}\``);
      after.push(`with the vowel ${list(vowels.map(joinVowel), "or")}`);
    }
    take("set");
  } else if (slot.set) {
    forms = wordsOf({ slot: { set: take("set")!, ...(slot.root === undefined ? {} : { root: take("root")! }), ...(slot.roles ? { roles: take("roles")! } : {}) }, input }).map((w) => `\`${w.form}\``);
    if (forms.length > MAX_FORMS) lacks(`a name for the ${forms.length} words of \`${slot.set}\``);
  } else if (slot.pointerVowel) {
    head = `${letters}role pointer`;
    take("roles");
    after.push(`with the vowel ${list(take("pointerVowel")!.map(vowelText), "or")}`);
    const part = take("part");
    if (part) after.push(`for the part ${list(part.map(letterText), "or")}`);
  } else if (slot.tagVowels !== undefined) {
    head = `${letters}${take("tagVowels") === 2 ? "tag pair" : "tag"}`;
    take("roles");
  } else if (slot.unit?.length === 1 && slot.unit[0] === "predicate") {
    take("unit");
    head = `${letterText("adjective")} predicate`;
    const hosts = take("hosts");
    if (hosts !== undefined) after.push(`${hosts ? "with a" : "with no"} ${HOSTED_B} word`);
  } else if (slot.job?.length === 1 && HOOK_WORDS[slot.job[0]!]) {
    head = HOOK_WORDS[take("job")![0]!]!;
    if (slot.kind === "hook") take("kind");
  } else if (slot.kind) {
    head = `${letters}${KIND_WORDS[take("kind")!]}`;
    take("roles");
  } else if (slot.family?.length === 1 && slot.family[0] === "number") {
    take("family");
    head = `${letters}number`;
    take("roles");
  } else if (slot.landmark) {
    take("landmark");
    head = `${letters}direction word`;
    take("roles");
    after.push("with a landmark");
  } else if (slot.bl) {
    take("bl");
    take("roles");
    head = `${HOSTED_B} word`;
  } else if (slot.roles?.length) {
    take("roles");
    head = `${letters}word`;
  } else if (!left.size) lacks("a `slot` that says which word it is: `{}` is any");
  else return lacks(`a slot field that says which word it is: \`${[...left].join("`, `")}\` only narrow one`);
  const endings = take("endings");
  if (endings?.length) after.push(`in ${list(endings.map(endingText), "or")}`);
  const not = take("notEndings");
  if (not?.length) after.push(`in any ending but ${list(not.map(endingText), "or")}`);
  const plural = take("plural");
  if (plural !== undefined) after.push(`${plural ? "with" : "with no"} ${PLURAL}`);
  const sign = slot.body && Object.keys(slot.body).length === 1 ? slot.body.sign : undefined;
  if (sign) {
    take("body");
    after.push(`with a ${list(sign.map((m) => `\`${m}\``), "or")} sign`);
  }
  const [field] = left;
  if (field) lacks(`words for the slot field \`${field}\``);
  return forms ? { forms, after } : { head: head!, after };
}

/** A join series' vowel, tagged by its job. */
function joinVowel(root: SlotRoot): string {
  if (typeof root !== "string") return lacks("a join series as the slot's `root`");
  return spelled("parser.JOIN_SERIES", root as Parameters<typeof memberSpelling<"parser.JOIN_SERIES">>[1]);
}

const article = (text: string): string => (/^(?:`\/?[aeouh]|[aeiou])/.test(text) && !text.startsWith("one") ? "an" : "a");
/** A slot as a noun phrase; `bare` leaves the article out (*no hook in `-n`*). */
const phrase = (slot: Slot, input: Input, bare = false): string => groupPhrase({ slot }, input, bare);
function groupPhrase(group: SlotGroup, input: Input, bare: boolean): string {
  const w = slotWords(group, input);
  const text = [w.forms ? list(w.forms, "or") : w.head, ...w.after].join(" ");
  return w.forms || bare ? text : `${article(text)} ${text}`;
}
const phrases = (slots: readonly Slot[], input: Input, bare = false): string => list(grouped(slots).map((g) => groupPhrase(g, input, bare)), "or");

/** The inventory words a slot names, each once, with their English. */
function wordsOf({ slot, input }: { slot: Slot; input: Input }): { form: string; english: string }[] {
  if (!input.inventory) return []; // the row check: the fields fill the template, whatever the words are
  const seen = new Map<string, string>();
  for (const { entries } of slotForms(slot, input.inventory, input.file.memberEnglish ?? [])) for (const e of entries) if (!seen.has(e.form)) seen.set(e.form, e.english);
  invariant(seen.size > 0, "a template's slot names no word of the inventory");
  return [...seen].map(([form, english]) => ({ form, english }));
}

/** The slot fields that name words of the inventory; any other is a condition a list of the words would leave unsaid. */
const NAMED_FIELDS = new Set(["roles", "set", "root"]);

/** The words the row's slots name, for a template that lists them. */
function words(input: Input): { form: string; english: string }[] {
  const slots = input.row.slots ?? [];
  if (!slots.length) lacks("`slots`: the row names no word");
  const seen = new Map<string, string>();
  for (const slot of slots) {
    if (!slot.set) lacks("a `set` on each slot");
    const extra = Object.keys(slot).find((k) => !NAMED_FIELDS.has(k));
    if (extra) lacks(`words for the slot field \`${extra}\``);
    for (const w of wordsOf({ slot, input })) if (!seen.has(w.form)) seen.set(w.form, w.english);
  }
  return [...seen].map(([form, english]) => ({ form, english }));
}

// ---- the templates

/** The kinds of `/b/` no job of the word takes, in the words the rejection message uses, the kinds of thing as *a noun or a name*. */
function refusedKinds(jobs: readonly HostedJob[]): string[] {
  const taken = new Set(jobs.flatMap((j): readonly string[] => JOB_KINDS[j].kinds));
  const when = (["offset", "date"] as const).filter((k) => !taken.has(k)).map((k) => HOSTED_KINDS[k].english);
  return taken.has("thing") ? when : [HOSTED_KINDS.noun.english, HOSTED_KINDS.name.english, ...when];
}

/** The row's own rule, for a sentence that names no word: a row that raises another row's rejection is one case of that rule, and no field says of what. */
const ownRule = (row: Fields): void => {
  if (row.rejection !== undefined && row.rejection !== row.id) lacks(`the word its letters or endings are of: the row is one case of \`${row.rejection}\``);
};

/** A field a row states alone: on itself, or as the one field of the one slot of a `slotsList`, which says whether the row takes or refuses it. */
const alone = <K extends "endings" | "roles">(row: Fields, own: Slot[K], key: K): NonNullable<Slot[K]> | undefined =>
  own?.length ? own : row.slotsList && row.slots?.length === 1 && row.slots[0]![key]?.length && Object.keys(row.slots[0]!).length === 1 ? row.slots[0]![key]! : undefined;

/** Whether the row says what is not a sentence: it raises a rejection. */
const rejects = (row: Fields): boolean => row.rejection !== undefined || row.message !== undefined;

/** The rule holds only through a check a function runs, or a wider reading: no field states that part. */
function wholeRule(row: Fields): void {
  if (row.predicate !== undefined) lacks("a field for the check `predicate` runs");
  if (row.dependsOn !== undefined && row.dependsOn !== "none") lacks("words for `dependsOn`");
  if (row.atOnly) lacks("words for `atOnly`");
}

const positions = (row: Fields): string => {
  const at = row.at ?? lacks("`at`");
  const named = (ps: readonly Position[]) => list(ps.map((p) => POSITION_WORDS[p] ?? lacks(`words for the position \`${p}\``)), "or");
  return named(at) + (row.notAt?.length ? `, but not ${named(row.notAt)}` : "");
};

/** A partner rule: what the word needs, refuses or may take beside it or in its scope. */
function partnerText(p: Partner, input: Input): string {
  const { row } = input;
  for (const k of ["except", "unlessHosted", "agree", "amount", "offset", "whenEnding"] as const) if (p[k] !== undefined) lacks(`words for the partner field \`${k}\``);
  const host = phrases(row.slots ?? lacks("`slots`"), input);
  const partner = phrase(p.slot, input);
  const many = p.count === undefined ? partner : p.count === 1 ? `one ${phrase(p.slot, input, true)}` : lacks("words for a partner `count` over one");
  const unless = p.unlessEnding ? `, unless it ends in ${list(p.unlessEnding.map(endingText), "or")}` : "";
  const over = p.skip ? ` (${list(p.skip.map(letterText), "or")} words between them aside)` : "";
  if (!p.adjacent) {
    const scope = SCOPE_WORDS[p.scope ?? lacks("a `scope` for a partner that is not adjacent")];
    if (p.side !== "both") lacks("words for a side of the word that is not adjacent");
    if (p.need === "forbidden") return `${capital(host)} never shares a ${scope} with ${partner}${unless}${over}.`;
    return `${capital(host)} ${p.need === "required" ? "needs" : "may have"} ${many} in the same ${scope}${unless}${over}.`;
  }
  const side = p.side === "both" ? "on each side of it" : `right ${p.side} it`;
  if (!rejects(row)) return `${capital(host)} may have ${many} ${side}${unless}${over}.`; // the row accepts the pair and refuses nothing
  if (p.need === "forbidden") return `${capital(partner)} never goes right ${p.side === "both" ? "before or after" : p.side} ${host}${unless}${over}.`;
  return `${capital(host)} ${p.need === "required" ? "needs" : "may have"} ${many} ${side}${unless}${over}.`;
}

/** How many of a kind a scope holds. */
function countText(c: Count, input: Input): string {
  const scope = SCOPE_WORDS[c.scope];
  const any = Object.keys(c.slot).length === 0;
  const what = any ? "word" : phrase(c.slot, input, true);
  const roles = c.key === "distinctRoles";
  const of = (n: number): string => (roles ? (n === 1 ? "one role" : `${n} roles`) : any ? `${n === 1 ? "one word" : `${n} words`}` : n === 1 ? `one ${what}` : lacks("words for a count of more than one of a slot"));
  const range = c.min !== undefined && c.min === c.max ? `exactly ${of(c.min)}` : [...(c.min ? [`at least ${of(c.min)}`] : []), ...(c.max === undefined ? [] : [`at most ${of(c.max)}`])].join(" and ");
  if (!range) lacks("a `min` or a `max`");
  const per = c.key === "perWordRole" ? " for each role letter" : c.key === "perRole" ? " for each role" : "";
  const when = c.when ? ` when it holds ${phrase(c.when, input)}` : "";
  return `${capital(article(scope))} ${scope} ${roles ? "fills" : "holds"} ${range}${per}${when}.`;
}

/** What each reach covers, as {@link TraitReach} names it. */
const REACH_WORDS: Record<TraitReach, string> = {
  word: "Covers only the word next to it",
  operand: "Covers only the phrase it goes with",
  span: "Covers only what its brackets hold",
  clause: "Covers its whole clause",
  onward: "Covers everything after it in its clause",
  sentence: "Covers the whole turn",
  talk: "Covers what follows in the conversation",
};
/** How it orders with the other words that cover as much; an operand's order is its word's. */
const ORDER_WORDS: Record<TraitOrder, string> = { text: "next to another word that covers as much, the earlier covers the later", covers: "wherever it stands, it covers the others", free: "its place next to the others changes nothing", none: "" };

/** The slot fields a word of any family may have, which name no word of their own. */
const ANY_WORD_FIELDS = new Set(["roles", "endings", "notEndings", "plural"]);

/** Each template writes its sentence from an input, or throws the field it lacks. */
const TEMPLATES: Record<TemplateKind, (input: Input) => string> = {
  /** What a `/b/` right after the word may be. */
  hosted: (input) => {
    const hosted = input.row.hosted ?? lacks("`hosted`");
    if (hosted.some((h) => typeof h !== "string")) lacks("one list of jobs: its words differ in their jobs (`when`)");
    const jobs = hosted as HostedJob[];
    const after = phrases(input.row.slots ?? lacks("`slots`"), input);
    const refused = refusedKinds(jobs);
    const allowed = jobs.length ? `Only ${list(jobs.map((j) => JOB_KINDS[j].english), "or")}` : "Nothing";
    return `${allowed} goes in \`/b/\` right after ${after}${refused.length ? `: ${list(refused, "or")} there = not a sentence` : ""}.`;
  },
  /** The endings the row's word takes, or those it refuses. */
  endings: ({ row }) => {
    ownRule(row);
    const stated = alone(row, row.endings, "endings") ?? lacks("`endings`, alone on the row or on the one slot of its `slotsList`");
    if (row.slotsList !== "rejected") return `Ends ${rejects(row) ? "only " : ""}in ${list(stated.map(endingText), "or")}.`;
    // The shorter list of the two, both exact: the refused endings, or every other one.
    const others = memberJobs("parser.WORD_ENDING_CONSTRUCTIONS").filter((e) => !stated.includes(e));
    return others.length < stated.length ? `Ends only in ${list(others.map(endingText), "or")}.` : `Never ends in ${list(stated.map(endingText), "or")}.`;
  },
  /** The role letters the row's word takes, or those it refuses. */
  letters: ({ row }) => {
    ownRule(row);
    const letters = list((alone(row, row.seats, "roles") ?? lacks("`seats`, or `roles` alone on the one slot of its `slotsList`")).map(letterText), "or");
    return row.slotsList === "rejected" ? `Never goes under ${letters}.` : `Goes ${rejects(row) ? "only " : ""}under ${letters}.`;
  },
  /** The words of the row's sets, each with its English. */
  members: (input) => {
    const named = words(input);
    const bare = named.find((w) => !w.english);
    if (bare) lacks(`English for \`${bare.form}\` (the inventory row, or the file's \`memberEnglish\`)`);
    return `${named.map((w) => `\`${w.form}\` = *${w.english}*`).join("; ")}.`;
  },
  /** The words the row's `slots` list refuses. */
  slots: (input) => {
    const { row } = input;
    wholeRule(row);
    const slots = row.slotsList === "rejected" ? (row.slots ?? lacks("`slots`")) : lacks("a `slotsList` of what is refused");
    for (const s of slots) if (!Object.keys(s).some((k) => !ANY_WORD_FIELDS.has(k))) lacks("the word its letters and endings are refused on: the check runs on one family of words, and no field says which");
    const plural = slots.every((s) => s.plural === true);
    if (!plural) return `There is no ${phrases(slots, input, true)}.`;
    const singular = slots.map(({ plural: _plural, ...rest }) => rest);
    return `${capital(phrases(singular, input))} never takes ${PLURAL}.`;
  },
  /** The word beside the row's word, or in its scope. */
  partner: (input) => {
    const { row } = input;
    wholeRule(row);
    const partner = row.partner ?? lacks("`partner`");
    const text = partnerText(partner, input);
    // A join word right before the row's word says all that `afterListJoin` does.
    const joined = partner.adjacent && partner.side === "before" && (partner.slot.set === "parser.JOIN_SERIES" || partner.slot.set === "parser.KIND_SERIES");
    return row.at && !(joined && row.at.length === 1 && row.at[0] === "afterListJoin") ? `${capital(positions(row))}, ${text.replace(/^An? /, (a) => a.toLowerCase())}` : text;
  },
  /** The positions the row's word takes, or those it refuses. */
  at: (input) => {
    const { row } = input;
    wholeRule(row);
    if (row.partner) lacks("a rule on the position alone: the row has a `partner`");
    const host = capital(phrases(row.slots ?? lacks("`slots`"), input));
    return `${host} ${rejects(row) ? "never stands" : "may stand"} ${positions(row)}.`;
  },
  /** How many of a kind one scope holds. */
  count: (input) => {
    wholeRule(input.row);
    return countText(input.row.count ?? lacks("`count`"), input);
  },
  /** How far the row's frame family reaches, and how it orders with the other words that reach as far. */
  reach: ({ row, families, inventory }) => {
    const { family: name, classKey: key } = row.reads ?? {};
    if (!name || !key) return lacks("`reads.family` with `reads.classKey`");
    if (!inventory) return "";
    const family = families.find((f) => f.family === name);
    const form = family?.forms.find((f) => f.key === key);
    if (!family || !form) return lacks(`a form \`${key}\` on a family row \`${name}\``);
    const traits = effectiveTraits(family, family.members?.find((m) => m.keys?.includes(key)));
    if (form.reach === "nested") lacks("words for a frame of a nested reading");
    const reach = form.reach === "clause" ? traits.reach! : FRAME_REACH_LEVELS[form.reach];
    const alone = reach === "word" || reach === "operand";
    // A remark commutes with the other remarks and a ground with the remarks, whatever `order` says (traits.ts).
    if (!alone && (traits.layer === "remark" || traits.layer === "ground")) lacks(`words for the order of a \`${traits.layer}\``);
    const order = alone ? "" : ORDER_WORDS[traits.order!];
    return `${REACH_WORDS[reach]}${order ? `; ${order}` : ""}.`;
  },
};

/** What a template lacks on a row, as the missing field it names, or undefined where the row's fields fill it. A word with no English shows only when the sentence is written. */
export function templateProblem(kind: TemplateKind, row: Fields): string | undefined {
  try {
    TEMPLATES[kind]({ row, file: {}, families: [], inventory: undefined });
    return undefined;
  } catch (e) {
    if (e instanceof MissingField) return e.message;
    throw e;
  }
}

/** The sentence a template writes from a row; throws where a field or a word is missing. */
export function templateText(kind: TemplateKind, input: TemplateInput): string {
  try {
    return TEMPLATES[kind](input);
  } catch (e) {
    if (e instanceof MissingField) throw new Error(`the \`${kind}\` template needs ${e.message}`);
    throw e;
  }
}

/** The writer of the files' template sentences over an inventory; throws on a file it was not given. */
export const templateSay = (files: readonly GrammarFile[], inventory: Inventory): SayTemplate => {
  const byName = new Map(files.map((f) => [f.file, f]));
  const families = files.flatMap((f) => f.families ?? []);
  return ({ template, row, file, anchor, owner }) => {
    const held = byName.get(file);
    invariant(held, `${owner} in ${anchor}: no grammar file ${file}`);
    return templateText(template, { row, file: held, families, inventory });
  };
};
