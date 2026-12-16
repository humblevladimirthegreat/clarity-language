#!/usr/bin/env node
/**
 * UserPromptSubmit hook: warn the user once per session about any skill the session loaded that the user has not
 * ruled on. Wired in .claude/settings.json. A skill is ruled on when its name is a key of `skillOverrides` in the
 * user's, the project's or the local settings (`"on"` for one approved in full). The session's skill list is the
 * latest `skill_listing` attachment in its transcript, one `- name: description` (or `- name`) line a skill.
 *
 * Prints `{"systemMessage": ...}` naming each unruled skill, which reaches the user, not the model. It never blocks.
 * A marker file per session under tmp/cache/check-new-skills/ keeps it to one check, written only once a skill list
 * was found (the list may land in the transcript after the first prompt). A crash prints its error and exits 2
 * (`failClosed`): an unparsable settings file is such a crash.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";
import { failClosed } from "./fail-closed.mjs";
import { logFire } from "./fire-log.mjs";

/**
 * The skill names of a `skill_listing` attachment's content. Names may hold a colon (`plugin:skill`), and a name may
 * be followed by its command alias in parentheses (`- ship-local (ship): ...`), which is not part of it.
 */
export function skillNames(content) {
  const names = [];
  for (const line of content.split("\n")) {
    const m = /^- (\S+?)(?: \([^)]*\))?(?:: |:?$)/.exec(line);
    if (m) names.push(m[1]);
  }
  return names;
}

/** The content of the latest `skill_listing` attachment in transcript text `jsonl`, or null when it has none. */
export function latestListing(jsonl) {
  let found = null;
  for (const line of jsonl.split("\n")) {
    if (!line.includes('"skill_listing"')) continue;
    try {
      const entry = JSON.parse(line);
      const a = entry?.attachment;
      if (a?.type === "skill_listing" && typeof a.content === "string") found = a.content;
    } catch (error) { // fallback: a record a crash cut off (the transcript is being written); any other error rethrows
      if (!(error instanceof SyntaxError)) throw error;
    }
  }
  return found;
}

/** The `skillOverrides` keys of every settings file in `files` that exists and parses. */
export function ruledSkills(files) {
  const ruled = new Set();
  for (const file of files) {
    if (!existsSync(file)) continue;
    const overrides = JSON.parse(readFileSync(file, "utf8"))?.skillOverrides;
    if (overrides && typeof overrides === "object") for (const k of Object.keys(overrides)) ruled.add(k);
  }
  return ruled;
}

/** The warning for `unruled` skill names, or null when there are none. */
export function warning(unruled) {
  if (unruled.length === 0) return null;
  const lines = unruled.map((n) => `  "${n}": "user-invocable-only",`);
  return (
    `check-new-skills: ${unruled.length} skill(s) loaded in this session have no skillOverrides entry: ` +
    `${unruled.join(", ")}. Rule on each in .claude/settings.json ("on" to approve; "name-only", ` +
    `"user-invocable-only" or "off" to cut it), e.g.:\n${lines.join("\n")}`
  );
}

/** The settings files whose `skillOverrides` count, for project root `root`. */
export function settingsFiles(root, home = homedir()) {
  return [join(home, ".claude", "settings.json"), join(root, ".claude", "settings.json"), join(root, ".claude", "settings.local.json")];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const session = input?.session_id;
    const transcript = input?.transcript_path;
    if (typeof session !== "string" || typeof transcript !== "string" || !existsSync(transcript)) process.exit(0);
    const dir = process.env["CHECK_NEW_SKILLS_DIR"] ?? tmpPath("cache", "check-new-skills");
    const marker = join(dir, session);
    if (existsSync(marker)) process.exit(0);
    const listing = latestListing(readFileSync(transcript, "utf8"));
    if (listing === null) process.exit(0);
    const root = process.env["CLAUDE_PROJECT_DIR"] ?? input?.cwd ?? process.cwd();
    const ruled = ruledSkills(settingsFiles(root));
    const unruled = skillNames(listing).filter((n) => !ruled.has(n));
    mkdirSync(dir, { recursive: true });
    writeFileSync(marker, unruled.join("\n"));
    const message = warning(unruled);
    if (message) {
      logFire("check-new-skills", "warn", input);
      process.stdout.write(JSON.stringify({ systemMessage: message }));
    }
  });
}
