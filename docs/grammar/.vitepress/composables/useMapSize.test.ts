import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { MAP_SIZES, useMapSize } from './useMapSize.js'

describe('useMapSize', () => {
  it('steps through the sizes and stops at each end', () => {
    const size = useMapSize()
    size.grow()
    assert.equal(size.scale.value, 1.25)
    for (const _ of MAP_SIZES) size.grow()
    assert.deepEqual([size.scale.value, size.canGrow.value], [2, false])
    for (const _ of MAP_SIZES) size.shrink()
    assert.deepEqual([size.scale.value, size.canShrink.value], [0.8, false])
  })

  it('steps from a size between two steps to the next one', () => {
    const size = useMapSize()
    size.fit(1300, 1000)
    assert.equal(size.scale.value, 1.3)
    size.grow()
    assert.equal(size.scale.value, 1.5)
  })

  it('fits a small map up to the largest size, and never shrinks a large one below 1', () => {
    const size = useMapSize()
    size.fit(1000, 200)
    assert.equal(size.scale.value, 2)
    size.fit(500, 4000)
    assert.equal(size.scale.value, 1)
  })

  it('scales on Ctrl + wheel only', () => {
    const size = useMapSize()
    let stopped = 0
    const wheel = (deltaY: number, ctrlKey: boolean) =>
      ({ deltaY, ctrlKey, preventDefault: () => stopped++ }) as unknown as WheelEvent
    size.onWheel(wheel(-100, false))
    assert.equal(size.scale.value, 1)
    size.onWheel(wheel(-100, true))
    assert.deepEqual([size.scale.value, stopped], [1.22, 1])
  })
})
