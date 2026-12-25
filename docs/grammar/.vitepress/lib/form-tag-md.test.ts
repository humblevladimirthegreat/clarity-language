import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { createMarkdownRenderer } from 'vitepress'
import { stripFormTags } from '../../../../src/forms/form-tag.ts'
import { formTagSpans } from './form-tag-md.ts'

// retie: skip
// The tags and most of their fragments are made up, so a trade that moved a fragment would leave its tag behind.
const SOURCE = [
  '## Can (`xa`{data-form=parser.X.can})',
  '',
  '### The `-r`{data-form=a.b} ending {#the-r}',
  '',
  'Prose with `-r`{data-form=parser.ENDINGS.named} inside and at the end `z`{data-form=none}',
  '',
  'Ends `-n`{data-form=a.n}.',
  '',
  '| A | B |',
  '|---|---|',
  '| `b`{data-form=form.letter.b} | `bu`{data-form=x.y} |',
  '| text `-r`{data-form=a.r} | [`-m`{data-form=a.m}](/x) |',
  '',
  '- item `o`{data-form=a.o}',
  '',
  "A sequence `bl-`{data-form=form.roleLetter.extraNoun+'l'} and `-rx`{data-form=a.r+form.roleLetter.joiner}.",
  '',
  '| Front |',
  '|---|',
  "| `gl-`{data-form=form.roleLetter.adjective+'l'} |",
].join('\n')

const TAGS = [
  ['xa', 'parser.X.can'],
  ['-r', 'a.b'],
  ['-r', 'parser.ENDINGS.named'],
  ['z', 'none'],
  ['-n', 'a.n'],
  ['b', 'form.letter.b'],
  ['bu', 'x.y'],
  ['-r', 'a.r'],
  ['-m', 'a.m'],
  ['o', 'a.o'],
  ['bl-', "form.roleLetter.extraNoun+'l'"],
  ['-rx', 'a.r+form.roleLetter.joiner'],
  ['gl-', "form.roleLetter.adjective+'l'"],
]

test('a tagged page renders as the untagged one, each code span carrying its data-form, a sequence tag whole', async () => {
  const srcDir = fileURLToPath(new URL('../..', import.meta.url))
  const md = await createMarkdownRenderer(srcDir, { config: formTagSpans }, '/')
  const env = () => ({ path: 'x.md', relativePath: 'x.md' })
  const tagged = md.render(SOURCE, env())
  const untagged = md.render(stripFormTags(SOURCE), env())
  assert.ok(!untagged.includes('data-form'))
  assert.equal(tagged.replace(/ data-form="[^"]*"/g, ''), untagged)
  for (const [text, form] of TAGS) {
    assert.ok(tagged.includes(`<code data-form="${form}">${text}</code>`), `${text} carries ${form}`)
  }
  assert.ok(tagged.includes('aria-label="Permalink to &quot;Can (`xa`)&quot;"'))
})
