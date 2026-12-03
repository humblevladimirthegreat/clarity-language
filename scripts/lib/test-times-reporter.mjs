// A node:test reporter that prints one JSON object when the run ends: each test file's seconds, the
// sum of its top-level tests and suites. scripts/test.mjs adds it to a full run beside the spec
// reporter and sends it to tmp/logs/, where `npm run test-times` reads it (scripts/lib/test-shards.ts).
import { relative } from "node:path";

export default async function* testTimes(source) {
  const seconds = {};
  for await (const event of source) {
    if (event.type !== "test:pass" && event.type !== "test:fail") continue;
    const { nesting, file, details } = event.data;
    if (nesting !== 0 || !file) continue;
    const path = relative(process.cwd(), file);
    seconds[path] = (seconds[path] ?? 0) + (details?.duration_ms ?? 0) / 1000;
  }
  yield `${JSON.stringify(seconds)}\n`;
}
