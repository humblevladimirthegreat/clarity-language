import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parseRoleLetters, roleTitle } from './role-letters.ts'

const TABLE = `### Role letters {#role-letters}

| Ageben | Use | Attach |
|--------|-----|--------|
| \`/d/\` | direct object (who is acted on) | head |
| \`/ɡ/\` | adjective (a property of the noun) | binds left |
| \`/b/\` | extra noun: recipient of the verb; with \`bl-\`, the piece after a relation word | free |

After.`

test('reads each letter, ɡ as g, and cuts the name at its first gloss', () => {
  const letters = parseRoleLetters(TABLE)
  assert.deepEqual(Object.keys(letters), ['d', 'g', 'b'])
  assert.equal(letters['d']!.name, 'direct object')
  assert.equal(letters['b']!.name, 'extra noun')
  assert.equal(letters['b']!.use, 'extra noun: recipient of the verb; with bl-, the piece after a relation word')
  assert.equal(roleTitle(letters, 'g'), '/ɡ/: adjective (a property of the noun)')
  assert.equal(roleTitle(letters, 'y'), '/y/')
})

test('throws when the table is missing', () => {
  assert.throws(() => parseRoleLetters('### Role letters\n\nNo table.'))
})

test('clause.md names every noun-role letter the map draws', () => {
  const letters = parseRoleLetters(readFileSync(new URL('../../beginner/clause.md', import.meta.url), 'utf8'))
  for (const letter of ['z', 'd', 'b', 'v', 'g', 'w', 'h', 'th']) assert.ok(letters[letter], letter)
})
