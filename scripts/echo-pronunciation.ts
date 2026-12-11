/**
 * Echo metric, Step 2 (`echo-metric.md`): pronunciation data.
 * The work is in src/echo-pronunciation.ts; convert-word --lexicon also rebuilds it when a label is new.
 */
import { relative } from 'node:path';
import { defineCli } from '../src/define-cli.mjs';
import { buildPronunciationCache } from '../src/echo-pronunciation.ts';
import { REPO_ROOT } from '../src/repo-paths.ts';

const cli = defineCli({
  summary: 'Build the pronunciation data of the echo metric (tmp/out/echo-pron/pron.csv) from the CMU dictionary.',
  flags: {
    write: { type: 'boolean', help: 'Respell `concrete` labels whose only difference from a CMU entry is a hyphen (hot-dog, hotdog) in data/lexicon-published.csv.' },
  },
  exits: {},
});
const { flags } = cli.parse(process.argv.slice(2));
const report = await buildPronunciationCache({ write: flags.write });
console.log(
  `exact ${report.exact}, hyphen-fix ${report.hyphenFix}, parts ${report.parts}, missing ${report.missing.length} → ${relative(REPO_ROOT, report.reportPath)}`,
);
