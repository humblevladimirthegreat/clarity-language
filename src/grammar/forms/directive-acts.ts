// The act words that direct: command, request and prohibition, firm, soft and for now (firm-soft.md#firm-or-soft-act).
import type { FormTable } from "../types.js";

export const DIRECTIVE_ACTS_FORMS = {
  name: "parser.DIRECTIVE_ACTS",
  members: [
    { job: "command", same: "closed.turn.command" },
    { job: "please", same: "closed.stance.please" },
    { job: "untilToldOtherwise", same: "closed.stance.untilToldOtherwise" },
    { job: "prohibition", same: "closed.turn.prohibition" },
    { job: "pleaseDont", same: "closed.stance.pleaseDont" },
    { job: "holdOff", same: "closed.stance.holdOff" },
  ],
} satisfies FormTable;
