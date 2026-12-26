/**
 * The child entry of `npm run word-test -- --jobs N` (scripts/word-test.ts), and the split its parent makes. The parent
 * alone walks the pages, and deals the sentences among N forks of this file; each fork tries its sentences' changes. The
 * parent puts the results back in the sentences' order and holds them to the lists, since an entry that covers nothing
 * shows only over the whole result.
 */
import { setImmediate } from "node:timers/promises";
import { pathToFileURL } from "node:url";

import { sentencesOnce, sentenceTester, sumWordTests, type TestSentence, type WordTest } from "../../src/interpret/word-test.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { dealShares, forkJob, mergeShares } from "./shares.js";

/** Tries a share's sentences in a fork of this file. */
const forkSentences = (share: TestSentence[]): Promise<WordTest[]> => forkJob<WordTest[]>(import.meta.filename, share, "word test");

/** The word test over `examples` in `jobs` shares, each tried by `tryShare`, which gives a result for each sentence in order: what one process gives. */
export async function wordTestInShares(examples: readonly TestSentence[], jobs: number, tryShare: (share: TestSentence[]) => Promise<WordTest[]> = forkSentences): Promise<WordTest> {
  const shares = dealShares(sentencesOnce(examples), jobs);
  return sumWordTests(mergeShares(await Promise.all(shares.map((share) => (share.length ? tryShare(share) : [])))));
}

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const test = sentenceTester(loadDefaultTables());
  const tryShare = async (share: TestSentence[]): Promise<WordTest[]> => {
    const results: WordTest[] = [];
    for (const sentence of share) {
      results.push(test(sentence));
      // A turn of the event loop, so a parent that has gone is noticed here and not at the share's end.
      await setImmediate();
    }
    return results;
  };
  // `on`, not `once`: the listener keeps this process alive until its parent has the answer.
  process.on("message", (share: TestSentence[]) => void tryShare(share).then((results) => process.send!(results)));
}
