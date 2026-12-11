import { loadHashRows } from '../../../../src/lint/moved-from.ts'
import type { HashRedirect } from './hash-redirect.ts'

/** The site's hash rows, built at build time from every grammar page's `movedFrom` front matter. */
declare const data: HashRedirect[]
export { data }

export default {
  watch: ['../../**/*.md'],
  load(): HashRedirect[] {
    return loadHashRows()
  },
}
