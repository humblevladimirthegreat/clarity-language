// Fails on a git or npm result thrown away unread: an expression
// statement under scripts/ whose type is the git module's git result (`Git` or `GitResult`, matched by their
// declarations in scripts/lib/git-run.ts, so an alias of either counts and a look-alike type elsewhere does not),
// or the `Promise<boolean>` of a `Deps.npm` call, awaited or not. A deliberate discard is written `void deps.git(...)`
// with a comment on the line above saying why; a `void` discard with no comment is a finding too.
// Two run-queue rules sit beside it, each matched by the declaration the checker resolves, never by name alone:
// an expression statement whose value is the unawaited promise of a `QueueRun` method (scripts/run-queue.ts) or of
// `runPhases` or `merge` (scripts/lib/run-queue-phases.ts) is a finding; and a call of the `QueueRun` methods `stop`,
// `halt` or `yieldSlot`, or of `blocked` (scripts/lib/run-queue-park.ts), must be returned (`return tr.stop(...)`,
// `return await ...`, or an arrow's body), since each ends the step and the code after it must not seem to run.
// The return rule passes over test files, which drive a stop on its own.
import { relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { readProject } from "./lib/deps.ts";
import { lintProgram } from "./lint-fallbacks.ts";

const cli = defineCli({
  summary:
    "Fails on a git or npm result thrown away unread under scripts/, a dropped run-queue promise, and a run-queue stop\n" +
    "that is not returned; prints one `file:line: message` per finding and a count.",
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
});

/** The module whose `Git` / `GitResult` type is the git result. */
export const GIT_MODULE = "scripts/lib/git-run.ts";
const GIT_TYPES = ["Git", "GitResult"];

export type Finding = { file: string; line: number; message: string };

/** The types the git module declares as the git result; empty when it declares neither. */
function gitResultTypes(program: ts.Program, checker: ts.TypeChecker, root: string): Set<ts.Type> {
  const out = new Set<ts.Type>();
  const gitModule = program.getSourceFile(resolve(root, GIT_MODULE));
  if (!gitModule) return out;
  const module = checker.getSymbolAtLocation(gitModule);
  if (!module) return out;
  for (const sym of checker.getExportsOfModule(module)) {
    if (!GIT_TYPES.includes(sym.name)) continue;
    const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
    if (target.flags & ts.SymbolFlags.TypeAlias) out.add(checker.getDeclaredTypeOfSymbol(target));
  }
  return out;
}

/** The expression under parentheses, `await` and `!`. */
function unwrap(e: ts.Expression): ts.Expression {
  for (;;) {
    if (ts.isParenthesizedExpression(e) || ts.isAwaitExpression(e) || ts.isNonNullExpression(e)) e = e.expression;
    else return e;
  }
}

/** The name of the type alias or interface a member declaration belongs to, if any. */
function ownerName(decl: ts.Declaration): string | undefined {
  const owner = decl.parent;
  if (ts.isInterfaceDeclaration(owner)) return owner.name.text;
  if (ts.isTypeLiteralNode(owner) && ts.isTypeAliasDeclaration(owner.parent)) return owner.parent.name.text;
  return undefined;
}

/** True when `call` calls the `npm` member of a `Deps` type: a method signature, or a property of function type. */
function callsDepsNpm(call: ts.CallExpression, checker: ts.TypeChecker): boolean {
  const decl = checker.getResolvedSignature(call)?.getDeclaration();
  if (!decl) return false;
  // A property `npm: (...) => Promise<boolean>` resolves to the function type node; its member is the parent.
  const member = ts.isFunctionTypeNode(decl) && ts.isPropertySignature(decl.parent) ? decl.parent : decl;
  if (!ts.isMethodSignature(member) && !ts.isPropertySignature(member)) return false;
  return !!member.name && ts.isIdentifier(member.name) && member.name.text === "npm" && ownerName(member) === "Deps";
}

/** What the expression's value is, when it is a result that must be read; undefined otherwise. */
function resultKind(e: ts.Expression, checker: ts.TypeChecker, gitTypes: Set<ts.Type>): string | undefined {
  const type = checker.getAwaitedType(checker.getTypeAtLocation(e)) ?? checker.getTypeAtLocation(e);
  if (gitTypes.has(type)) return "git result";
  const inner = unwrap(e);
  if (ts.isCallExpression(inner) && callsDepsNpm(inner, checker)) return "npm result";
  return undefined;
}

/** The modules the run-queue rules match declarations in. */
export const QUEUE_RUN_MODULE = "scripts/run-queue.ts";
export const PHASES_MODULE = "scripts/lib/run-queue-phases.ts";
export const PARK_MODULE = "scripts/lib/run-queue-park.ts";
/** The `QueueRun` methods and the functions whose call ends the step, so it must be returned. */
const ENDING_METHODS = new Set(["stop", "halt", "yieldSlot"]);
const ENDING_FUNCTIONS = new Set(["blocked"]);
/** The functions of the phases module whose promise must not be dropped. */
const PROMISED_FUNCTIONS = new Set(["runPhases", "merge"]);

/** The run-queue callee `call` resolves to: a `QueueRun` method, or a top-level function of the phases or park module. */
type Callee = { kind: "method" | "phases" | "park"; name: string };

function runQueueCallee(call: ts.CallExpression, checker: ts.TypeChecker, root: string): Callee | undefined {
  const decl = checker.getResolvedSignature(call)?.getDeclaration();
  if (!decl || !("name" in decl) || !decl.name || !ts.isIdentifier(decl.name as ts.Node)) return undefined;
  const name = (decl.name as ts.Identifier).text;
  const file = relative(root, decl.getSourceFile().fileName).split(sep).join("/");
  if (ts.isMethodDeclaration(decl) && ts.isClassDeclaration(decl.parent) && decl.parent.name?.text === "QueueRun" && file === QUEUE_RUN_MODULE) return { kind: "method", name };
  if (ts.isFunctionDeclaration(decl) && file === PHASES_MODULE) return { kind: "phases", name };
  if (ts.isFunctionDeclaration(decl) && file === PARK_MODULE) return { kind: "park", name };
  return undefined;
}

/** True when `callee` ends the step, so its call must be returned. */
function ends(callee: Callee): boolean {
  return (callee.kind === "method" && ENDING_METHODS.has(callee.name)) || (callee.kind === "park" && ENDING_FUNCTIONS.has(callee.name));
}

/** True when the value of `call` is what its function returns: under `await`, parentheses, `!` or a conditional's branch, the operand of a `return` or an arrow's body. */
function returned(call: ts.CallExpression): boolean {
  let node: ts.Node = call;
  for (;;) {
    const parent = node.parent;
    if (ts.isParenthesizedExpression(parent) || ts.isAwaitExpression(parent) || ts.isNonNullExpression(parent)) node = parent;
    else if (ts.isConditionalExpression(parent) && parent.condition !== node) node = parent;
    else return ts.isReturnStatement(parent) || (ts.isArrowFunction(parent) && parent.body === node);
  }
}

/** The run-queue finding for an expression statement's value `e`, when it drops a promise that must be read. */
function droppedPromise(e: ts.Expression, checker: ts.TypeChecker, root: string): string | undefined {
  let inner = e;
  while (ts.isParenthesizedExpression(inner) || ts.isNonNullExpression(inner)) inner = inner.expression;
  if (!ts.isCallExpression(inner)) return undefined;
  const callee = runQueueCallee(inner, checker, root);
  if (!callee || (callee.kind === "park") || (callee.kind === "phases" && !PROMISED_FUNCTIONS.has(callee.name))) return undefined;
  if (checker.getTypeAtLocation(inner).getSymbol()?.name !== "Promise") return undefined;
  const what = callee.kind === "method" ? `QueueRun.${callee.name}` : callee.name;
  return `the promise of ${what} is dropped; await it or return it`;
}

/** True when a comment ends on the line above `node`, or sits among its leading comments. */
function hasCommentAbove(node: ts.Node, sf: ts.SourceFile): boolean {
  const start = node.getStart(sf);
  const line = sf.getLineAndCharacterOfPosition(start).line;
  const ranges = ts.getLeadingCommentRanges(sf.text, node.getFullStart()) ?? [];
  return ranges.some((r) => sf.getLineAndCharacterOfPosition(r.end).line >= line - 1);
}

/** The findings in one source file. */
function fileFindings(sf: ts.SourceFile, checker: ts.TypeChecker, gitTypes: Set<ts.Type>, root: string): Finding[] {
  const out: Finding[] = [];
  const file = relative(root, sf.fileName).split(sep).join("/");
  const test = file.endsWith(".test.ts");
  const visit = (node: ts.Node): void => {
    if (ts.isExpressionStatement(node)) {
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      const e = node.expression;
      if (ts.isVoidExpression(e)) {
        const kind = resultKind(e.expression, checker, gitTypes);
        if (kind && !hasCommentAbove(node, sf)) out.push({ file, line, message: `a \`void\` discard of a ${kind} needs a comment on the line above saying why` });
      } else {
        const kind = resultKind(e, checker, gitTypes);
        if (kind) out.push({ file, line, message: `a ${kind} is thrown away unread; check it, or write \`void ...\` with a comment on the line above saying why` });
        const dropped = droppedPromise(e, checker, root);
        if (dropped) out.push({ file, line, message: dropped });
      }
    }
    // A test drives a stop on its own (`await assert.rejects(tr.stop(...))`): the return rule is for the runner's code.
    if (ts.isCallExpression(node) && !test && !returned(node)) {
      const callee = runQueueCallee(node, checker, root);
      if (callee && ends(callee)) {
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        const what = callee.kind === "method" ? `QueueRun.${callee.name}` : callee.name;
        out.push({ file, line, message: `a call of ${what} ends the step and is not returned; write \`return ${what === "blocked" ? "blocked" : `tr.${callee.name}`}(...)\`` });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/**
 * Every finding under `root`/scripts, in the program built from `root`/tsconfig.json, or in `program` when given: one
 * shared with another lint over the same project (scripts/lint-typed.ts).
 */
export function unusedResults(root: string, program?: ts.Program): Finding[] {
  root = resolve(root);
  program ??= lintProgram(readProject(resolve(root, "tsconfig.json")));
  const checker = program.getTypeChecker();
  const gitTypes = gitResultTypes(program, checker, root);
  const scripts = resolve(root, "scripts") + sep;
  const out: Finding[] = [];
  for (const sf of program.getSourceFiles()) {
    if (sf.isDeclarationFile || !resolve(sf.fileName).startsWith(scripts)) continue;
    out.push(...fileFindings(sf, checker, gitTypes, root));
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

/** The lint's output for its findings, and its exit code. */
export function unusedResultsOutput(findings: readonly Finding[]): { lines: string[]; code: number } {
  if (!findings.length) return { lines: ["OK: no git or npm result is thrown away unread, no run-queue promise is dropped, and every stop is returned."], code: 0 };
  const n = findings.length;
  return { lines: [...findings.map((f) => `${f.file}:${f.line}: ${f.message}`), `${n} finding${n === 1 ? "" : "s"}: an unread git or npm result, a dropped run-queue promise or an unreturned stop`], code: 1 };
}

function main(): void {
  const { args } = cli.parse(process.argv.slice(2));
  const { lines, code } = unusedResultsOutput(unusedResults(args.root ?? process.cwd()));
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
