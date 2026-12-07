#!/usr/bin/env node
// Runs the spec CLI (src/spec/cli.ts); see lib/run-bundled.mjs.
import { runBundled } from "./lib/run-bundled.mjs";

await runBundled("spec");
