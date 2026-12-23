/**
 * The interior's half of `lint inventory sides` (docs/meta/grammar-tables.md#boundary): fails where an engine module
 * outside the boundary (`BOUNDARY_PATHS`, src/forms/boundary.ts) could read a spelling, so that a trade of spellings
 * changes nothing the interior computes. An interior module holds codes and jobs; a word as written (`word.raw`) it may
 * hand on, print, or compare with another word as written, since a trade respells both alike. It is closed: what it does
 * not name as allowed fails. Over the program of tsconfig.json, in each interior module but the tests:
 * - `spelling-import`: an import, a re-export or an import type of a boundary module that states or types spellings, but
 *   for the names of `ALLOWED_IMPORTS`; and of a grammar set's members (`GRAMMAR_SETS`, a `…Member` union);
 * - `inventory-read`: a read of an inventory's `sets`;
 * - `letters`: a string operation on a spelling, a code's text or a code: a property, an index, a join by `+`, a spread, a
 *   loop, a `switch`, an `in`, or a comparison with anything but another word as written. A template that prints one, and
 *   a variable set from either, count as it does;
 * - `as-string`: a spelling, or a template printing one, given where a plain `string` is wanted, in a slot `PRINTED` does
 *   not list. A `Map` or a `Set` keyed by the spelling type takes one.
 */
import { resolve } from "node:path";
import ts from "typescript";

import { INTERIOR_FOLDERS, isBoundaryPath } from "../../src/forms/boundary.ts";
import { isTest } from "../lint-fallbacks.ts";

/** The names an interior module may import from a boundary module that states or types spellings, by module; any other fails. */
const ALLOWED_IMPORTS: Readonly<Record<string, readonly string[]>> = {
  "src/forms/spelling.ts": ["Code", "CodeText", "WrittenLetters"],
  "src/forms/inventory.ts": ["codeOfJob", "codesByJob", "codesIn", "codeText", "defaultFormInventory", "FormInventory", "holdsCodes", "jobOfCodeIn", "jobOfText", "perInventory"],
  "src/forms/tables.ts": [],
};

/**
 * The slots a word as written is printed or handed on in, each `<file>: <slot>` or, in any file, a slot alone. A slot is
 * the parameter (`fn#name`), the property (`.name`) or the function (`fn()`) the value goes to.
 */
export const PRINTED: ReadonlySet<string> = new Set([
  // A rejection's detail and an error's message, and the solver's atom of a word (`str`).
  "ConstructionError#detail",
  "Error#message",
  "UnknownWordError#raw",
  "invariant#message",
  "invariant()",
  "str#s",
  "src/interpret/ask.ts: map()",
  "src/interpret/cli.ts: formatTerm()",
  "src/interpret/cli.ts: group()",
  "src/interpret/cli.ts: map()",
  "src/interpret/cli.ts: push#items",
  "src/interpret/cli.ts: word()",
  "src/interpret/equal.ts: .word",
  "src/interpret/evaluate.ts: .join",
  "src/interpret/read-context.ts: rootOf()",
  "src/interpret/read-terms.ts: .spelling",
  "src/interpret/run.ts: .name",
  "src/interpret/self-answer.ts: Set#iterable",
  "src/interpret/self-answer.ts: beforeBody#word",
  "src/interpret/solve.ts: .key",
  "src/interpret/solve.ts: fillerText()",
  "src/interpret/translate-helpers.ts: stemTerm#text",
  "src/interpret/translate-numeric.ts: =shorthand",
  "src/interpret/value.ts: .hook",
  "src/parse/enforce-rows.ts: spellRoles()",
  "src/parse/enforce-rows.ts: unitText()",
  "src/parse/enforce-structure.ts: .detail",
  "src/parse/enforce-structure.ts: .marker",
  "src/parse/enforce-structure.ts: .raw",
  "src/parse/enforce-structure.ts: clauseText()",
  "src/parse/enforce-structure.ts: enforceTagCount#at",
  "src/parse/enforce-structure.ts: offsetDetail()",
  "src/parse/enforce.ts: firstWord()",
  "src/parse/inspect.ts: .raw",
  "src/parse/inspect.ts: .value",
  "src/parse/inspect.ts: shownEnding()",
  "src/parse/inspect.ts: shownRole()",
  "src/parse/inspect.ts: spellSeries()",
  "src/parse/inspect.ts: wordShapeHit#text",
  "src/parse/morph-gloss-labels.ts: .stem",
  "src/parse/resolve.ts: hookMismatch()",
  "src/parse/resolve.ts: map()",
  "src/parse/tokens.ts: .image",
  "src/round-trip/variants.ts: .change",
  "src/round-trip/variants.ts: replacePositionCore#from",
]);

/** The rules an interior module is read by. */
export type BoundaryRule = "spelling-import" | "inventory-read" | "letters" | "as-string";
export type BoundaryFinding = { node: ts.Node; rule: BoundaryRule; what: string };

const EQUALITY = new Set([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken]);
const JOINING = new Set([ts.SyntaxKind.PlusToken, ts.SyntaxKind.PlusEqualsToken]);
const ORDERING = new Set([ts.SyntaxKind.LessThanToken, ts.SyntaxKind.GreaterThanToken, ts.SyntaxKind.LessThanEqualsToken, ts.SyntaxKind.GreaterThanEqualsToken]);
const DEFAULTING = new Set([ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.AmpersandAmpersandToken]);

/** Whether a file, from the repo root, is an interior module the rules read. */
export function isInterior(file: string): boolean {
  return INTERIOR_FOLDERS.some((folder) => file.startsWith(folder)) && !isBoundaryPath(file) && !isTest(file);
}

/** The reader of interior files over `program`: each call gives one file's findings, `slots` collecting the slots it met. */
export function boundaryReader(program: ts.Program, root: string, sides: { spelling: ts.Type; code: ts.Type; text: ts.Type }, slots = new Set<string>()): (sf: ts.SourceFile, file: string) => BoundaryFinding[] {
  const checker = program.getTypeChecker();
  const has = (type: ts.Type, want: ts.Type): boolean => type === want || (type.isUnionOrIntersection() && type.types.some((t) => has(t, want)));
  const isType = (node: ts.Node, ...want: ts.Type[]): boolean => {
    const type = checker.getTypeAtLocation(node);
    return want.some((side) => has(type, side));
  };
  /** Whether a type is a container of plain text (`readonly string[]`). */
  const takesText = (type: ts.Type): boolean =>
    type.isUnion() ? type.types.some(takesText) : (type.flags & ts.TypeFlags.Object) !== 0 && ((type as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference) !== 0 && checker.getTypeArguments(type as ts.TypeReference).some((arg) => (arg.flags & ts.TypeFlags.String) !== 0);
  const isStringLike = (type: ts.Type): boolean => (type.flags & ts.TypeFlags.StringLike) !== 0 || (type.isUnion() && type.types.some(isStringLike));

  /** Whether a type is a container of spellings (`Spelling[]`, `Set<Spelling>`). */
  const holds = (type: ts.Type): boolean =>
    type.isUnion() ? type.types.some(holds) : (type.flags & ts.TypeFlags.Object) !== 0 && ((type as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference) !== 0 && checker.getTypeArguments(type as ts.TypeReference).some((arg) => has(arg, sides.spelling));

  return (sf, file) => {
    const out: BoundaryFinding[] = [];
    const add = (node: ts.Node, rule: BoundaryFinding["rule"], what: string): void => void out.push({ node, rule, what });
    const relative = (path: string): string => path.slice(root.length + 1).split("\\").join("/");

    /** A variable's initializer, when an identifier names one declared in this file. */
    const initializerOf = (node: ts.Identifier): ts.Expression | undefined => {
      const declared = checker.getSymbolAtLocation(node)?.valueDeclaration;
      return declared && ts.isVariableDeclaration(declared) && ts.isIdentifier(declared.name) && declared.getSourceFile() === sf ? declared.initializer : undefined;
    };
    /** Whether an expression's value is letters: a spelling, a template printing one, or a variable set from either. */
    const isLetters = (node: ts.Expression, seen: ReadonlySet<ts.Node> = new Set()): boolean => {
      if (seen.has(node)) return false;
      const on = new Set([...seen, node]);
      if (isType(node, sides.spelling)) return true;
      if (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return isLetters(node.expression, on);
      if (ts.isTemplateExpression(node)) return node.templateSpans.some((span) => isLetters(span.expression, on));
      if (ts.isConditionalExpression(node)) return isLetters(node.whenTrue, on) || isLetters(node.whenFalse, on);
      if (ts.isBinaryExpression(node) && DEFAULTING.has(node.operatorToken.kind)) return isLetters(node.left, on) || isLetters(node.right, on);
      if (ts.isCallExpression(node) && node.expression.getText(sf) === "String") return node.arguments.some((arg) => isLetters(arg, on));
      // A list of words as written, joined into a text.
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "join" && holds(checker.getTypeAtLocation(node.expression.expression))) return true;
      const from = ts.isIdentifier(node) ? initializerOf(node) : undefined;
      return from !== undefined && isLetters(from, on);
    };
    const isMarked = (node: ts.Expression): boolean => isLetters(node) || isType(node, sides.text, sides.code);
    const isMissing = (node: ts.Expression): boolean => node.kind === ts.SyntaxKind.NullKeyword || (ts.isIdentifier(node) && node.text === "undefined");
    /** A word as written: its `raw`. */
    const isWritten = (node: ts.Expression): boolean => ts.isPropertyAccessExpression(node) && node.name.text === "raw" && isType(node, sides.spelling);

    /** Where a value goes, past the operators that pass it on; undefined where nothing takes it. */
    const slotOf = (node: ts.Expression): string | undefined => {
      const parent = node.parent;
      if (ts.isParenthesizedExpression(parent) || ts.isConditionalExpression(parent) || ts.isNonNullExpression(parent) || ts.isAsExpression(parent) || ts.isTemplateSpan(parent)) {
        if (ts.isConditionalExpression(parent) && parent.condition === node) return undefined;
        return ts.isTemplateSpan(parent) ? undefined : slotOf(parent);
      }
      if (ts.isBinaryExpression(parent)) {
        if (DEFAULTING.has(parent.operatorToken.kind)) return slotOf(parent);
        return parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && parent.right === node ? `=${parent.left.getText(sf)}` : undefined;
      }
      if ((ts.isCallExpression(parent) || ts.isNewExpression(parent)) && parent.arguments?.includes(node)) {
        const params = checker.getResolvedSignature(parent)?.parameters ?? [];
        const param = params[Math.min(parent.arguments.indexOf(node), params.length - 1)];
        const callee = ts.isPropertyAccessExpression(parent.expression) ? parent.expression.name.text : parent.expression.getText(sf);
        return `${callee}#${param?.name ?? "?"}`;
      }
      if (ts.isPropertyAssignment(parent) || ts.isShorthandPropertyAssignment(parent)) return `.${parent.name.getText(sf)}`;
      if (ts.isVariableDeclaration(parent)) return `=${parent.name.getText(sf)}`;
      if (ts.isArrayLiteralExpression(parent)) return `[]${slotOf(parent) ?? ""}`;
      if (ts.isReturnStatement(parent) || ts.isArrowFunction(parent)) {
        const fn = ts.isArrowFunction(parent) ? parent : ts.findAncestor(parent, ts.isFunctionLike)!;
        const named = fn.name ?? (ts.isVariableDeclaration(fn.parent) || ts.isPropertyAssignment(fn.parent) ? fn.parent.name : undefined);
        return named ? `${named.getText(sf)}()` : ts.isCallExpression(fn.parent) ? `${fn.parent.expression.getText(sf).split(".").at(-1)}()` : "()";
      }
      return ts.SyntaxKind[parent.kind];
    };

    const checkImport = (node: ts.Node, from: ts.Expression | undefined, names: readonly string[] | undefined): void => {
      const module = from && checker.getSymbolAtLocation(from)?.declarations?.find(ts.isSourceFile);
      if (!module) return;
      const path = relative(module.fileName);
      const stated = path === "src/grammar/sets.generated.ts";
      const allowed = ALLOWED_IMPORTS[path] ?? (path.startsWith("src/forms/") ? undefined : isBoundaryPath(path) ? [] : undefined);
      if (!allowed && !stated) return;
      const bad = (names ?? ["*"]).filter((name) => (stated ? /^\*$|Member$|^GRAMMAR_SETS$|^membersOf$/.test(name) : !allowed!.includes(name)));
      for (const name of bad) add(node, "spelling-import", `\`${name}\` of ${path}`);
    };

    const visit = (node: ts.Node): void => {
      if (ts.isImportDeclaration(node)) {
        const bindings = node.importClause?.namedBindings;
        const names = bindings && ts.isNamedImports(bindings) && !node.importClause!.name ? bindings.elements.map((el) => (el.propertyName ?? el.name).text) : undefined;
        return checkImport(node, node.moduleSpecifier, names);
      }
      if (ts.isExportDeclaration(node)) return checkImport(node, node.moduleSpecifier, undefined);
      if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) checkImport(node, node.argument.literal as ts.Expression, undefined);
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) checkImport(node, node.arguments[0], undefined);
      if (ts.isPropertyAccessExpression(node)) {
        if (node.name.text === "sets" && checker.getTypeAtLocation(node.expression).getProperty("name")) add(node, "inventory-read", node.getText(sf));
        if (isMarked(node.expression)) add(node, "letters", node.getText(sf));
      }
      if (ts.isElementAccessExpression(node) && isMarked(node.expression)) add(node, "letters", node.getText(sf));
      if (ts.isBinaryExpression(node)) {
        const [kind, left, right] = [node.operatorToken.kind, node.left, node.right];
        const marked = isMarked(left) || isMarked(right);
        const codes = isType(left, sides.code) && !isLetters(right) && !isType(right, sides.text);
        if (EQUALITY.has(kind) && marked && !isMissing(left) && !isMissing(right) && !codes && !(isWritten(left) && isWritten(right))) add(node, "letters", node.getText(sf));
        if (JOINING.has(kind) || ORDERING.has(kind) || kind === ts.SyntaxKind.InKeyword) if (marked && !(JOINING.has(kind) && isType(left, sides.text) && !isLetters(right))) add(node, "letters", node.getText(sf));
      }
      if (ts.isTemplateSpan(node) && isType(node.expression, sides.code)) add(node.expression, "letters", node.expression.getText(sf));
      if ((ts.isSpreadElement(node) || ts.isForOfStatement(node) || ts.isSwitchStatement(node)) && isMarked(node.expression)) add(node.expression, "letters", node.expression.getText(sf));
      if (ts.isExpression(node) && !(ts.isPropertyAssignment(node.parent) && node.parent.name === node) && (isType(node, sides.spelling) || ((ts.isTemplateExpression(node) || ts.isCallExpression(node)) && isLetters(node)) || (!ts.isIdentifier(node.parent) && holds(checker.getTypeAtLocation(node))))) {
        const wanted = checker.getContextualType(node);
        const slot = slotOf(node);
        const typed = wanted !== undefined && (has(wanted, sides.spelling) || holds(wanted));
        // An untyped variable keeps the spelling's own type, and `isLetters` follows it.
        const kept = slot?.startsWith("=") === true && wanted === undefined;
        if (slot && !typed && !kept && (wanted === undefined ? ts.isTemplateExpression(node) : isStringLike(wanted) || takesText(wanted))) {
          slots.add(PRINTED.has(slot) ? slot : `${file}: ${slot}`);
          if (!PRINTED.has(slot) && !PRINTED.has(`${file}: ${slot}`)) add(node, "as-string", `\`${node.getText(sf).replace(/\s+/g, " ").slice(0, 80)}\` in \`${slot}\``);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
    return out;
  };
}

/** The types the rules read, from the module that declares them; undefined for one it does not declare. */
export function boundaryTypes(program: ts.Program, root: string, module: string): { spelling: ts.Type; code: ts.Type; text: ts.Type } | undefined {
  const checker = program.getTypeChecker();
  const symbol = program.getSourceFile(resolve(root, module)) && checker.getSymbolAtLocation(program.getSourceFile(resolve(root, module))!);
  const named = (name: string): ts.Type | undefined => {
    const found = symbol && checker.getExportsOfModule(symbol).find((s) => s.name === name);
    return found && checker.getDeclaredTypeOfSymbol(found);
  };
  const [spelling, code, text] = [named("Spelling"), named("Code"), named("CodeText")];
  return spelling && code && text ? { spelling, code, text } : undefined;
}
