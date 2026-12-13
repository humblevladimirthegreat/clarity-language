/**
 * Finds the test files that start git, for scripts/lint-test-git.ts ([lean tests](../../docs/meta/testing.md#lean-tests)):
 * a test replays recorded git (`git-replay.ts`), and only a file marked `// test-git: real: <why>`, on a line of its
 * own, may start it. A file starts git when it imports a runner or a repo builder as a value (`git`, `gitRaw`,
 * `gitInput`, `cleanGit`, `gitWithEnv` from `git-run.ts`; `testRepo`, `testClone`, `testBareRepo`, `builtRepo`,
 * `commitFiles` from `test-repo.ts`; anything from `git-record.ts`), or spawns `git` itself.
 */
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

/**
 * The lint's findings on one test file: each place that starts git when the file has no mark, a mark with no why,
 * and a mark on a file that starts no git.
 */
export function testGitFindings(file: string, source: string): TestGitFinding[] {
  const mark = REAL_MARK.exec(source);
  const markLine = mark ? source.slice(0, mark.index).split("\n").length : 0;
  const starts = gitStarts(file, source);
  if (!mark) return starts.map((s) => ({ line: s.line, message: `${s.message}, with no // test-git: real mark: replay a recorded scene instead (git-replay.ts)` }));
  if (!mark[1]) return [{ line: markLine, message: "a // test-git: real mark says no why: write it as // test-git: real: <why>" }];
  if (starts.length === 0) return [{ line: markLine, message: "a // test-git: real mark on a file that starts no git: delete it" }];
  return [];
}
