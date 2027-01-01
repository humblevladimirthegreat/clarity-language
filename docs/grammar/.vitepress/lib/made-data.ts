import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Names the folder of data made before a build. `scripts/publish-docs-extras.mjs` sets it for `vitepress build`, once
 * `scripts/lib/site-data.ts` has made the data of the loaders that parse Ageben in one process: VitePress bundles each
 * loader by itself, so here each would start a parser of its own and parse the same examples again. Unset in dev.
 */
export const SITE_DATA_ENV = 'AGEBEN_SITE_DATA'

/** The file in `dir` that holds the data of `<name>.data.ts`. */
export const madeDataFile = (dir: string, name: string): string => join(dir, `${name}.json`)

/**
 * The data of the loader `<name>.data.ts`: read from the folder {@link SITE_DATA_ENV} names, or from `make` when it is
 * unset. With the variable set, a missing file is an error, since a loader that made its own data would hide the cost.
 */
export function madeData<T>(name: string, make: () => T): T {
  const dir = process.env[SITE_DATA_ENV]
  if (dir === undefined) return make()
  const file = madeDataFile(dir, name)
  if (!existsSync(file)) throw new Error(`${name}.data.ts: ${SITE_DATA_ENV} is set, and ${file} is missing: make it with scripts/lib/site-data.ts`)
  return JSON.parse(readFileSync(file, 'utf8')) as T
}
