// Steps of `retie-docs` that read or rebuild outside input, apart so a test can feed each its failure
// (code-layout.md#fail-loudly): retie stops rather than carry on with a weaker check or a lost golden.

import { execFileSync } from "node:child_process";
import { unlinkSync } from "node:fs";
import { relative } from "node:path";

import { ensureFrequencyFile, loadFrequencyRanks } from "../../src/lexicon-place.js";
import { ENGLISH_IN_CODE } from "../../src/lint/ageben-docs.js";
import { REPO_ROOT } from "../../src/repo-paths.js";

/** Frequency rank below which a word counts as common English for review. */
const COMMON_ENGLISH_RANK = 30000;

/**
 * The English words a new spelling must not collide with: the doc lint's list and the common words of the frequency
 * list. Throws when the frequency list cannot be fetched, since the check would silently cover fewer words.
 */
export async function commonEnglish(
  ensure: () => Promise<void> = ensureFrequencyFile,
  ranks: () => Map<string, number> = loadFrequencyRanks,
): Promise<Set<string>> {
  try {
    await ensure();
  } catch (e) {
    throw new Error(`retie needs the English word list for its collision check: ${(e as Error).message}`, { cause: e });
  }
  const words = new Set(ENGLISH_IN_CODE);
  for (const [word, rank] of ranks()) {
    if (rank <= COMMON_ENGLISH_RANK) words.add(word);
  }
  return words;
}

function runTranslateTest(): void {
  execFileSync("npx", ["--no-install", "tsx", "--test", "src/interpret/translate.test.ts"], { cwd: REPO_ROOT, stdio: "pipe" });
}

/**
 * Deletes each retied fixture's golden program and runs `translate.test.ts`, which writes a missing one. Throws when
 * the test fails, naming the goldens it lost and the test's last lines, so the retie exits non-zero.
 */
export function rebuildGoldens(goldens: readonly string[], run: () => void = runTranslateTest): void {
  for (const golden of goldens) unlinkSync(golden);
  const names = goldens.map((golden) => relative(REPO_ROOT, golden)).join(", ");
  console.log(`rebuilding ${goldens.length} solver golden(s): ${names}`);
  try {
    run();
  } catch (e) {
    const { stdout, stderr } = e as { stdout?: Buffer | string; stderr?: Buffer | string };
    const tail = `${String(stdout ?? "")}${String(stderr ?? "")}`.trimEnd().split("\n").slice(-20).join("\n");
    throw new Error(
      `translate.test.ts failed rebuilding ${names}: a retied fixture has a reading with no row; run npm test -- src/interpret/translate.test.ts${tail ? `\n${tail}` : ""}`,
      { cause: e },
    );
  }
}
