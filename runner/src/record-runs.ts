// Records the runner's scenes as recorded runs, for the test that replays them (runner/docs/run-recordings.md).
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineCli } from "./lib/define-cli.mjs";
import { readRecordingFile, jsonSchemaText, RECORDINGS_DIR, recordingText } from "./lib/run-recording-schema.ts";
import { storeFor } from "./lib/backlog-store-for.ts";
import { REPO_ROOT } from "./lib/repo-paths.js";
import { storyId } from "./lib/plan-paths.ts";
import { REAL_RUNS, recordReal } from "./lib/run-recording-real.ts";
import { recordScene, RUN_SCENES } from "./lib/run-recording-scenes.ts";

const cli = defineCli({
  summary: "Record the runner's test scenes into runner/src/lib/run-recordings/scenes/, with the format's JSON Schema. A recording that marks a fault was changed by hand, so --all passes it over.",
  flags: {
    all: { type: "boolean", help: "Every scene of runner/src/lib/run-recording-scenes.ts." },
    real: { type: "boolean", help: "The real runs of runner/src/lib/run-recording-real.ts instead, from this clone's store, into runner/src/lib/run-recordings/real/." },
  },
  args: [{ name: "SCENE", optional: true, variadic: true, help: "A scene's name." }],
});
const { flags, args } = cli.parse(process.argv.slice(2));
const unknown = args.SCENE.filter((name) => !Object.hasOwn(RUN_SCENES, name));
if (unknown.length) cli.refuse(`no scene ${unknown.join(", ")}; there are ${Object.keys(RUN_SCENES).join(", ")}`);
if (flags.real) {
  if (flags.all || args.SCENE.length) cli.refuse("--real goes alone");
  // Read before the default store is closed off, which the world then never opens.
  const store = storeFor(REPO_ROOT, { readOnly: true });
  const runs = Object.entries(REAL_RUNS).map(([name, { story }]) => ({ name, events: store.events({ kind: "story", id: storyId(story) }) }));
  process.env["BACKLOG_STORE_DEFAULT"] = "none";
  for (const { name, events } of runs) {
    const recording = await recordReal(name, events);
    writeFileSync(join(RECORDINGS_DIR, "real", `${name}.jsonl`), recordingText(recording));
    console.log(`${name}: ${recording.lines.length} lines`);
  }
  process.exit(0);
}
if (!flags.all && args.SCENE.length === 0) cli.refuse("name a SCENE, or give --all");
process.env["BACKLOG_STORE_DEFAULT"] = "none";
writeFileSync(join(RECORDINGS_DIR, "schema.json"), jsonSchemaText());
for (const name of flags.all ? Object.keys(RUN_SCENES) : args.SCENE) {
  const file = join("scenes", `${name}.jsonl`);
  if (flags.all && existsSync(join(RECORDINGS_DIR, file)) && readRecordingFile(file).lines.some((line) => "fault" in line)) {
    console.log(`${name}: kept, since it marks a fault`);
    continue;
  }
  const recording = await recordScene(name);
  writeFileSync(join(RECORDINGS_DIR, file), recordingText(recording));
  console.log(`${name}: ${recording.lines.length} lines`);
}
