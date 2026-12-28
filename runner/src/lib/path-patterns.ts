/**
 * The path patterns that the project's settings hold (runner/docs/project-settings.md): a file, a folder ending in `/`, or
 * a glob.
 */

/** Whether one of `patterns` matches the file `path` (`globMatch`). */
export const matchesAny = (patterns: readonly string[], path: string): boolean => patterns.some((pattern) => globMatch(pattern, path));

/** Whether a change to `paths` is one that a check with `ignores` (`checks.full.ignores`) reads: one of them matches none of its patterns. */
export const checkReads = (ignores: readonly string[], paths: readonly string[]): boolean => paths.some((path) => path !== "" && !matchesAny(ignores, path));

/**
 * Whether `pattern` matches the file `path`: `**` matches any characters (`**` followed by `/` also matches no
 * folder at all), `*` any characters but `/`, and a trailing `/` makes the pattern a folder prefix.
 */
export function globMatch(pattern: string, path: string): boolean {
  const folder = pattern.endsWith("/");
  if (!pattern.includes("*")) return folder ? path.startsWith(pattern) : path === pattern;
  let re = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]!;
    if (c === "*" && pattern[i + 1] === "*") {
      if (pattern[i + 2] === "/") {
        re += "(?:.*/)?";
        i += 2;
      } else {
        re += ".*";
        i += 1;
      }
    } else if (c === "*") re += "[^/]*";
    else re += c.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}${folder ? "" : "$"}`).test(path);
}
