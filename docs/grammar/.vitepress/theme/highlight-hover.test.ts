import assert from 'node:assert/strict'
import { Window } from 'happy-dom'
import { describe, it } from 'node:test'

import { markupText } from '../../../../src/highlight/markup.ts'
import { TOKEN_INDEX_ATTR, tokenIndexFromElement } from '../components/selectionToTokens.js'
import { installPronounHover } from './highlight-hover.js'
import { ab } from '../../../../src/ageben-marks.js'

/** The Inspect page's stream: each word a box of its own, its text the viewer's marked HTML. */
function stream(): { document: Document; boxes: HTMLElement[] } {
  // happy-dom implements the DOM; its own types differ from lib.dom's, so view it through lib.dom.
  const window = new Window()
  const document = window.document as unknown as Document
  // The hover tests `event.target instanceof Element`, a browser global that Node lacks.
  Object.assign(globalThis, { Element: window.Element })
  const words = [
    markupText(ab('zazozon'), [{ range: { start: 0, end: 7 }, className: 'ab-antecedent', data: { 'ab-id': 'gv1' } }]),
    markupText(ab('vowurol'), []),
    markupText(ab('zwuzer'), [{ range: { start: 0, end: 6 }, className: 'ab-pronoun', data: { sort: 'plain', to: 'gv1' } }]),
  ]
  document.body.innerHTML = `<p class="stream ab-marked">${words
    .map((html, i) => `<span class="tok" ${TOKEN_INDEX_ATTR}="${i}"><span>${html}</span></span>`)
    .join(' ')}</p>`
  return { document, boxes: [...document.querySelectorAll<HTMLElement>('.tok')] }
}

describe('the pronoun hover in the Inspect page viewer', () => {
  it('outlines the antecedent while the word still takes its own hover and click', () => {
    const { document, boxes } = stream()
    installPronounHover(document)
    const box = boxes[2]!
    const heard: string[] = []
    box.addEventListener('mouseover', () => heard.push('hover'))
    box.addEventListener('click', () => heard.push('click'))
    const pronoun = box.querySelector('.ab-pronoun')!
    pronoun.dispatchEvent(new document.defaultView!.MouseEvent('mouseover', { bubbles: true }))
    pronoun.dispatchEvent(new document.defaultView!.MouseEvent('click', { bubbles: true }))
    assert.deepEqual(heard, ['hover', 'click'])
    assert.ok(document.querySelector('[data-ab-id="gv1"]')!.classList.contains('ab-lit'))
    assert.equal(tokenIndexFromElement(pronoun.firstChild, document.body), 2)
    boxes[1]!.dispatchEvent(new document.defaultView!.MouseEvent('mouseover', { bubbles: true }))
    assert.equal(document.querySelectorAll('.ab-lit').length, 0)
  })
})
