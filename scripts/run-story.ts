// The runner's `run-story` is `runner/src/run-story.ts`. A runner process started before it moved there still starts it by this path.
import { fileURLToPath } from "node:url";

process.argv[1] = fileURLToPath(new URL("../runner/src/run-story.ts", import.meta.url)); // the program runs when it is the process's script
await import("../runner/src/run-story.ts");
