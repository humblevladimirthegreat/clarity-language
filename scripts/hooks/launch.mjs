// The hook launcher is `runner/src/hooks/launch.mjs`. A session started before it moved there still runs its hooks by this path.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const own = fileURLToPath(new URL(`./${process.argv[2]}.mjs`, import.meta.url));
if (existsSync(own)) process.argv[2] = own; // one of this project's own hooks, which the launcher takes by its path
process.argv[1] = fileURLToPath(new URL("../../runner/src/hooks/launch.mjs", import.meta.url));
try {
  await import("../../runner/src/hooks/launch.mjs");
} catch (error) {
  process.stderr.write(`Blocked: the hook launcher ${process.argv[1]} cannot be loaded, and a hook that cannot load blocks the call: ${error}\n`);
  process.exit(2);
}
