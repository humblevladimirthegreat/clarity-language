/**
 * The load-order lint's analysis: each load-time read from one member of a value-import cycle into another, over the
 * files of one TypeScript program, with the units and load-time references of `npm run deps -- --split` (./deps.ts).
 * Why such a read fails, and what to do about it: docs/meta/code-layout.md#splitting-a-file.
 */
import ts from "typescript";

import { analyzeSources, inTypePosition, stronglyConnected, type Ref, type Unit } from "./deps.ts";

/** One load-time read across a cycle: while `file` loads, code at `root` reads `name`, declared in `target`. */
export type LoadRead = {
  file: string;
  /** The unit whose load-time code starts the read, and its line. */
  root: string;
  rootLine: number;
  /** The functions, methods and constructors the read passes through, in call order; empty for a direct read. */
  chain: string[];
  /** Where the read itself is, which differs from the root's file when the chain enters another file. */
  readFile: string;
  readLine: number;
  name: string;
  target: string;
  /** Every file of the cycle that holds `file` and `target`. */
  cycle: string[];
};

export type LoadOrder = { cycles: string[][]; reads: LoadRead[] };

/**
 * The files `sf` loads before its own body runs: the target of each import that the compiled module keeps (it imports
 * a name used as a value, or names none, as `import "./x"` does) and of each re-export that is not type-only. An
 * import whose names are used only as types is dropped by esbuild, as by tsc, so it makes no edge.
 */
export function valueImports(sf: ts.SourceFile, checker: ts.TypeChecker): ts.SourceFile[] {
  const targets: ts.SourceFile[] = [];
  const targetOf = (spec: ts.Expression): ts.SourceFile | undefined => {
    const decl = checker.getSymbolAtLocation(spec)?.valueDeclaration;
    return decl && ts.isSourceFile(decl) ? decl : undefined;
  };
  const pending = new Map<ts.Symbol, ts.SourceFile>();
  for (const s of sf.statements) {
    if (ts.isExportDeclaration(s) && s.moduleSpecifier) {
      const named = s.exportClause && ts.isNamedExports(s.exportClause) ? s.exportClause.elements : undefined;
      const target = targetOf(s.moduleSpecifier);
      if (target && !s.isTypeOnly && !(named && named.every((el) => el.isTypeOnly))) targets.push(target);
      continue;
    }
    if (!ts.isImportDeclaration(s)) continue;
    const target = targetOf(s.moduleSpecifier);
    const clause = s.importClause;
    if (!target || clause?.isTypeOnly) continue;
    if (!clause) {
      targets.push(target);
      continue;
    }
    const locals: ts.Identifier[] = [];
    if (clause.name) locals.push(clause.name);
    const bindings = clause.namedBindings;
    if (bindings && ts.isNamespaceImport(bindings)) locals.push(bindings.name);
    if (bindings && ts.isNamedImports(bindings)) for (const el of bindings.elements) if (!el.isTypeOnly) locals.push(el.name);
    for (const local of locals) {
      const sym = checker.getSymbolAtLocation(local);
      if (sym) pending.set(sym, target);
    }
  }
  if (pending.size) {
    // An import counts once one of its names is read outside a type position.
    const texts = new Set([...pending.keys()].map((sym) => sym.name));
    const visit = (n: ts.Node): void => {
      if (!pending.size || ts.isImportDeclaration(n)) return;
      if (ts.isIdentifier(n) && texts.has(n.text) && !inTypePosition(n)) {
        let sym = checker.getSymbolAtLocation(n);
        if (ts.isShorthandPropertyAssignment(n.parent) && n.parent.name === n) sym = checker.getShorthandAssignmentValueSymbol(n.parent);
        const target = sym && pending.get(sym);
        if (sym && target) {
          targets.push(target);
          for (const [other, t] of pending) if (t === target) pending.delete(other);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return [...new Set(targets)];
}

/**
 * A script's entry guard, `if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main()`: its body runs
 * only when the file is the process's entry, and ESM evaluates an entry after every module of its cycles, so nothing it
 * reads is still loading. When a test imports the file, the body does not run.
 */
function entryGuard(unit: Unit): boolean {
  const [s] = unit.nodes;
  return unit.kind === "statement" && !!s && ts.isIfStatement(s) && /\bimport\.meta\.url\b/.test(s.expression.getText()) && /\bprocess\.argv\b/.test(s.expression.getText());
}

/** A unit whose body runs when it is called: a function, a method, or a `const` that holds only arrow or function expressions. */
function callable(unit: Unit): boolean {
  if (unit.kind === "function" || unit.kind === "member") return true;
  const [s] = unit.nodes;
  return (
    unit.kind === "value" &&
    !!s &&
    ts.isVariableStatement(s) &&
    s.declarationList.declarations.every((d) => d.initializer && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer)))
  );
}

/**
 * The value-import cycles among `files` (each of two or more files, in `files` order) and every load-time read from
 * one member of a cycle into a binding (`const`, `let`, `var`, class, enum) another member declares: read in place by
 * a top-level initializer, a static field or a top-level call, or by a function, method or constructor such code
 * calls ({@link Ref.called}), followed across the cycle's files. A cycle whose members only call each other's functions later has none.
 */
export function loadOrder(files: readonly ts.SourceFile[], checker: ts.TypeChecker): LoadOrder {
  const names = files.map((sf) => sf.fileName);
  const known = new Set(names);
  const edges = files.flatMap((sf) =>
    valueImports(sf, checker)
      .map((t) => t.fileName)
      .filter((t) => known.has(t))
      .map((t): [string, string] => [sf.fileName, t]),
  );
  const cycles = stronglyConnected(names, edges).filter((c) => c.length > 1);
  const cycleOf = new Map<string, string[]>();
  for (const c of cycles) for (const f of c) cycleOf.set(f, c);
  const analyses = analyzeSources(
    files.filter((sf) => cycleOf.has(sf.fileName)),
    checker,
  );
  const refsFrom = new Map<Unit, Ref[]>();
  for (const r of analyses.flatMap((a) => a.refs)) {
    if (!refsFrom.has(r.from)) refsFrom.set(r.from, []);
    refsFrom.get(r.from)!.push(r);
  }
  const reads: LoadRead[] = [];
  const seen = new Set<string>();
  for (const { sf, refs } of analyses) {
    const file = sf.fileName;
    const cycle = cycleOf.get(file)!;
    for (const root of refs.filter((r) => r.loadTime && !r.typeOnly && !entryGuard(r.from))) {
      const visited = new Set<Unit>();
      const walk = (r: Ref, chain: string[]): void => {
        if (r.typeOnly) return;
        const target = r.to.unit;
        if (r.to.binding && target.file !== file && cycleOf.get(target.file) === cycle) {
          const key = [file, root.from.label, r.to.key, r.from.file, r.line].join("\u0000");
          if (!seen.has(key)) {
            seen.add(key);
            reads.push({ file, root: root.from.label, rootLine: root.line, chain, readFile: r.from.file, readLine: r.line, name: r.to.key, target: target.file, cycle });
          }
        }
        if (!r.called) return;
        const next = callable(target) ? [target] : target.kind === "class" ? (target.construct ?? []) : [];
        for (const u of next) {
          if (visited.has(u)) continue;
          visited.add(u);
          for (const inner of refsFrom.get(u) ?? []) walk(inner, [...chain, u.label]);
        }
      };
      walk(root, []);
    }
  }
  reads.sort((a, b) => a.file.localeCompare(b.file) || a.rootLine - b.rootLine || a.name.localeCompare(b.name));
  return { cycles, reads };
}
