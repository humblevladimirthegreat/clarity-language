import { stripFormTags } from '../../../../src/forms/form-tag.ts'

/**
 * The role letters' uses, read from the role-letter table in `clause.md#role-letters` (its Ageben and Use columns), so
 * the inspect card and the mind map name a letter in the grammar's own words. Pure: the data loader passes the page in.
 */

/** A role letter's use: `form` as the grammar spells it, `name` the Use cell up to its first gloss, `use` the whole cell. */
export type RoleLetter = { form: string; name: string; use: string }

/** Letter (the parser's spelling, `g` for `ɡ`) → its use. */
export type RoleLetters = Record<string, RoleLetter>

/** The table under the `### Role letters` heading whose header starts `| Ageben | Use |`. Throws when it is missing. */
export function parseRoleLetters(markdown: string): RoleLetters {
  const lines = markdown.split('\n')
  const heading = lines.findIndex((line) => /^###\s+Role letters\b/.test(line))
  const header = lines.findIndex((line, i) => i > heading && /^\|\s*Ageben\s*\|\s*Use\s*\|/.test(line))
  if (heading < 0 || header < 0) throw new Error('clause.md: no role-letter table (| Ageben | Use |) under ### Role letters')
  const letters: RoleLetters = {}
  for (const line of lines.slice(header + 2)) {
    if (!line.startsWith('|')) break
    const [form = '', use = ''] = line.split('|').slice(1, 3).map((cell) => stripFormTags(cell.trim()).replace(/`/g, ''))
    const spelled = form.replace(/^\/|\/$/g, '')
    const letter = spelled.replace(/ɡ/g, 'g')
    if (!letter) continue
    letters[letter] = { form: spelled, name: use.split(/ \(|:|;/)[0]!.trim(), use }
  }
  if (!Object.keys(letters).length) throw new Error('clause.md: the role-letter table has no rows')
  return letters
}

/** The hover for a letter: `/d/: direct object (who is acted on)`; just `/x/` for a letter with no row. */
export function roleTitle(letters: RoleLetters, letter: string): string {
  const row = letters[letter]
  return row ? `/${row.form}/: ${row.use}` : `/${letter}/`
}
