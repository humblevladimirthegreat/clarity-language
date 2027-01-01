/**
 * The places under src/ and scripts/ that run an outside command, each with the command's name (command-names.ts) and
 * whether it takes the output apart: whether the text of the result reaches a split, a slice, a pattern or a parser. The
 * hygiene check `many-readers` groups them, and the build's lint holds a command of {@link COMMAND_OWNERS} to one module
 * (docs/meta/code-layout.md#one-reader).
 *
 * A call is known by its declaration, not by its name: child_process, a function whose body passes its arguments to a
 * runner, or a function handed in whose type says it runs git (it returns a `GitResult`) or a command (`command, args`).
 * What it cannot name is listed with no command. Test files, the files only they import, and generated code are left out.
 */
import { existsSync, globSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import ts from "typescript";

import { commandNames, type CommandName, type Word } from "./command-names.ts";
import { readProject } from "./deps.ts";
import { testSideFiles } from "./test-git.ts";

/** A command only one module may run, and the functions of that module to call instead. */
export type CommandOwner = { module: string; call: readonly string[] };

/** The commands with one owner, by name as the finder gives it. A row covers the command with more flags too. */
export const COMMAND_OWNERS: Readonly<Record<string, CommandOwner>> = {
  "git diff --name-only": { module: "scripts/lib/git-diff.ts", call: ["changedFiles", "changedFilesBetween", "readChanged"] },
  "git ls-files": { module: "scripts/lib/git-files.ts", call: ["trackedFiles", "untrackedFiles", "checkoutFiles", "readIndex"] },
  "git status": { module: "scripts/lib/git-status.ts", call: ["statusEntries", "changedPaths", "treeIsClean"] },
};

/** A call that runs an outside command: the command's name, null when the code does not show it; the call's text; and whether its output is taken apart. */
export type CommandPlace = { file: string; line: number; command: string | null; text: string; apart: boolean };

type Fn = ts.FunctionDeclaration | ts.MethodDeclaration | ts.FunctionExpression | ts.ArrowFunction;
/** A command a call runs, and what becomes of its result inside the function called: a set of APART and RETURNED. */
type Run = { argv: Word[]; flow: number };

const APART = 1;
const RETURNED = 2;

/** The child_process functions, by whether their first argument is a shell text. */
const CHILD_PROCESS: ReadonlyMap<string, "args" | "shell" | "node"> = new Map([
  ["spawn", "args"],
  ["spawnSync", "args"],
  ["execFile", "args"],
  ["execFileSync", "args"],
  ["exec", "shell"],
  ["execSync", "shell"],
  ["fork", "node"],
]);

/** The properties of a result that hold what the command printed. */
const TEXT_PROPS: ReadonlySet<string> = new Set(["out", "stdout", "stderr", "output", "text"]);
/** The methods that take a text apart, and those whose value still holds the text. */
const TAKES_APART: ReadonlySet<string> = new Set(["split", "slice", "substring", "substr", "at", "charAt", "charCodeAt", "codePointAt", "match", "matchAll", "search", "indexOf", "lastIndexOf", "replace", "replaceAll"]);
const KEEPS_TEXT: ReadonlySet<string> = new Set(["trim", "trimEnd", "trimStart", "toString", "toLowerCase", "normalize", "concat", "join", "filter", "slice", "reverse", "flat", "catch", "finally", "setEncoding"]);
/** The methods that hand the value, or each item of it, to a callback. */
const HANDS_ON: ReadonlySet<string> = new Set(["then", "map", "flatMap", "forEach", "filter", "find", "some", "every", "on", "once"]);
/** The functions of the language whose value still holds the text they are given. */
const PASSES_ON: ReadonlySet<string> = new Set(["String", "Promise.all", "Promise.resolve", "Buffer.concat", "Array.from"]);
/** The names a handed-in runner gives the program it runs. */
const PROGRAM_PARAM = /^(?:command|cmd|program)$/;

/** The alternatives a word list may be, past which it counts as unknown. */
const MOST_ALTERNATIVES = 16;

const isFn = (node: ts.Node): node is Fn =>
  (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) && node.body !== undefined;

/** The expression under parentheses, casts, `await` and `!`. */
function bare(node: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node) || ts.isAwaitExpression(node)) node = node.expression;
  return node;
}

/** The nearest function around `node`. */
function functionAround(node: ts.Node): Fn | null {
  for (let up = node.parent; up; up = up.parent) if (isFn(up)) return up;
  return null;
}

/** The first parent of a function that is not a parenthesis or a cast. */
function outer(node: ts.Node): ts.Node {
  let up = node.parent;
  while (ts.isParenthesizedExpression(up) || ts.isAsExpression(up) || ts.isSatisfiesExpression(up)) up = up.parent;
  return up;
}

/** The last name of a callee: `git` of `deps.git`. */
function lastName(callee: ts.Expression): string | null {
  callee = bare(callee);
  return ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : null;
}

/** Each way to join one alternative of each list, in order. */
function products(lists: readonly Word[][][]): Word[][] {
  let out: Word[][] = [[]];
  for (const list of lists) {
    out = out.flatMap((head) => list.map((tail) => [...head, ...tail]));
    if (out.length > MOST_ALTERNATIVES) return [[...out[0]!.slice(0, 1), { kind: "many" }]];
  }
  return out;
}

class Finder {
  readonly places: CommandPlace[] = [];
  private readonly checker: ts.TypeChecker;
  private readonly sources: ts.SourceFile[];
  private readonly calls = new Map<string, ts.CallExpression[]>();
  private readonly identifiers = new Map<string, ts.Identifier[]>();
  /** Every name the code declares: a call of any other is a builtin's or a package's. */
  private readonly declared = new Set<string>();
  private readonly wrappers = new Map<ts.Node, Run[]>();
  private readonly paramFlows = new Map<ts.Node, number>();
  /** The functions some call was seen to reach. */
  private readonly reached = new Set<ts.Node>();
  private readonly root: string;

  /** Reads the `files` that `program` holds. */
  constructor(root: string, program: ts.Program, files: ReadonlySet<string>) {
    this.root = root;
    this.checker = program.getTypeChecker();
    this.sources = program.getSourceFiles().filter((sf) => files.has(resolve(sf.fileName)));
    for (const sf of this.sources) this.index(sf);
  }

  private index(node: ts.Node): void {
    const add = <T>(map: Map<string, T[]>, name: string, item: T): void => {
      const list = map.get(name);
      if (list) list.push(item);
      else map.set(name, [item]);
    };
    if (ts.isIdentifier(node)) {
      add(this.identifiers, node.text, node);
      if ((node.parent as ts.NamedDeclaration).name === node && !ts.isPropertyAccessExpression(node.parent)) this.declared.add(node.text);
    }
    const callee = ts.isCallExpression(node) ? lastName(node.expression) : null;
    if (callee) add(this.calls, callee, node as ts.CallExpression);
    ts.forEachChild(node, (child) => this.index(child));
  }

  /** The places in each file but those of `read`, which gains each file. */
  find(read: Set<string>): CommandPlace[] {
    const passing: { fn: Fn; call: ts.CallExpression }[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isCallExpression(node)) {
        for (const run of this.runsOf(node)) {
          for (const named of commandNames(run.argv)) {
            // Its callers' command, unless nothing can name the function to call it.
            const fn = named.params.map((param) => functionOf(param)).find((f) => f !== null && callable(f) && this.passesOn(named, run, node, f));
            if (fn) passing.push({ fn, call: node });
            else this.add(node, named.name, run);
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    for (const sf of this.sources) {
      const path = resolve(sf.fileName);
      if (!read.has(path)) visit(sf);
      read.add(path);
    }
    // A function no call was seen to reach, and whose type does not show it as a runner, hides the commands it runs.
    for (const { fn, call } of passing) if (!this.reached.has(fn) && !this.typeRuns(fn, nameOf(fn))) this.add(call, null, { argv: [], flow: 0 });
    return this.places;
  }

  private add(call: ts.CallExpression, command: string | null, run: Run): void {
    const sf = call.getSourceFile();
    const apart = (run.flow & APART) !== 0 || ((run.flow & RETURNED) !== 0 && (this.flow(call, null, new Set()) & APART) !== 0);
    const text = call.getText(sf).replace(/\s+/g, " ");
    const place: CommandPlace = {
      file: relative(this.root, resolve(sf.fileName)).split(sep).join("/"),
      line: sf.getLineAndCharacterOfPosition(call.getStart(sf)).line + 1,
      command,
      text: text.length > 120 ? `${text.slice(0, 119)}…` : text,
      apart,
    };
    // Two ways to fill in the call's arguments may name one command.
    const last = this.places.at(-1);
    if (last?.file !== place.file || last.line !== place.line || last.command !== command || last.text !== place.text) this.places.push(place);
  }

  // ── What a call runs ──

  /** The commands `call` runs; none when it is no runner's. */
  private runsOf(call: ts.CallExpression): Run[] {
    const callee = bare(call.expression);
    const name = lastName(callee);
    if (name !== null && !this.declared.has(name) && !CHILD_PROCESS.has(name)) return [];
    const target = this.target(callee);
    if (typeof target === "string") return this.childProcess(target, call);
    if (target) {
      const runs = this.wrapper(target);
      if (runs.length) {
        this.reached.add(target);
        return this.applied(runs, target, call);
      }
      // Its body hides how it runs what it is given; its type may still say so.
      const last = target.parameters.at(-1);
      if (!last?.dotDotDotToken || last.name.getText() !== "args") return [];
    }
    const signature = this.checker.getNonNullableType(this.checker.getTypeAtLocation(callee)).getCallSignatures()[0];
    const decl = signature?.getDeclaration() as ts.SignatureDeclaration | undefined;
    if (!decl) return [];
    if (/[\\/]child_process\.d\.ts$/.test(decl.getSourceFile().fileName) && decl.name && CHILD_PROCESS.has(decl.name.getText())) return this.childProcess(decl.name.getText(), call);
    const argv = this.typeRuns(decl, name);
    return argv ? this.applied([{ argv, flow: RETURNED }], decl, call) : [];
  }

  /** The words a function's type says it runs, its parameters in them; null when the type says nothing of the kind. */
  private typeRuns(decl: ts.SignatureDeclaration, name: string | null): Word[] | null {
    const params = decl.parameters;
    const args = params.find((p) => p.dotDotDotToken !== undefined || p.name.getText() === "args");
    if (!args) return null;
    const word = (p: ts.ParameterDeclaration, kind: "one" | "many"): Word => ({ kind, param: this.checker.getSymbolAtLocation(p.name)! });
    const signature = this.checker.getSignatureFromDeclaration(decl);
    if (signature && /\bGitResult\b/.test(this.checker.typeToString(this.checker.getReturnTypeOfSignature(signature)))) return [{ kind: "text", text: "git" }, word(args, "many")];
    const program = params.find((p) => PROGRAM_PARAM.test(p.name.getText()));
    if (program) return [word(program, "one"), word(args, "many")];
    const script = params.find((p) => p.name.getText() === "script");
    if (script && name !== null && /npm/i.test(name)) return [{ kind: "text", text: "npm" }, { kind: "text", text: "run" }, word(script, "one"), word(args, "many")];
    return name !== null && /git/i.test(name) && args.dotDotDotToken ? [{ kind: "text", text: "git" }, word(args, "many")] : null;
  }

  private childProcess(name: string, call: ts.CallExpression): Run[] {
    const [first, second] = call.arguments;
    if (!first) return [];
    const kind = CHILD_PROCESS.get(name)!;
    const head: Word[] = kind === "shell" ? [{ kind: "text", text: "sh" }, { kind: "text", text: "-c" }] : kind === "node" ? [{ kind: "text", text: "node" }] : [];
    const args = kind === "args" && second && !ts.isObjectLiteralExpression(bare(second)) && !isFn(bare(second)) ? this.many(second) : [[]];
    return products([[head], this.one(first).map((word) => [word]), args]).map((argv) => ({ argv, flow: RETURNED }));
  }

  /**
   * Whether the command `named` of `call`, inside `fn`, is one that a caller of `fn` runs. It is when a parameter of `fn`
   * names it. When a parameter only adds flags, it is while `fn` hands the text back: a function that reads the text
   * itself is the command's reader, whatever flags it takes.
   */
  private passesOn(named: CommandName, run: Run, call: ts.CallExpression, fn: Fn): boolean {
    if (!named.params.some((param) => functionOf(param) === fn)) return false;
    return named.name === null || ((run.flow & RETURNED) !== 0 && (this.flow(call, fn, new Set()) & RETURNED) !== 0);
  }

  /** The commands a function runs for its callers: what each of its calls runs. */
  private wrapper(fn: Fn): Run[] {
    const known = this.wrappers.get(fn);
    if (known) return known;
    this.wrappers.set(fn, []);
    const out: Run[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isCallExpression(node))
        for (const run of this.runsOf(node)) {
          if (!commandNames(run.argv).some((named) => this.passesOn(named, run, node, fn))) continue;
          const flow = (run.flow & APART) | (run.flow & RETURNED ? this.flow(node, fn, new Set()) : 0);
          out.push({ argv: run.argv, flow });
        }
      ts.forEachChild(node, visit);
    };
    visit(fn.body!);
    this.wrappers.set(fn, out);
    return out;
  }

  /** `runs` of the function `decl` with the arguments of `call` in place of its parameters. */
  private applied(runs: readonly Run[], decl: ts.SignatureDeclaration, call: ts.CallExpression): Run[] {
    const spreadAt = call.arguments.findIndex((arg) => ts.isSpreadElement(arg));
    const given = (word: Word): Word[][] => {
      const param = word.kind === "one" || word.kind === "many" ? word.param?.valueDeclaration : undefined;
      if (!param || !ts.isParameter(param) || param.parent !== decl) return [[word]];
      const i = decl.parameters.indexOf(param);
      const lost: Word[][] = [[{ kind: word.kind as "one" | "many" }]];
      if (spreadAt >= 0 && spreadAt < i) return lost;
      if (param.dotDotDotToken) return this.words(call.arguments.slice(i));
      const arg = call.arguments[i] ?? param.initializer;
      if (!arg) return word.kind === "many" ? [[]] : lost;
      return word.kind === "many" ? this.many(arg) : this.one(arg).map((w) => [w]);
    };
    return runs.flatMap((run) => products(run.argv.map(given)).map((argv) => ({ argv, flow: run.flow })));
  }

  /** The function a callee names, or the child_process function it is; null for one handed in, known only by its type. */
  private target(callee: ts.Expression): Fn | string | null {
    callee = bare(callee);
    if (isFn(callee)) return callee;
    if (ts.isCallExpression(callee) && lastName(callee.expression) === "promisify" && callee.arguments[0]) return this.target(callee.arguments[0]);
    const name = ts.isPropertyAccessExpression(callee) ? callee.name : callee;
    if (!ts.isIdentifier(name)) return null;
    // The object of `cp.spawnSync` may be a namespace import whose module the program does not hold.
    if (ts.isPropertyAccessExpression(callee) && CHILD_PROCESS.has(name.text) && ts.isIdentifier(callee.expression) && this.fromChildProcess(callee.expression) !== null) return name.text;
    const imported = this.fromChildProcess(name);
    if (imported !== null) return CHILD_PROCESS.has(imported) ? imported : null;
    const symbol = this.symbol(name);
    for (const decl of symbol?.declarations ?? []) {
      if (isFn(decl)) return decl;
      const value = ts.isVariableDeclaration(decl) || ts.isPropertyAssignment(decl) || ts.isPropertyDeclaration(decl) ? decl.initializer : undefined;
      // A const names one function for good; a `let` or a member may hold another later, whose type still counts.
      if (value && (isFn(bare(value)) || ts.isIdentifier(bare(value)) || ts.isPropertyAccessExpression(bare(value)) || ts.isCallExpression(bare(value)))) {
        const target = this.target(value);
        if (target) return target;
      }
    }
    return null;
  }

  /** The child_process name an identifier imports (`*` for the module), or null. */
  private fromChildProcess(name: ts.Identifier): string | null {
    for (const decl of this.checker.getSymbolAtLocation(name)?.declarations ?? []) {
      const at = ts.isImportSpecifier(decl) ? decl.parent.parent.parent : ts.isNamespaceImport(decl) ? decl.parent.parent : ts.isImportClause(decl) ? decl.parent : null;
      if (!at || !ts.isImportDeclaration(at) || !/^(?:node:)?child_process$/.test((at.moduleSpecifier as ts.StringLiteral).text)) continue;
      return ts.isImportSpecifier(decl) ? (decl.propertyName ?? decl.name).text : "*";
    }
    return null;
  }

  /** The symbol a name stands for, through imports and `{ name }` shorthands. */
  private symbol(name: ts.Node): ts.Symbol | undefined {
    const symbol = ts.isShorthandPropertyAssignment(name.parent) ? this.checker.getShorthandAssignmentValueSymbol(name.parent) : this.checker.getSymbolAtLocation(name);
    return symbol && symbol.flags & ts.SymbolFlags.Alias ? this.checker.getAliasedSymbol(symbol) : symbol;
  }

  // ── The words of a call ──

  /** The words of an argument list or an array literal, in each way they may come out. */
  private words(items: readonly ts.Expression[]): Word[][] {
    return products(items.map((item) => (ts.isSpreadElement(item) ? this.many(item.expression) : this.one(item).map((word) => [word]))));
  }

  /** What one word may be. */
  private one(e: ts.Expression): Word[] {
    e = bare(e);
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return [{ kind: "text", text: e.text }];
    if (ts.isTemplateExpression(e)) return [e.head.text ? { kind: "start", text: e.head.text } : { kind: "one" }];
    if (ts.isConditionalExpression(e)) return [...this.one(e.whenTrue), ...this.one(e.whenFalse)];
    if (ts.isBinaryExpression(e)) {
      if (e.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken || e.operatorToken.kind === ts.SyntaxKind.BarBarToken) return [...this.one(e.left), ...this.one(e.right)];
      const [left] = this.one(e.left);
      return [e.operatorToken.kind === ts.SyntaxKind.PlusToken && left?.kind === "text" ? { kind: "start", text: left.text } : { kind: "one" }];
    }
    if (ts.isPropertyAccessExpression(e) && e.getText() === "process.execPath") return [{ kind: "text", text: "node" }];
    // The program at a path (`join(root, "node_modules", ".bin", "tsx")`).
    if (ts.isCallExpression(e) && /^(?:join|resolve)$/.test(lastName(e.expression) ?? "")) {
      const [last] = e.arguments.length ? this.one(e.arguments.at(-1)!) : [];
      return [last?.kind === "text" ? last : { kind: "one" }];
    }
    if (ts.isElementAccessExpression(e) && ts.isNumericLiteral(e.argumentExpression)) {
      const at = Number(e.argumentExpression.text);
      return this.many(e.expression).map((list) => (list.slice(0, at + 1).some((word) => word.kind === "many") ? { kind: "one" } : (list[at] ?? { kind: "one" })));
    }
    if (ts.isIdentifier(e)) {
      const decl = this.symbol(e)?.valueDeclaration;
      if (decl && ts.isParameter(decl)) return [{ kind: "one", param: this.symbol(e)! }];
      if (decl && constant(decl)) return this.one(decl.initializer!);
    }
    return [{ kind: "one" }];
  }

  /** What the words of an array may be. */
  private many(e: ts.Expression): Word[][] {
    e = bare(e);
    if (ts.isArrayLiteralExpression(e)) return this.words(e.elements);
    if (ts.isConditionalExpression(e)) return [...this.many(e.whenTrue), ...this.many(e.whenFalse)];
    if (ts.isIdentifier(e)) {
      const symbol = this.symbol(e);
      const decl = symbol?.valueDeclaration;
      if (decl && ts.isParameter(decl)) return [[{ kind: "many", param: symbol! }]];
      if (decl && constant(decl)) {
        const grows = this.references(symbol!).some((id) => ts.isPropertyAccessExpression(id.parent) && /^(?:push|unshift|splice)$/.test(id.parent.name.text));
        return this.many(decl.initializer!).map((list) => (grows ? [...list, { kind: "many" }] : list));
      }
      // `for (const args of [["fetch"], ["rebase", "main"]])` runs each in turn.
      const loop = decl?.parent.parent;
      const steps = loop && ts.isForOfStatement(loop) ? bare(loop.expression) : null;
      if (steps && ts.isArrayLiteralExpression(steps) && !steps.elements.some(ts.isSpreadElement)) return steps.elements.flatMap((step) => this.many(step));
    }
    if (ts.isCallExpression(e)) {
      const callee = bare(e.expression);
      if (ts.isPropertyAccessExpression(callee) && callee.name.text === "slice" && e.arguments.length === 1 && ts.isNumericLiteral(e.arguments[0]!)) {
        const from = Number(e.arguments[0].text);
        return this.many(callee.expression).map((list) => (list.slice(0, from).some((word) => word.kind === "many") ? [{ kind: "many" }] : list.slice(from)));
      }
      const target = this.target(callee);
      const value = target && typeof target !== "string" && target.body && (ts.isBlock(target.body) ? onlyReturn(target.body) : target.body);
      if (value && typeof target !== "string" && ts.isArrayLiteralExpression(bare(value))) return this.applied(this.many(value).map((argv) => ({ argv, flow: 0 })), target!, e).map((run) => run.argv);
    }
    return [[{ kind: "many" }]];
  }

  // ── Where the text goes ──

  /** Every use of a name's symbol but its declaration: in its own file, or in every file for a member or an export. */
  private references(symbol: ts.Symbol): ts.Identifier[] {
    const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
    if (!decl) return [];
    const wide = (symbol.flags & ts.SymbolFlags.Property) !== 0;
    const file = decl.getSourceFile();
    return (this.identifiers.get(symbol.name) ?? []).filter((id) => (wide || id.getSourceFile() === file) && id.parent !== decl && this.symbol(id) === symbol);
  }

  /** What becomes of the value of `e`, the result of a command: a set of APART, and RETURNED when `top` returns it. */
  private flow(e: ts.Node, top: Fn | null, seen: Set<ts.Node>): number {
    if (seen.has(e)) return 0;
    seen.add(e);
    const p = e.parent;
    if (ts.isIdentifier(e) && this.failed(e)) return 0;
    const on = (node: ts.Node): number => this.flow(node, top, seen);
    if (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isSatisfiesExpression(p) || ts.isNonNullExpression(p) || ts.isAwaitExpression(p) || ts.isArrayLiteralExpression(p) || ts.isSpreadElement(p)) return on(p);
    if (ts.isPropertyAccessExpression(p) && p.expression === e) return this.member(p, p.name.text, top, seen);
    if (ts.isElementAccessExpression(p) && p.expression === e) {
      if (ts.isStringLiteral(p.argumentExpression)) return this.member(p, p.argumentExpression.text, top, seen);
      return this.isList(p.expression) ? on(p) : APART;
    }
    if (ts.isVariableDeclaration(p) && p.initializer === e) return this.bound(p.name, top, seen);
    if (ts.isForOfStatement(p) && p.expression === e) return ts.isVariableDeclarationList(p.initializer) ? this.bound(p.initializer.declarations[0]!.name, top, seen) : 0;
    if (ts.isConditionalExpression(p)) return p.condition === e ? 0 : on(p);
    if (ts.isTemplateSpan(p)) {
      const template = p.parent;
      return [template.head, ...template.templateSpans.map((span) => span.literal)].some((part) => part.text.trim()) ? 0 : on(template);
    }
    if (ts.isBinaryExpression(p)) return this.operand(e, p, top, seen);
    if (ts.isReturnStatement(p)) return this.returned(functionAround(p), top, seen);
    if (ts.isArrowFunction(p) && p.body === e) return this.returned(p, top, seen);
    if (ts.isPropertyAssignment(p) && p.initializer === e) return this.stored(p, top, seen);
    if (ts.isShorthandPropertyAssignment(p)) return this.stored(p, top, seen);
    if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && p.expression !== e) return this.argument(p, p.arguments!.indexOf(e as ts.Expression), top, seen);
    return 0;
  }

  private isList(e: ts.Expression): boolean {
    const type = this.checker.getTypeAtLocation(e);
    return this.checker.isArrayType(type) || this.checker.isTupleType(type);
  }

  /** Whether a result is known to be a failure where the code reads it (after `if (!r.ok)`): its text is then the command's message. */
  private failed(e: ts.Expression): boolean {
    const ok = this.checker.getTypeAtLocation(e).getProperty("ok");
    return ok !== undefined && this.checker.typeToString(this.checker.getTypeOfSymbolAtLocation(ok, e)) === "false";
  }

  /** The text in a property of a result, or what a method of the text gives. */
  private member(p: ts.PropertyAccessExpression | ts.ElementAccessExpression, name: string, top: Fn | null, seen: Set<ts.Node>): number {
    const call = p.parent;
    if (!ts.isCallExpression(call) || call.expression !== p) return TEXT_PROPS.has(name) && !this.failed(p.expression) ? this.flow(p, top, seen) : 0;
    // `slice(0, n)` shortens a text (a commit's id, a line to print) and picks nothing out of it.
    const shortens = (name === "slice" || name === "substring") && call.arguments[0]?.getText() === "0";
    if (TAKES_APART.has(name) && !shortens && !this.isList(p.expression)) return APART;
    let out = KEEPS_TEXT.has(name) ? this.flow(call, top, seen) : 0;
    if (HANDS_ON.has(name) && !((name === "on" || name === "once") && !(ts.isStringLiteral(call.arguments[0]!) && call.arguments[0].text === "data")))
      for (const arg of call.arguments) {
        const target = this.target(arg);
        if (target && typeof target !== "string") out |= this.given(target, 0, call, top, seen);
      }
    return out;
  }

  /** The value as a function's argument number `i`, the function called by, or handed to, `call`. */
  private given(fn: Fn, i: number, call: ts.Node, top: Fn | null, seen: Set<ts.Node>): number {
    const param = fn.parameters[i] ?? fn.parameters.at(-1);
    if (!param || (i >= fn.parameters.length && !param.dotDotDotToken)) return 0;
    let flow = this.paramFlows.get(param);
    if (flow === undefined) {
      this.paramFlows.set(param, 0);
      flow = this.bound(param.name, fn, new Set());
      this.paramFlows.set(param, flow);
    }
    return (flow & APART) | (flow & RETURNED ? this.flow(call, top, seen) : 0);
  }

  /** Every use of the names a declaration binds the value to. */
  private bound(name: ts.BindingName, top: Fn | null, seen: Set<ts.Node>): number {
    if (ts.isIdentifier(name)) return this.uses(this.symbol(name), top, seen);
    let out = 0;
    for (const element of name.elements) {
      if (ts.isOmittedExpression(element)) continue;
      if (ts.isArrayBindingPattern(name) || TEXT_PROPS.has((element.propertyName ?? element.name).getText())) out |= this.bound(element.name, top, seen);
    }
    return out;
  }

  private uses(symbol: ts.Symbol | undefined, top: Fn | null, seen: Set<ts.Node>): number {
    let out = 0;
    for (const id of symbol ? this.references(symbol) : []) {
      const use = ts.isPropertyAccessExpression(id.parent) && id.parent.name === id ? id.parent : id;
      // `{ out: text }` in a pattern binds the member's text to a new name.
      if (ts.isBindingElement(id.parent)) out |= this.bound(id.parent.name, top, seen);
      else out |= this.flow(use, top, seen);
    }
    return out;
  }

  private operand(e: ts.Node, p: ts.BinaryExpression, top: Fn | null, seen: Set<ts.Node>): number {
    const kind = p.operatorToken.kind;
    if (kind === ts.SyntaxKind.EqualsToken || kind === ts.SyntaxKind.PlusEqualsToken || kind === ts.SyntaxKind.QuestionQuestionEqualsToken) {
      if (p.right !== e) return 0;
      const target = bare(p.left);
      return this.uses(this.symbol(ts.isPropertyAccessExpression(target) ? target.name : target), top, seen);
    }
    if (kind === ts.SyntaxKind.PlusToken) {
      const [other] = this.one(p.left === e ? p.right : p.left);
      return (other?.kind === "text" || other?.kind === "start") && other.text.trim() ? 0 : this.flow(p, top, seen);
    }
    if (kind === ts.SyntaxKind.QuestionQuestionToken || kind === ts.SyntaxKind.BarBarToken) return this.flow(p, top, seen);
    return (kind === ts.SyntaxKind.AmpersandAmpersandToken || kind === ts.SyntaxKind.CommaToken) && p.right === e ? this.flow(p, top, seen) : 0;
  }

  /** The value put in an object: the object holds the text when the property is one of a result's; else each reader of the property does. */
  private stored(p: ts.PropertyAssignment | ts.ShorthandPropertyAssignment, top: Fn | null, seen: Set<ts.Node>): number {
    const name = p.name.getText();
    if (TEXT_PROPS.has(name)) return this.flow(p.parent, top, seen);
    const declared = this.checker.getContextualType(p.parent)?.getProperty(name);
    const own = this.checker.getTypeAtLocation(p.parent).getProperty(name);
    return this.uses(declared, top, seen) | (own === declared ? 0 : this.uses(own, top, seen));
  }

  private argument(call: ts.CallExpression | ts.NewExpression, i: number, top: Fn | null, seen: Set<ts.Node>): number {
    const callee = bare(call.expression);
    const name = callee.getText();
    if (ts.isNewExpression(call)) return 0;
    if (PASSES_ON.has(name)) return this.flow(call, top, seen);
    if (name === "JSON.parse") return APART;
    if (ts.isPropertyAccessExpression(callee) && (callee.name.text === "exec" || callee.name.text === "test") && this.checker.typeToString(this.checker.getTypeAtLocation(callee.expression)) === "RegExp") return APART;
    if (ts.isPropertyAccessExpression(callee) && callee.name.text === "push" && ts.isIdentifier(callee.expression)) return this.uses(this.symbol(callee.expression), top, seen);
    const target = this.target(callee);
    if (target && typeof target !== "string") return this.given(target, i, call, top, seen);
    // `resolve(text)` in a promise's executor gives the promise its value.
    const decl = ts.isIdentifier(callee) ? this.symbol(callee)?.valueDeclaration : undefined;
    const made = decl && ts.isParameter(decl) && decl.parent.parameters[0] === decl ? outer(decl.parent) : null;
    return made && ts.isNewExpression(made) && made.expression.getText() === "Promise" ? this.flow(made, top, seen) : 0;
  }

  /** The value as what `fn` returns: at each call of it, or as the value of the call `fn` is an argument of. */
  private returned(fn: Fn | null, top: Fn | null, seen: Set<ts.Node>): number {
    if (!fn) return 0;
    if (fn === top) return RETURNED;
    const up = outer(fn);
    if (ts.isCallExpression(up)) return this.flow(up, top, seen);
    const name = nameOf(fn);
    if (!name) return 0;
    const member = ts.isPropertyAssignment(up) ? this.checker.getContextualType(up.parent)?.getProperty(name) : undefined;
    let out = 0;
    for (const call of this.calls.get(name) ?? []) {
      const callee = bare(call.expression);
      const id = ts.isPropertyAccessExpression(callee) ? callee.name : callee;
      if (this.target(callee) === fn || (member && this.symbol(id) === member)) out |= this.flow(call, top, seen);
    }
    return out;
  }
}

/** The function a parameter belongs to. */
function functionOf(param: ts.Symbol): Fn | null {
  const fn = param.valueDeclaration?.parent;
  return fn && isFn(fn) ? fn : null;
}

/** The name a function is called by, or null for one with none. */
function nameOf(fn: ts.SignatureDeclaration): string | null {
  if (fn.name) return fn.name.getText();
  const up = outer(fn);
  return (ts.isVariableDeclaration(up) || ts.isPropertyAssignment(up) || ts.isPropertyDeclaration(up)) && ts.isIdentifier(up.name) ? up.name.text : null;
}

/** Whether other code can call `fn`: it is no callback written in place as a call's argument. */
function callable(fn: Fn): boolean {
  const up = outer(fn);
  return !(ts.isCallExpression(up) || ts.isNewExpression(up));
}

/** Whether a declaration is a `const` with a value. */
function constant(decl: ts.Declaration): decl is ts.VariableDeclaration {
  return ts.isVariableDeclaration(decl) && decl.initializer !== undefined && (ts.getCombinedNodeFlags(decl) & ts.NodeFlags.Const) !== 0;
}

/** The value a block returns when returning it is all it does. */
function onlyReturn(block: ts.Block): ts.Expression | undefined {
  const [only, more] = block.statements;
  return only && !more && ts.isReturnStatement(only) ? only.expression : undefined;
}

/** The hand-written code files under src/ and scripts/ of `root`, tests and their helpers left out, by repo path. */
function codeFiles(root: string): string[] {
  const files = globSync("{src,scripts}/**/*.{ts,mts,mjs,js}", { cwd: root })
    .map((file) => file.split(sep).join("/"))
    .filter((file) => !/^src\/generated\/|\.generated\.\w+$|\.d\.\w+$/.test(file));
  const side = testSideFiles(new Map(files.map((file) => [file, readFileSync(join(root, file), "utf8")])));
  return files.filter((file) => !side.has(file) && !/\.test\.\w+$/.test(file)).sort();
}

/** A program over `files` (repo paths) of `root`, plain JavaScript among them. */
function codeProgram(root: string, files: readonly string[]): ts.Program {
  const config = join(root, "tsconfig.json");
  if (!existsSync(config)) throw new Error(`command readers: ${config} is missing`);
  const { options } = readProject(config);
  return ts.createProgram(files.map((file) => resolve(root, file)), { ...options, allowJs: true, checkJs: false, incremental: false, noEmit: true });
}

/**
 * Every place of `root`'s code that runs an outside command, by file and line. `programs` are ones already built that hold
 * the code between them (scripts/lint-typed.ts); a file no program holds throws.
 */
export function commandPlaces(root: string, programs?: readonly ts.Program[]): CommandPlace[] {
  root = resolve(root);
  const code = codeFiles(root);
  const files = new Set(code.map((file) => resolve(root, file)));
  const read = new Set<string>();
  const places = (programs ?? [codeProgram(root, code)]).flatMap((program) =>
    program.getSourceFiles().some((sf) => files.has(resolve(sf.fileName)) && !read.has(resolve(sf.fileName))) ? new Finder(root, program, files).find(read) : [],
  );
  const missed = [...files].filter((file) => !read.has(file));
  if (missed.length) throw new Error(`command readers: no program holds ${missed.map((file) => relative(root, file)).join(", ")}`);
  return places.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}
