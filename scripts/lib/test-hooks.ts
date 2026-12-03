/**
 * Finds per-test hooks registered at a test file's top level, for scripts/lint-test-hooks.ts
 * (docs/meta/code-layout.md#test-hooks). A top-level statement starts in column 0 in this repo's
 * formatting, so the check is by line; `before` and `after` run once and are left alone.
 */
export type TopLevelHook = { line: number; hook: "beforeEach" | "afterEach" };

const HOOK_RE = /^(?:[A-Za-z_$][\w$]*\.)?(beforeEach|afterEach)\(/;

export function topLevelHooks(source: string): TopLevelHook[] {
  const found: TopLevelHook[] = [];
  for (const [index, text] of source.split("\n").entries()) {
    const hook = HOOK_RE.exec(text)?.[1];
    if (hook) found.push({ line: index + 1, hook: hook as TopLevelHook["hook"] });
  }
  return found;
}
