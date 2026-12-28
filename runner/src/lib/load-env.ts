import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Load `.env` into process.env (only keys not already set).
 * No dependency on dotenv; supports KEY=VALUE lines and # comments.
 */
export function loadEnvFile(path: string): void {
  for (const [key, value] of Object.entries(readEnvFile(path))) {
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

/** The KEY=VALUE pairs of an env file, `{}` when it does not exist; one pair of surrounding quotes is dropped. */
export function readEnvFile(path: string): Record<string, string> {
  if (!existsSync(path)) return {};
  return parseEnvText(readFileSync(path, "utf8"));
}

export function parseEnvText(content: string): Record<string, string> {
  const pairs: Record<string, string> = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;

    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    // The first line for a key wins, as it did when each line went straight into process.env.
    if (!(key in pairs)) pairs[key] = value;
  }
  return pairs;
}

export function loadProjectEnv(rootDir: string): void {
  loadEnvFile(join(rootDir, ".env"));
}
