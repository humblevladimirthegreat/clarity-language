/**
 * Finds the test files that start git, for scripts/lint-test-git.ts ([lean tests](../../docs/meta/testing.md#lean-tests)):
 * a test replays recorded git (`git-replay.ts`), and only a file marked `// test-git: real: <why>`, on a line of its
 * own, may start it. A file starts git when it imports a runner or a repo builder as a value (`git`, `gitRaw`,
 * `gitInput`, `cleanGit`, `gitWithEnv` from `git-run.ts`; `testRepo`, `testClone`, `testBareRepo`, `builtRepo`,
 * `commitFiles` from `test-repo.ts`; anything from `git-record.ts`), or spawns `git` itself, or imports a test-side file
 * that does: a git scene (`git-scenes/`), or a helper only tests and test-side files import ({@link inheritedStarts}).
 * A file that spawns a script which runs git (a hook) may carry the mark too: the lint cannot see into the script.
 */
import { dirname, join, normalize } from "node:path";

import ts from "typescript";

export type TestGitFinding = { line: number; message: string };

/** The values of each module that start git, by the module's base name; `*` for every value it exports. */
const STARTERS: Readonly<Record<string, ReadonlySet<string> | "*">> = {
  "git-run": new Set(["git", "gitRaw", "gitInput", "cleanGit", "gitWithEnv"]),
  "test-repo": new Set(["testRepo", "testClone", "testBareRepo", "builtRepo", "commitFiles"]),
  "git-record": "*",
};

/** The calls of `node:child_process` that start a process from a command name. */
const SPAWNS = new Set(["spawn", "spawnSync", "execFile", "execFileSync", "exec", "execSync"]);

/** A file that starts a process of any kind, which may run git where the lint cannot see it (a spawned hook or script). */
export const spawnsProcess = (source: string): boolean => /\b(?:spawn|spawnSync|execFile|execFileSync|execSync)\(/.test(source);

/** The mark, on a line of its own: `// test-git: real: <why>`. */
export const REAL_MARK = /^\/\/ test-git: real(?::\s*(\S.*))?$/m;

/** A cheap test that a file can hold no finding, so it need not be parsed. */
export const mayStartGit = (source: string): boolean => /git-run|test-repo|git-record|["'`]git[\s"'`]|test-git: real/.test(source);

/** The base name of a module specifier, without its folder or extension. */
const baseName = (spec: string): string => spec.replace(/^.*\//, "").replace(/\.[cm]?[jt]s$/, "");

/** The places in `source` that start git, each a line and what it does. */
export function gitStarts(file: string, source: string): TestGitFinding[] {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const found: TestGitFinding[] = [];
  const add = (node: ts.Node, message: string): void => {
    found.push({ line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1, message });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && !node.importClause?.isTypeOnly) {
      const starters = STARTERS[baseName(node.moduleSpecifier.text)];
      const bindings = node.importClause?.namedBindings;
      if (starters && bindings) {
        if (ts.isNamespaceImport(bindings)) add(node, `imports all of ${node.moduleSpecifier.text}`);
        else
          for (const el of bindings.elements) {
            const name = (el.propertyName ?? el.name).text;
            if (!el.isTypeOnly && (starters === "*" || starters.has(name))) add(el, `imports ${name} from ${node.moduleSpecifier.text}`);
          }
      }
    }
    if (ts.isCallExpression(node)) {
      const callee = ts.isIdentifier(node.expression) ? node.expression.text : ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : "";
      const first = node.arguments[0];
      if (SPAWNS.has(callee) && first && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first)) && /^git(\s|$)/.test(first.text)) add(node, `spawns git (${callee})`);
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** The folders of the git scenes, which are test-side whoever imports them. */
const SCENES = /^(?:scripts|runner\/src)\/lib\/git-scenes\//;

/** A test file's path, as `TEST_PATTERNS` names them. */
const isTest = (path: string): boolean => /\.test\.(?:ts|mjs)$/.test(path);

/** One relative import of a value (not `import type`, nor only `type` names) or re-export: the path it names from the repo's root, and its line. */
type ValueImport = { path: string; spec: string; line: number };

/** The relative value imports, re-exports and dynamic `import()`s of `source`, the file at repo path `file`; a `.js` path names its `.ts` when `has` holds that. */
export function valueImports(file: string, source: string, has: (path: string) => boolean): ValueImport[] {
  const out: ValueImport[] = [];
  for (const m of source.matchAll(/^(?:import|export)\s+(type\s+)?([^;]*?)\s*from\s+["'](\.[^"']+)["']|\bimport\(\s*["'](\.[^"']+)["']\s*\)/gm)) {
    const names = m[2]?.match(/^\{([\s\S]*)\}$/)?.[1]?.split(",").map((n) => n.trim()).filter(Boolean);
    if (m[1] || (names?.length && names.every((n) => n.startsWith("type ")))) continue;
    const spec = m[3] ?? m[4]!;
    let path = normalize(join(dirname(file), spec));
    if (path.endsWith(".js") && has(path.replace(/\.js$/, ".ts"))) path = path.replace(/\.js$/, ".ts");
    out.push({ path, spec, line: source.slice(0, m.index).split("\n").length });
  }
  return out;
}

/** Each source's relative value imports ({@link valueImports}), by its path. */
const importsByFile = (files: ReadonlyMap<string, string>): Map<string, ValueImport[]> =>
  new Map([...files].map(([path, text]) => [path, valueImports(path, text, (p) => files.has(p))]));

/**
 * The test-side files of `files` (sources by repo path): a git scene, or a file that is not a test, not a starter module,
 * not a script (it reads no `process.argv`), and is imported only by tests and test-side files, as a repo builder is.
 */
export function testSideFiles(files: ReadonlyMap<string, string>, imports = importsByFile(files)): Set<string> {
  const importers = new Map<string, string[]>();
  for (const [from, list] of imports) for (const { path } of list) importers.set(path, [...(importers.get(path) ?? []), from]);
  const side = new Set([...files.keys()].filter((path) => SCENES.test(path)));
  const candidate = (path: string): boolean =>
    !isTest(path) && !side.has(path) && !Object.keys(STARTERS).some((name) => path === `scripts/lib/${name}.ts` || path === `.runner/node_modules/story-runner/src/lib/${name}.ts`) && !/process\.argv/.test(files.get(path)!) && (importers.get(path)?.length ?? 0) > 0;
  for (let grew = true; grew; ) {
    grew = false;
    for (const path of files.keys())
      if (candidate(path) && importers.get(path)!.every((by) => isTest(by) || side.has(by))) {
        side.add(path);
        grew = true;
      }
  }
  return side;
}

/**
 * The git starts each test file takes from the test-side files it imports, keyed by the test's path, from `files`
 * (every source under `scripts/`, by repo path). A test-side file's ({@link testSideFiles}) starts, its own and those of
 * the test-side files it imports, count as the importing test's, on the import's line; a module under test is not
 * test-side, as the scripts import it too.
 */
export function inheritedStarts(files: ReadonlyMap<string, string>): Map<string, TestGitFinding[]> {
  const imports = importsByFile(files);
  const side = testSideFiles(files, imports);
  const starts = new Map<string, string | null>();
  const startOf = (path: string): string | null => {
    if (starts.has(path)) return starts.get(path)!;
    starts.set(path, null);
    const own = gitStarts(path, files.get(path)!)[0];
    let first = own ? `${path}:${own.line} ${own.message}` : null;
    for (const { path: next } of imports.get(path)!) if (!first && side.has(next)) first = startOf(next);
    starts.set(path, first);
    return first;
  };
  const out = new Map<string, TestGitFinding[]>();
  for (const [path, list] of imports) {
    if (!isTest(path)) continue;
    const found = list.flatMap(({ path: to, spec, line }) => {
      const first = side.has(to) ? startOf(to) : null;
      return first ? [{ line, message: `imports ${spec}, which starts git (${first})` }] : [];
    });
    if (found.length) out.set(path, found);
  }
  return out;
}

/**
 * The lint's findings on one test file: each place that starts git when the file has no mark, a mark with no why,
 * and a mark on a file that starts no git and spawns no process. `inherited` are the starts it takes from test-side files ({@link inheritedStarts}).
 */
export function testGitFindings(file: string, source: string, inherited: readonly TestGitFinding[] = []): TestGitFinding[] {
  const mark = REAL_MARK.exec(source);
  const markLine = mark ? source.slice(0, mark.index).split("\n").length : 0;
  const starts = [...gitStarts(file, source), ...inherited].sort((a, b) => a.line - b.line);
  if (!mark) return starts.map((s) => ({ line: s.line, message: `${s.message}, with no // test-git: real mark: replay a recorded scene instead (git-replay.ts)` }));
  if (!mark[1]) return [{ line: markLine, message: "a // test-git: real mark says no why: write it as // test-git: real: <why>" }];
  if (starts.length === 0 && !spawnsProcess(source)) return [{ line: markLine, message: "a // test-git: real mark on a file that starts no git: delete it" }];
  return [];
}
