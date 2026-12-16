import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { computePopoverPlacement, unionRect, type RectLike } from './popoverPlacement.js'

function rect(left: number, top: number, width: number, height: number): RectLike {
  return { left, top, width, height, right: left + width, bottom: top + height }
}

describe('computePopoverPlacement', () => {
  it('places below when there is room', () => {
    assert.deepEqual(computePopoverPlacement(rect(100, 100, 80, 24), 240, 120, 8, 800, 600), { top: 132, left: 20, placement: 'below' })
  })

  it('flips above when below is too tight', () => {
    assert.deepEqual(computePopoverPlacement(rect(100, 520, 80, 24), 240, 120, 8, 800, 600), { top: 392, left: 20, placement: 'above' })
  })
})

describe('unionRect', () => {
  it('wraps multiple token boxes', () => {
    assert.deepEqual(unionRect([rect(10, 20, 40, 16), rect(60, 18, 50, 18)]), rect(10, 18, 100, 18))
  })
})
