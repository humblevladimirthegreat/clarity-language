/**
 * Which inspect tokens a mind map node's card shows: the tokens of the node's own words, or for a clause node the
 * words of its whole branch, so the card reads as the clause. Pure.
 */
import type { MapNode } from '../../../../src/mind-map/types.ts'

/** The part of an inspect token this needs: a word token carries its word index as `word.at`. */
export type TokenLike = { kind: string; word?: { at?: number } }

/** The token indexes, in text order, of the words `node`'s card covers. */
export function mapNodeTokens(node: MapNode, tokens: readonly TokenLike[]): number[] {
  const words = new Set<number>()
  const add = (n: MapNode, deep: boolean) => {
    n.words.forEach((w) => words.add(w))
    if (deep) n.children.forEach((c) => add(c, true))
  }
  add(node, node.kind === 'clause')
  const out: number[] = []
  tokens.forEach((token, i) => {
    const at = token.kind === 'word' ? token.word?.at : undefined
    if (at !== undefined && words.has(at)) out.push(i)
  })
  return out
}
