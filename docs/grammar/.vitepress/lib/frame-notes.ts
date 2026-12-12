/**
 * Wording helpers for frame notes (*reaches …, covers …, under …*), shared by the gloss view's inspect card and the
 * mind map's node card. Pure apart from the site base in `siteHref`.
 */
import type { InspectToken } from '@parse-browser'
import type { InspectNotes } from '@interpret-browser'
import { withBase } from 'vitepress'

/** `page.md#heading` → the site's `/page#heading`. */
export function siteHref(anchor: string): string {
  const [page = '', hash] = anchor.split('#')
  return withBase(`/${page.replace(/\.md$/, '.html')}${hash ? `#${hash}` : ''}`)
}

/** The quoted text of the frame whose first word is `first` (all its words). */
export function frameWords(notes: InspectNotes | null, tokens: InspectToken[], first: number): string {
  const frame = notes?.frames.find((note) => note.tokenIndex === first)
  const carried = (notes?.sentences ?? [])
    .flatMap((sentence) => sentence.carried)
    .find((note) => note.tokenIndex === first)
  const indices = frame?.tokenIndices ?? carried?.tokenIndices ?? [first]
  return `"${indices.map((i) => tokens[i]?.raw ?? '').join(' ')}"`
}

/** The quoted frames whose first words are `firsts`, comma-separated. */
export function wordList(notes: InspectNotes | null, tokens: InspectToken[], firsts: number[]): string {
  return firsts.map((first) => frameWords(notes, tokens, first)).join(', ')
}
