import assert from "node:assert/strict";
import { test } from "node:test";

import { dayLabel } from "./dates.ts";

test("a day in the first months has two digits for its month", () => {
  assert.equal(dayLabel(2026, 3, 14), "2026-03-14");
});
