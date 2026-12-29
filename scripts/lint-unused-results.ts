// Fails on a git result thrown away unread: an expression statement under scripts/ whose type is the git module's git
// result (`Git` or `GitResult`, matched by their declarations in scripts/lib/git-run.ts, so an alias of either counts and
// a look-alike type elsewhere does not). A deliberate discard is written `void git(...)` with a comment on the line above
// saying why; a `void` discard with no comment is a finding too.
// A dropped promise, under scripts/ and src/, is a finding too: an expression statement whose value is a thenable that
// is neither awaited, `void`-ed, handled by `.catch(handler)` or `.then(onFulfilled, onRejected)`, nor assigned
// (node's test runner `it` / `describe` pass), as in the stock no-floating-promises, which needs a type-aware ESLint run.
import { relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { readProject } from "./lib/deps.ts";
import { lintProgram } from "./lint-fallbacks.ts";

const cli = defineCli({
  summary:
    "Fails on a git result thrown away unread under scripts/ and on a promise dropped under scripts/ or src/; prints one\n" +
    "`file:line: message` per finding and a count.",
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
});

/** The module whose `Git` / `GitResult` type is the git result. */
const GIT_MODULE = "scripts/lib/git-run.ts";
const GIT_TYPES = ["Git", "GitResult"];

export type Finding = { file: string; line: number; message: string };

/** The types the git module declares as the git result; empty when it declares neither. */
function gitResultTypes(program: ts.Program, checker: ts.TypeChecker, root: string): Set<ts.Type> {
  const out = new Set<ts.Type>();
  const gitModule = program.getSourceFile(resolve(root, GIT_MODULE));
  const module = gitModule && checker.getSymbolAtLocation(gitModule);
  for (const sym of module ? checker.getExportsOfModule(module) : []) {
    if (!GIT_TYPES.includes(sym.name)) continue;
    const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
    if (target.flags & ts.SymbolFlags.TypeAlias) out.add(checker.getDeclaredTypeOfSymbol(target));
  }
  return out;
}

/** Whether the expression's value is a git result, awaited or not. */
function isGitResult(e: ts.Expression, checker: ts.TypeChecker, gitTypes: Set<ts.Type>): boolean {
  return gitTypes.has(checker.getAwaitedType(checker.getTypeAtLocation(e)) ?? checker.getTypeAtLocation(e));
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

/** True when no signature of `call` can give a finding as a statement: all are node's test runner's, or all return a plain value. */
function harmlessCall(call: ts.CallExpression, checker: ts.TypeChecker): boolean {
  const signatures = callSignatures(call, checker);
  if (!signatures) return false;
  return signatures.every(({ decl }) => inNodeTest(decl)) || signatures.every(({ signature }) => (checker.getReturnTypeOfSignature(signature).flags & PLAIN_RETURN) !== 0);
}

/**
 * The finding for an expression statement's value `e` when it drops a promise: a thenable not awaited, not
 * handled by `.catch(handler)` or `.then(onFulfilled, onRejected)`, and not an assignment. Node's test runner calls pass.
 */
function droppedPromise(e: ts.Expression, checker: ts.TypeChecker, sf: ts.SourceFile): string | undefined {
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
    return `the promise of ${inner.expression.getText(sf)} is dropped; await it, return it or write \`void ...\``;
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
  // The git rule is for scripts/; the dropped-promise rule is for src/ too.
  const script = file.startsWith("scripts/");
  const visit = (node: ts.Node): void => {
    if (ts.isExpressionStatement(node)) {
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      const e = node.expression;
      if (ts.isVoidExpression(e)) {
        // A `void` promise is a deliberate discard, as in the stock no-floating-promises; a git result's `void` needs its reason.
        if (script && isGitResult(e.expression, checker, gitTypes) && !hasCommentAbove(node, sf)) out.push({ file, line, message: "a `void` discard of a git result needs a comment on the line above saying why" });
      } else if (!(ts.isCallExpression(e) && harmlessCall(e, checker))) {
        const message = script && isGitResult(e, checker, gitTypes) ? "a git result is thrown away unread; check it, or write `void ...` with a comment on the line above saying why" : droppedPromise(e, checker, sf);
        if (message) out.push({ file, line, message });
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
  const dirs = [resolve(root, "scripts") + sep, resolve(root, "src") + sep];
  const out: Finding[] = [];
  for (const sf of program.getSourceFiles()) {
    if (sf.isDeclarationFile || !dirs.some((d) => resolve(sf.fileName).startsWith(d))) continue;
    out.push(...fileFindings(sf, checker, gitTypes, root));
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

/** The lint's output for its findings, and its exit code. */
export function unusedResultsOutput(findings: readonly Finding[]): { lines: string[]; code: number } {
  if (!findings.length) return { lines: ["OK: no git result is thrown away unread, and no promise is dropped."], code: 0 };
  const n = findings.length;
  return { lines: [...findings.map((f) => `${f.file}:${f.line}: ${f.message}`), `${n} finding${n === 1 ? "" : "s"}: an unread git result or a dropped promise`], code: 1 };
}

function main(): void {
  const { args } = cli.parse(process.argv.slice(2));
  const { lines, code } = unusedResultsOutput(unusedResults(args.root ?? process.cwd()));
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
