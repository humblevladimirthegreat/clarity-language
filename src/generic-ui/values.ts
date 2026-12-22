/**
 * The values that pass between a sentence and an application (docs/meta/generic-ui.md#handles): portable ones (a string,
 * a number), and an application's own handles, which pass to that application alone.
 */
import { ACTION_SENSES, senseLeaf, span } from "../agent/permissions/act.js";
import type { RoleValue } from "../agent/permissions/command.js";
import { readText } from "../interpret/read.js";
import { spell } from "../interpret/reply.js";
import type { Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ROLE, type RoleJob } from "../parse/role-jobs.js";
import { nameLeaf } from "../realize/words.js";
import type { About, RawValue } from "./adapter.js";

/** How a tool writes a value, in a parameter or a result: an id of its own, a string, or a number. */
export type WrittenAs = "handle" | "string" | "number";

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

/** A value as the permissions check takes a role: by its name word, or by its exact text. */
export function roleValue(v: Value): RoleValue {
  if (v.name !== undefined) return { name: v.name };
  return { payload: show(v), ...(v.resource ? { kind: v.resource } : {}), ...(v.folders ? { folders: v.folders } : {}) };
}

/** A value as an answer's leaf under `role`: its name word, or its text as an opaque span. */
export function answerLeaf(v: Value, role: RoleJob, tables: ClassifyTables): { leaf: string; english: string } {
  const named = v.name === undefined ? undefined : nameLeaf(role, v.name, tables);
  return { leaf: named ?? span(role, show(v)), english: show(v) };
}

/** A name word as the term it reads back as under `/z/`; undefined for a word that is no name word. */
export function nameTerm(word: string, tables: ClassifyTables): Term | undefined {
  const leaf = nameLeaf(ROLE.subject, word, tables);
  const text = leaf && spell({ gloss: `${leaf} | ${senseLeaf(ROLE.verb, ACTION_SENSES.write, "the line that holds a name", tables)}`, english: "" }, tables);
  const term = text ? readText(text, tables)[0]?.claim.roles.subject : undefined;
  return term?.kind === "thing" && term.named ? term : undefined;
}

/** Whether `word` is a name word: under a role letter it reads back as a name. */
export const isNameWord = (word: string, tables: ClassifyTables): boolean => nameTerm(word, tables) !== undefined;
