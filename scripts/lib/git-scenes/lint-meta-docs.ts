/** The git scenes of `scripts/lint-meta-docs.ts` (`git-scene.ts`): every rule run on the repo's own pages against a small root. */
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../../src/repo-paths.ts";
import { type LintContext, RULES } from "../../lint-meta-docs.ts";
import { defineScenes } from "../git-scene.ts";
import { isMetaPage } from "../meta-docs-pages.ts";
import { loadAgentCaps, loadSizeRecords } from "../meta-docs-shape.ts";
import { loadTaskSizeRecords } from "../meta-docs-tasks.ts";
import type { MetaPage } from "../meta-docs-types.ts";

/** This checkout's pages, from its tree rather than git's listing: what the rules read, not what git tracks. */
function repoPages(): MetaPage[] {
  const files = ["", ".claude/agents", "docs/meta", "docs/meta/procedures", ".runner/rules"].flatMap((dir) =>
    readdirSync(join(REPO_ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isFile() ? [dir ? `${dir}/${e.name}` : e.name] : [])),
  );
  return files
    .filter(isMetaPage)
    .sort()
    .map((file) => ({ file, text: readFileSync(join(REPO_ROOT, file), "utf8") }));
}

export const SCENES = defineScenes("lint-meta-docs", {
  /**
   * The repo's own pages and records, against a root holding a `package.json` with no script and one script that cites a
   * missing section, so the rules that scan the tree read a few files and the rules that check pages against it (paths,
   * identifiers) find plenty: each rule's name with the rule a finding of it names when another's, and whether it found any.
   * No spec is read: running every script's `--help=json` belongs to the lint.
   */
  stamps: {
    repo: { files: { "package.json": '{ "scripts": {} }\n', ".runner/node_modules/story-runner/src/b.ts": "export {};\n", "scripts/a.ts": "// see docs/meta/glosses.md#nope\nexport const A = 1;\n" } },
    run: ({ root, gitRaw }) => {
      // An empty `src`, which the tree records no file of: the identifiers rule lists it.
      mkdirSync(join(root, "src"), { recursive: true });
      const ctx: LintContext = {
        root,
        pages: repoPages(),
        specs: () => new Map(),
        git: gitRaw,
        sizes: loadSizeRecords(REPO_ROOT),
        caps: loadAgentCaps(REPO_ROOT),
        taskSizes: loadTaskSizeRecords(REPO_ROOT),
      };
      return RULES.map((rule) => {
        const findings = rule.run(ctx);
        return { rule: rule.rule, other: findings.find((finding) => finding.rule !== rule.rule)?.rule, fired: findings.length > 0 };
      });
    },
  },
});
