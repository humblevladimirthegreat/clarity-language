import type { MarkdownRenderer } from 'vitepress'
import {
  clipAnnotations,
  escapeMarkupText,
  highlight,
  markupText,
  passageMarks,
  type Annotation,
  type MarkElement,
} from '../../../../src/highlight/index.ts'
import { fillSelf, hasSelfSlot } from '../../../../src/learner-name.ts'
import { classifyAgebenSpan, LINT_MARKER_RE } from '../../../../src/lint/ageben-docs.ts'
import { decodeEntities } from '../../../../src/lint/ageben-words.ts'
import { fragmentContext } from '../../../../src/lint/template-trace.ts'
import type { ClassifyTables } from '../../../../src/parse/classify.ts'

type Token = ReturnType<MarkdownRenderer['parseInline']>[number]

/** One span the marks are drawn on: its token, and how it is read. */
type Span = { token: Token; text: string; read: 'sentence' | 'phrase' | 'fragment' }

const COMMENT_RE = /^<!--\s*(.*?)\s*-->$/

/** The `lint:` marker right before child `i`, past whitespace: `fragment`, `error`, `moved`, … */
function markerBefore(children: Token[], i: number): string | undefined {
  for (let j = i - 1; j >= 0; j--) {
    const child = children[j]!
    if (child.type === 'text' && !child.content.trim()) continue
    if (child.type !== 'html_inline') return undefined
    const comment = COMMENT_RE.exec(child.content.trim())?.[1]
    return comment === undefined ? undefined : (LINT_MARKER_RE.exec(comment)?.[1] ?? 'malformed')
  }
  return undefined
}

/** How a span is read, by its class and marker (docs/meta/structure-highlighting.md#grammar-pages); none when it gets no marks. */
function spanRead(text: string, marker: string | undefined): Span['read'] | undefined {
  if (marker === 'fragment') return 'fragment'
  const cls = classifyAgebenSpan(fillSelf(text))
  if (marker === 'moved') return cls === 'sentence' ? 'sentence' : undefined
  if (marker !== undefined) return undefined
  return cls === 'sentence' || cls === 'phrase' ? cls : undefined
}

/**
 * An HTML `<code>…</code>` run of plain text (a span holding `<…>`, which Vue would read as a tag) becomes one
 * `code_inline` token, its entities read, so it is read and drawn like a Markdown span; `unfoldHtmlCode` puts back
 * each one that got no marks.
 */
function foldHtmlCode(children: Token[], Token: new (type: string, tag: string, nesting: -1 | 0 | 1) => Token): Token[] {
  const out: Token[] = []
  for (let i = 0; i < children.length; i++) {
    const child = children[i]!
    if (child.type === 'html_inline' && child.content === '<code>') {
      let j = i + 1
      while (j < children.length && children[j]!.type === 'text') j++
      if (j > i + 1 && children[j]?.type === 'html_inline' && children[j]!.content === '</code>') {
        const code = new Token('code_inline', 'code', 0)
        code.content = decodeEntities(
          children
            .slice(i + 1, j)
            .map((t) => t.content)
            .join(''),
        )
        code.meta = { htmlCode: children.slice(i, j + 1) }
        out.push(code)
        i = j
        continue
      }
    }
    out.push(child)
  }
  return out
}

/** The tokens with each folded `<code>` run that got no marks put back as it was. */
function unfoldHtmlCode(children: Token[]): Token[] {
  return children.flatMap((child) => (child.meta?.htmlCode && !child.meta.structureMarks ? (child.meta.htmlCode as Token[]) : [child]))
}

/**
 * Structure highlighting on grammar pages (docs/meta/structure-highlighting.md#grammar-pages): each Ageben sentence,
 * phrase and fragment span gets its marks at build time, as nested elements the theme's CSS draws, so the page loads
 * no parser for them. The spans of one blockquote are read as one passage, in order. A span with a `SELF` slot keeps
 * its `SelfCode` filling, one per stretch of text between two mark edges.
 */
export function structureMarks(md: MarkdownRenderer, tables: ClassifyTables): void {
  const read = (text: string): Annotation[] => highlight(text, tables)
  const readFragment = (text: string): Annotation[] => {
    const context = fragmentContext(text, tables)
    if (!context) return []
    const offset = text.indexOf(text.trim())
    return clipAnnotations(highlight(context.text, tables), { start: context.start, end: context.start + text.trim().length }).map(
      (a) => shiftAnnotation(a, offset),
    )
  }

  md.core.ruler.push('structure_marks', (state) => {
    let n = 0
    const newId = (): string => `ab${++n}`
    const quotes: Span[][] = []
    const open: Span[][] = []
    const alone: Span[] = []
    const inlines: Token[] = []
    for (const block of state.tokens) {
      if (block.type === 'blockquote_open') open.push([])
      else if (block.type === 'blockquote_close') quotes.push(open.pop()!)
      if (block.type !== 'inline' || !block.children) continue
      block.children = foldHtmlCode(block.children, state.Token)
      inlines.push(block)
      block.children.forEach((child, i) => {
        if (child.type !== 'code_inline') return
        const how = spanRead(child.content, markerBefore(block.children!, i))
        if (!how) return
        const span: Span = { token: child, text: child.content, read: how }
        if (how === 'sentence' && open.length) open[open.length - 1]!.push(span)
        else alone.push(span)
      })
    }
    const draw = (span: Span, marks: MarkElement[]): void => {
      if (!marks.length) return
      span.token.meta = { ...span.token.meta, structureMarks: marks }
      span.token.attrJoin('class', 'ab-marked')
    }
    for (const spans of quotes) {
      if (!spans.length) continue
      passageMarks(
        spans.map((s) => s.text),
        read,
        newId,
      ).forEach((marks, i) => draw(spans[i]!, marks))
    }
    for (const span of alone) {
      const annotations = span.read === 'fragment' ? readFragment(span.text) : read(span.text)
      draw(span, passageMarks([span.text], () => annotations, newId)[0]!)
    }
    for (const block of inlines) block.children = unfoldHtmlCode(block.children!)
  })

  const prior = md.renderer.rules.code_inline!
  md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
    const token = tokens[idx]!
    const marks = token.meta?.structureMarks as MarkElement[] | undefined
    if (!marks) return prior(tokens, idx, options, env, self)
    const run = (text: string): string =>
      hasSelfSlot(text) ? `<SelfCode bare text="${escapeMarkupText(text)}" />` : escapeMarkupText(text)
    return `<code${self.renderAttrs(token)}>${markupText(token.content, marks, run)}</code>`
  }
}

/** An annotation moved `by` characters to the right. */
function shiftAnnotation(a: Annotation, by: number): Annotation {
  if (!by) return a
  return clipAnnotations([a], { start: -by, end: Number.MAX_SAFE_INTEGER })[0]!
}
