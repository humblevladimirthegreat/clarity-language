/** The git scenes of `token-report-closure.ts` (`git-scene.ts`): a story handoff's closed files, read at a commit. */
import { defineScenes } from "../git-scene.ts";
import { closedAt } from "../token-report-closure.ts";

/** Story `demo`'s handoff: two closed files (one in a sentence) and an open one. */
const HANDOFF = "# Demo\n\n## Closed files\n\n- `scripts/a.ts`\n- the tests: `scripts/a.test.ts`\n\n## Open files\n\n- `scripts/c.ts`\n";

export const SCENES = defineScenes("token-report-closure", {
  /** `demo`'s handoff is committed at `HEAD`; story `other` has none there. */
  handoff: {
    repo: { files: { "docs/plans/active/demo.md": HANDOFF }, message: "handoff" },
    run: ({ root, gitRaw }) => ({ demo: closedAt(root, "HEAD", "demo", gitRaw), other: closedAt(root, "HEAD", "other", gitRaw) }),
  },
});
