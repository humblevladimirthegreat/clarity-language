import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { createMarkdownRenderer, disposeMdItInstance } from 'vitepress'
import { loadDefaultTables } from '../../../../src/parse/default-tables.ts'
import { structureMarks } from './highlight-md.ts'
import { learnerNameSlots } from './learner-name-md.ts'

const tables = loadDefaultTables()
const srcDir = fileURLToPath(new URL('../..', import.meta.url))
const env = () => ({ path: 'x.md', relativePath: 'x.md' })

/** The page rendered with the marks and without them (VitePress keeps one renderer, so each is made afresh). */
async function render(source: string): Promise<{ html: string; unmarked: string }> {
  disposeMdItInstance()
  const plain = await createMarkdownRenderer(srcDir, { config: learnerNameSlots }, '/')
  const unmarked = plain.render(source, env())
  disposeMdItInstance()
  const marked = await createMarkdownRenderer(srcDir, { config: (md) => (learnerNameSlots(md), structureMarks(md, tables)) }, '/')
  return { html: marked.render(source, env()), unmarked }
}

/** The text of HTML with its tags taken out. */
const textContent = (html: string): string => html.replace(/<[^>]*>/g, '')

/** Each code element of the rendered HTML, in page order. */
const codes = (html: string): string[] => html.match(/<code[^>]*>.*?<\/code>/g) ?? []

const PAGE = [
  '> `zazozon zalazun zal vowurol.` `zwuzer vehohel.`',
  '>',
  '> z-Azozon | z-Alazun | z-and | v-walk',
  '',
  '`thevemem zazozon vowurol xam zalazun veruvol.`',
  '',
  '> `xazozon zazozon vowurol. xavedam zodozel veruvol. xazozor zazozon vehohel.`',
  '',
  'In HTML: <code>zazozon d&lt;kimchi&gt; vayebel. zalazun dwudel vayebel.</code>',
  '',
  'A fragment: <!-- lint: fragment -->`zazozon zalazun zal`',
].join('\n')

test('a marked span keeps its text: the marks add elements and no characters', async () => {
  const { html, unmarked } = await render(PAGE)
  assert.equal(textContent(html), textContent(unmarked))
  const [first, second, clauses, topics, htmlCode, fragment] = codes(html)
  assert.equal(
    first,
    '<code class="ab-marked"><span class="ab-fence" data-list="role" data-series="a" data-line="closed" data-depth="0">' +
      '<span class="ab-antecedent" data-ab-id="ab1">zazozon zalazun zal</span></span> vowurol.</code>',
  )
  // The blockquote is one passage: the pronoun in the second span points to the list in the first.
  assert.equal(second, '<code class="ab-marked"><span class="ab-pronoun" data-sort="plain" data-to="ab1">zwuzer</span> vehohel.</code>')
  // A clause join: one underline per clause, broken at the join word, the frame inside the first clause.
  assert.equal(
    clauses,
    '<code class="ab-marked"><span class="ab-fence ab-clause" data-series="a" data-line="open" data-depth="0">thevemem zazozon vowurol</span> xam ' +
      '<span class="ab-fence ab-clause" data-series="a" data-line="open" data-depth="0">zalazun veruvol</span>.</code>',
  )
  assert.match(topics!, /<span class="ab-topic" data-opening="introduce">xazozon<\/span> <span class="ab-topic-line" data-opening="introduce">zazozon vowurol<\/span>/)
  assert.match(topics!, /<span class="ab-topic" data-opening="clear">xavedam<\/span> zodozel veruvol/)
  assert.match(topics!, /<span class="ab-topic" data-opening="return">xazozor<\/span>/)
  // An HTML <code> span is read like a Markdown one, its `<…>` still escaped.
  assert.match(htmlCode!, /^<code class="ab-marked">zazozon <span class="ab-antecedent" data-ab-id="ab2">d&lt;kimchi&gt;<\/span> vayebel\. zalazun <span class="ab-pronoun" data-sort="plain" data-to="ab2">/)
  // A fragment draws only its own words.
  assert.equal(
    fragment,
    '<code class="ab-marked"><span class="ab-fence" data-list="role" data-series="a" data-line="closed" data-depth="0">zazozon zalazun zal</span></code>',
  )
})

test('gloss lines, English, word, unclassified and lint: error spans render as before', async () => {
  const page = [
    '> `zazozon zalazun zal vowurol.`',
    '>',
    '> z-Azozon | z-Alazun | z-and | v-walk',
    '>',
    '> "Azozon and Alazun walk."',
    '',
    'A word `zazozon`, English `the dog`, mixed `zazozon dog`, and a wrong form <!-- lint: error -->`zazozon zalazun zal vowurol.`',
  ].join('\n')
  const { html, unmarked } = await render(page)
  assert.equal(html.replace(/<code class="ab-marked">.*?<\/code>/, ''), unmarked.replace(/<code>zazozon zalazun zal vowurol\.<\/code>/, ''))
  assert.equal(html.match(/ab-marked/g)?.length, 1)
})

test('a span with a SELF slot keeps its name filling, its marks on the right words', async () => {
  const list = 'zSELFn zalazun zal'
  const { html } = await render(`> \`${list} vowurol.\``)
  assert.equal(
    codes(html)[0],
    '<code class="ab-marked"><span class="ab-fence" data-list="role" data-series="a" data-line="closed" data-depth="0">' +
      `<SelfCode bare text="${list}" /></span> vowurol.</code>`,
  )
})
