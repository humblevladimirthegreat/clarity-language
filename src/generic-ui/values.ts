/**
 * The values that pass between a sentence and an application (docs/meta/generic-ui.md#handles): portable ones (a string,
 * a number), and an application's own handles, which pass to that application alone.
 */
import { ACTION_SENSES, KIND_SENSES, senseLeaf, span, type ResourceKind } from "../agent/permissions/act.js";
import type { RoleValue } from "../agent/permissions/command.js";
import { invariant } from "../assert.js";
import { readText } from "../interpret/read.js";
import { spell } from "../interpret/reply.js";
import { frontLeaf } from "../forms/leaf-front.js";
import type { Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Pos } from "../parse/types.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { nameLeaf } from "../realize/words.js";
import type { About, Args, CallResult, RawValue, WrittenAs } from "./adapter.js";
import type { LinesBinding } from "./manifest.js";

export type Value = About & ({ type: "string"; value: string } | { type: "number"; value: number } | { type: "handle"; application: string; id: string });

/** A value an application gave, as what its binding says it is. */
export function valueOf(raw: RawValue, as: WrittenAs, application: string): Value {
  const { value, ...about } = raw;
  if (as === "handle") return { ...about, type: "handle", application, id: String(value) };
  if (as === "string") return { ...about, type: "string", value: String(value) };
  if (typeof value !== "number") throw new Error(`${application} gave ${JSON.stringify(value)} where its binding says a number`);
  return { ...about, type: "number", value };
}

export const valueKey = (v: Value): string => (v.type === "handle" ? `handle:${v.application}:${v.id}` : `${v.type}:${v.value}`);

/** A value as a message shows it. */
export const show = (v: Value): string => v.name ?? v.label ?? (v.type === "handle" ? v.id : String(v.value));

/** What a tool of `application` gets for a value written `as`, or undefined when it cannot take it. */
export function written(v: Value, as: WrittenAs, application: string): string | number | undefined {
  if (v.type === "handle") return as === "handle" && v.application === application ? v.id : undefined;
  if (as === "string") return String(v.value);
  return as === "number" && v.type === "number" ? v.value : undefined;
}

/** What a value of a query's `lines` starts with, by the folder it was asked about: nothing for the folder that every short path starts from. */
const baseOf = (folder: string): string => (folder === "." ? "" : `${folder.replace(/\/+$/, "")}/`);

/** The path that a list of a folder has for what is called `name` there. */
export const pathIn = (folder: string, name: string): string => `${baseOf(folder)}${name}`;

/** The folder whose list would have a path as it is written, by a query's `lines`; undefined for a text that no list has, such as *notes/*. */
export function underOf(path: string, { under }: LinesBinding): string | undefined {
  if (under === undefined) return undefined;
  const at = path.lastIndexOf("/");
  const [folder, rest] = at < 0 ? [".", path] : [path.slice(0, at) === "." ? "./" : path.slice(0, at) || "/", path.slice(at + 1)];
  return rest === "" || rest === "." || rest === ".." || `${baseOf(folder)}${rest}` !== path ? undefined : folder;
}

/** The values in a query's texts, one to a line, as its binding's `lines` reads them; a line it does not read refuses the call. */
export function linesOf(texts: readonly RawValue[], { kinds, under }: LinesBinding, args: Args): CallResult {
  const values: RawValue[] = [];
  const base = under === undefined ? "" : baseOf(String(args[under]));
  for (const line of texts.flatMap(({ value }) => (value === "" ? [] : String(value).split("\n")))) {
    const start = Object.keys(kinds).find((s) => line.startsWith(s));
    if (start === undefined) return { ok: false, reason: `it gave the line ${JSON.stringify(line)}, which its binding does not read` };
    values.push({ value: `${base}${line.slice(start.length)}`, resource: kinds[start]! });
  }
  return { ok: true, values };
}

/** The noun for what a resource is, such as *file*, as a term. */
export function kindNoun(kind: ResourceKind, tables: ClassifyTables): Term & { kind: "thing" } {
  const text = spell({ gloss: `${senseLeaf(ROLE.subject, KIND_SENSES[kind], `the kind ${kind}`, tables)} | ${senseLeaf(ROLE.verb, ACTION_SENSES.write, "the line that holds a noun", tables)}`, english: "" }, tables);
  const term = text ? readText(text, tables)[0]?.claim.roles.subject : undefined;
  invariant(term?.kind === "thing", () => `the kind ${kind} has no noun`);
  return term;
}

/** A value as the permissions check takes a role: by its name word, or by its exact text, with what `resource` its parameter says it is. */
export function roleValue(v: Value, resource: ResourceKind | undefined = v.resource): RoleValue {
  if (v.name !== undefined) return { name: v.name };
  return { payload: show(v), ...(resource ? { kind: resource } : {}), ...(v.folders ? { folders: v.folders } : {}) };
}

/** A value as an answer's leaf under `role`: its name word, or its text as an opaque span. */
export function answerLeaf(v: Value, role: Pos, tables: ClassifyTables): { leaf: string; english: string } {
  const named = v.name === undefined ? undefined : nameLeaf(role, v.name, tables);
  return { leaf: named ?? span(role, show(v)), english: show(v) };
}

/** *Nothing* as an answer's leaf under `role`: the role's and-join alone, over no items (say-questions.md). */
export const nothingLeaf = (role: Pos): { leaf: string; english: string } => ({ leaf: frontLeaf(role, "and"), english: role === ROLE.object ? "nothing" : "none" });

/** A name word as the term it reads back as under `/z/`; undefined for a word that is no name word. */
export function nameTerm(word: string, tables: ClassifyTables): Term | undefined {
  const leaf = nameLeaf(ROLE.subject, word, tables);
  const text = leaf && spell({ gloss: `${leaf} | ${senseLeaf(ROLE.verb, ACTION_SENSES.write, "the line that holds a name", tables)}`, english: "" }, tables);
  const term = text ? readText(text, tables)[0]?.claim.roles.subject : undefined;
  return term?.kind === "thing" && term.named ? term : undefined;
}

/** Whether `word` is a name word: under a role letter it reads back as a name. */
export const isNameWord = (word: string, tables: ClassifyTables): boolean => nameTerm(word, tables) !== undefined;
