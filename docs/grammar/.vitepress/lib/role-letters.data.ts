import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseRoleLetters, type RoleLetters } from './role-letters.ts'

const CLAUSE = fileURLToPath(new URL('../../beginner/clause.md', import.meta.url))

/** The role letters' uses from clause.md's role-letter table, for the inspect card and the mind map. */
declare const data: RoleLetters
export { data }

export default {
  watch: ['../../beginner/clause.md'],
  load(): RoleLetters {
    return parseRoleLetters(readFileSync(CLAUSE, 'utf8'))
  },
}
