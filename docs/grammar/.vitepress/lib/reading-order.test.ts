import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it } from 'node:test'

import {
  advancedLessons,
  advancedUnits,
  beginnerLessons,
  beginnerUnits,
  cheatSheetSidebar,
  cheatSheetSlug,
  intermediateLessons,
  intermediateUnits,
  lessonPages,
  levelReviewPages,
  levelReviews,
  orientation,
  pathPages,
  sidebarGroups,
} from './reading-order.js'

const cheatSheetsDir = join(dirname(fileURLToPath(import.meta.url)), '../../cheat-sheets')

const bands = [
  { text: 'Beginner', units: beginnerUnits, lessons: beginnerLessons },
  { text: 'Intermediate', units: intermediateUnits, lessons: intermediateLessons },
  { text: 'Advanced', units: advancedUnits, lessons: advancedLessons },
]

describe('pathPages', () => {
  it('is orientation, then each group with its review last', () => {
    const pages = pathPages()
    assert.deepEqual([...pages.slice(0, 2), pages.at(-1)], ['index.md', 'introduction.md', 'review-advanced.md'])
    assert.ok(!pages.includes(''))
    assert.deepEqual(
      pages.filter((page) => levelReviewPages.includes(page as (typeof levelReviewPages)[number])),
      [...levelReviewPages],
    )
  })

  it('walks Beginner sittings, then Intermediate, then Advanced', () => {
    const pages = pathPages()
    const beginnerEnd = pages.indexOf('review.md')
    const intermediateEnd = pages.indexOf('review-intermediate.md')
    const advancedEnd = pages.indexOf('review-advanced.md')
    assert.equal(pages[orientation.length], 'phonology.md')
    assert.equal(pages[beginnerEnd - 1], `${beginnerLessons.at(-1)!.link.replace(/^\//, "")}.md`)
    assert.deepEqual(
      [
        pages.slice(orientation.length, beginnerEnd).length,
        pages.slice(beginnerEnd + 1, intermediateEnd).length,
        pages.slice(intermediateEnd + 1, advancedEnd).length,
      ],
      [beginnerLessons.length, intermediateLessons.length, advancedLessons.length],
    )
  })
})

describe('units', () => {
  it('has at least one unit per band, each titled and non-empty', () => {
    for (const band of bands) {
      assert.ok(band.units.length > 0, `${band.text} has no units`)
      for (const unit of band.units) {
        assert.ok(unit.text.trim() !== '', `${band.text} has an untitled unit`)
        assert.ok(unit.items.length > 0, `unit ${unit.text} is empty`)
      }
      const titles = band.units.map((unit) => unit.text)
      assert.equal(new Set(titles).size, titles.length, `${band.text} repeats a unit title`)
    }
  })

  it('puts every sitting in exactly one unit', () => {
    const links = bands.flatMap((band) => band.units.flatMap((unit) => unit.items.map((item) => item.link)))
    assert.deepEqual(
      links.filter((link, index) => links.indexOf(link) !== index),
      [],
    )
  })

  it('nests each unit in the sidebar as a collapsed sub-group with no number, its review last and outside every unit', () => {
    assert.deepEqual(
      sidebarGroups,
      bands.map((band, index) => ({
        text: band.text,
        collapsed: true,
        items: [...band.units.map((unit) => ({ text: unit.text, collapsed: true, items: unit.items })), levelReviews[index]!],
      })),
    )
    for (const band of bands) for (const unit of band.units) assert.doesNotMatch(unit.text, /\d/)
  })
})

describe('lessonPages', () => {
  it('uses job titles for later sittings', () => {
    const titles = lessonPages().map((item) => item.title)
    assert.deepEqual(
      ['Rank joins', 'Names and titles', 'How you know', 'Whose now', 'Longer chains'].filter((title) => !titles.includes(title)),
      [],
    )
    assert.equal(titles.filter((title) => title === 'Review').length, 3)
  })
})

describe('cheatSheetSidebar', () => {
  it('lists every file in docs/grammar/cheat-sheets/', () => {
    const onDisk = readdirSync(cheatSheetsDir)
      .filter((name) => name.endsWith('.md'))
      .sort()
    const inSidebar = cheatSheetSidebar.map((item) => `${cheatSheetSlug(item.link)}.md`).sort()
    assert.deepEqual(inSidebar, onDisk)
  })
})
