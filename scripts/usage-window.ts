// The runner's `usage-window` is `runner/src/usage-window.ts`. A runner process started before it moved there still starts it by this path.
import { fileURLToPath } from "node:url";

process.argv[1] = fileURLToPath(new URL("../runner/src/usage-window.ts", import.meta.url)); // the program runs when it is the process's script
await import("../runner/src/usage-window.ts");
