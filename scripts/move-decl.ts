/**
 * Move top-level declarations (functions, types, interfaces, consts, classes) from one source file to
 * another, new or existing, and fix the imports on both sides and in every importer. TypeScript's
 * *Move to file* refactor writes the imports; the moved text itself is copied verbatim from FROM.
 *
 * It refuses, writing nothing, when a name is not a top-level declaration of FROM, is declared twice
 * (function overloads count once), shares its statement or its line with code that stays, is already
 * declared in TO, or is imported by a file the language service does not see (a .vue or .mjs file);
 * when the move would add a load-time read across a cycle (as `deps --split` finds it); when it would
 * add a type error to a file it edits; and when `deps --check-move` finds a line on only one side.
 * A pure move prints nothing. Moved code that uses a name TO declares gets no import of it in TO.
 *
 * Methods of a top-level class can move as functions (docs/meta/code-layout.md#methods-to-functions).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { BANNER, bindingNames, checkMove, headerLines, importsOf, projectSourceFiles, readProject, splitReport, type MoveLine } from "./lib/deps.ts";

/** `methods` are `Class.name` specs for --method. */
export type MoveOptions = { from: string; names: string[]; to: string; root?: string; methods?: string[] };
/** `notes` are the renames and aliases --method made; `changed` the lines that differ from FROM under --method. */
export type MoveResult =
  | { ok: true; files: { file: string; text: string }[]; notes: string[]; changed: MoveLine[] }
  | { ok: false; refused: string[]; moveLines?: MoveLine[] };

/** One moved unit: a top-level statement (or an overload run), with the comment lines directly above it. */
type Piece = { names: string[]; stmts: ts.Statement[]; start: number; end: number; startLine: number; endLine: number; text: string };

const TS_FILE = /\.[cm]?ts$/;
const format = (): ts.FormatCodeSettings => ({ ...ts.getDefaultFormatCodeSettings(), indentSize: 2, tabSize: 2, convertTabsToSpaces: true });
const PREFERENCES: ts.UserPreferences = { allowTextChangesInNewFiles: true, preferTypeOnlyAutoImports: true, importModuleSpecifierEnding: "auto", quotePreference: "auto" };

function hasModifier(node: ts.Node, kind: ts.SyntaxKind): boolean {
  return ts.canHaveModifiers(node) && (ts.getModifiers(node)?.some((m) => m.kind === kind) ?? false);
}

/** The names a top-level statement declares. */
function declaredNames(s: ts.Statement): string[] {
  if (ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) return s.name ? [s.name.text] : [];
  if (ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isEnumDeclaration(s) || ts.isModuleDeclaration(s)) return [s.name.getText()];
  if (ts.isVariableStatement(s)) return s.declarationList.declarations.flatMap((d) => bindingNames(d.name)).map((n) => n.text);
  return [];
}

const parse = (file: string, text: string): ts.SourceFile => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
const lineOf = (sf: ts.SourceFile, pos: number): number => sf.getLineAndCharacterOfPosition(pos).line + 1;
const lineStart = (text: string, pos: number): number => text.lastIndexOf("\n", pos - 1) + 1;

/** Start of the comment lines directly above a statement (no blank line between, no banner), else the statement's own line start. */
function pieceStart(sf: ts.SourceFile, s: ts.Node): number {
  const text = sf.text;
  let start = s.getStart(sf);
  const comments = ts.getLeadingCommentRanges(text, s.pos) ?? [];
  for (let i = comments.length - 1; i >= 0; i--) {
    const c = comments[i]!;
    const gap = text.slice(c.end, start);
    if (gap.trim() !== "" || (gap.match(/\n/g)?.length ?? 0) > 1) break;
    if (text.slice(lineStart(text, c.pos), c.pos).trim() !== "") break;
    if (BANNER.test(text.slice(c.pos, c.end))) break;
    start = c.pos;
  }
  return lineStart(text, start);
}

/** Find the pieces for `names` in FROM, or the reasons to refuse. */
function findPieces(sf: ts.SourceFile, names: string[]): { pieces: Piece[]; refused: string[] } {
  const refused: string[] = [];
  const byName = new Map<string, number[]>();
  sf.statements.forEach((s, i) => {
    for (const n of declaredNames(s)) byName.set(n, [...(byName.get(n) ?? []), i]);
  });
  const chosen = new Map<number, Piece>();
  for (const name of names) {
    const idx = byName.get(name) ?? [];
    if (idx.length === 0) {
      refused.push(`${name}: no top-level declaration in ${sf.fileName}`);
      continue;
    }
    const stmts = idx.map((i) => sf.statements[i]!);
    const overloads = stmts.every(ts.isFunctionDeclaration) && idx.every((v, k) => k === 0 || v === idx[k - 1]! + 1);
    if (idx.length > 1 && !overloads) {
      refused.push(`${name}: declared ${idx.length} times in ${sf.fileName}`);
      continue;
    }
    const first = stmts[0]!;
    const last = stmts[stmts.length - 1]!;
    if (hasModifier(first, ts.SyntaxKind.DefaultKeyword)) {
      refused.push(`${name}: a default export`);
      continue;
    }
    const others = declaredNames(first).filter((n) => !names.includes(n));
    if (others.length) {
      refused.push(`${name}: its statement also declares ${others.join(", ")}; list those too`);
      continue;
    }
    const start = pieceStart(sf, first);
    const lineEnd = sf.text.indexOf("\n", last.end);
    const rest = sf.text.slice(last.end, lineEnd < 0 ? sf.text.length : lineEnd);
    const prev = sf.statements[idx[0]! - 1];
    if (rest.trim() !== "" || sf.text.slice(lineStart(sf.text, first.getStart(sf)), first.getStart(sf)).trim() !== "" || (prev && prev.end > start)) {
      refused.push(`${name}: shares a line with other code`);
      continue;
    }
    if (chosen.has(idx[0]!)) continue;
    const text = sf.text.slice(start, last.end);
    chosen.set(idx[0]!, { names: declaredNames(first), stmts, start, end: last.end, startLine: lineOf(sf, start), endLine: lineOf(sf, last.end), text });
  }
  return { pieces: [...chosen.entries()].sort((a, b) => a[0] - b[0]).map(([, p]) => p), refused };
}

/** FROM with the pieces' lines removed, each with one blank line after it. */
function cutPieces(text: string, pieces: { startLine: number; endLine: number }[]): string {
  const lines = text.split("\n");
  const out: string[] = [];
  let justCut = false;
  for (let i = 0; i < lines.length; i++) {
    const line = i + 1;
    if (pieces.some((p) => line >= p.startLine && line <= p.endLine)) {
      justCut = true;
      continue;
    }
    if (justCut && lines[i]!.trim() === "") {
      justCut = false;
      continue;
    }
    justCut = false;
    out.push(lines[i]!);
  }
  return out.join("\n");
}

/** The import declarations of `file`'s `text` whose specifier resolves to `target`, last first, so an edit to one leaves the offsets of the rest. */
function* importDeclsOf(file: string, text: string, target: string, options: ts.CompilerOptions): Generator<{ start: number; end: number }> {
  const sf = parse(file, text);
  for (const s of [...sf.statements].reverse()) {
    if (!ts.isImportDeclaration(s) || !ts.isStringLiteral(s.moduleSpecifier)) continue;
    const hit = ts.resolveModuleName(s.moduleSpecifier.text, file, options, ts.sys).resolvedModule?.resolvedFileName;
    if (hit && resolve(hit) === target) yield { start: s.getStart(sf), end: s.end };
  }
}

/** Replace the import declarations of `text` whose specifier resolves to `target` by blank lines, so line numbers hold. */
function maskImportsOf(file: string, text: string, target: string, options: ts.CompilerOptions): string {
  let out = text;
  for (const s of importDeclsOf(file, text, target, options)) {
    const a = s.start;
    out = out.slice(0, a) + out.slice(a, s.end).replace(/[^\n]/g, "") + out.slice(s.end);
  }
  return out;
}

/** Rename each identifier of `text` named in `names` to `name$to`, so line numbers hold. */
function renameIdentifiers(file: string, text: string, names: Set<string>): string {
  if (!names.size) return text;
  const sf = parse(file, text);
  const at: ts.Identifier[] = [];
  walk(sf, (n) => {
    if (ts.isIdentifier(n) && names.has(n.text)) at.push(n);
  });
  return at.sort((a, b) => b.getStart(sf) - a.getStart(sf)).reduce((t, id) => `${t.slice(0, id.getStart(sf))}${id.text}$to${t.slice(id.end)}`, text);
}

/** Drop the import declarations of `file` whose specifier resolves to `file` itself: the refactor imports a name the moved code used from TO, which TO declares. */
function dropSelfImports(file: string, text: string, options: ts.CompilerOptions): string {
  let out = text;
  for (const s of importDeclsOf(file, text, file, options)) {
    const lineEnd = out.indexOf("\n", s.end);
    out = out.slice(0, lineStart(out, s.start)) + out.slice(lineEnd < 0 ? out.length : lineEnd + 1);
  }
  return out === text ? text : out.replace(/^\n+/, "");
}

/**
 * Drop from TO's `text` each `export { name } from` FROM specifier whose name is moved, since TO declares it
 * after the move: the whole statement, with its line and one blank line of the pair around it, when no name stays.
 * An aliased one (`export { moved as m } from` FROM) becomes a local export, `export { moved as m };`, after the names
 * that stay.
 */
function dropMovedReExports(file: string, text: string, from: string, moved: Set<string>, options: ts.CompilerOptions): string {
  const sf = parse(file, text);
  let out = text;
  for (const s of [...sf.statements].reverse()) {
    if (!ts.isExportDeclaration(s) || !s.moduleSpecifier || !ts.isStringLiteral(s.moduleSpecifier) || !s.exportClause || !ts.isNamedExports(s.exportClause)) continue;
    const hit = ts.resolveModuleName(s.moduleSpecifier.text, file, options, ts.sys).resolvedModule?.resolvedFileName;
    if (!hit || resolve(hit) !== from) continue;
    const els = s.exportClause.elements;
    const local = els.filter((e) => e.propertyName && moved.has(e.propertyName.text));
    const stay = els.filter((e) => !moved.has((e.propertyName ?? e.name).text));
    if (stay.length === els.length) continue;
    const typeWord = s.isTypeOnly ? "type " : "";
    const listed = (some: readonly ts.ExportSpecifier[]) => some.map((e) => e.getText(sf)).join(", ");
    const kept = [
      ...(stay.length ? [`export ${typeWord}{ ${listed(stay)} } from ${s.moduleSpecifier.getText(sf)};`] : []),
      ...(local.length ? [`export ${typeWord}{ ${listed(local)} };`] : []),
    ];
    if (kept.length) {
      out = `${out.slice(0, s.getStart(sf))}${kept.join("\n")}${out.slice(s.end)}`;
      continue;
    }
    const start = lineStart(out, s.getStart(sf));
    const lineEnd = out.indexOf("\n", s.end);
    let end = lineEnd < 0 ? out.length : lineEnd + 1;
    if ((start === 0 || out.slice(0, start).endsWith("\n\n")) && out[end] === "\n") end++;
    out = out.slice(0, start) + out.slice(end);
  }
  return out;
}

/** The relative-specifier ending a file uses most: `.js` or `.ts`; undefined when it has no relative `.js` or `.ts` specifier. */
function specifierEnding(text: string, file: string): string | undefined {
  let js = 0;
  let tsCount = 0;
  for (const imp of importsOf(file, text)) {
    if (!imp.spec.startsWith(".")) continue;
    if (imp.spec.endsWith(".js")) js++;
    else if (imp.spec.endsWith(".ts")) tsCount++;
  }
  if (js + tsCount === 0) return undefined;
  return js > tsCount ? ".js" : ".ts";
}

/** The ending the repo's files in `file`'s folder write: `.js` under `src/`, `.ts` elsewhere (`scripts/`). */
function folderEnding(file: string, root: string): string {
  return relative(root, file).startsWith("src/") ? ".js" : ".ts";
}

/** The quote a file's first import or export specifier is written in, or undefined when it has none. */
function quoteOf(file: string, text: string): string | undefined {
  for (const s of parse(file, text).statements) {
    if ((ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && s.moduleSpecifier && ts.isStringLiteral(s.moduleSpecifier)) return s.moduleSpecifier.getText()[0];
  }
  return undefined;
}

/**
 * Give each relative import or export specifier the refactor wrote the file's ending: added where it has
 * none, swapped where it has the other one (`.ts` for `.js`), and each import or export statement it wrote
 * the file's `quote`; a `.d.mts` (`.d.ts`) specifier names the `.mjs` (`.js`) beside it when there is one.
 * Specifiers already in `before` keep their ending, and statements already in it stay as they are.
 */
function fixSpecifiers(file: string, text: string, ending: string, before: string, quote: string): string {
  const sf = parse(file, text);
  const had = new Set(before ? importsOf(file, before).map((i) => i.spec) : []);
  const kept = new Set(before ? parse(file, before).statements.map((s) => s.getText()) : []);
  let out = text;
  for (const s of [...sf.statements].reverse()) {
    if (!(ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) || !s.moduleSpecifier || !ts.isStringLiteral(s.moduleSpecifier)) continue;
    if (kept.has(s.getText(sf))) continue;
    const lit = s.moduleSpecifier;
    let spec = lit.text;
    // The refactor names a `.d.mts` (`.d.ts`) declaration file where the code imports the `.mjs` (`.js`) beside it.
    const decl = /\.d\.(m?)ts$/.exec(spec);
    if (decl && spec.startsWith(".") && !had.has(spec)) {
      const js = `${spec.slice(0, -decl[0].length)}.${decl[1]}js`;
      if (existsSync(resolve(dirname(file), js))) spec = js;
    }
    if (spec.startsWith(".") && !had.has(spec) && !spec.endsWith(ending) && !/\.(json|vue|css|[cm][jt]s)$/.test(spec)) {
      spec = `${/\.[jt]s$/.test(spec) ? spec.slice(0, -3) : spec}${ending}`;
    }
    const q = spec.includes(quote) ? lit.getText(sf)[0]! : quote;
    out = `${out.slice(0, lit.getStart(sf))}${q}${spec}${q}${out.slice(lit.getEnd())}`;
  }
  return out;
}

/**
 * Repoint each `export { … } from` FROM line of `text` that names a moved declaration to TO, split from the
 * names that stay, with `ending` and the line's own quote. After each `export * from` FROM line, re-export
 * `starNames` (the moved names FROM exported; `type` for a type-only one) from TO, so the file's exports stay the same.
 */
function repointReExports(
  file: string,
  text: string,
  from: string,
  to: string,
  moved: Set<string>,
  starNames: { name: string; type: boolean }[],
  options: ts.CompilerOptions,
  ending: string,
): string {
  const sf = parse(file, text);
  let out = text;
  const rel = `${relative(dirname(file), to).replace(TS_FILE, "")}${ending}`;
  const toSpec = rel.startsWith(".") ? rel : `./${rel}`;
  for (const s of [...sf.statements].reverse()) {
    if (!ts.isExportDeclaration(s) || !s.moduleSpecifier || !ts.isStringLiteral(s.moduleSpecifier)) continue;
    if (s.exportClause && !ts.isNamedExports(s.exportClause)) continue;
    const hit = ts.resolveModuleName(s.moduleSpecifier.text, file, options, ts.sys).resolvedModule?.resolvedFileName;
    if (!hit || resolve(hit) !== from) continue;
    const q = s.moduleSpecifier.getText(sf)[0]!;
    if (!s.exportClause) {
      const values = s.isTypeOnly ? [] : starNames.filter((n) => !n.type).map((n) => n.name);
      const types = starNames.filter((n) => s.isTypeOnly || n.type).map((n) => n.name);
      const added = [...(values.length ? [`export { ${values.join(", ")} } from ${q}${toSpec}${q};`] : []), ...(types.length ? [`export type { ${types.join(", ")} } from ${q}${toSpec}${q};`] : [])];
      if (added.length) out = `${out.slice(0, s.end)}\n${added.join("\n")}${out.slice(s.end)}`;
      continue;
    }
    const els = s.exportClause.elements;
    const go = els.filter((e) => moved.has((e.propertyName ?? e.name).text));
    if (!go.length) continue;
    const stay = els.filter((e) => !go.includes(e));
    const line = (list: ts.ExportSpecifier[], spec: string): string => `export ${s.isTypeOnly ? "type " : ""}{ ${list.map((e) => e.getText(sf)).join(", ")} } from ${q}${spec}${q};`;
    const lines = [...(stay.length ? [line(stay, s.moduleSpecifier.text)] : []), line(go, toSpec)];
    out = `${out.slice(0, s.getStart(sf))}${lines.join("\n")}${out.slice(s.end)}`;
  }
  return out;
}

function applyChanges(text: string, changes: readonly ts.TextChange[]): string {
  let out = text;
  // Sorted by start, stable, then applied last first: an insertion and a replacement at one point keep their order.
  const sorted = [...changes].sort((a, b) => a.span.start - b.span.start);
  for (const c of sorted.reverse()) out = out.slice(0, c.span.start) + c.newText + out.slice(c.span.start + c.span.length);
  return out;
}

/** A language service over the project files, with some files' text held in memory. */
function overlayService(fileNames: string[], options: ts.CompilerOptions, root: string) {
  const texts = new Map<string, string>();
  const versions = new Map<string, number>();
  const read = (p: string): string | undefined => texts.get(p) ?? ts.sys.readFile(p);
  const host: ts.LanguageServiceHost = {
    getScriptFileNames: () => fileNames,
    getScriptVersion: (p) => String(versions.get(p) ?? 0),
    getScriptSnapshot: (p) => {
      const text = read(p);
      return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
    },
    getCurrentDirectory: () => root,
    getCompilationSettings: () => options,
    getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
    fileExists: (p) => texts.has(p) || ts.sys.fileExists(p),
    readFile: read,
    readDirectory: ts.sys.readDirectory,
    directoryExists: (p) => [...texts.keys()].some((f) => f.startsWith(`${p}/`)) || ts.sys.directoryExists(p),
    getDirectories: ts.sys.getDirectories,
  };
  const service = ts.createLanguageService(host, ts.createDocumentRegistry());
  const set = (p: string, text: string): void => {
    texts.set(p, text);
    versions.set(p, (versions.get(p) ?? 0) + 1);
  };
  return { service, set, read };
}

/** Diagnostic messages of a file, position-free, so a move can be compared before and after. */
function diagnosticKeys(service: ts.LanguageService, file: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const d of [...service.getSyntacticDiagnostics(file), ...service.getSemanticDiagnostics(file)]) {
    if (d.category !== ts.DiagnosticCategory.Error) continue;
    const key = ts.flattenDiagnosticMessageText(d.messageText, " ");
    out.set(key, (out.get(key) ?? 0) + 1);
  }
  return out;
}

// ── Imports the refactor cannot carry ──

/** An import the refactor cannot carry: its text, those of its local names the moved code reads, and its span in FROM. */
type HiddenImport = { text: string; moved: string[]; start: number; end: number };

/** The local names an import declaration binds. */
function importNames(s: ts.ImportDeclaration): ts.Identifier[] {
  const c = s.importClause;
  const b = c?.namedBindings;
  return [...(c?.name ? [c.name] : []), ...(b && ts.isNamespaceImport(b) ? [b.name] : b ? b.elements.map((e) => e.name) : [])];
}

/**
 * FROM's imports that the moved block (`pos`..`end`) uses and that TypeScript's Move to file mishandles, so they
 * are hidden from it, and each side is given the names it reads:
 * - an import whose target, alias resolved, has no parent and is not a module: a default import of a class a
 *   package declares unexported and exports as `default`. The refactor asserts on it (it takes a parentless
 *   symbol for a module).
 * - a default import of a module declared with `export =` (`import assert from "node:assert/strict"`). The
 *   refactor writes it into TO as `import type`, even where the moved code uses it as a value.
 * - a named import, by a package's name, of a whole module the package re-exports (zod's `import { z } from "zod"`,
 *   whose `index.d.cts` has `import * as z from "./v4/classic/external.cjs"; export { z }`). The refactor imports
 *   `{ z }` from the module's own declaration file, which exports no `z`, and as `import type`.
 */
function hiddenImports(service: ts.LanguageService, file: string, pos: number, end: number): HiddenImport[] {
  const program = service.getProgram();
  const sf = program?.getSourceFile(file);
  if (!program || !sf) return [];
  const checker = program.getTypeChecker();
  const used = new Set<ts.Symbol>();
  walk(sf, (n) => {
    if (!ts.isIdentifier(n) || n.getStart(sf) < pos || n.end > end) return;
    const sym = checker.getSymbolAtLocation(n);
    if (sym) used.add(sym);
  });
  const isUsedAlias = (id: ts.Identifier): ts.Symbol | undefined => {
    const sym = checker.getSymbolAtLocation(id);
    return sym && used.has(sym) && sym.flags & ts.SymbolFlags.Alias ? sym : undefined;
  };
  const read = new Set(sf.statements.filter((s) => s.getStart(sf) >= pos && s.end <= end).flatMap((s) => [...referencedIn(s)]));
  const out: HiddenImport[] = [];
  for (const s of sf.statements) {
    if (!ts.isImportDeclaration(s)) continue;
    const ids = importNames(s);
    const unparented = ids.some((id) => {
      const sym = isUsedAlias(id);
      if (!sym) return false;
      const target = checker.getAliasedSymbol(sym);
      // The unknown symbol (an unresolved import) has no declarations.
      return !!target.declarations?.length && !(target as ts.Symbol & { parent?: ts.Symbol }).parent && !(target.flags & ts.SymbolFlags.Module);
    });
    const bindings = s.importClause?.namedBindings;
    const wholeModule =
      !s.importClause?.isTypeOnly &&
      ts.isStringLiteral(s.moduleSpecifier) &&
      !s.moduleSpecifier.text.startsWith(".") &&
      !!bindings &&
      ts.isNamedImports(bindings) &&
      bindings.elements.some((e) => {
        const sym = !e.isTypeOnly && isUsedAlias(e.name);
        return !!sym && !!(checker.getAliasedSymbol(sym).flags & ts.SymbolFlags.Module);
      });
    const name = s.importClause?.name;
    const exportEquals = !!name && !s.importClause.isTypeOnly && !!isUsedAlias(name) && !!checker.getSymbolAtLocation(s.moduleSpecifier)?.exports?.has(ts.InternalSymbolName.ExportEquals);
    if (unparented || exportEquals || wholeModule) out.push({ text: s.getText(sf), moved: ids.map((id) => id.text).filter((n) => read.has(n)), start: s.getStart(sf), end: s.end });
  }
  return out;
}

/** Blank out spans of a text, newlines kept, so every other position holds. */
function blankSpans(text: string, spans: { start: number; end: number }[]): string {
  return [...spans].sort((a, b) => b.start - a.start).reduce((t, s) => t.slice(0, s.start) + t.slice(s.start, s.end).replace(/[^\n]/g, " ") + t.slice(s.end), text);
}

/** The one import declaration that `text` is. */
function parseImport(text: string): { sf: ts.SourceFile; decl: ts.ImportDeclaration } {
  const sf = parse("import.ts", text);
  const decl = sf.statements[0];
  if (sf.statements.length !== 1 || !decl || !ts.isImportDeclaration(decl)) throw new Error(`not one import declaration: ${text}`);
  return { sf, decl };
}

/** An import declaration's text with only the local names in `keep`, laid out as it was; undefined when none is left. */
function narrowImport(text: string, keep: ReadonlySet<string>): string | undefined {
  const { sf, decl } = parseImport(text);
  const names = importNames(decl);
  if (!names.some((id) => keep.has(id.text))) return undefined;
  if (names.every((id) => keep.has(id.text))) return text;
  const clause = decl.importClause!;
  const parts: string[] = [];
  if (clause.name && keep.has(clause.name.text)) parts.push(clause.name.text);
  const b = clause.namedBindings;
  if (b && ts.isNamespaceImport(b)) {
    if (keep.has(b.name.text)) parts.push(b.getText(sf));
  } else if (b) {
    // Each kept name but the first brings what stands between it and the name before it: a comma and a space or a line break.
    const list = b.elements.map((e, i) => ({ e, gap: i ? text.slice(b.elements[i - 1]!.end, e.getStart(sf)) : ", " })).filter(({ e }) => keep.has(e.name.text));
    const inner = list.map(({ e, gap }, i) => `${i ? gap : ""}${e.getText(sf)}`).join("");
    if (list.length) parts.push(`${text.slice(b.getStart(sf), b.elements[0]!.getStart(sf))}${inner}${text.slice(b.elements.at(-1)!.end, b.end)}`);
  }
  return `${text.slice(0, (clause.name ?? b!).getStart(sf))}${parts.join(", ")}${text.slice(clause.end)}`;
}

/** Add the named imports of the import `add` to the braces of `text`'s import of the same module; undefined when it has none to join. */
function joinImport(file: string, text: string, add: string): string | undefined {
  const { sf: addSf, decl } = parseImport(add);
  const named = decl.importClause?.namedBindings;
  if (!named || !ts.isNamedImports(named)) return undefined;
  const sf = parse(file, text);
  for (const s of sf.statements) {
    if (!ts.isImportDeclaration(s) || (s.moduleSpecifier as ts.StringLiteral).text !== (decl.moduleSpecifier as ts.StringLiteral).text) continue;
    const b = s.importClause?.namedBindings;
    if (!b || !ts.isNamedImports(b) || !b.elements.length || s.importClause.isTypeOnly !== decl.importClause.isTypeOnly) continue;
    // One name a line where the first name has its own line.
    const gap = `,${/\n[ \t]*$/.exec(text.slice(b.getStart(sf), b.elements[0]!.getStart(sf)))?.[0] ?? " "}`;
    const at = b.elements.at(-1)!.end;
    return `${text.slice(0, at)}${named.elements.map((e) => gap + e.getText(addSf)).join("")}${text.slice(at)}`;
  }
  return undefined;
}

/**
 * Give TO the names of the hidden imports that the moved code reads and TO does not already bind: in TO's import of
 * the same module when it has one with braces, else as an import of their own before TO's first import (or its first
 * statement, after a blank line).
 */
function addHiddenImports(file: string, text: string, hidden: HiddenImport[]): string {
  const have = topNames(parse(file, text));
  const add: string[] = [];
  for (const h of hidden) {
    const names = new Set(h.moved.filter((n) => !have.has(n)));
    const own = narrowImport(h.text, names);
    if (own === undefined) continue;
    const joined = joinImport(file, text, own);
    if (joined === undefined) {
      add.push(own);
      continue;
    }
    text = joined;
    // A default import beside the joined names has no braces to join.
    const name = parseImport(own).decl.importClause?.name;
    if (name) add.push(narrowImport(own, new Set([name.text]))!);
  }
  if (!add.length) return text;
  const sf = parse(file, text);
  const firstImport = sf.statements.find(ts.isImportDeclaration);
  const first = firstImport ?? sf.statements[0];
  if (!first) return `${text.trimEnd()}${text.trim() ? "\n" : ""}${add.join("\n")}\n`;
  const at = first.getStart(sf);
  // Above TO's code, with no import of its own to join, a blank line parts the imports from it.
  return `${text.slice(0, at)}${add.join("\n")}\n${firstImport ? "" : "\n"}${text.slice(at)}`;
}

/** Drop from FROM's hidden imports the names that only the moved code read, and each import none of whose names its remaining code uses. */
function dropUnusedHidden(file: string, text: string, hidden: HiddenImport[]): string {
  const sf = parse(file, text);
  const used = new Set(sf.statements.filter((s) => !ts.isImportDeclaration(s)).flatMap((s) => [...referencedIn(s)]));
  const edits: { start: number; end: number; text: string }[] = [];
  for (const s of sf.statements) {
    if (!ts.isImportDeclaration(s)) continue;
    const h = hidden.find((x) => x.text === s.getText(sf));
    if (!h) continue;
    const names = importNames(s).map((id) => id.text);
    const keep = names.some((n) => used.has(n)) ? names.filter((n) => used.has(n) || !h.moved.includes(n)) : [];
    const own = narrowImport(h.text, new Set(keep));
    if (own === undefined) edits.push({ start: lineStart(text, s.getStart(sf)), end: text[s.end] === "\n" ? s.end + 1 : s.end, text: "" });
    else edits.push({ start: s.getStart(sf), end: s.end, text: own });
  }
  return edits.sort((a, b) => b.start - a.start).reduce((t, e) => t.slice(0, e.start) + e.text + t.slice(e.end), text);
}

// ── Methods to functions ──

function walk(node: ts.Node, visit: (n: ts.Node) => void): void {
  visit(node);
  node.forEachChild((c) => walk(c, visit));
}

/** What `this` inside a node binds to: the nearest enclosing function, class member or class, arrows skipped. */
function thisOwner(node: ts.Node): ts.Node | undefined {
  for (let n = node.parent; n; n = n.parent) {
    if (ts.isArrowFunction(n)) continue;
    if (ts.isFunctionLike(n) || ts.isClassStaticBlockDeclaration(n) || ts.isPropertyDeclaration(n) || ts.isClassLike(n) || ts.isSourceFile(n)) return n;
  }
  return undefined;
}

/** The identifier that starts at `pos`. */
function identifierAt(sf: ts.SourceFile, pos: number): ts.Identifier | undefined {
  let hit: ts.Identifier | undefined;
  const go = (n: ts.Node): void => {
    if (hit || pos < n.pos || pos >= n.end) return;
    if (ts.isIdentifier(n) && n.getStart(sf) === pos) hit = n;
    else n.forEachChild(go);
  };
  go(sf);
  return hit;
}

/** The top-level class member (or top-level statement) that holds a node. */
function memberOf(node: ts.Node): ts.Node {
  let n = node;
  while (n.parent && !ts.isSourceFile(n.parent) && !(ts.isClassDeclaration(n.parent) && ts.isSourceFile(n.parent.parent))) n = n.parent;
  return n;
}

/** Names a file declares or imports at top level. */
function topNames(sf: ts.SourceFile): Set<string> {
  const out = new Set(sf.statements.flatMap(declaredNames));
  for (const s of sf.statements) {
    const c = ts.isImportDeclaration(s) ? s.importClause : undefined;
    if (c?.name) out.add(c.name.text);
    const b = c?.namedBindings;
    if (b && ts.isNamespaceImport(b)) out.add(b.name.text);
    else if (b) for (const e of b.elements) out.add(e.name.text);
  }
  return out;
}

/** Names declared anywhere inside a node: variables, parameters, functions, classes. */
function declaredIn(node: ts.Node): Set<string> {
  const out = new Set<string>();
  walk(node, (n) => {
    if (ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isBindingElement(n)) for (const id of bindingNames(n.name)) out.add(id.text);
    else if ((ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isClassDeclaration(n) || ts.isClassExpression(n)) && n.name) out.add(n.name.text);
  });
  return out;
}

/** Identifiers inside a node that name a binding, not a property. */
function referencedIn(node: ts.Node): Set<string> {
  const out = new Set<string>();
  walk(node, (n) => {
    if (!ts.isIdentifier(n)) return;
    const p = n.parent;
    const property =
      (ts.isPropertyAccessExpression(p) && p.name === n) ||
      ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isPropertySignature(p) || ts.isMethodSignature(p)) && p.name === n) ||
      (ts.isQualifiedName(p) && p.right === n) ||
      (ts.isBindingElement(p) && p.propertyName === n);
    if (!property) out.add(n.text);
  });
  return out;
}

type MovedMethod = { spec: string; cls: string; name: string; node: ts.MethodDeclaration; start: number; startLine: number; endLine: number; calls: ts.CallExpression[] };
/** FROM with the methods turned into functions at its end; `aliases` maps a function's name in FROM to its name in TO. */
type MethodPlan = { ok: true; text: string; names: string[]; notes: string[]; aliases: Map<string, string> } | { ok: false; refused: string[] };

/** A class's members a function outside it cannot reach, by name: `#name`, `private` and `protected` members and parameter properties. */
function hiddenMembers(cls: ts.ClassDeclaration, sf: ts.SourceFile): Map<string, string> {
  const out = new Map<string, string>();
  const kindOf = (m: ts.Node): string | undefined => (hasModifier(m, ts.SyntaxKind.PrivateKeyword) ? "private" : hasModifier(m, ts.SyntaxKind.ProtectedKeyword) ? "protected" : undefined);
  for (const m of cls.members) {
    if (m.name && ts.isPrivateIdentifier(m.name)) out.set(m.name.text, "private");
    else if (m.name && kindOf(m)) out.set(m.name.getText(sf), kindOf(m)!);
    if (ts.isConstructorDeclaration(m)) for (const p of m.parameters) if (ts.isIdentifier(p.name) && kindOf(p)) out.set(p.name.text, kindOf(p)!);
  }
  return out;
}

/** Find each `Class.name` method, or the reasons to refuse it. */
function findMethods(sf: ts.SourceFile, specs: string[], rel: string): { moved: MovedMethod[]; refused: string[] } {
  const text = sf.text;
  const refused: string[] = [];
  const moved: MovedMethod[] = [];
  const checked = new Set<string>();
  for (const spec of specs) {
    const [cName, mName, ...extra] = spec.split(".");
    if (!cName || !mName || extra.length) {
      refused.push(`${spec}: not Class.method`);
      continue;
    }
    const cls = sf.statements.find((s): s is ts.ClassDeclaration => ts.isClassDeclaration(s) && s.name?.text === cName);
    if (!cls) {
      refused.push(`${cName}: no top-level class in ${rel}`);
      continue;
    }
    if (!checked.has(cName)) {
      checked.add(cName);
      if (cls.typeParameters) refused.push(`${cName}: a generic class`);
    }
    const members = cls.members.filter((m) => m.name?.getText(sf) === mName);
    const node = members[0];
    if (!node) {
      refused.push(`${spec}: no member ${mName} in ${cName}`);
      continue;
    }
    if (members.length > 1 || !ts.isMethodDeclaration(node) || !node.body || !ts.isIdentifier(node.name)) {
      refused.push(`${spec}: not one method with a body (an overload, a field, an accessor)`);
      continue;
    }
    const bad = (ts.getModifiers(node) ?? []).filter((m) => m.kind !== ts.SyntaxKind.PublicKeyword && m.kind !== ts.SyntaxKind.AsyncKeyword);
    if (bad.length || ts.getDecorators(node)?.length || node.questionToken) {
      refused.push(`${spec}: ${bad.length ? `a ${bad.map((m) => m.getText(sf)).join(" ")}` : "a decorated or optional"} method`);
      continue;
    }
    const first = node.parameters[0];
    if (first && ts.isIdentifier(first.name) && first.name.text === "this") refused.push(`${spec}: declares a this parameter`);
    walk(node, (n) => {
      const what = n.kind === ts.SyntaxKind.SuperKeyword ? "super" : ts.isIdentifier(n) && n.text === "arguments" && thisOwner(n) === node ? "arguments" : "";
      if (what) refused.push(`${spec}: uses ${what} at ${rel}:${lineOf(sf, n.getStart(sf))}`);
    });
    const hidden = hiddenMembers(cls, sf);
    const reads = new Map<string, string>();
    walk(node, (n) => {
      if (ts.isPropertyAccessExpression(n) && n.expression.kind === ts.SyntaxKind.ThisKeyword && thisOwner(n.expression) === node && hidden.has(n.name.text)) reads.set(n.name.text, hidden.get(n.name.text)!);
    });
    for (const [name, kind] of reads) refused.push(`${spec}: reads the ${kind} member ${name} (this.${name}), which a function cannot reach`);
    const begin = node.getStart(sf);
    const lineEnd = text.indexOf("\n", node.end);
    if (text.slice(lineStart(text, begin), begin).trim() !== "" || text.slice(node.end, lineEnd < 0 ? text.length : lineEnd).trim() !== "") {
      refused.push(`${spec}: shares a line with other code`);
      continue;
    }
    const start = pieceStart(sf, node);
    moved.push({ spec, cls: cName, name: mName, node, start, startLine: lineOf(sf, start), endLine: lineOf(sf, node.end), calls: [] });
  }
  return { moved, refused };
}

/** Rewrite a call `this.name(…)` (or `tr.name(…)`) as `fn(recv, …)`. */
function callChanges(sf: ts.SourceFile, call: ts.CallExpression, fn: string, recv: string, shift = 0): ts.TextChange[] {
  const pa = call.expression as ts.PropertyAccessExpression;
  const open = sf.text.indexOf("(", call.typeArguments ? call.typeArguments.end : pa.end);
  const arg = call.arguments[0];
  const sep = !arg ? "" : sf.text.slice(open + 1, arg.getStart(sf)).includes("\n") ? "," : ", ";
  const start = pa.getStart(sf);
  return [
    { span: { start: start - shift, length: pa.end - start }, newText: fn },
    { span: { start: open + 1 - shift, length: 0 }, newText: `${recv}${sep}` },
  ];
}

/**
 * Turn the methods into functions at the end of FROM, so the top-level move can take them: each signature
 * gains the class parameter, `this` becomes that parameter, and each `this.name(…)` call becomes `name(this, …)`.
 */
function methodsToFunctions(sf: ts.SourceFile, specs: string[], service: ts.LanguageService, toSf: ts.SourceFile | undefined, root: string): MethodPlan {
  const text = sf.text;
  const from = resolve(sf.fileName);
  const rel = relative(root, from);
  const { moved, refused } = findMethods(sf, specs, rel);
  if (refused.length) return { ok: false, refused };
  const program = service.getProgram();
  for (const m of moved) {
    const at = m.node.name.getStart(sf);
    for (const sym of service.findReferences(from, at) ?? []) {
      for (const ref of sym.references) {
        const here = resolve(ref.fileName) === from;
        if (here && ref.textSpan.start === at) continue;
        const id = here ? identifierAt(sf, ref.textSpan.start) : undefined;
        const pa = id?.parent;
        const call = pa?.parent;
        if (!pa || !call || !ts.isPropertyAccessExpression(pa) || pa.name !== id || pa.expression.kind !== ts.SyntaxKind.ThisKeyword || pa.questionDotToken || !ts.isCallExpression(call) || call.expression !== pa || call.questionDotToken) {
          const refSf = program?.getSourceFile(ref.fileName);
          const line = refSf ? lineOf(refSf, ref.textSpan.start) : 0;
          refused.push(`${m.spec}: used at ${relative(root, ref.fileName)}:${line} other than as a this.${m.name}(…) call in ${rel}`);
          continue;
        }
        m.calls.push(call);
      }
    }
  }
  if (refused.length) return { ok: false, refused };
  const idents = new Set<string>();
  for (const m of moved) walk(m.node, (n) => ts.isIdentifier(n) && idents.add(n.text));
  let param = "tr";
  for (let i = 2; idents.has(param); i++) param = `tr${i}`;
  // Names: a clash in TO renames the function; a clash only in FROM aliases FROM's import of it.
  const fromTop = topNames(sf);
  const toTop = toSf ? topNames(toSf) : new Set<string>();
  const usedInMoved = new Set(moved.flatMap((m) => [...referencedIn(m.node)]));
  const movedNodes = new Set<ts.Node>(moved.map((m) => m.node));
  const taken = new Set([...referencedIn(sf), ...declaredIn(sf), ...fromTop, ...toTop, ...(toSf ? referencedIn(toSf) : [])]);
  const fnName = new Map<MovedMethod, string>();
  const notes: string[] = [];
  const aliases = new Map<string, string>();
  for (const m of moved) {
    const callers = (inMoved: boolean): ts.Node[] => m.calls.map(memberOf).filter((c) => movedNodes.has(c) === inMoved);
    const localIn = (members: ts.Node[]): boolean => members.some((c) => declaredIn(c).has(m.name));
    const toClash = toTop.has(m.name) || (fromTop.has(m.name) && usedInMoved.has(m.name)) || localIn(callers(true));
    const fromClash = fromTop.has(m.name) || localIn(callers(false));
    if (!toClash && !fromClash) {
      fnName.set(m, m.name);
      continue;
    }
    const base = `${m.cls[0]!.toLowerCase()}${m.cls.slice(1)}${m.name[0]!.toUpperCase()}${m.name.slice(1)}`;
    let alias = base;
    for (let i = 2; taken.has(alias); i++) alias = `${base}${i}`;
    taken.add(alias);
    fnName.set(m, alias);
    if (toClash) notes.push(`renamed ${m.spec} to ${alias}: ${m.name} is taken where it moves`);
    else {
      aliases.set(alias, m.name);
      notes.push(`${rel} imports ${m.name} as ${alias}: ${m.name} is taken there`);
    }
  }
  // Calls in code that stays.
  const changes = moved.flatMap((m) => m.calls.filter((c) => !movedNodes.has(memberOf(c))).flatMap((c) => callChanges(sf, c, fnName.get(m)!, "this")));
  const functions = moved.map((m) => {
    const node = m.node;
    const local: ts.TextChange[] = [];
    const open = text.indexOf("(", node.typeParameters ? node.typeParameters.end : node.name.end);
    const first = node.parameters[0];
    const sep = !first ? "" : text.slice(open + 1, first.getStart(sf)).includes("\n") ? "," : ", ";
    const begin = node.getStart(sf);
    const head = `${hasModifier(node, ts.SyntaxKind.AsyncKeyword) ? "async " : ""}function${node.asteriskToken ? "*" : ""} ${fnName.get(m)}${text.slice(node.name.end, open)}(${param}: ${m.cls}${sep}`;
    local.push({ span: { start: begin - m.start, length: open + 1 - begin }, newText: head });
    const covered = new Set<ts.Node>();
    for (const o of moved) {
      for (const c of o.calls) {
        if (memberOf(c) !== node) continue;
        covered.add((c.expression as ts.PropertyAccessExpression).expression);
        local.push(...callChanges(sf, c, fnName.get(o)!, param, m.start));
      }
    }
    walk(node, (n) => {
      if (n.kind === ts.SyntaxKind.ThisKeyword && !covered.has(n) && thisOwner(n) === node) local.push({ span: { start: n.getStart(sf) - m.start, length: n.end - n.getStart(sf) }, newText: param });
    });
    // Drop the member's indent, except on lines that start inside a template literal, where it is content.
    const indent = text.slice(lineStart(text, begin), begin);
    const inTemplate = new Set<number>();
    walk(node, (n) => {
      if (ts.isTemplateExpression(n) || ts.isNoSubstitutionTemplateLiteral(n)) for (let l = lineOf(sf, n.getStart(sf)) + 1; l <= lineOf(sf, n.end); l++) inTemplate.add(l);
    });
    const seg = applyChanges(text.slice(m.start, node.end), local);
    return seg
      .split("\n")
      .map((line, i) => (inTemplate.has(m.startLine + i) || !line.startsWith(indent) ? line : line.slice(indent.length)))
      .join("\n");
  });
  const kept = cutPieces(applyChanges(text, changes), moved);
  return { ok: true, text: `${kept.trimEnd()}\n\n${functions.join("\n\n")}\n`, names: moved.map((m) => fnName.get(m)!), notes, aliases };
}

/** Give each aliased function its own name in TO, and import it under the alias in FROM. */
function restoreAliases(next: Map<string, string>, from: string, to: string, aliases: Map<string, string>): void {
  if (!aliases.size) return;
  const toText = next.get(to)!;
  const toSf = parse(to, toText);
  const toChanges: ts.TextChange[] = [];
  walk(toSf, (n) => {
    if (ts.isIdentifier(n) && aliases.has(n.text)) toChanges.push({ span: { start: n.getStart(toSf), length: n.end - n.getStart(toSf) }, newText: aliases.get(n.text)! });
  });
  next.set(to, applyChanges(toText, toChanges));
  const fromText = next.get(from)!;
  const fromSf = parse(from, fromText);
  const fromChanges: ts.TextChange[] = [];
  walk(fromSf, (n) => {
    if (ts.isImportSpecifier(n) && !n.propertyName && aliases.has(n.name.text)) {
      fromChanges.push({ span: { start: n.name.getStart(fromSf), length: n.name.end - n.name.getStart(fromSf) }, newText: `${aliases.get(n.name.text)!} as ${n.name.text}` });
    }
  });
  next.set(from, applyChanges(fromText, fromChanges));
}

/** The names the project files `files`, FROM and TO aside, import from TO, which may not be on disk yet; `*` for a whole-module import. */
function importedFromTo(files: readonly string[], from: string, to: string, options: ts.CompilerOptions): Set<string> {
  const dir = dirname(to);
  const host: ts.ModuleResolutionHost = {
    ...ts.sys,
    fileExists: (f) => resolve(f) === to || ts.sys.fileExists(f),
    directoryExists: (d) => `${dir}/`.startsWith(`${resolve(d)}/`) || ts.sys.directoryExists(d),
  };
  const base = to.split("/").pop()!.replace(TS_FILE, "");
  const names = new Set<string>();
  for (const file of files) {
    if (resolve(file) === from || resolve(file) === to) continue;
    const text = readFileSync(file, "utf8");
    if (!text.includes(base)) continue;
    for (const imp of importsOf(file, text)) {
      if (!imp.spec.startsWith(".")) continue;
      const hit = ts.resolveModuleName(imp.spec, resolve(file), options, host).resolvedModule?.resolvedFileName;
      if (hit && resolve(hit) === to) for (const n of imp.names) names.add(n);
    }
  }
  return names;
}

/** Work out the move without writing: the new text of every file it changes, or why it refuses. */
export function planMove(opts: MoveOptions): MoveResult {
  const root = resolve(opts.root ?? process.cwd());
  const from = resolve(root, opts.from);
  const to = resolve(root, opts.to);
  const relFrom = relative(root, from);
  const relTo = relative(root, to);
  if (from === to) return { ok: false, refused: ["FROM and TO are the same file"] };
  if (!existsSync(from)) return { ok: false, refused: [`${relFrom}: no such file`] };
  const project = readProject(resolve(root, "tsconfig.json"));
  const options = project.options;
  const diskText = readFileSync(from, "utf8");
  const toExists = existsSync(to);
  const toDisk = toExists ? readFileSync(to, "utf8") : "";
  let toText = toDisk;
  const sources = projectSourceFiles(root);
  const roots = new Set([...project.fileNames.map((f) => resolve(f)), ...sources.filter((f) => TS_FILE.test(f) && !f.endsWith(".d.ts")).map((f) => resolve(f))]);
  const fileNames = [...roots, ...(roots.has(to) ? [] : [to])];
  const { service, set, read } = overlayService(fileNames, options, root);
  if (!toExists) set(to, "");
  // --method: the methods become functions at the end of FROM first; the move below takes them from there.
  let fromText = diskText;
  let names = opts.names;
  let method: Extract<MethodPlan, { ok: true }> | undefined;
  if (opts.methods?.length) {
    const plan = methodsToFunctions(parse(from, diskText), opts.methods, service, toExists ? parse(to, toText) : undefined, root);
    if (!plan.ok) return { ok: false, refused: plan.refused };
    method = plan;
    fromText = plan.text;
    names = [...names, ...plan.names];
  }
  const fromSf = parse(from, fromText);
  const { pieces, refused } = findPieces(fromSf, names);
  const moved = new Set(pieces.flatMap((p) => p.names));
  // TO declares each moved name now: its `export { name } from` FROM specifiers go before the refactor runs.
  if (toExists && moved.size) {
    toText = dropMovedReExports(to, toText, from, moved, options);
    if (toText !== toDisk) set(to, toText);
  }
  // A file the language service does not see may call a moved method through its class.
  const watched = new Set([...moved, ...(opts.methods ?? []).map((s) => s.split(".")[0]!)]);
  if (toExists) {
    const clash = parse(to, toText).statements.flatMap(declaredNames).filter((n) => moved.has(n));
    for (const n of new Set(clash)) refused.push(`${n}: already declared in ${relTo}`);
  }
  // Importers the language service does not see.
  for (const file of sources) {
    if (roots.has(resolve(file)) || resolve(file) === from) continue;
    const text = readFileSync(file, "utf8");
    if (!text.includes(relFrom.split("/").pop()!.replace(TS_FILE, ""))) continue;
    for (const imp of importsOf(file, text)) {
      if (!imp.spec.startsWith(".")) continue;
      const hit = ts.resolveModuleName(imp.spec, resolve(file), options, ts.sys).resolvedModule?.resolvedFileName;
      if (!hit || resolve(hit) !== from) continue;
      const names = imp.names.filter((n) => n === "*" || watched.has(n));
      if (names.length) refused.push(`${relative(root, file)} imports ${names.join(", ")} from ${relFrom}, and the language service does not see it`);
    }
  }
  if (refused.length) return { ok: false, refused };
  // Load-time reads across a cycle, as deps --split finds them: FROM and TO read as one file.
  const fromLines = fromText.split("\n").length;
  // A name both declare stays two bindings: TO's is renamed, so the joined text does not resolve TO's uses to FROM's.
  const fromDeclared = new Set(fromSf.statements.flatMap(declaredNames));
  const toOwn = toExists ? renameIdentifiers(to, maskImportsOf(to, toText, from, options), new Set(parse(to, toText).statements.flatMap(declaredNames).filter((n) => fromDeclared.has(n)))) : "";
  const masked = toExists ? `${maskImportsOf(from, fromText, to, options)}\n${toOwn}` : fromText;
  const ranges = pieces.map((p) => ({ start: p.startLine, end: p.endLine }));
  if (toExists) ranges.push({ start: fromLines + 1, end: fromLines + toText.split("\n").length });
  const report = splitReport(relFrom, masked, [{ name: relTo, ranges }]);
  for (const r of report.loadReads.filter((x) => x.acrossCycle)) {
    const via = r.chain.length ? ` via ${r.chain.join(" -> ")}` : "";
    refused.push(`load-time read across a cycle: ${r.file} ${r.root}${via} reads ${r.name} from ${r.target}; move the const with what reads it`);
  }
  if (refused.length) return { ok: false, refused };
  // The refactor runs on FROM with the pieces gathered at its end, so one range covers them all.
  const cut = cutPieces(fromText, pieces);
  const gathered = `${cut.trimEnd()}\n\n`;
  const block = pieces.map((p) => p.text).join("\n\n");
  set(from, `${gathered}${block}\n`);
  // Same-length blanks: the refactor's changes to FROM still apply to `gathered` as written.
  const hidden = hiddenImports(service, from, gathered.length, gathered.length + block.length);
  if (hidden.length) set(from, blankSpans(`${gathered}${block}\n`, hidden));
  const edits =service.getEditsForRefactor(from, format(), { pos: gathered.length, end: gathered.length + block.length }, "Move to file", "Move to file", PREFERENCES, { targetFile: to });
  if (!edits || edits.edits.length === 0) return { ok: false, refused: ["TypeScript's Move to file refactor does not apply here"] };
  // Every change to one file is against its text before the refactor, even across entries.
  const changes = new Map<string, ts.TextChange[]>();
  for (const fe of edits.edits) {
    const file = resolve(fe.fileName);
    changes.set(file, [...(changes.get(file) ?? []), ...fe.textChanges]);
  }
  // FROM keeps only the changes before the gathered block: the refactor's removal of the block would
  // also take a comment (a banner) left just above it. TO gets the moved statements back verbatim below.
  const cutEnd = cut.trimEnd().length;
  const fromChanges = (changes.get(from) ?? []).filter((c) => c.span.start + c.span.length <= cutEnd);
  changes.set(from, fromChanges);
  const next = new Map([...changes].map(([file, list]) => [file, applyChanges(file === from ? gathered : (read(file) ?? ""), list)]));
  // A blank line the refactor leaves at the top of FROM when it drops FROM's only import goes too.
  next.set(from, `${next.get(from)!.replace(/^\n+/, "").trimEnd()}\n`);
  const toNext = next.get(to) ?? toText;
  const toSf = parse(to, toNext);
  const movedStmts = toSf.statements.filter((s) => declaredNames(s).some((n) => moved.has(n)));
  const firstMoved = movedStmts[0];
  if (!firstMoved) return { ok: false, refused: [`the refactor left no moved declaration in ${relTo}`] };
  // --method: a caller in another file was rewritten to import the function from TO before the move, which the refactor does not see.
  const wanted = method ? importedFromTo(sources, from, to, options) : new Set<string>();
  const calledElsewhere = (name: string): boolean => (method?.names.includes(name) ?? false) && (wanted.has("*") || wanted.has(method?.aliases.get(name) ?? name));
  const texts = pieces.map((p) => {
    const stmt = movedStmts.find((s) => declaredNames(s).includes(p.names[0]!));
    const exportIt = stmt && (hasModifier(stmt, ts.SyntaxKind.ExportKeyword) || p.names.some(calledElsewhere)) && !hasModifier(p.stmts[0]!, ts.SyntaxKind.ExportKeyword);
    if (!exportIt) return p.text;
    return p.stmts.map((s) => s.getStart(fromSf) - p.start).reduceRight((t, at) => `${t.slice(0, at)}export ${t.slice(at)}`, p.text);
  });
  // The refactor may insert the moved block above TO's own code (above an `export … from` line, say):
  // its statements are cut wherever they are, and the verbatim texts go after the rest.
  const head = [...movedStmts]
    .reverse()
    .reduce((t, s) => {
      const pre = t.slice(0, s.getFullStart()).trimEnd();
      const post = t.slice(s.end).replace(/^\s*\n/, "");
      return pre && post.trim() ? `${pre}\n\n${post}` : `${pre}${post}`;
    }, toNext)
    .trimEnd();
  next.set(to, `${head ? `${head}\n\n` : ""}${texts.join("\n\n")}\n`);
  if (toExists) next.set(to, dropSelfImports(to, next.get(to)!, options));
  if (hidden.length) {
    next.set(to, addHiddenImports(to, next.get(to)!, hidden));
    // As above: the blank line after a dropped hidden import that was FROM's only one goes with it.
    next.set(from, dropUnusedHidden(from, next.get(from)!, hidden).replace(/^\n+/, ""));
  }
  // A file with no relative specifier of its own: a new TO takes its folder's, an existing TO FROM's.
  const fromEnding = specifierEnding(fromText, from) ?? folderEnding(from, root);
  const endingOf = (file: string, text: string): string => {
    if (file === to) return toExists ? (specifierEnding(toDisk, to) ?? fromEnding) : (specifierEnding(fromText, from) ?? folderEnding(to, root));
    return specifierEnding(text, file) ?? folderEnding(file, root);
  };
  // The refactor leaves `export { … } from` and `export * from` FROM lines alone: repoint the moved names to TO.
  const starNames = pieces
    .filter((p) => hasModifier(p.stmts[0]!, ts.SyntaxKind.ExportKeyword))
    .flatMap((p) => p.names.map((name) => ({ name, type: ts.isInterfaceDeclaration(p.stmts[0]!) || ts.isTypeAliasDeclaration(p.stmts[0]!) })));
  const fromBase = relFrom.split("/").pop()!.replace(TS_FILE, "");
  for (const file of roots) {
    if (file === from || file === to) continue;
    const text = next.get(file) ?? read(file);
    if (text === undefined || !text.includes(fromBase)) continue;
    const out = repointReExports(file, text, from, to, moved, starNames, options, endingOf(file, read(file) ?? text));
    if (out !== text) next.set(file, out);
  }
  const quoteFor = (file: string, text: string): string => (file === to && !toExists ? quoteOf(from, fromText) : quoteOf(file, text)) ?? '"';
  for (const [file, text] of next) {
    const before = file === to && !toExists ? "" : (read(file) ?? "");
    next.set(file, fixSpecifiers(file, text, endingOf(file, read(file) ?? text), before, quoteFor(file, read(file) ?? text)));
  }
  // Checks: no line on only one side, no new type error in an edited file. A new TO has no header of its
  // own (move-decl writes only imports above the moved code), so a doc comment at its top is moved code.
  const oldTo = toExists ? toText.split("\n").filter((_, i) => !headerLines(toText).has(i + 1)).join("\n") : "";
  const moveLines = checkMove(from, toExists ? `${fromText}\n${oldTo}` : fromText, [
    { file: from, text: next.get(from)! },
    { file: to, text: next.get(to)!, keepHeader: !toExists },
  ]);
  if (moveLines.length) return { ok: false, refused: ["the move check found lines on only one side"], moveLines };
  if (method) restoreAliases(next, from, to, method.aliases);
  const changed = method ? checkMove(from, toExists ? `${diskText}\n${oldTo}` : diskText, [...next].filter(([f]) => f === from || f === to).map(([file, text]) => ({ file, text, keepHeader: file === to && !toExists }))) : [];
  set(from, diskText);
  if (toExists) set(to, toDisk);
  const before = new Map([...next.keys()].map((f) => [f, f === to && !toExists ? new Map<string, number>() : diagnosticKeys(service, f)]));
  for (const [file, text] of next) set(file, text);
  for (const [file] of next) {
    const was = before.get(file)!;
    for (const [key, n] of diagnosticKeys(service, file)) if (n > (was.get(key) ?? 0)) refused.push(`${relative(root, file)}: new type error: ${key}`);
  }
  if (refused.length) return { ok: false, refused };
  return { ok: true, files: [...next].map(([file, text]) => ({ file, text })), notes: method?.notes ?? [], changed };
}

/** The lines of `after` that differ from `before` (`""` for a new file), in file order: `-` at its line in `before`, `+` at its line in `after`. */
export function changedLines(file: string, before: string, after: string): MoveLine[] {
  const a = before === "" ? [] : before.replace(/\n$/, "").split("\n");
  const b = after === "" ? [] : after.replace(/\n$/, "").split("\n");
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  const n = a.length - head - tail;
  const m = b.length - head - tail;
  // common[i * (m + 1) + j]: the longest common run of lines of a[head + i..] and b[head + j..], tail left out.
  const common = new Uint32Array((n + 1) * (m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      common[i * (m + 1) + j] = a[head + i] === b[head + j] ? common[(i + 1) * (m + 1) + j + 1]! + 1 : Math.max(common[(i + 1) * (m + 1) + j]!, common[i * (m + 1) + j + 1]!);
    }
  }
  const out: MoveLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[head + i] === b[head + j]) {
      i++;
      j++;
    } else if (j === m || (i < n && common[(i + 1) * (m + 1) + j]! >= common[i * (m + 1) + j + 1]!)) {
      out.push({ side: "-", file, line: head + i + 1, text: a[head + i]! });
      i++;
    } else {
      out.push({ side: "+", file, line: head + j + 1, text: b[head + j]! });
      j++;
    }
  }
  return out;
}

const cli = defineCli({
  summary:
    "Move top-level declarations (functions, types, interfaces, consts, classes) from FROM to TO, new or existing, and\n" +
    "fix the imports on both sides and in every importer (docs/meta/code-layout.md#splitting-a-file). The moved text is\n" +
    "copied verbatim. It refuses, writing nothing, a move it cannot make safely, and runs `deps --check-move` itself;\n" +
    "a pure move prints nothing.",
  flags: {
    method: {
      type: "string",
      value: "Class.name[,…]",
      multiple: true,
      help:
        "also move these methods of a top-level class in FROM, each as `function name(tr: Class, …)`: `this` becomes `tr`,\n" +
        "and each `this.name(…)` call becomes `name(this, …)`. A name taken in TO renames the function to `classMethod`;\n" +
        "a name taken only in FROM aliases FROM's import of it. A function is exported when FROM or another file imports\n" +
        "it from TO, so rewrite the callers in other files first. It refuses a method that reads a private or protected\n" +
        "member, a generic class, a static, abstract, overloaded or decorated method, a body using `super` or\n" +
        "`arguments`, and any use of the method other than a `this.name(…)` call in FROM. With it, NAMES may be left out",
    },
    "dry-run": {
      type: "boolean",
      help:
        "write nothing and print each file it would write, and under it the lines that differ from the file on disk, as\n" +
        "`+ file:line  text` and `- file:line  text`; with --method, also the lines that differ from FROM as\n" +
        "`deps --check-move` sees them (the signatures, call sites and `this` lines)",
    },
  },
  args: [
    { name: "FROM", help: "the file the declarations are in, from the repo root" },
    { name: "NAMES", help: "the top-level names to move, comma-separated: NAME[,NAME…]" },
    { name: "TO", optional: true, help: "the file to move them to, from the repo root; with --method and no NAMES, the second argument is TO" },
  ],
  exits: {
    0: "the move written, or with --dry-run what it would write printed",
    1: "the move refused, with each reason (nothing written)",
  },
});

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const methods = flags.method.flatMap((spec) => spec.split(",").filter(Boolean));
  const dryRun = flags["dry-run"];
  if (args.TO === undefined && !methods.length) cli.refuse("missing <TO> (only --method lets NAMES be left out)");
  const [from, names, to] = args.TO === undefined ? [args.FROM, "", args.NAMES] : [args.FROM, args.NAMES, args.TO];
  const result = planMove({ from, names: names.split(",").filter(Boolean), to, methods });
  if (!result.ok) {
    for (const r of result.refused) console.error(`move-decl: refused: ${r}`);
    for (const d of result.moveLines ?? []) console.error(`${d.side} ${relative(process.cwd(), d.file)}:${d.line}  ${d.text.trim()}`);
    process.exit(1);
  }
  for (const n of result.notes) console.log(`move-decl: ${n}`);
  if (dryRun) {
    for (const f of result.files) {
      const rel = relative(process.cwd(), f.file);
      console.log(`would write ${rel}`);
      for (const d of changedLines(f.file, existsSync(f.file) ? readFileSync(f.file, "utf8") : "", f.text)) console.log(`${d.side} ${rel}:${d.line}  ${d.text.trim()}`);
    }
    for (const d of result.changed) console.log(`${d.side} ${relative(process.cwd(), d.file)}:${d.line}  ${d.text.trim()}`);
    return;
  }
  for (const f of result.files) {
    mkdirSync(dirname(f.file), { recursive: true });
    writeFileSync(f.file, f.text);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
