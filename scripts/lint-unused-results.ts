// Fails on a git or npm result thrown away unread: an expression
// statement under scripts/ whose type is the procs module's git result (`Git` or `GitResult`, matched by their
// declarations in scripts/lib/run-queue-procs.ts, so an alias of either counts and a look-alike type elsewhere does not),
// or the `Promise<boolean>` of a `Deps.npm` call, awaited or not. A deliberate discard is written `void deps.git(...)`
// with a comment on the line above saying why; a `void` discard with no comment is a finding too.
//
//   npx tsx scripts/lint-unused-results.ts [ROOT]    one `file:line: message` per finding and a count; exit 1 on a finding
import { relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { readProject } from "./lib/deps.ts";

/** The module whose `Git` / `GitResult` type is the git result. */
export const PROCS_MODULE = "scripts/lib/run-queue-procs.ts";
const GIT_TYPES = ["Git", "GitResult"];

export type Finding = { file: string; line: number; message: string };

/** The types the procs module declares as the git result; empty when it declares neither. */
function gitResultTypes(program: ts.Program, checker: ts.TypeChecker, root: string): Set<ts.Type> {
  const out = new Set<ts.Type>();
  const procs = program.getSourceFile(resolve(root, PROCS_MODULE));
  if (!procs) return out;
  const module = checker.getSymbolAtLocation(procs);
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
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/** Every finding under `root`/scripts, the program built from `root`/tsconfig.json. */
export function unusedResults(root: string): Finding[] {
  root = resolve(root);
  const project = readProject(resolve(root, "tsconfig.json"));
  const program = ts.createProgram(project.fileNames, { ...project.options, incremental: false, noEmit: true });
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

function main(): void {
  const findings = unusedResults(process.argv[2] ?? process.cwd());
  for (const f of findings) console.log(`${f.file}:${f.line}: ${f.message}`);
  if (findings.length) {
    console.log(`${findings.length} unread git or npm result${findings.length === 1 ? "" : "s"}`);
    process.exitCode = 1;
  } else console.log("OK: no git or npm result is thrown away unread.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
