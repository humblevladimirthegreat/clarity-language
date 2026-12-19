import type { MarkdownRenderer } from 'vitepress'
import { stripFormTags } from '../../../../src/forms/form-tag.ts'

/**
 * Fragment tags (`` `-r`{data-form=SET.JOB} ``, src/forms/form-tag.ts) in grammar Markdown. markdown-it-attrs already
 * moves each tag onto its `<code>` as `data-form`, and the heading slug reads only the text and code tokens, so prose,
 * tables, links, lists and heading ids render as the untagged page. The one leak is the heading permalink's
 * `aria-label`, which VitePress builds from the heading's raw inline source: this core rule, run after attrs and
 * before markdown-it-anchor's `anchor` rule, drops the tags from each heading's inline `content`.
 */
export function formTagSpans(md: MarkdownRenderer): void {
  md.core.ruler.before('anchor', 'form_tag_heading_label', (state) => {
    const tokens = state.tokens
    for (let i = 0; i + 1 < tokens.length; i++) {
      if (tokens[i]!.type !== 'heading_open') continue
      const inline = tokens[i + 1]!
      if (inline.type === 'inline') inline.content = stripFormTags(inline.content)
    }
  })
}
