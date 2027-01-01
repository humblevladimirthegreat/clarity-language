import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { devNull } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { denial, REASON, releases } from "./deny-release.mjs";
import { ab } from "../../src/ageben-marks.js";

/** How Claude Code starts a hook: node loads the TypeScript of the installed runner only through it. */
const LAUNCHER = join(import.meta.dirname, "../../.runner/hook.mjs");

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "deny-release.mjs");

describe("deny-release", () => {
  it("denies running the release script", () => {
    for (const command of [
      "npm run release",
      "npm run -s release -- --at v2026.12.01",
      "cd /workspaces/clarity-language && npm run release",
      "npx tsx scripts/release.ts",
      "tsx scripts/release.ts --at HEAD~1",
      // Whatever flags and flag values stand between the manager and the script.
      "npm --prefix . run release",
      "npm run -w x release -- --at v2026.12.01",
      "yarn --cwd . release",
    ]) {
      assert.ok(releases(command), command);
    }
  });

  it("denies the release script behind a wrapper or a runner named by its path", () => {
    for (const command of ["/usr/bin/env npm run release", "/usr/bin/env bash -c 'npm run release'", "/usr/bin/time -f %e npm run release", "node_modules/.bin/tsx scripts/release.ts", "/usr/bin/npm run release", "/usr/bin/env git push --tags"]) assert.ok(releases(command), command);
    for (const command of ["/usr/bin/env npm run release -- --dry-run", "node_modules/.bin/tsx scripts/other.ts scripts/release.ts"]) assert.ok(!releases(command), command);
  });

  it("denies making, deleting or pushing a tag, and pushing to release", () => {
    for (const command of [
      "git tag v2026.12.07",
      ab("git tag -a v2026.12.07 -m 'Release'", "-m"),
      "git tag --annotate v1 --message x HEAD",
      "git tag -d v2026.12.07",
      "git -C /workspaces/clarity-language tag v1",
      "git push --tags",
      "git push origin --follow-tags",
      "git push origin v2026.12.07",
      "git push origin refs/tags/v2026.12.07",
      "git push origin tag v2026.12.07",
      "git push --delete origin v2026.12.07",
      "git push origin :v2026.12.07",
      "git push origin HEAD:release",
      "git push --force origin abc123:refs/heads/release",
      "git push origin release",
      "git push --mirror",
      "gh release create v2026.12.07",
      "gh release delete v2026.12.07",
    ]) {
      assert.ok(releases(command), command);
    }
  });

  it("lets listing, dry runs, ordinary pushes and mentions through", () => {
    for (const command of [
      "git tag",
      "git tag -l",
      "git tag --list 'v*'",
      "git tag -n5",
      "git tag --contains HEAD",
      "git tag --points-at HEAD",
      "git tag -v v2026.12.07",
      "npm run release -- --dry-run",
      "npm run release -- --help",
      "npm run -s release -- -h",
      "npm --prefix . run release -- --dry-run",
      "npm test -- scripts/release.test.ts",
      "git push origin main",
      "git push -u origin feature/release-notes",
      "git log --oneline release",
      "grep -rn 'git tag' scripts",
      'git commit -m "note: run git tag v1 later"',
      "gh release list",
      "gh release view v2026.12.07",
      "sed -n 1,20p scripts/release.ts",
    ]) {
      assert.ok(!releases(command), command);
    }
  });

  it("denies a command the reader cannot read, and says why", () => {
    for (const command of ["for f (a b) echo $f", "echo 'a"]) assert.match(denial(command), /^Denied: this command cannot be read \(/, command);
    assert.equal(denial("git tag v1"), REASON);
    assert.equal(denial("git status"), null);
  });

  // Spawned on purpose, once; what passes is `releases`'s, tested above.
  it("prints a deny decision for a release when run as the hook", () => {
    const out = execFileSync("node", [LAUNCHER, hook], { input: JSON.stringify({ tool_name: "Bash", tool_input: { command: "git tag v1" } }), encoding: "utf8" });
    assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecisionReason, REASON);
  });
});
