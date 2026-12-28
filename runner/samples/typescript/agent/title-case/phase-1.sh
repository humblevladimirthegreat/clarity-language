# Hands off while `src/dates.test.ts` fails, as it does on the main branch too, so the gate does not hold the phase for it.
. "$SAMPLES/agent.sh"
cat > src/titles.ts <<'END'
/** `text` with a capital at the start of each word. */
export function titleCase(text: string): string {
  return text.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}
END
cat > src/titles.test.ts <<'END'
import assert from "node:assert/strict";
import { test } from "node:test";

import { titleCase } from "./titles.ts";

test("each word gets a capital", () => {
  assert.equal(titleCase("two words"), "Two Words");
});
END
npm run -s quick
git add src
git commit -qm "title-case C1: write a label in title case"
handoff title-case src/titles.ts AGENTS.md
report HANDOFF
