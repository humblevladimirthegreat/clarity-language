/**
 * Form tables: the list of the tables under `src/grammar/forms/`, and the resolver that turns a table's members into
 * spellings ([grammar tables § Inventories](../../docs/meta/grammar-tables.md#inventories)). A member that names
 * another set's member (`same`) takes its spelling, from another table or from a data file through
 * `src/grammar/data-forms.generated.ts`, less the spelling `drop` names off its end and `dropStart` off its start. The site bundles the parser, which reads these,
 * so this module uses no Node API.
 */
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { CLEARING_LINKERS_FORMS } from "../grammar/forms/clearing-linkers.js";
import { DIGIT_FORMS } from "../grammar/forms/digit.js";
import { DIRECTIVE_ACTS_FORMS } from "../grammar/forms/directive-acts.js";
import { EXTRA_NOUN_HOOKS_FORMS } from "../grammar/forms/extra-noun-hooks.js";
import { HOOK_EXTRA_NOUN_FORMS } from "../grammar/forms/hook-extra-noun.js";
import { HOOK_IN_CLAUSE_FORMS } from "../grammar/forms/hook-in-clause.js";
import { JOIN_JOB_STANDALONE_FORMS } from "../grammar/forms/join-job-standalone.js";
import { LINKER_ENGLISH_FORMS } from "../grammar/forms/linker-english.js";
import { LIVE_CHANNELS_FORMS } from "../grammar/forms/live-channels.js";
import { MEMORY_CHANNELS_FORMS } from "../grammar/forms/memory-channels.js";
import { REPORTED_CHANNELS_FORMS } from "../grammar/forms/reported-channels.js";
import { ROLE_LETTER_FORMS } from "../grammar/forms/role-letter.js";
import { SPAN_ENDPOINT_KIND_FORMS } from "../grammar/forms/span-endpoint-kind.js";
import { SPAN_VOWELS_FORMS } from "../grammar/forms/span-vowels.js";
import type { FormMember, FormTable } from "../grammar/types.js";

/** The spellings of the data sets, by set name and then job (`closed.turn` → `command` → `yol`). */
export type DataForms = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** Every form table, parts (`form.*`) and parser sets (`parser.*`). */
export const FORM_TABLES: readonly FormTable[] = [
  DIGIT_FORMS,
  ROLE_LETTER_FORMS,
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
];

const TABLE_BY_NAME = new Map(FORM_TABLES.map((table) => [table.name, table]));

/** `"closed.turn.command"` → `["closed.turn", "command"]`: a set name holds dots, a job none. */
function splitRef(ref: string): [string, string] {
  const at = ref.lastIndexOf(".");
  if (at <= 0) throw new Error(`form tables: ${ref} is no "<set>.<job>" reference`);
  return [ref.slice(0, at), ref.slice(at + 1)];
}

/** The spelling a `"<set>.<job>"` reference names: a form table's member, or a data set's (`data`, the generated one by default). */
export function formOf(ref: string, data: DataForms = DATA_FORMS, seen: readonly string[] = []): string {
  if (seen.includes(ref)) throw new Error(`form tables: ${[...seen, ref].join(" → ")} is a loop`);
  const [set, job] = splitRef(ref);
  const table = TABLE_BY_NAME.get(set as FormTable["name"]);
  if (table) {
    const member = table.members.find((m) => m.job === job);
    if (!member) throw new Error(`form tables: ${set} has no member with job ${job}`);
    return memberForm(member, data, [...seen, ref]);
  }
  const forms = data[set];
  if (!forms) throw new Error(`form tables: ${set} is neither a form table nor a data set`);
  const form = forms[job];
  if (form === undefined) throw new Error(`form tables: ${set} has no member with job ${job}`);
  return form;
}

/** One member's spelling. */
export function memberForm(member: FormMember, data: DataForms = DATA_FORMS, seen: readonly string[] = []): string {
  if ("form" in member) return member.form;
  let whole = formOf(member.same, data, seen);
  if (member.dropStart !== undefined) {
    const start = formOf(member.dropStart, data, seen);
    if (!whole.startsWith(start) || whole.length === start.length) throw new Error(`form tables: ${member.same} (${whole}) does not start with ${member.dropStart} (${start})`);
    whole = whole.slice(start.length);
  }
  if (member.drop === undefined) return whole;
  const part = formOf(member.drop, data, seen);
  if (!whole.endsWith(part) || whole.length === part.length) throw new Error(`form tables: ${member.same} (${whole}) does not end in ${member.drop} (${part})`);
  return whole.slice(0, -part.length);
}

/** A table's spellings, in its order. */
export function formsOf(table: FormTable, data: DataForms = DATA_FORMS): string[] {
  return table.members.map((member) => memberForm(member, data));
}

/** A table's spelling by job, in its order. */
export function formsByJob(table: FormTable, data: DataForms = DATA_FORMS): Record<string, string> {
  return Object.fromEntries(table.members.map((member) => [member.job, memberForm(member, data)]));
}
