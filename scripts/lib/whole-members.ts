/**
 * The check that no form table spells whole a member other members spell together
 * (docs/meta/form-tables.md#inventories): a trade of a part moves each member made of it (`parts`), and leaves a
 * member written out as it was, so the language would then spell the part two ways. A literal member (`form`) that
 * equals two or more members of any set one after another is stated by its parts, or its line says why it is no join:
 * `// whole: <reason>`. The alphabet (`form.letter`) is left out, since every spelling is a join of letters.
 */
import { readRequired, listDirRequired } from "../../src/fs-required.js";
import { invariant } from "../../src/assert.js";
import { formsByJob, type DataForms } from "../../src/forms/tables.js";
import type { FormMember, FormTable } from "../../src/grammar/claim-types.js";

/** The set whose members every spelling is a join of. */
const ALPHABET = "form.letter";

/** Each spelling to the members that spell it, as `SET.JOB`: those that own it, then those that name another's. */
export type SpelledBy = ReadonlyMap<string, readonly string[]>;

/** Whether a member owns its spelling: written out, a letter of the alphabet, or a join, and not another member's whole. */
function ownsSpelling(member: FormMember): boolean {
  return "form" in member || ("same" in member ? member.same.startsWith(`${ALPHABET}.`) : member.parts.length > 1);
}

/** The members of every form table and data set by spelling, the alphabet's left out. */
export function spelledBy(tables: readonly FormTable[], data: DataForms): SpelledBy {
  const out = new Map<string, string[]>();
  const byName = new Map(tables.map((table) => [table.name, table]));
  const add = (ref: string, form: string): void => void out.set(form, [...(out.get(form) ?? []), ref]);
  const members = tables.filter((table) => table.name !== ALPHABET).flatMap((table) => {
    const forms = formsByJob(table, data, byName);
    return table.members.map((member) => ({ ref: `${table.name}.${member.job}`, form: forms[member.job]!, owns: ownsSpelling(member) }));
  });
  for (const { ref, form } of [...members.filter((m) => m.owns), ...members.filter((m) => !m.owns)]) add(ref, form);
  for (const [set, forms] of Object.entries(data)) for (const [job, form] of Object.entries(forms)) add(`${set}.${job}`, form);
  return out;
}

/** The fewest members, two or more, whose spellings one after another are `form`; undefined when none are. */
export function joinedOf(form: string, spelled: SpelledBy): string[] | undefined {
  // Each start in `form`, from its end back, to the fewest members that spell the rest of it.
  const rest: (string[] | undefined)[] = [...Array<undefined>(form.length), []];
  for (let at = form.length - 1; at >= 0; at--) {
    for (let end = at + 1; end <= form.length; end++) {
      if (end - at === form.length) continue;
      const [ref, after] = [spelled.get(form.slice(at, end))?.[0], rest[end]];
      if (ref && after && (rest[at] === undefined || after.length + 1 < rest[at]!.length)) rest[at] = [ref, ...after];
    }
  }
  return form === "" ? undefined : rest[0];
}

/** A form table's source file: its path, and its text. */
export type TableSource = { readonly file: string; readonly text: string };

/** The source file of each form table by the table's name, read from `dir` (`src/grammar/forms`, under `root`). */
export function tableSources(root: string, dir = "src/grammar/forms"): Map<string, TableSource> {
  const out = new Map<string, TableSource>();
  for (const file of listDirRequired(`${root}/${dir}`).filter((name) => name.endsWith(".ts")).sort()) {
    const text = readRequired(`${root}/${dir}/${file}`);
    const name = /^  name: "([^"]+)",$/m.exec(text)?.[1];
    invariant(name, `${dir}/${file} names no form table`);
    out.set(name, { file: `${dir}/${file}`, text });
  }
  return out;
}

const MARK = "// whole:";

/** The `// whole:` marks of a table's source, each with its line, the job its line states and its reason. */
function marksOf(text: string): { line: number; job: string | undefined; reason: string }[] {
  return text.split("\n").flatMap((line, i) => {
    const at = line.indexOf(MARK);
    return at < 0 ? [] : [{ line: i + 1, job: /\{ job: "([^"]+)"/.exec(line.slice(0, at))?.[1], reason: line.slice(at + MARK.length).trim() }];
  });
}

/**
 * What is wrong with the members the tables spell whole: a literal member that is a join of others with no mark on its
 * line, a mark with no reason, and a mark on a line whose member is no such join.
 */
export function wholeErrors(tables: readonly FormTable[], data: DataForms, sources: ReadonlyMap<string, TableSource>): string[] {
  const spelled = spelledBy(tables, data);
  return tables.flatMap((table) => {
    const source = sources.get(table.name);
    invariant(source, () => `no file of the form tables names ${table.name}`);
    const marks = marksOf(source.text);
    const joins = new Map(table.name === ALPHABET ? [] : table.members.flatMap((member) => {
      const parts = "form" in member ? joinedOf(member.form, spelled) : undefined;
      return parts && "form" in member ? [[member.job, { form: member.form, parts }] as const] : [];
    }));
    const unmarked = [...joins].filter(([job]) => !marks.some((mark) => mark.job === job));
    return [
      ...unmarked.map(([job, { form, parts }]) => `${table.name}.${job} (${source.file}): ${form} is spelled whole, and is ${parts.join(" + ")}; state it by its parts, or say on its line why it is no join (${MARK} <reason>)`),
      ...marks.flatMap(({ line, job, reason }) => [
        ...(reason === "" ? [`${source.file}:${line}: a ${MARK} mark with no reason`] : []),
        ...(job === undefined || !joins.has(job) ? [`${source.file}:${line}: a ${MARK} mark on a line that spells no join of other members; drop it`] : []),
      ]),
    ];
  });
}
