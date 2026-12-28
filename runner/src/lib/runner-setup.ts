/**
 * What `npm run setup` writes so that Claude Code finds the runner's agents and hooks, which it reads only from a
 * project's `.claude/`. An agent definition is put together from the
 * runner's text (`runner/agents/<name>.md`), the project's part (`.runner/agents/<name>.md`, when there is one) and the
 * short rules of both that name the agent. The runner's hooks (`runner/hooks.json`) go into `.claude/settings.json`.
 * Each file and entry it writes carries a mark, and it changes nothing without one: the project's own agents, hooks and
 * other settings stay as they are.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { type AgentRule, blockFor, readAllRules, RULE_FILES, withBlock } from "../agent-rules.ts";
import { RUNNER_DIR } from "./checkout-root.ts";
import { commandLine, inProjectForm } from "./runner-commands.ts";
import { parsePage, type PageSection, type ProcedurePage } from "./procedure-sections.ts";

const GENERAL_AGENTS = `${RUNNER_DIR}/agents`;
const PROJECT_AGENTS = ".runner/agents";
const AGENTS = ".claude/agents";
const HOOKS = `${RUNNER_DIR}/hooks.json`;
const SETTINGS = ".claude/settings.json";

/** The start of the line that marks an agent definition as written here, and what tells one, however its project calls setup. */
const MARK = "<!-- written by `npm run setup`";
const MARKED = /\n<!-- written by `[^`\n]*\bsetup`/;
/** The end of a hook command written here: a comment to the shell that runs it. */
export const HOOK_MARK = " # story-runner";

type Hook = { type: string; command: string } & Record<string, unknown>;
type HookGroup = { matcher?: string; hooks: Hook[] };
type Hooks = Record<string, HookGroup[]>;

/** A file whose text differs from what setup would write; `text` null for a written agent whose source is gone. */
export type SetupChange = { file: string; text: string | null };

const isList = (line: string | undefined): boolean => /^(?:[-*]|\d+\.) /.test(line ?? "");
const trimmed = (lines: readonly string[]): string[] => lines.join("\n").replace(/^\n+|\n+$/g, "").split("\n");

/** A section's own lines under its heading, without its anchor and tag, blank edges trimmed. */
function bodyOf(page: ProcedurePage, section: PageSection): string[] {
  const anchor = /^<a id=/.test(page.lines[section.start] ?? "") ? 1 : 0;
  return trimmed(page.lines.slice(section.start + anchor, section.end).filter((line) => line !== page.lines[(section.tag?.line ?? 0) - 1]));
}

/**
 * Agent definition `general` with the project's part: each section of `project` names a section of `general` in its tag,
 * and its body follows that section's own (`adds=ID`) or stands in its place (`replaces=ID`). A heading of the project's
 * part is for its reader alone. Throws on a section that names none, or one that is not there.
 */
export function withProjectPart(general: ProcedurePage, project: ProcedurePage): string {
  const added = new Map<string, { replaces: boolean; body: string[] }[]>();
  for (const section of project.sections) {
    const targets = [...(section.tag?.replaces ?? []), ...(section.tag?.adds ?? [])];
    if (targets.length !== 1) throw new Error(`${project.file}:${section.start}: a section names one section of ${general.file}, with adds=ID or replaces=ID in its when: tag`);
    if (!general.sections.some((s) => s.id === targets[0])) throw new Error(`${project.file}:${section.start}: ${general.file} has no section #${targets[0]}`);
    added.set(targets[0]!, [...(added.get(targets[0]!) ?? []), { replaces: section.tag!.replaces.length > 0, body: bodyOf(project, section) }]);
  }
  const out = general.lines.slice(0, general.leadEnd);
  for (const section of general.sections) {
    const parts = added.get(section.id);
    if (!parts) {
      out.push(...general.lines.slice(section.start - 1, section.end));
      continue;
    }
    let body = parts.some((part) => part.replaces) ? [] : bodyOf(general, section);
    for (const part of parts) body = body.length === 0 ? part.body : [...body, ...(isList(body.at(-1)) && isList(part.body[0]) ? [] : [""]), ...part.body];
    out.push(general.lines[section.start - 1]!, "", ...body, "");
  }
  return `${out.join("\n").replace(/\n+$/, "")}\n`;
}

/** The whole definition of agent `name`, from its sources' texts and the short rules, with the mark under its frontmatter. */
export function agentText(name: string, general: string, project: string | null, rules: readonly AgentRule[]): string {
  const page = parsePage(`${GENERAL_AGENTS}/${name}.md`, general);
  const joined = project === null ? general : withProjectPart(page, parsePage(`${PROJECT_AGENTS}/${name}.md`, project));
  const front = /^---\n[^]*?\n---\n/.exec(joined);
  if (!front) throw new Error(`${page.file}: an agent definition opens with its frontmatter`);
  const sources = [`${GENERAL_AGENTS}/${name}.md`, ...(project === null ? [] : [`${PROJECT_AGENTS}/${name}.md`])].map((file) => `\`${file}\``).join(" and ");
  const body = joined.slice(front[0].length);
  return withBlock(`${front[0]}\n${MARK} from ${sources}: edit there -->\n${body}`, blockFor(rules, name));
}

const isOurs = (hook: Hook): boolean => hook.command.endsWith(HOOK_MARK);

/** The settings with the runner's hooks, marked, before the project's own on each event, and every other key as it was. */
export function settingsWith(settings: Record<string, unknown>, hooks: Hooks): Record<string, unknown> {
  const old = (settings["hooks"] ?? {}) as Hooks;
  const events = [...new Set([...Object.keys(hooks), ...Object.keys(old)])];
  const merged = events.map((event): [string, HookGroup[]] => {
    const ours = (hooks[event] ?? []).map((group) => ({ ...group, hooks: group.hooks.map((hook) => ({ ...hook, command: hook.command + HOOK_MARK })) }));
    const own = (old[event] ?? []).map((group) => ({ ...group, hooks: group.hooks.filter((hook) => !isOurs(hook)) }));
    return [event, [...ours, ...own.filter((group) => group.hooks.length > 0)]];
  });
  const kept = Object.fromEntries(merged.filter(([, groups]) => groups.length > 0));
  // An existing key keeps its place among the others.
  return { ...settings, hooks: kept };
}

const textAt = (root: string, file: string): string | null => (existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8") : null);
const agentNames = (root: string, dir: string): string[] =>
  existsSync(join(root, dir))
    ? readdirSync(join(root, dir))
        .filter((name) => name.endsWith(".md"))
        .map((name) => name.slice(0, -3))
        .sort()
    : [];

/**
 * Each file of the checkout at `root` that differs from what setup would write, with that text. Throws on a source that
 * is not sound, and on an agent definition of the project's own that has the name of one of the runner's.
 */
export function setupChanges(root: string): SetupChange[] {
  // The project's own rules are optional; the runner's are not.
  const rules = readAllRules(RULE_FILES.map((file) => join(root, file)).filter((file, i) => i === 0 || existsSync(file)));
  const general = agentNames(root, GENERAL_AGENTS);
  for (const name of agentNames(root, PROJECT_AGENTS)) {
    if (!general.includes(name)) throw new Error(`${PROJECT_AGENTS}/${name}.md adds to an agent of the runner's, and there is no ${GENERAL_AGENTS}/${name}.md`);
  }
  const changes: SetupChange[] = [];
  for (const name of general) {
    const file = `${AGENTS}/${name}.md`;
    const old = textAt(root, file);
    if (old !== null && !MARKED.test(old)) throw new Error(`${file} was not written by setup, and ${GENERAL_AGENTS}/${name}.md is an agent of the runner's with its name: rename the project's`);
    const text = inProjectForm(root, agentText(name, readFileSync(join(root, GENERAL_AGENTS, `${name}.md`), "utf8"), textAt(root, `${PROJECT_AGENTS}/${name}.md`), rules));
    if (old !== text) changes.push({ file, text });
  }
  for (const name of agentNames(root, AGENTS)) {
    if (!general.includes(name) && MARKED.test(textAt(root, `${AGENTS}/${name}.md`)!)) changes.push({ file: `${AGENTS}/${name}.md`, text: null });
  }
  const settings = textAt(root, SETTINGS);
  const hooks = (JSON.parse(readFileSync(join(root, HOOKS), "utf8").replaceAll("/runner/src/", `/${RUNNER_DIR}/src/`)) as { hooks: Hooks }).hooks;
  const text = `${JSON.stringify(settingsWith(JSON.parse(settings ?? "{}") as Record<string, unknown>, hooks), null, 2)}\n`;
  if (settings !== text) changes.push({ file: SETTINGS, text });
  return changes;
}

/** Writes each change; the files, in the order given. */
export function writeSetup(root: string, changes: readonly SetupChange[]): string[] {
  for (const { file, text } of changes) {
    const path = join(root, file);
    if (text === null) rmSync(path);
    else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    }
  }
  return changes.map((change) => change.file);
}

/** Why the runner may not start: what setup would write differs from what is there, or cannot be told. Null when it may. */
export function setupRefusal(root: string): string | null {
  let changes: SetupChange[];
  try {
    changes = setupChanges(root);
    // fallback: user input that is reported: the message names the source at fault, and the runner does not start.
  } catch (error) {
    return `the runner's agents and hooks can't be put together: ${error instanceof Error ? error.message : String(error)}`;
  }
  if (changes.length === 0) return null;
  return `${changes.map((change) => change.file).join(", ")} ${changes.length === 1 ? "differs" : "differ"} from what \`${commandLine(root, "setup")}\` writes: run it and commit the result`;
}

/** The lines a project's `AGENTS.md` needs to send a session to the runner's pages. */
export const AGENTS_LINES = [
  "Before you plan, build or run a story, print the page's task table with `npm run -s procedure -- NAME` (`planning`, `conducting`, `backlog`, `queues`),",
  "then your task's sections with `npm run -s procedure -- NAME TASK`, and follow what they print. The project's own rules print after the general ones and win.",
];
