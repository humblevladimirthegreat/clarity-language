import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parseRoleLetters, roleTitle } from './role-letters.ts'
import { ab } from '../../../../src/ageben-marks.js'

const TABLE = `### Role letters {#role-letters}

| Ageben | Use | Attach |
|--------|-----|--------|
| \`/d/\` | direct object (who is acted on) | head |
| \`/ɡ/\` | adjective (a property of the noun) | binds left |
| \`/b/\` | extra noun: recipient of the verb; with \`bl-\`, the piece after a relation word | free |

After.`

test('reads each letter, ɡ as g, and cuts the name at its first gloss', () => {
  const letters = parseRoleLetters(TABLE)
  assert.deepEqual(letters, {
    d: { form: 'd', name: 'direct object', use: 'direct object (who is acted on)' },
    g: { form: 'ɡ', name: 'adjective', use: 'adjective (a property of the noun)' },
    b: { form: 'b', name: 'extra noun', use: 'extra noun: recipient of the verb; with bl-, the piece after a relation word' },
  })
  assert.deepEqual([roleTitle(letters, 'g'), roleTitle(letters, 'y')], ['/ɡ/: adjective (a property of the noun)', '/y/'])
})

test('throws when the table is missing', () => {
  assert.throws(() => parseRoleLetters('### Role letters\n\nNo table.'))
})

test('clause.md names every noun-role letter the map draws', () => {
  const letters = parseRoleLetters(readFileSync(new URL('../../beginner/clause.md', import.meta.url), 'utf8'))
  assert.deepEqual(['z', 'd', 'b', 'v', 'g', 'w', 'h', 'th'].filter((letter) => !letters[letter]), [])
})

test('a tagged span reads as the untagged one', () => {
  const page = ab('### Role letters\n\n| Ageben | Use |\n|---|---|\n| `z`{data-form=none} | `doer`{data-form=none}: who acts |\n')
  assert.deepEqual(parseRoleLetters(page), { z: { form: 'z', name: 'doer', use: 'doer: who acts' } })
})
