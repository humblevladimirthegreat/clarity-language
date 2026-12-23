// Fails where the two types of a word part's letters, a `Spelling` and a `Code` (src/forms/spelling.ts;
// docs/meta/grammar-tables.md#code-table), could be got round, over the program of tsconfig.json:
// - a `defaultFormInventory()` call under src/, outside src/forms/inventory.ts and the tests, with no
//   `// default inventory: <reason>` on its line or the line above; the name used without a call, which would hide one;
//   and a marker with no reason. A read against the default inventory is right under no trade, so each says why it is
//   the tree's own spelling, or a table built for the default, that it wants;
// - a type assertion or a type predicate that gives text one of the two types, outside src/forms/spelling.ts: the type
//   itself, an element, a key or a value of a container of it, or a field of a type that has one. Matched by the
//   checker, so an alias of either type counts, and narrowing a value that is typed already does not;
// - an import of `codeNamed` or `namedBy`, which make a code of a set and job and take one apart, outside
//   src/forms/inventory.ts;
// - what an engine module outside the boundary (src/forms/boundary.ts) could read of a spelling: an import of the
//   spelling type or a spelling table, a read of an inventory, a string operation on a spelling or a code, a spelling
//   given where plain text is wanted (scripts/lib/spelling-boundary.ts, which states each rule).
import { relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

import { defineCli } from "../src/define-cli.mjs";
import { readProject } from "./lib/deps.ts";
import { bareMarkers, isMarked, lineMarkers } from "./lib/line-markers.ts";
import { boundaryReader, type BoundaryRule, boundaryTypes, isInterior, PRINTED } from "./lib/spelling-boundary.ts";
import { isTest, lintProgram } from "./lint-fallbacks.ts";

const ANCHOR = "docs/meta/grammar-tables.md#code-table";

const cli = defineCli({
  summary:
    "Fails on a `defaultFormInventory()` call under src/ with no `// default inventory: <reason>` on its line or the line\n" +
    "above, on a cast to a `Spelling` or a `Code` outside src/forms/spelling.ts, and on an engine module outside src/forms/\n" +
    "that could read a spelling's letters; prints each finding as\n" +
    `\`file:line: rule: message\` (${ANCHOR}).`,
  args: [{ name: "root", optional: true, path: true, help: "the repo to read (default the working directory)" }],
  exits: { 0: "no finding", 1: "a finding; each is listed on stdout" },
});

export type Rule = "unmarked" | "uncalled" | "bare-marker" | "cast" | "code-maker" | BoundaryRule;
export type Finding = { file: string; line: number; rule: Rule; message: string };

/** The module that lists the slots a spelling is printed in. */
const PRINTED_MODULE = "scripts/lib/spelling-boundary.ts";
/** The module that defines the two types, the only one that may cast to them. */
export const SPELLING_MODULE = "src/forms/spelling.ts";
/** The module of the default inventory, whose code lookups read it with no marker. */
export const INVENTORY_MODULE = "src/forms/inventory.ts";
const SIDES = ["Spelling", "Code"];
/** The functions of `SPELLING_MODULE` that make a code and take one apart. */
const CODE_MAKERS = ["codeNamed", "namedBy"];
const DEFAULT_INVENTORY = "defaultFormInventory";
const MARKER = "default inventory";
/** How many fields deep a cast's two types are compared: a word's family's hook is three. */
const DEPTH = 3;

const MESSAGES: Record<Rule, string> = {
  unmarked: `\`${DEFAULT_INVENTORY}()\` with no \`// ${MARKER}: <reason>\`; read the tables' inventory, or a code by a code lookup (\`codeOfJob\`, \`jobOfCodeIn\`), else say why the tree's own spelling is wanted`,
  uncalled: `\`${DEFAULT_INVENTORY}\` renamed or passed on uncalled, which hides the call; call it where it is read`,
  "bare-marker": `a \`// ${MARKER}:\` marker with no reason; say why the tree's own spelling is wanted`,
  cast: `a cast to a spelling or a code; start a spelling with \`asSpelling\`, look a code up by its job (\`codeOfJob\`), or turn one into the other through its job (\`readCode\`, \`spellCode\`)`,
  "code-maker": "`codeNamed` or `namedBy` imported; a code is made and read by a code lookup of the inventory module (`codeOfJob`, `jobOfCodeIn`)",
  "spelling-import": "an engine module outside src/forms/ imports a spelling, a table of them or a function that gives one; ask a lookup by set and job (src/forms/set-jobs.ts), or put the read in src/forms/word-reads.ts",
  "inventory-read": "an engine module outside src/forms/ reads an inventory's spellings; ask a lookup by set and job (src/forms/set-jobs.ts)",
  letters: "an engine module outside src/forms/ reads the letters of a spelling or a code; compare jobs, or put the read in src/forms/word-reads.ts",
  "as-string": "a spelling given as plain text, which no later check can follow; when the slot only prints or carries it, list it in `PRINTED` (scripts/lib/spelling-boundary.ts)",
};

/** Whether giving a value of type `from` the type `to` makes text a spelling or a code. */
type Casts = (from: ts.Type, to: ts.Type) => boolean;

/** The comparison of a cast's two types, for the types `sides`. */
function castReader(program: ts.Program, sides: ReadonlySet<ts.Type>): Casts {
  const checker = program.getTypeChecker();
  const text = checker.getStringType();
  const members = (type: ts.Type): readonly ts.Type[] => (type.isUnion() ? type.types : [type]);
  const open = (type: ts.Type): boolean => (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0;
  const hasFields = (type: ts.Type): boolean => (type.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)) !== 0;
  const args = (type: ts.Type): readonly ts.Type[] =>
    type.flags & ts.TypeFlags.Object && (type as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference ? checker.getTypeArguments(type as ts.TypeReference) : [];
  const fromLibrary = (type: ts.Type): boolean => type.symbol?.declarations?.some((d) => program.isSourceFileDefaultLibrary(d.getSourceFile())) ?? false;
  const casts = (from: ts.Type, to: ts.Type, depth: number): boolean => {
    if (!open(from) && checker.isTypeAssignableTo(from, to)) return false;
    const wanted = members(to);
    if (wanted.some((t) => sides.has(t))) {
      return members(from).some((f) => open(f) || (checker.isTypeAssignableTo(f, text) && !checker.isTypeAssignableTo(f, to)));
    }
    return depth > 0 && members(from).some((f) => wanted.some((t) => holdsCast(f, t, depth - 1)));
  };
  /** The same for what two object types hold: their elements, their keys and values, their fields. */
  const holdsCast = (from: ts.Type, to: ts.Type, depth: number): boolean => {
    const [given, wanted] = [args(from), args(to)];
    if (wanted.some((t, i) => (open(from) ? casts(from, t, 0) : given.length === wanted.length && casts(given[i]!, t, depth)))) return true;
    const value = to.getStringIndexType();
    const fields = hasFields(from) && !fromLibrary(from) ? from.getProperties().map((p) => checker.getTypeOfSymbol(p)) : [];
    if (value && [...(open(from) ? [from] : []), ...(from.getStringIndexType() ? [from.getStringIndexType()!] : fields)].some((f) => casts(f, value, depth))) return true;
    if (!hasFields(from) || !hasFields(to) || fromLibrary(to)) return false;
    return to.getProperties().some((p) => {
      const field = from.getProperty(p.name);
      const given = field && checker.getTypeOfSymbol(field);
      // A field of unknown type is what a guard found (`"raw" in value`), a value typed where it was made.
      return !!given && !open(given) && casts(given, checker.getTypeOfSymbol(p), depth);
    });
  };
  return (from, to) => casts(from, to, DEPTH);
}

/** The two types as `SPELLING_MODULE` declares them; throws when the program does not hold both. */
function sideTypes(program: ts.Program, root: string): Set<ts.Type> {
  const checker = program.getTypeChecker();
  const file = program.getSourceFile(resolve(root, SPELLING_MODULE));
  const module = file && checker.getSymbolAtLocation(file);
  if (!module) throw new Error(`lint inventory sides: no module ${SPELLING_MODULE} under ${root}`);
  const found = checker.getExportsOfModule(module).filter((s) => SIDES.includes(s.name));
  if (found.length !== SIDES.length) throw new Error(`lint inventory sides: ${SPELLING_MODULE} exports no ${SIDES.join(" and ")}`);
  return new Set(found.map((s) => checker.getDeclaredTypeOfSymbol(s)));
}

/** Whether a type as written names one of the two types, at any depth (`{ form: Spelling }`). */
function namesSide(node: ts.TypeNode, checker: ts.TypeChecker, sides: ReadonlySet<ts.Type>): boolean {
  const visit = (n: ts.Node): boolean => (ts.isTypeReferenceNode(n) && sides.has(checker.getTypeFromTypeNode(n))) || ts.forEachChild(n, visit) === true;
  return visit(node);
}

/** Whether an identifier is the callee of a call, by its own name or as a namespace's member. */
function isCalled(name: ts.Identifier): boolean {
  const callee = ts.isPropertyAccessExpression(name.parent) && name.parent.name === name ? name.parent : name;
  return ts.isCallExpression(callee.parent) && callee.parent.expression === callee;
}

/** The findings of one source file, `file` its repo-relative path. */
function fileFindings(sf: ts.SourceFile, file: string, checker: ts.TypeChecker, sides: ReadonlySet<ts.Type>, casts: Casts): Finding[] {
  const out: Finding[] = [];
  const lineOf = (node: ts.Node): number => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
  const add = (line: number, rule: Rule): void => {
    out.push({ file, line: line + 1, rule, message: MESSAGES[rule] });
  };
  const readsDefault = file.startsWith("src/") && file !== INVENTORY_MODULE && !isTest(file);
  const markers = lineMarkers(sf, MARKER);
  const castTo = (node: ts.Node, from: ts.Type, type: ts.TypeNode): void => {
    const unread = (from.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0;
    if (casts(from, checker.getTypeFromTypeNode(type)) || (unread && namesSide(type, checker, sides))) add(lineOf(node), "cast");
  };
  const visit = (node: ts.Node): void => {
    if (readsDefault && ts.isIdentifier(node) && node.text === DEFAULT_INVENTORY) {
      if (isCalled(node)) {
        if (!isMarked(markers, lineOf(node))) add(lineOf(node), "unmarked");
      } else if (!ts.isImportSpecifier(node.parent) || node.parent.propertyName) add(lineOf(node), "uncalled");
    }
    if (ts.isImportSpecifier(node) && file !== INVENTORY_MODULE && CODE_MAKERS.includes((node.propertyName ?? node.name).text)) {
      const from = node.parent.parent.parent.moduleSpecifier;
      if (ts.isStringLiteral(from) && /(^|\/)spelling\.[jt]s$/.test(from.text)) add(lineOf(node), "code-maker");
    }
    if ((ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) && !ts.isConstTypeReference(node.type)) castTo(node, checker.getTypeAtLocation(node.expression), node.type);
    if (ts.isTypePredicateNode(node) && node.type) {
      const name = node.parameterName.getText(sf);
      const given = (node.parent as ts.SignatureDeclaration).parameters.find((p) => p.name.getText(sf) === name);
      if (given) castTo(node, checker.getTypeAtLocation(given), node.type);
    }
    ts.forEachChild(node, visit);
  };
  if (file !== SPELLING_MODULE) visit(sf);
  for (const line of bareMarkers(markers)) add(line, "bare-marker");
  return out;
}

/** Every finding under `root`/src and `root`/scripts, in the program of `root`/tsconfig.json, or in `program` when given (scripts/lint-typed.ts). */
export function inventorySides(root: string, program?: ts.Program): Finding[] {
  root = resolve(root);
  program ??= lintProgram(readProject(resolve(root, "tsconfig.json")));
  const checker = program.getTypeChecker();
  const sides = sideTypes(program, root);
  const casts = castReader(program, sides);
  const out: Finding[] = [];
  for (const sf of program.getSourceFiles()) {
    const file = relative(root, resolve(sf.fileName)).split(sep).join("/");
    if (!sf.isDeclarationFile && /^(src|scripts)\//.test(file)) out.push(...fileFindings(sf, file, checker, sides, casts));
  }
  const types = boundaryTypes(program, root, SPELLING_MODULE);
  if (types) {
    const slots = new Set<string>();
    const read = boundaryReader(program, root, types, slots);
    for (const sf of program.getSourceFiles()) {
      const file = relative(root, resolve(sf.fileName)).split(sep).join("/");
      if (sf.isDeclarationFile || !isInterior(file)) continue;
      for (const { node, rule, what } of read(sf, file)) out.push({ file, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, rule, message: `${what}: ${MESSAGES[rule]}` });
    }
    // The list holds no slot the tree has lost, so none waits there for a new read.
    if (program.getSourceFile(resolve(root, PRINTED_MODULE)))
      for (const slot of PRINTED) if (!slots.has(slot)) out.push({ file: PRINTED_MODULE, line: 1, rule: "as-string", message: `\`${slot}\` is in \`PRINTED\` and no module gives a spelling there; delete it` });
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

/** The lint's output for its findings, and its exit code. */
export function inventorySidesOutput(findings: readonly Finding[]): { lines: string[]; code: number } {
  if (!findings.length) return { lines: ["OK: every read of the default inventory says why, no value is cast to a spelling or a code, and no engine module outside the boundary reads a spelling."], code: 0 };
  const n = findings.length;
  return { lines: [...findings.map((f) => `${f.file}:${f.line}: ${f.rule}: ${f.message}`), `${n} finding${n === 1 ? "" : "s"} (${ANCHOR})`], code: 1 };
}

function main(): void {
  const { args } = cli.parse(process.argv.slice(2));
  const { lines, code } = inventorySidesOutput(inventorySides(args.root ?? process.cwd()));
  for (const line of lines) console.log(line);
  process.exitCode = code;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
