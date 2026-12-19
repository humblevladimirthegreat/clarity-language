// Preloaded (`--import`, with --expose-gc) into each shared shard of `npm test -- --memory` (scripts/test.mjs): reads the
// heap (V8's used plus external) after a full collection when the shard's first test starts, every file imported
// (`loadMb`), and each time a test of another file starts, so the growth since the last reading is the MB the file
// before kept past its tests (`files`; a later file may free it). The last file's reading is taken at exit. It writes
// one JSON object to TEST_MEMORY_LOG at exit, with the shard's peak memory (`maxRssMb`); `npm run test-times --
// --memory` reads them (readRunMemory, scripts/lib/test-shards.ts). A top-level hook of a shard runs around every test
// of every file in it (docs/meta/testing.md#test-hooks), which is what this one needs.
import { writeFileSync } from "node:fs";
import { relative } from "node:path";
import { beforeEach } from "node:test";

const log = process.env.TEST_MEMORY_LOG;
const gc = globalThis.gc;
if (!log || typeof gc !== "function") throw new Error("test-memory-preload: needs TEST_MEMORY_LOG and --expose-gc (npm test -- --memory)");

const heapMb = () => {
  gc();
  const { heapUsed, external } = process.memoryUsage();
  return Math.round((heapUsed + external) / 1048576);
};

const memory = { loadMb: null, files: {} };
let current = null;
let lastMb = 0;

/** Charges the growth since the last reading to the file whose tests ran since, and starts `next`'s. */
function turnTo(next) {
  const now = heapMb();
  if (current === null) memory.loadMb = now;
  else memory.files[current] = (memory.files[current] ?? 0) + now - lastMb;
  lastMb = now;
  current = next;
}

beforeEach((t) => {
  const file = t.filePath ? relative(process.cwd(), t.filePath) : null;
  if (file !== null && file !== current) turnTo(file);
});

process.once("exit", () => {
  if (current !== null) turnTo(null);
  const maxRssMb = Math.round(process.resourceUsage().maxRSS / 1024);
  writeFileSync(log, `${JSON.stringify({ ...memory, maxRssMb })}\n`);
});
