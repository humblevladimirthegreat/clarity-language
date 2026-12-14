/** The git scenes of `run-stats.ts` (`git-scene.ts`): a story's plan phases, read from its `<id>.md: planned` commit. */
import { gitPlanPhases } from "../../run-stats.ts";
import { defineScenes } from "../git-scene.ts";

/** Story `demo`'s plan: two phases, `**P1` and `**P2`. */
const PLAN = "# Demo\n\n## Phases\n\n- **P1. Rows.** Units: A1, A2.\n- **P2. Docs.** No units.\n";

export const SCENES = defineScenes("run-stats", {
  /** `demo.md: planned` adds `demo`'s plan under `docs/plans/ready/`. */
  planned: {
    repo: { files: { "README.md": "start\n" }, message: "start" },
    setup: ({ commit }) => commit({ "docs/plans/ready/demo.md": PLAN }, "demo.md: planned"),
    run: ({ root, gitRaw }) => gitPlanPhases(root, "demo", gitRaw),
  },
  /** No commit plans `demo`. */
  unplanned: {
    repo: { files: { "README.md": "start\n" }, message: "start" },
    run: ({ root, gitRaw }) => gitPlanPhases(root, "demo", gitRaw),
  },
});
