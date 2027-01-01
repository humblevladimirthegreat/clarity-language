/**
 * Makes the data of the site's loaders that parse Ageben, in one process with one parser, before VitePress builds the
 * pages (docs/meta/test-caches.md#build-job-cache): `tsx scripts/lib/site-data.ts DIR` empties DIR and writes each loader's
 * data there as `<name>.json`, which the loader returns when the variable `SITE_DATA_ENV` names DIR
 * (docs/grammar/.vitepress/lib/made-data.ts). `scripts/publish-docs-extras.mjs` runs it.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import claritishEditor from "../../docs/grammar/.vitepress/lib/claritish-editor.data.ts";
import englishHelper from "../../docs/grammar/.vitepress/lib/english-helper.data.ts";
import flashcards from "../../docs/grammar/.vitepress/lib/flashcards.data.ts";
import llmContext from "../../docs/grammar/.vitepress/lib/llm-context.data.ts";
import { madeDataFile, SITE_DATA_ENV } from "../../docs/grammar/.vitepress/lib/made-data.ts";
import searchExamples from "../../docs/grammar/.vitepress/lib/search-examples.data.ts";
import translationReference from "../../docs/grammar/.vitepress/lib/translation-reference.data.ts";
import wizard from "../../docs/grammar/.vitepress/lib/wizard.data.ts";
import { invariant } from "../../src/assert.ts";

/** The loaders whose data is made here, by the name of each one's `<name>.data.ts`. */
export const SITE_DATA_LOADERS: Readonly<Record<string, { load: () => unknown }>> = {
  "search-examples": searchExamples,
  "translation-reference": translationReference,
  "llm-context": llmContext,
  "english-helper": englishHelper,
  flashcards,
  wizard,
  "claritish-editor": claritishEditor,
};

/** Empties `dir` and writes each loader's data into it, as the JSON text VitePress itself would put on the page. */
export function writeSiteData(dir: string, loaders: Readonly<Record<string, { load: () => unknown }>> = SITE_DATA_LOADERS): void {
  invariant(process.env[SITE_DATA_ENV] === undefined, () => `site data: unset ${SITE_DATA_ENV}, with which each loader reads its data instead of making it`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [name, loader] of Object.entries(loaders)) writeFileSync(madeDataFile(dir, name), JSON.stringify(loader.load()));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  invariant(dir, "site data: name the folder to write");
  writeSiteData(dir);
}
