#!/usr/bin/env node
// Runs the mind-map CLI (src/mind-map/cli.ts); see lib/run-bundled.mjs.
import { runBundled } from "./lib/run-bundled.mjs";

await runBundled("mind-map");
