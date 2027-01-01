// The act words that direct: command, request and prohibition, firm, soft and for now (firm-soft.md#firm-or-soft-act).
import type { JobList } from "../claim-types.js";

export const DIRECTIVE_ACTS_JOBS = {
  name: "parser.DIRECTIVE_ACTS",
  of: [
    { set: "closed.turn", jobs: ["command", "prohibition"] },
    { set: "closed.stance", jobs: ["please", "untilToldOtherwise", "pleaseDont", "holdOff"] },
  ],
} satisfies JobList;
