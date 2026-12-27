/**
 * What a plan was made for (docs/meta/plan-executor.md#goal) and made from (docs/meta/plan-executor.md#made-from): its
 * goal, and each tool and method it uses, with its hash, as lines of the plan's file; and which of them has changed
 * since. A plan written by hand may name none. Browser-safe: no Node APIs.
 */
import type { UiFunction } from "../generic-ui/manifest.js";
import type { ActionEntry, ActionRecord } from "../interpret/actions.js";
import { invariant } from "../assert.js";
import { hashOf, type Hash } from "../knowledge/hash.js";
import { toolHash } from "../knowledge/names.js";
import { currentHash, type StoredHashes } from "../knowledge/stored-hashes.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { WrittenPlan } from "./write-plan.js";

export type MadeFrom = { kind: "tool" | "method"; name: string; hash: Hash };

const GOAL_HEAD = "# made for ";
const HEAD = "# made from ";
const LINE = /^# made from (tool|method) (\S+) (\d+\.[0-9a-f]+)$/;

const readingOf = ({ label, reading }: ActionEntry): NonNullable<ActionEntry["reading"]> => {
  invariant(reading, () => `${label} has no reading`);
  return reading;
};
/** The hash of a tool as its description says it now: the store's own (`toolHash`), so its binding and its English don't count. */
const hashOfTool = ({ calls, needs, gives, yields }: ActionRecord, tables: ClassifyTables): Promise<Hash> => {
  const lines = new Map([...calls, ...needs, ...gives, ...yields].map(({ entry }) => [entry.label, entry]));
  return toolHash([...lines.values()].map((entry) => ({ id: entry.label, readings: [readingOf(entry)] })), tables);
};
const hashOfMethod = (entry: ActionEntry, tables: ClassifyTables): Promise<Hash> => hashOf([readingOf(entry)], tables);

/** The tools of a plan's steps, its backups and its steps not to take too, and the methods that it follows, those inside them too. */
export async function madeFrom({ steps, followed }: Pick<Extract<WrittenPlan, { kind: "written" }>, "steps" | "followed">, tables: ClassifyTables): Promise<MadeFrom[]> {
  const tools = new Map(steps.map(({ step }) => [step.tool.name, step.tool]));
  const methods = new Map(followed.flatMap(({ track: { method } }) => [method.entry, ...method.gives.map((g) => g.entry)]).map((entry) => [entry.label, entry]));
  return Promise.all([
    ...[...tools].map(async ([name, tool]): Promise<MadeFrom> => ({ kind: "tool", name, hash: await hashOfTool(tool.record, tables) })),
    ...[...methods].map(async ([name, entry]): Promise<MadeFrom> => ({ kind: "method", name, hash: await hashOfMethod(entry, tables) })),
  ]);
}

/** The lines that say so in a plan's file, which are no part of the text that a person approves. */
export const madeFromLines = (of: readonly MadeFrom[]): string[] => of.map(({ kind, name, hash }) => `${HEAD}${kind} ${name} ${hash}`);

/** The line that says a plan's goal in its file, which is no part of the approved text either. */
export const madeForLine = (goal: string): string => `${GOAL_HEAD}${goal}`;

/** Each goal that a plan's file says it was made for, as it is written there. */
export const readMadeFor = (file: string): string[] =>
  file.split("\n").map((l) => l.trim()).filter((l) => `${l} `.startsWith(GOAL_HEAD)).map((l) => l.slice(GOAL_HEAD.length).trim());

/** What a plan's file says that it was made from; `unread` has each such line that can't be read. */
export function readMadeFrom(file: string): { of: MadeFrom[]; unread: string[] } {
  const lines = file.split("\n").map((l) => l.trim()).filter((l) => l.startsWith(HEAD.trim()));
  const read = lines.map((line) => LINE.exec(line));
  return {
    of: read.flatMap((m) => (m ? [{ kind: m[1] as MadeFrom["kind"], name: m[2]!, hash: m[3]! }] : [])),
    unread: lines.filter((_, i) => !read[i]),
  };
}

/** Each tool and method that says something else now than when a plan was made from it, or that is gone, in words. A hash of an earlier version is followed to what it is now. */
export async function changedSince(of: readonly MadeFrom[], { tools, methods, stored, tables }: { tools: readonly UiFunction[]; methods: readonly Pick<ActionRecord, "hows">[]; stored: Pick<StoredHashes, "version" | "moved">; tables: ClassifyTables }): Promise<string[]> {
  const entries = methods.flatMap(({ hows }) => hows.map((how) => how.entry));
  const now = async ({ kind, name }: MadeFrom): Promise<Hash | undefined> => {
    const tool = tools.find((t) => t.name === name);
    const entry = entries.find((e) => e.label === name);
    return kind === "tool" ? tool && hashOfTool(tool.record, tables) : entry && hashOfMethod(entry, tables);
  };
  const said = await Promise.all(of.map(async (one) => {
    const hash = await now(one);
    if (hash === undefined) return [`there is no ${one.kind} ${one.name} now, and the plan was made from it`];
    return hash === currentHash(one.hash, stored) ? [] : [`the ${one.kind} ${one.name} has changed since the plan was made from it`];
  }));
  return said.flat();
}
