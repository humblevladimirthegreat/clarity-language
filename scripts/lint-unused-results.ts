// Fails on a git or npm result thrown away unread: an expression
// statement under scripts/ whose type is the git module's git result (`Git` or `GitResult`, matched by their
// declarations in scripts/lib/git-run.ts, so an alias of either counts and a look-alike type elsewhere does not),
// or the `Promise<boolean>` of a `Deps.npm` call, awaited or not. A deliberate discard is written `void deps.git(...)`
// with a comment on the line above saying why; a `void` discard with no comment is a finding too.
// A dropped promise, under scripts/ and src/, is a finding too: an expression statement whose value is a thenable that
// is neither awaited, `void`-ed, handled by `.catch(handler)` or `.then(onFulfilled, onRejected)`, nor assigned
// (node's test runner `it` / `describe` pass), as in the stock no-floating-promises, which needs a type-aware ESLint run.
// A run-queue rule sits beside it, matched by the declaration the checker resolves, never by name alone: a call of `stop`,
// `halt` or `giveUpSlot` (.runner/node_modules/story-runner/src/lib/run-queue-taken-up.ts), or of `blocked` (.runner/node_modules/story-runner/src/lib/run-queue-park.ts), must be
// returned (`return stop(tr, ...)`, `return await ...`, or an arrow's body), since each ends the step and the code after
// it must not seem to run.
// The return rule passes over test files, which drive a stop on its own.
import { relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { readProject } from "./lib/deps.ts";
import { lintProgram } from "./lint-fallbacks.ts";

const cli = defineCli({
  summary:
    "Fails on a git or npm result thrown away unread under scripts/, a promise dropped under scripts/ or src/, and a run-queue stop\n" +
    "that is not returned; prints one `file:line: message` per finding and a count.",
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
});

/** The modules whose `Git` / `GitResult` type is the git result: this project's and the runner's. */
export const GIT_MODULES = ["scripts/lib/git-run.ts", ".runner/node_modules/story-runner/src/lib/git-run.ts"] as const;
const GIT_TYPES = ["Git", "GitResult"];

export type Finding = { file: string; line: number; message: string };

/** The types the git module declares as the git result; empty when it declares neither. */
function gitResultTypes(program: ts.Program, checker: ts.TypeChecker, root: string): Set<ts.Type> {
  const out = new Set<ts.Type>();
  for (const path of GIT_MODULES) {
    const gitModule = program.getSourceFile(resolve(root, path));
    const module = gitModule && checker.getSymbolAtLocation(gitModule);
    for (const sym of module ? checker.getExportsOfModule(module) : []) {
      if (!GIT_TYPES.includes(sym.name)) continue;
      const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
      if (target.flags & ts.SymbolFlags.TypeAlias) out.add(checker.getDeclaredTypeOfSymbol(target));
    }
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

/** The members of a `Deps` type that run a check or an npm script, whose result must be read. */
const NPM_MEMBERS: ReadonlySet<string> = new Set(["npm", "check"]);

/** True when `decl` declares an `NPM_MEMBERS` member of a `Deps` type: a method signature, or a property of function type. */
function declaresDepsNpm(decl: ts.SignatureDeclaration): boolean {
  // A property `npm: (...) => Promise<boolean>` resolves to the function type node; its member is the parent.
  const member = ts.isFunctionTypeNode(decl) && ts.isPropertySignature(decl.parent) ? decl.parent : decl;
  if (!ts.isMethodSignature(member) && !ts.isPropertySignature(member)) return false;
  return !!member.name && ts.isIdentifier(member.name) && NPM_MEMBERS.has(member.name.text) && ownerName(member) === "Deps";
}

/** True when `call` calls an `NPM_MEMBERS` member of a `Deps` type. */
function callsDepsNpm(call: ts.CallExpression, checker: ts.TypeChecker): boolean {
  const decl = checker.getResolvedSignature(call)?.getDeclaration();
  return !!decl && declaresDepsNpm(decl);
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
export const QUEUE_RUN_MODULE = ".runner/node_modules/story-runner/src/run-queue.ts";
export const PHASES_MODULE = ".runner/node_modules/story-runner/src/lib/run-queue-phases.ts";
export const PARK_MODULE = ".runner/node_modules/story-runner/src/lib/run-queue-park.ts";
export const TAKEN_UP_MODULE = ".runner/node_modules/story-runner/src/lib/run-queue-taken-up.ts";
/** The functions whose call ends the step, so it must be returned, by the module that declares them. */
const ENDING: Record<"taken-up" | "park", ReadonlySet<string>> = { "taken-up": new Set(["stop", "halt", "giveUpSlot"]), park: new Set(["blocked"]) };

/** The run-queue callee `call` resolves to: a `QueueRun` method, or a top-level function of the phases, park or taken-up module. */
type Callee = { kind: "method" | "phases" | "park" | "taken-up"; name: string };

function runQueueCallee(call: ts.CallExpression, checker: ts.TypeChecker, root: string): Callee | undefined {
  const decl = checker.getResolvedSignature(call)?.getDeclaration();
  if (!decl || !("name" in decl) || !decl.name || !ts.isIdentifier(decl.name as ts.Node)) return undefined;
  const name = (decl.name as ts.Identifier).text;
  const file = relative(root, decl.getSourceFile().fileName).split(sep).join("/");
  if (ts.isMethodDeclaration(decl) && ts.isClassDeclaration(decl.parent) && decl.parent.name?.text === "QueueRun" && file === QUEUE_RUN_MODULE) return { kind: "method", name };
  if (ts.isFunctionDeclaration(decl) && file === PHASES_MODULE) return { kind: "phases", name };
  if (ts.isFunctionDeclaration(decl) && file === PARK_MODULE) return { kind: "park", name };
  if (ts.isFunctionDeclaration(decl) && file === TAKEN_UP_MODULE) return { kind: "taken-up", name };
  return undefined;
}

/** True when `callee` ends the step, so its call must be returned. */
function ends(callee: Callee): boolean {
  return (callee.kind === "taken-up" || callee.kind === "park") && ENDING[callee.kind].has(callee.name);
}

const ENDING_NAMES: ReadonlySet<string> = new Set(Object.values(ENDING).flatMap((names) => [...names]));

/** True when `call` may resolve to a function of `ENDING`, by the name each signature is declared with, never the name at the call. */
function mayEnd(call: ts.CallExpression, checker: ts.TypeChecker): boolean {
  const signatures = callSignatures(call, checker);
  return !signatures || signatures.some(({ decl }) => !!decl.name && ts.isIdentifier(decl.name) && ENDING_NAMES.has(decl.name.text));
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

/** True when `type`, or a member of its union, has a callable `then`: a promise or another thenable. */
function thenable(type: ts.Type, node: ts.Node, checker: ts.TypeChecker): boolean {
  return (type.isUnion() ? type.types : [type]).some((t) => {
    const then = t.getProperty("then");
    return !!then && checker.getTypeOfSymbolAtLocation(then, node).getCallSignatures().length > 0;
  });
}

/** True when `decl` is in node's test runner (`it`, `describe`, `test`), whose promises the runner awaits. */
function inNodeTest(decl: ts.SignatureDeclaration): boolean {
  return /[\\/]@types[\\/]node[\\/]test\.d\.ts$/.test(decl.getSourceFile().fileName);
}

/** True when `call` resolves into node's test runner. */
function nodeTestCall(call: ts.CallExpression, checker: ts.TypeChecker): boolean {
  const decl = checker.getResolvedSignature(call)?.getDeclaration();
  return !!decl && inNodeTest(decl);
}

/** A call signature with the declaration it comes from. */
type DeclaredSignature = { signature: ts.Signature; decl: ts.SignatureDeclaration };

/**
 * The signatures `call` can resolve to, read from the type of its callee. `getResolvedSignature` checks every argument
 * of the call, a test's whole body among them, and is most of this lint's time, so the rules rule a call out by these
 * first. Undefined when they cannot tell, and the call must be resolved: a `super` or `import` call, a union callee
 * (an optional call among them), no call signature, or a signature with no declaration.
 */
function callSignatures(call: ts.CallExpression, checker: ts.TypeChecker): DeclaredSignature[] | undefined {
  if (call.expression.kind === ts.SyntaxKind.SuperKeyword || call.expression.kind === ts.SyntaxKind.ImportKeyword) return undefined;
  const type = checker.getTypeAtLocation(call.expression);
  if (type.isUnion()) return undefined;
  const out: DeclaredSignature[] = [];
  for (const signature of type.getCallSignatures()) {
    const decl = signature.getDeclaration() as ts.SignatureDeclaration | undefined;
    if (!decl) return undefined;
    out.push({ signature, decl });
  }
  return out.length ? out : undefined;
}

/** The return types that are neither a git result nor a thenable. */
const PLAIN_RETURN =
  ts.TypeFlags.Void | ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.Never | ts.TypeFlags.BooleanLike | ts.TypeFlags.NumberLike | ts.TypeFlags.StringLike;

/** True when no signature of `call` can give a finding as a statement: all are node's test runner's, or all return a plain value, and none is a `Deps` npm member. */
function harmlessCall(call: ts.CallExpression, checker: ts.TypeChecker): boolean {
  const signatures = callSignatures(call, checker);
  if (!signatures || signatures.some(({ decl }) => declaresDepsNpm(decl))) return false;
  return signatures.every(({ decl }) => inNodeTest(decl)) || signatures.every(({ signature }) => (checker.getReturnTypeOfSignature(signature).flags & PLAIN_RETURN) !== 0);
}

/** The name a dropped promise's call is reported by: a run-queue callee as the run-queue rules name it, else the callee's text. */
function calleeName(call: ts.CallExpression, checker: ts.TypeChecker, root: string, sf: ts.SourceFile): string {
  const callee = runQueueCallee(call, checker, root);
  if (callee) return callee.kind === "method" ? `QueueRun.${callee.name}` : callee.name;
  return call.expression.getText(sf);
}

/**
 * The finding for an expression statement's value `e` when it drops a promise: a thenable not awaited, not
 * handled by `.catch(handler)` or `.then(onFulfilled, onRejected)`, and not an assignment. Node's test runner calls pass.
 */
function droppedPromise(e: ts.Expression, checker: ts.TypeChecker, root: string, sf: ts.SourceFile): string | undefined {
  let inner = e;
  while (ts.isParenthesizedExpression(inner) || ts.isNonNullExpression(inner)) inner = inner.expression;
  if (ts.isAwaitExpression(inner)) return undefined;
  if (ts.isBinaryExpression(inner) && inner.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && inner.operatorToken.kind <= ts.SyntaxKind.LastAssignment) return undefined;
  if (!thenable(checker.getTypeAtLocation(inner), inner, checker)) return undefined;
  if (ts.isCallExpression(inner)) {
    if (nodeTestCall(inner, checker)) return undefined;
    // `p.finally(f)` is handled when `p` is; `p.catch(h)` and `p.then(a, b)` handle a rejection.
    let call: ts.CallExpression = inner;
    while (ts.isPropertyAccessExpression(call.expression) && call.expression.name.text === "finally" && ts.isCallExpression(call.expression.expression)) call = call.expression.expression;
    if (ts.isPropertyAccessExpression(call.expression)) {
      const method = call.expression.name.text;
      if ((method === "catch" && call.arguments.length >= 1) || (method === "then" && call.arguments.length >= 2)) return undefined;
    }
    return `the promise of ${calleeName(inner, checker, root, sf)} is dropped; await it, return it or write \`void ...\``;
  }
  return "a promise is dropped; await it, return it or write `void ...`";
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
  // The git, npm and run-queue rules are for scripts/ and runner/; the dropped-promise rule is for src/ too.
  const scriptRules = file.startsWith("scripts/") || file.startsWith("runner/");
  const visit = (node: ts.Node): void => {
    if (ts.isExpressionStatement(node)) {
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      const e = node.expression;
      if (ts.isVoidExpression(e)) {
        // A `void` promise is a deliberate discard, as in the stock no-floating-promises; a git or npm result's `void` needs its reason.
        const kind = scriptRules ? resultKind(e.expression, checker, gitTypes) : undefined;
        if (kind && !hasCommentAbove(node, sf)) out.push({ file, line, message: `a \`void\` discard of a ${kind} needs a comment on the line above saying why` });
      } else if (!(ts.isCallExpression(e) && harmlessCall(e, checker))) {
        // Only scripts/ reads the kind; src/ goes straight to the dropped-promise rule.
        const kind = scriptRules ? resultKind(e, checker, gitTypes) : undefined;
        if (kind && scriptRules) out.push({ file, line, message: `a ${kind} is thrown away unread; check it, or write \`void ...\` with a comment on the line above saying why` });
        const dropped = kind && scriptRules ? undefined : droppedPromise(e, checker, root, sf);
        if (dropped) out.push({ file, line, message: dropped });
      }
    }
    // A test drives a stop on its own (`await assert.rejects(stop(tr, ...))`): the return rule is for the runner's code.
    if (ts.isCallExpression(node) && scriptRules && !test && !returned(node) && mayEnd(node, checker)) {
      const callee = runQueueCallee(node, checker, root);
      if (callee && ends(callee)) {
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        out.push({ file, line, message: `a call of ${callee.name} ends the step and is not returned; write \`return ${callee.name}(...)\`` });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/**
 * Every finding under `root`/scripts and `root`/src (the dropped-promise rule only), in the program built from `root`/tsconfig.json, or in `program` when given: one
 * shared with another lint over the same project (scripts/lint-typed.ts).
 */
export function unusedResults(root: string, program?: ts.Program): Finding[] {
  root = resolve(root);
  program ??= lintProgram(readProject(resolve(root, "tsconfig.json")));
  const checker = program.getTypeChecker();
  const gitTypes = gitResultTypes(program, checker, root);
  const dirs = [resolve(root, "scripts") + sep, resolve(root, "runner", "src") + sep, resolve(root, "src") + sep];
  const out: Finding[] = [];
  for (const sf of program.getSourceFiles()) {
    if (sf.isDeclarationFile || !dirs.some((d) => resolve(sf.fileName).startsWith(d))) continue;
    out.push(...fileFindings(sf, checker, gitTypes, root));
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

/** The lint's output for its findings, and its exit code. */
export function unusedResultsOutput(findings: readonly Finding[]): { lines: string[]; code: number } {
  if (!findings.length) return { lines: ["OK: no git or npm result is thrown away unread, no promise is dropped, and every stop is returned."], code: 0 };
  const n = findings.length;
  return { lines: [...findings.map((f) => `${f.file}:${f.line}: ${f.message}`), `${n} finding${n === 1 ? "" : "s"}: an unread git or npm result, a dropped promise or an unreturned stop`], code: 1 };
}

function main(): void {
  const { args } = cli.parse(process.argv.slice(2));
  const { lines, code } = unusedResultsOutput(unusedResults(args.root ?? process.cwd()));
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
