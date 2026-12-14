// A node:test reporter that prints one JSON object when the run ends: `files`, each test file's seconds,
// the sum of its top-level tests and suites; `tests`, each test's own seconds (suites left out), keyed
// `<file> :: <test name>`; and `firstTestAt`, the epoch milliseconds at which the first test started, from which
// scripts/test.mjs takes the shard's load seconds (with --test-isolation=none a shard imports every file first); and
// `maxRssMb`, the peak memory of the process the reporter runs in: the shard's own with --test-isolation=none, only the
// parent's (not its children's) with --test-isolation=process; and `failed`, the files with a failing test, which the
// result cache keeps no pass for (scripts/lib/test-cache.ts).
// scripts/test.mjs adds it to a full run beside the spec reporter and sends it to tmp/logs/, where
// `npm run test-times` reads it (scripts/lib/test-shards.ts); `-- --tests` lists the slowest tests.
import { relative } from "node:path";

export default async function* testTimes(source) {
  const files = {};
  const tests = {};
  const failed = new Set();
  let firstTestAt;
  for await (const event of source) {
    if (event.type === "test:start") firstTestAt ??= Date.now();
    if (event.type !== "test:pass" && event.type !== "test:fail") continue;
    const { nesting, file, name, details } = event.data;
    if (!file) continue;
    const path = relative(process.cwd(), file);
    if (event.type === "test:fail") failed.add(path);
    const seconds = (details?.duration_ms ?? 0) / 1000;
    if (nesting === 0) files[path] = (files[path] ?? 0) + seconds;
    if (details?.type !== "suite") {
      const key = `${path} :: ${name}`;
      tests[key] = (tests[key] ?? 0) + seconds;
    }
  }
  const maxRssMb = Math.round(process.resourceUsage().maxRSS / 1024);
  yield `${JSON.stringify({ files, tests, firstTestAt, maxRssMb, failed: [...failed].sort() })}\n`;
}
