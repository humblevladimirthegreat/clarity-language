// Grammar-literal lint: a file under src/grammar/ holds data, not code (run by `npm run grammar-rows -- --lint`).
//
// Each file in scope holds only type imports, its tables as `export const grammar: GrammarFile = <literal>`, and other
// constants as `export const NAME = <literal> satisfies <Type>` (an `as const` before `satisfies` is allowed). The
// tables state their type: index.ts, which lists them all, compared the literal type of each with GrammarFile for half a
// minute, and a type check that began with it failed on their size (TS2859). A literal is a string, a number, `true` / `false` / `null` / `undefined`, a template
// with no `${`, or an array or object literal of literals. A name (`OTHER`, `OTHER.field`) may stand for another
// constant, and a spread may spread one; a spread of anything else is a computed value. A function, a call (`new` and
// tagged templates included), a template with `${`, a computed key and any other expression are findings.
// Out of scope: types.ts, solver-types.ts, claim-types.ts, index.ts (the list of value imports), check.ts, check-word-shape.ts, check-shape-rows.ts (the
// shape rows' ids, priorities and overlaps), check-slots.ts, expand.ts,
// registry.ts, render.ts, render-reserved.ts, rulings.ts (the agent-rulings ledger's reader), traits.ts (the trait values and `effectiveTraits`),
// trait-badge.ts (the plain-words badge under a heading), stamp.ts (the section stamp in a heading's block),
// teaching.ts and mark-teaching.ts (teaching witnesses: where one stands, and the bulk mark), add-verdicts.ts (the bulk
// writer of verdicts), summary-text.ts (the agent summary sentences the files own),
// root-text.ts (the summary sentences on a root's shape, over the tail and place-name rules), own-summaries.ts (the coverage report of the summaries), taught-rejections.ts
// (where each rejection is taught, for the Fix it rule), cites.ts (how a quote is compared with its page), claims.ts, claim-words.ts, claim-checks.ts, claim-reading.ts and claim-stamps.ts (what runs the claims, the words they try, what keeps them as wide as their sentences, their plain English, and who compared them; each directly under src/grammar/), *.generated.ts and tests.
// A family folder (`src/grammar/hooks/`) is in scope, every file in it.
import { existsSync, statSync } from "node:fs";
import { isAbsolute, join, posix, relative, sep } from "node:path";
import ts from "typescript";

import { listDirRequired, readRequired } from "../fs-required.js";
import { REPO_ROOT } from "../repo-paths.js";

export type GrammarLiteralFinding = { file: string; line: number; message: string };

/** Files directly under src/grammar/ that may hold code. */
const EXEMPT = new Set(["types.ts", "solver-types.ts", "claim-types.ts", "index.ts", "check.ts", "cites.ts", "check-word-shape.ts", "check-shape-rows.ts", "check-slots.ts", "expand.ts", "registry.ts", "render.ts", "render-reserved.ts", "rulings.ts", "traits.ts", "trait-badge.ts", "stamp.ts", "teaching.ts", "mark-teaching.ts", "add-verdicts.ts", "summary-text.ts", "summary-homes.ts", "root-text.ts", "summary-templates.ts", "own-summaries.ts", "taught-rejections.ts", "claims.ts", "claim-words.ts", "claim-checks.ts", "claim-reading.ts", "claim-stamps.ts"]);

const TABLES = "src/grammar";
const TABLES_DIR = join(REPO_ROOT, TABLES);

/** A path below src/grammar/ (`holder.ts`, `hooks/discourse.ts`), from one from the repo root, src/grammar/ or `/`. */
function belowTables(path: string): string {
  const rel = (isAbsolute(path) ? relative(REPO_ROOT, path) : path).split(sep).join("/");
  const at = rel.lastIndexOf(`${TABLES}/`);
  return posix.normalize(at >= 0 ? rel.slice(at + TABLES.length + 1) : rel);
}

/**
 * A grammar file named as the row tool's FILE arguments name it, from the repo root (`src/grammar/hooks/discourse.ts`):
 * a path from the repo root, absolute, or from src/grammar/ (`holder.ts`, `hooks/discourse.ts`; a family folder's file).
 */
export function grammarFilePath(name: string): string {
  return `${TABLES}/${belowTables(name)}`;
}

/** Whether a file under src/grammar/ (or a family folder in it) is in the lint's scope. */
export function inGrammarLiteralScope(path: string): boolean {
  const rel = belowTables(path);
  const name = rel.split("/").pop()!;
  const exempt = !rel.includes("/") && EXEMPT.has(name);
  return name.endsWith(".ts") && !exempt && !name.endsWith(".generated.ts") && !name.endsWith(".test.ts");
}

/** Every in-scope `.ts` file under a tables folder (src/grammar/) and its family folders, as absolute paths, sorted. */
export function grammarLiteralFiles(dir = TABLES_DIR, below = ""): string[] {
  const out: string[] = [];
  for (const name of listDirRequired(dir)) {
    const path = join(dir, name);
    const rel = below ? `${below}/${name}` : name;
    if (statSync(path).isDirectory()) out.push(...grammarLiteralFiles(path, rel));
    else if (inGrammarLiteralScope(`${TABLES}/${rel}`)) out.push(path);
  }
  return out.sort();
}

/** The findings of one file's source text; `file` is used only to label them. */
export function lintGrammarSource(file: string, text: string): GrammarLiteralFinding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const findings: GrammarLiteralFinding[] = [];
  const report = (node: ts.Node, message: string): void => {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    findings.push({ file, line, message });
  };

  const isName = (node: ts.Expression): boolean =>
    ts.isIdentifier(node) || (ts.isPropertyAccessExpression(node) && !node.questionDotToken && isName(node.expression));

  const literal = (node: ts.Expression): void => {
    if (ts.isParenthesizedExpression(node)) return literal(node.expression);
    if (
      ts.isStringLiteral(node) ||
      ts.isNumericLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      node.kind === ts.SyntaxKind.TrueKeyword ||
      node.kind === ts.SyntaxKind.FalseKeyword ||
      node.kind === ts.SyntaxKind.NullKeyword ||
      isName(node)
    )
      return;
    if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand))
      return;
    if (ts.isAsExpression(node) && isConst(node.type)) return literal(node.expression);
    if (ts.isArrayLiteralExpression(node)) {
      for (const element of node.elements) {
        if (ts.isSpreadElement(element)) spread(element, element.expression);
        else if (!ts.isOmittedExpression(element)) literal(element);
      }
      return;
    }
    if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (ts.isPropertyAssignment(property)) {
          if (ts.isComputedPropertyName(property.name)) report(property.name, "a computed key is not a literal");
          literal(property.initializer);
        } else if (ts.isShorthandPropertyAssignment(property)) continue;
        else if (ts.isSpreadAssignment(property)) spread(property, property.expression);
        else report(property, "a method or accessor is a function, not a literal");
      }
      return;
    }
    if (ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isClassExpression(node))
      return report(node, "a function is not a literal");
    if (ts.isCallExpression(node) || ts.isNewExpression(node) || ts.isTaggedTemplateExpression(node))
      return report(node, "a call is not a literal");
    if (ts.isTemplateExpression(node)) return report(node, "a template with `${` is not a literal");
    report(node, `a ${ts.SyntaxKind[node.kind]} is not a literal`);
  };

  const spread = (node: ts.Node, expression: ts.Expression): void => {
    const inner = ts.isParenthesizedExpression(expression) ? expression.expression : expression;
    if (isName(inner) || ts.isArrayLiteralExpression(inner) || ts.isObjectLiteralExpression(inner)) literal(inner);
    else report(node, "a spread of a computed value is not a literal");
  };

  const isConst = (type: ts.TypeNode): boolean =>
    ts.isTypeReferenceNode(type) && ts.isIdentifier(type.typeName) && type.typeName.text === "const";

  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      const typeOnly =
        clause !== undefined &&
        (clause.isTypeOnly ||
          (clause.name === undefined &&
            clause.namedBindings !== undefined &&
            ts.isNamedImports(clause.namedBindings) &&
            clause.namedBindings.elements.length > 0 &&
            clause.namedBindings.elements.every((element) => element.isTypeOnly)));
      if (!typeOnly) report(statement, "only type imports are allowed");
      continue;
    }
    if (!ts.isVariableStatement(statement)) {
      report(statement, "only type imports and `export const NAME = <literal> satisfies <Type>` are allowed");
      continue;
    }
    const exported = statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) ?? false;
    const isConstList = (statement.declarationList.flags & ts.NodeFlags.Const) !== 0;
    if (!exported || !isConstList) report(statement, "a value must be `export const`");
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name)) report(declaration.name, "a destructuring is not `export const NAME`");
      const initializer = declaration.initializer;
      if (!initializer) {
        report(declaration, "a constant needs `= <literal> satisfies <Type>`");
        continue;
      }
      if (ts.isIdentifier(declaration.name) && declaration.name.text === "grammar") {
        if (!declaration.type || ts.isSatisfiesExpression(initializer)) report(declaration, "the tables state their type: `export const grammar: GrammarFile = <literal>`, with no `satisfies`");
      } else if (!ts.isSatisfiesExpression(initializer)) report(initializer, "the value must end in `satisfies <Type>`");
      literal(ts.isSatisfiesExpression(initializer) ? initializer.expression : initializer);
    }
  }
  return findings;
}

/**
 * Lints the given files (absolute, from the repo root, or from src/grammar/: `hooks/discourse.ts`), or by default every
 * in-scope `.ts` under src/grammar/ and its family folders. Findings name each file relative to the repo root.
 */
export function lintGrammarLiterals(files?: string[]): GrammarLiteralFinding[] {
  const paths = files
    ? files.map((file) => (isAbsolute(file) ? file : existsSync(join(REPO_ROOT, file)) ? join(REPO_ROOT, file) : join(REPO_ROOT, grammarFilePath(file))))
    : grammarLiteralFiles();
  return paths.flatMap((path) => lintGrammarSource(relative(REPO_ROOT, path), readRequired(path)));
}
