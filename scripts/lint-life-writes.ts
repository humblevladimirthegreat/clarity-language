// Fails on code that changes a story's life past the table of its places and events (docs/meta/procedures/queues.md#places;
// runner/src/lib/story-states.json), which `applyCommand` alone goes through (runner/src/lib/backlog-commands.ts):
// - an import of a transition of runner/src/lib/run-queue-life.ts, or of `moveLife`, outside the module that applies commands;
// - a `life` written anywhere but there as more than a copy of a record's: a life put together, or a field of one set.
//   A step of the store's upgrade does so by right, in its `store.put` (runner/src/lib/backlog-store.ts); any other says
//   why with a `// life write: <why>` marker on its line or the line above.
// Test files, and the files only they and the recorder of runs import, build the lives they need.
import { globSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { bareMarkers, isMarked, lineMarkers } from "./lib/line-markers.ts";
import { testSideFiles } from "./lib/test-git.ts";

const ANCHOR = "docs/meta/procedures/queues.md#places";

const cli = defineCli({
  summary:
    "Fails on code that changes a story's life past the table of its places and events: an import of one of its\n" +
    "transitions outside runner/src/lib/backlog-commands.ts, or a `life` put together elsewhere with no\n" +
    `\`// life write: <why>\` marker; prints each finding as \`file:line: life-write: message\` (${ANCHOR}).`,
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
});

/** The module of the transitions, each a function from a run to the run after it. */
export const TRANSITIONS_MODULE = "runner/src/lib/run-queue-life.ts";
/** The module of the table's function, `moveLife`. */
export const TABLE_MODULE = "runner/src/lib/story-states.ts";
/** The one module that changes a life, by a command. */
export const COMMANDS_MODULE = "runner/src/lib/backlog-commands.ts";
/** The function of `COMMANDS_MODULE` that gives a story its next life, by the table; what is written in its call is a transition. */
const BY_TABLE = "changedLife";
/** The module whose upgrade steps rewrite the records of an older store, by its raw write, before anything reads them. */
const UPGRADES_MODULE = "runner/src/lib/backlog-store.ts";
const RAW_WRITE = "store.put";
/** The script that runs test worlds to record them, whose imports are no less a test's. */
const RECORDER = "runner/src/record-runs.ts";
/** The functions of `TRANSITIONS_MODULE` that give a run back as they got it. */
const READS: readonly string[] = ["narrow", "asOpen"];
const MARKER = "life write";

const MESSAGES = {
  import: (name: string) => `\`${name}\` changes a story's life, and is called only by ${COMMANDS_MODULE}: send the store a command instead`,
  write: `a story's life put together outside ${COMMANDS_MODULE}: send the store a command, or say why it is no change of a story's with \`// ${MARKER}: <why>\``,
  untabled: `a life that does not come from \`${BY_TABLE}\`, so no row of the table allows it`,
  bare: `a \`// ${MARKER}:\` marker with no reason`,
} as const;

/** One finding: a place that changes a life past the table. */
export type LifeWrite = { file: string; line: number; message: string };

const parse = (file: string, source: string): ts.SourceFile => ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);

/** The transitions `source`, the text of `TRANSITIONS_MODULE`, exports: its functions from a run to a run, less the reads. */
export function transitionsIn(source: string): string[] {
  return parse(TRANSITIONS_MODULE, source).statements.flatMap((s) => {
    if (!ts.isFunctionDeclaration(s) || !s.name || !s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return [];
    const [first] = s.parameters;
    const run = (type: ts.TypeNode | undefined): boolean => type?.getText().startsWith("StoryRun<") === true || type?.getText() === "StoryRun";
    return run(s.type) && run(first?.type) && !READS.includes(s.name.text) ? [s.name.text] : [];
  });
}

/** `node` without the parentheses, assertions and `!` around it. */
function bared(node: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) node = node.expression;
  return node;
}

/** Whether `node` reads a value already there: a name, or a field or element of one. */
function isPath(node: ts.Expression): boolean {
  node = bared(node);
  if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) return isPath(node.expression);
  return ts.isIdentifier(node) || node.kind === ts.SyntaxKind.ThisKeyword;
}

/** Whether `node` is the life of a story nobody has taken up, `{ status: "todo" }`: what a story with no record has. */
function isFresh(node: ts.Expression): boolean {
  node = bared(node);
  if (!ts.isObjectLiteralExpression(node) || node.properties.length !== 1) return false;
  const [only] = node.properties;
  return ts.isPropertyAssignment(only!) && only.name.getText() === "status" && ts.isStringLiteral(bared(only.initializer)) && (bared(only.initializer) as ts.StringLiteral).text === "todo";
}

/** Whether `node` gives a life as a record holds it: a copy (`record.life`), a fresh one, a choice of the two, or a schema of one. */
function isCopy(node: ts.Expression): boolean {
  node = bared(node);
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) return isCopy(node.left) && isCopy(node.right);
  if (ts.isIdentifier(node)) return node.text === "lifeSchema";
  return isFresh(node) || (ts.isPropertyAccessExpression(node) && node.name.text === "life" && isPath(node.expression));
}

/** Whether `node` is a call of `callee`, or is written inside one. */
function inCallOf(callee: string, node: ts.Node): boolean {
  for (let at: ts.Node = node; !ts.isSourceFile(at); at = at.parent) if (ts.isCallExpression(at) && at.expression.getText() === callee) return true;
  return false;
}

/** The value `node` writes to a `life`, or to a field of one; null when it writes none. */
function writtenLife(node: ts.Node): ts.Expression | null {
  if (ts.isPropertyAssignment(node) && node.name.getText() === "life") return node.initializer;
  if (ts.isShorthandPropertyAssignment(node) && node.name.text === "life") return node.name;
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && /\.life(?:$|[.[!?])/.test(node.left.getText())) return node.right;
  return null;
}

/** The findings of `source`, the file at repo path `file`, which is neither the transitions' module, the table's nor a test's. */
function fileWrites(file: string, source: string, transitions: ReadonlySet<string>): LifeWrite[] {
  const sf = parse(file, source);
  const markers = lineMarkers(sf, MARKER);
  const out: LifeWrite[] = [];
  const lineOf = (node: ts.Node): number => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
  const add = (line: number, message: string): void => void out.push({ file, line: line + 1, message });
  const commands = file === COMMANDS_MODULE;
  const visit = (node: ts.Node): void => {
    if (ts.isImportSpecifier(node) && !commands) {
      const from = node.parent.parent.parent.moduleSpecifier;
      const module = ts.isStringLiteral(from) ? posix.normalize(posix.join(posix.dirname(file), from.text)) : "";
      const name = (node.propertyName ?? node.name).text;
      if ((module === TRANSITIONS_MODULE && transitions.has(name)) || (module === TABLE_MODULE && name === "moveLife")) add(lineOf(node), MESSAGES.import(name));
    }
    const value = writtenLife(node);
    if (value !== null && !isCopy(value)) {
      const right = commands ? inCallOf(BY_TABLE, value) : isMarked(markers, lineOf(node)) || (file === UPGRADES_MODULE && inCallOf(RAW_WRITE, value));
      if (!right) add(lineOf(node), commands ? MESSAGES.untabled : MESSAGES.write);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  for (const line of bareMarkers(markers)) add(line, MESSAGES.bare);
  return out;
}

/** The findings of `sources`, every script by its repo path, tests among them. Throws when a module of the three is gone. */
export function lifeWrites(sources: ReadonlyMap<string, string>): LifeWrite[] {
  for (const module of [TRANSITIONS_MODULE, TABLE_MODULE, COMMANDS_MODULE]) if (!sources.has(module)) throw new Error(`lint life writes: no module ${module}`);
  const transitions = new Set(transitionsIn(sources.get(TRANSITIONS_MODULE)!));
  if (!transitions.size) throw new Error(`lint life writes: no transition found in ${TRANSITIONS_MODULE}`);
  const testSide = testSideFiles(new Map([...sources].filter(([file]) => file !== RECORDER)));
  return [...sources]
    .filter(([file, source]) => /\blife\b|run-queue-life|story-states/.test(source) && !/\.test\.(ts|mjs)$/.test(file) && !testSide.has(file) && file !== TRANSITIONS_MODULE && file !== TABLE_MODULE)
    .flatMap(([file, source]) => fileWrites(file, source, transitions))
    .sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

function main(): void {
  cli.parse(process.argv.slice(2));
  const files = globSync("runner/src/**/*.{ts,mjs}", { cwd: REPO_ROOT, exclude: (f) => f.includes("node_modules") });
  const findings = lifeWrites(new Map(files.map((file) => [file, readFileSync(join(REPO_ROOT, file), "utf8")])));
  for (const { file, line, message } of findings) console.log(`${file}:${line}: life-write: ${message}`);
  if (findings.length) {
    console.log(`life writes: ${findings.length} finding(s) (${ANCHOR})`);
    process.exitCode = 1;
    return;
  }
  console.log("OK: every change of a story's life is a command's, by the table of its places and events.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
