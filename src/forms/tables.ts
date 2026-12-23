/**
 * Form tables: the list of the tables under `src/grammar/forms/`, and the resolver that turns a table's members into
 * spellings ([grammar tables § Inventories](../../docs/meta/grammar-tables.md#inventories)). A member that names
 * another set's member (`same`) takes its spelling, from another table or from a data file through
 * `src/grammar/data-forms.generated.ts`, less the spelling `drop` names off its end and `dropStart` off its start. A member
 * made of parts (`parts`) is spelled by joining them. The site bundles the parser, which reads these, so this module uses
 * no Node API.
 */
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { BAR_SERIES_FORMS } from "../grammar/forms/bar-series.js";
import { BINDER_SERIES_FORMS } from "../grammar/forms/binder-series.js";
import { CLEARING_LINKERS_FORMS } from "../grammar/forms/clearing-linkers.js";
import { DIGIT_FORMS } from "../grammar/forms/digit.js";
import { DIRECTIVE_ACTS_FORMS } from "../grammar/forms/directive-acts.js";
import { ENDINGS_FORMS } from "../grammar/forms/endings.js";
import { EXTRA_NOUN_HOOKS_FORMS } from "../grammar/forms/extra-noun-hooks.js";
import { FORCE_VOWEL_FORMS } from "../grammar/forms/force-vowel.js";
import { NUMBER_MARKER_FORMS } from "../grammar/forms/number-marker.js";
import { LETTER_FORMS } from "../grammar/forms/letter.js";
import { LETTER_NAME_FORMS } from "../grammar/forms/letter-name.js";
import { NUMBER_WORD_FORMS } from "../grammar/forms/number-word.js";
import { PLURAL_MARK_FORMS } from "../grammar/forms/plural-mark.js";
import { VOWEL_SERIES_FORMS } from "../grammar/forms/vowel-series.js";
import { WORD_MARK_FORMS } from "../grammar/forms/word-mark.js";
import { HOOK_EXTRA_NOUN_FORMS } from "../grammar/forms/hook-extra-noun.js";
import { HOOK_FORM_CONSTRUCTIONS_FORMS } from "../grammar/forms/hook-form-constructions.js";
import { HOOK_IN_CLAUSE_FORMS } from "../grammar/forms/hook-in-clause.js";
import { JOIN_BY_POS_FORMS } from "../grammar/forms/join-by-pos.js";
import { JOIN_JOB_STANDALONE_FORMS } from "../grammar/forms/join-job-standalone.js";
import { JOIN_SERIES_CONSTRUCTIONS_FORMS } from "../grammar/forms/join-series-constructions.js";
import { JOIN_SERIES_FORMS } from "../grammar/forms/join-series.js";
import { KIND_SERIES_FORMS } from "../grammar/forms/kind-series.js";
import { LINKER_ENGLISH_FORMS } from "../grammar/forms/linker-english.js";
import { LIVE_CHANNELS_FORMS } from "../grammar/forms/live-channels.js";
import { MEMORY_CHANNELS_FORMS } from "../grammar/forms/memory-channels.js";
import { POINT_BACK_HOOKS_FORMS } from "../grammar/forms/point-back-hooks.js";
import { RANGE_MEMBER_CONSTRUCTIONS_FORMS } from "../grammar/forms/range-member-constructions.js";
import { RANK_SERIES_FORMS } from "../grammar/forms/rank-series.js";
import { REPORTED_CHANNELS_FORMS } from "../grammar/forms/reported-channels.js";
import { RESPECTIVELY_ENDINGS_FORMS } from "../grammar/forms/respectively-endings.js";
import { ROLE_LETTER_FORMS } from "../grammar/forms/role-letter.js";
import { SCALE_SERIES_FORMS } from "../grammar/forms/scale-series.js";
import { SEQUENCE_SERIES_FORMS } from "../grammar/forms/sequence-series.js";
import { SPAN_ENDPOINT_KIND_FORMS } from "../grammar/forms/span-endpoint-kind.js";
import { SPAN_VOWELS_FORMS } from "../grammar/forms/span-vowels.js";
import { STACKED_JOIN_R_POS_FORMS } from "../grammar/forms/stacked-join-r-pos.js";
import { STACKED_R_EXEMPT_VOWELS_FORMS } from "../grammar/forms/stacked-r-exempt-vowels.js";
import { STAND_IN_CONSTRUCTIONS_FORMS } from "../grammar/forms/stand-in-constructions.js";
import { TIME_HOOKS_FORMS } from "../grammar/forms/time-hooks.js";
import { TIME_JOINS_FORMS } from "../grammar/forms/time-joins.js";
import { WORD_ENDING_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-ending-constructions.js";
import { WORD_PLURAL_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-plural-constructions.js";
import { WRITTEN_MARKER_FORMS } from "../grammar/forms/written-marker.js";
import { WRITING_MARK_FORMS } from "../grammar/forms/writing-mark.js";
import { NUMBER_ENDING_MARK_FORMS } from "../grammar/forms/number-ending-mark.js";
import { WRITTEN_PERCENT_FORMS } from "../grammar/forms/written-percent.js";
import { WRITTEN_EXPONENT_FORMS } from "../grammar/forms/written-exponent.js";
import { CODE_BREAK_FORMS } from "../grammar/forms/code-break.js";
import { DEGREE_WORDS_FORMS } from "../grammar/forms/degree-words.js";
import type { FormMember, FormTable } from "../grammar/types.js";
import { partOf } from "./form-tag.js";

/** The spellings of the data sets, by set name and then job (`closed.turn` → `command` → `yol`). */
export type DataForms = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** Every form table, parts (`form.*`) and parser sets (`parser.*`). */
export const FORM_TABLES: readonly FormTable[] = [
  DIGIT_FORMS,
  ROLE_LETTER_FORMS,
  FORCE_VOWEL_FORMS,
  NUMBER_MARKER_FORMS,
  LETTER_FORMS,
  LETTER_NAME_FORMS,
  VOWEL_SERIES_FORMS,
  WORD_MARK_FORMS,
  PLURAL_MARK_FORMS,
  NUMBER_WORD_FORMS,
  WRITTEN_MARKER_FORMS,
  WRITING_MARK_FORMS,
  NUMBER_ENDING_MARK_FORMS,
  WRITTEN_PERCENT_FORMS,
  WRITTEN_EXPONENT_FORMS,
  CODE_BREAK_FORMS,
  HOOK_EXTRA_NOUN_FORMS,
  HOOK_IN_CLAUSE_FORMS,
  JOIN_JOB_STANDALONE_FORMS,
  CLEARING_LINKERS_FORMS,
  DIRECTIVE_ACTS_FORMS,
  EXTRA_NOUN_HOOKS_FORMS,
  LINKER_ENGLISH_FORMS,
  LIVE_CHANNELS_FORMS,
  MEMORY_CHANNELS_FORMS,
  REPORTED_CHANNELS_FORMS,
  SPAN_ENDPOINT_KIND_FORMS,
  SPAN_VOWELS_FORMS,
  JOIN_SERIES_FORMS,
  RANK_SERIES_FORMS,
  BAR_SERIES_FORMS,
  SCALE_SERIES_FORMS,
  KIND_SERIES_FORMS,
  BINDER_SERIES_FORMS,
  SEQUENCE_SERIES_FORMS,
  STACKED_R_EXEMPT_VOWELS_FORMS,
  JOIN_SERIES_CONSTRUCTIONS_FORMS,
  STAND_IN_CONSTRUCTIONS_FORMS,
  POINT_BACK_HOOKS_FORMS,
  TIME_HOOKS_FORMS,
  TIME_JOINS_FORMS,
  HOOK_FORM_CONSTRUCTIONS_FORMS,
  RANGE_MEMBER_CONSTRUCTIONS_FORMS,
  WORD_ENDING_CONSTRUCTIONS_FORMS,
  ENDINGS_FORMS,
  RESPECTIVELY_ENDINGS_FORMS,
  JOIN_BY_POS_FORMS,
  STACKED_JOIN_R_POS_FORMS,
  WORD_PLURAL_CONSTRUCTIONS_FORMS,
  DEGREE_WORDS_FORMS,
];

/** The form tables by name: what a `same`, `drop` or `dropStart` reference, or a part, resolves against. */
export type FormTables = ReadonlyMap<string, FormTable>;

const TABLE_BY_NAME: FormTables = new Map(FORM_TABLES.map((table) => [table.name, table]));

/** `"closed.turn.command"` → `["closed.turn", "command"]`: a set name holds dots, a job none. */
function splitRef(ref: string): [string, string] {
  const at = ref.lastIndexOf(".");
  if (at <= 0) throw new Error(`form tables: ${ref} is no "<set>.<job>" reference`);
  return [ref.slice(0, at), ref.slice(at + 1)];
}

/**
 * The spelling a `"<set>.<job>"` reference names: a form table's member (of `tables`, the tree's by default), or a data
 * set's (`data`, the generated one by default).
 */
export function formOf(ref: string, data: DataForms = DATA_FORMS, seen: readonly string[] = [], tables: FormTables = TABLE_BY_NAME): string {
  if (seen.includes(ref)) throw new Error(`form tables: ${[...seen, ref].join(" → ")} is a loop`);
  const [set, job] = splitRef(ref);
  const table = tables.get(set);
  if (table) {
    const member = table.members.find((m) => m.job === job);
    if (!member) throw new Error(`form tables: ${set} has no member with job ${job}`);
    return memberForm(member, data, [...seen, ref], tables);
  }
  const forms = data[set];
  if (!forms) throw new Error(`form tables: ${set} is neither a form table nor a data set`);
  const form = forms[job];
  if (form === undefined) throw new Error(`form tables: ${set} has no member with job ${job}`);
  return form;
}

/** One of a member's parts as `spell` writes a member's; throws on a part that spells nothing. */
export function partForm(member: FormMember, part: string, spell: (ref: string) => string): string {
  const its = partOf(part);
  const form = "literal" in its ? its.literal : spell(its.ref);
  if (form === "") throw new Error(`form tables: the part ${part} of ${member.job} spells nothing`);
  return form;
}

/** A part of a member made of parts: another member, by its set and job, or letters no member owns. */
export type MemberPart = { readonly set: string; readonly job: string } | { readonly literal: string };

/**
 * The parts of a set's member, in the order the word spells them; undefined for a member that is not made of parts. A
 * member that names another's spelling whole (`same`) is made of that member's parts.
 */
export function partsOfMember(set: string, job: string): readonly MemberPart[] | undefined {
  const member = TABLE_BY_NAME.get(set)?.members.find((m) => m.job === job);
  if (!member || "form" in member) return undefined;
  if ("same" in member) return member.drop === undefined && member.dropStart === undefined ? partsOfMember(...splitRef(member.same)) : undefined;
  return member.parts.map((part): MemberPart => {
    const its = partOf(part);
    if ("literal" in its) return its;
    const [partSet, partJob] = splitRef(its.ref);
    return { set: partSet, job: partJob };
  });
}

/** One member's spelling, its references resolved against `data` and `tables`. */
export function memberForm(member: FormMember, data: DataForms = DATA_FORMS, seen: readonly string[] = [], tables: FormTables = TABLE_BY_NAME): string {
  if ("form" in member) return member.form;
  if ("parts" in member) return member.parts.map((part) => partForm(member, part, (ref) => formOf(ref, data, seen, tables))).join("");
  let whole = formOf(member.same, data, seen, tables);
  if (member.dropStart !== undefined) {
    const start = formOf(member.dropStart, data, seen, tables);
    if (!whole.startsWith(start) || whole.length === start.length) throw new Error(`form tables: ${member.same} (${whole}) does not start with ${member.dropStart} (${start})`);
    whole = whole.slice(start.length);
  }
  if (member.drop === undefined) return whole;
  const part = formOf(member.drop, data, seen, tables);
  if (!whole.endsWith(part) || whole.length === part.length) throw new Error(`form tables: ${member.same} (${whole}) does not end in ${member.drop} (${part})`);
  return whole.slice(0, -part.length);
}

/** A table's spellings, in its order. */
export function formsOf(table: FormTable, data: DataForms = DATA_FORMS): string[] {
  return table.members.map((member) => memberForm(member, data));
}

/** A table's spelling by job, in its order. */
export function formsByJob(table: FormTable, data: DataForms = DATA_FORMS, tables: FormTables = TABLE_BY_NAME): Record<string, string> {
  return Object.fromEntries(table.members.map((member) => [member.job, memberForm(member, data, [], tables)]));
}
