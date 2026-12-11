/**
 * The sidebar's reading order. Its data (orientation, the band units and their
 * items, the Claritish and recipe tracks) sits in `reading-order.json`, which a
 * merge driver merges row by row (`scripts/merge-drivers/sidebar.ts`); the
 * functions over it stay here.
 */
import sidebarData from './reading-order.json' with { type: 'json' }

export type LessonLink = { text: string; link: string }

/**
 * A unit is a named run of consecutive sittings inside one band. The sidebar
 * shows it as a collapsed sub-group, with no number.
 */
export type Unit = { text: string; items: LessonLink[] }

/** The shape of `reading-order.json`: an item is `{ text, link }`, a unit `{ text, items }`. */
export type SidebarData = {
  orientation: LessonLink[]
  beginnerUnits: Unit[]
  intermediateUnits: Unit[]
  advancedUnits: Unit[]
  claritishLessons: LessonLink[]
  recipePages: LessonLink[]
}

const sidebar: SidebarData = sidebarData

/** Orientation rows sit above the three lesson groups and are not sittings. */
export const orientation: LessonLink[] = sidebar.orientation

/** Beginner sittings, grouped into units; the group’s Review is appended in `withReview`. */
export const beginnerUnits: Unit[] = sidebar.beginnerUnits

/** Beginner sittings, flat, in reading order. */
export const beginnerLessons: LessonLink[] = beginnerUnits.flatMap((unit) => unit.items)

/** Intermediate sittings, grouped into units. */
export const intermediateUnits: Unit[] = sidebar.intermediateUnits

/** Intermediate sittings, flat, in reading order. */
export const intermediateLessons: LessonLink[] = intermediateUnits.flatMap((unit) => unit.items)

/** Advanced sittings, grouped into units. */
export const advancedUnits: Unit[] = sidebar.advancedUnits

/** Advanced sittings, flat, in reading order. */
export const advancedLessons: LessonLink[] = advancedUnits.flatMap((unit) => unit.items)

export const levelReviews = [
  { text: 'Review', link: '/review' },
  { text: 'Review', link: '/review-intermediate' },
  { text: 'Review', link: '/review-advanced' },
] as const

/** Beginner review slug; keep the public URL. */
export const levelReviewPage = 'review.md'

export const levelReviewPages = ['review.md', 'review-intermediate.md', 'review-advanced.md'] as const

export function isLevelReview(page: string): boolean {
  return (levelReviewPages as readonly string[]).includes(page)
}

/** Public slug for a cheat-sheet sidebar link (`/cheat-sheets/vowels` → `vowels`). */
export function cheatSheetSlug(link: string): string {
  const path = link.split(/[?#]/, 1)[0]!
  const match = /^\/cheat-sheets\/([^/]+)$/.exec(path)
  if (!match) throw new Error(`not a cheat-sheet link: ${link}`)
  return match[1]!
}

/** Cheat Sheets sidebar, in reading order (sounds, letter meanings, then subsystems; lookup sheets last). */
export const cheatSheetSidebar: LessonLink[] = [
  { text: 'Sounds and spelling', link: '/cheat-sheets/sounds-spelling' },
  { text: 'Vowels', link: '/cheat-sheets/vowels' },
  { text: 'Consonants', link: '/cheat-sheets/consonants' },
  { text: 'Word shape and clause', link: '/cheat-sheets/word-shape-clause' },
  { text: 'People and pointing', link: '/cheat-sheets/people-pointing' },
  { text: 'Talking', link: '/cheat-sheets/talking' },
  { text: 'Knowing and intending', link: '/cheat-sheets/knowing-intending' },
  { text: 'Why and allowed', link: '/cheat-sheets/why-allowed' },
  { text: 'Joins and hooks', link: '/cheat-sheets/joins-hooks' },
  { text: 'Restrictors and spans', link: '/cheat-sheets/restrictors-spans' },
  { text: 'Linking clauses', link: '/cheat-sheets/linking-clauses' },
  { text: 'Roles', link: '/cheat-sheets/roles' },
  { text: 'Comparing', link: '/cheat-sheets/comparing' },
  { text: 'Numbers', link: '/cheat-sheets/numbers' },
  { text: 'How far a word reaches', link: '/cheat-sheets/word-reach' },
  { text: 'Ageben → English', link: '/cheat-sheets/to-english' },
]

function withReview(lessons: readonly LessonLink[], review: LessonLink): LessonLink[] {
  return [...lessons, review]
}

/**
 * One flat entry per band: its sittings in reading order, then its review.
 * Readers that want a band as a plain list of pages take this, not `sidebarGroups`.
 */
export const bandLessons: { text: string; items: LessonLink[] }[] = [
  { text: 'Beginner', items: withReview(beginnerLessons, levelReviews[0]) },
  { text: 'Intermediate', items: withReview(intermediateLessons, levelReviews[1]) },
  { text: 'Advanced', items: withReview(advancedLessons, levelReviews[2]) },
]

type SidebarUnit = { text: string; collapsed: boolean; items: LessonLink[] }
type SidebarBand = { text: string; collapsed: boolean; items: (SidebarUnit | LessonLink)[] }

/** A band's units as collapsed sub-groups, then its review as a plain link, outside every unit. */
function bandGroup(text: string, units: readonly Unit[], review: LessonLink): SidebarBand {
  return {
    text,
    collapsed: true,
    items: [...units.map((unit) => ({ text: unit.text, collapsed: true, items: unit.items })), review],
  }
}

/**
 * Three sidebar groups. Beginner, Intermediate, and Advanced start collapsed,
 * and so does each unit inside them; the theme opens the groups that hold the
 * active page.
 */
export const sidebarGroups: SidebarBand[] = [
  bandGroup('Beginner', beginnerUnits, levelReviews[0]),
  bandGroup('Intermediate', intermediateUnits, levelReviews[1]),
  bandGroup('Advanced', advancedUnits, levelReviews[2]),
]

/**
 * Flattened curriculum: orientation, then Beginner (review last), Intermediate,
 * Advanced. Prev/next and the docs lint walk this list.
 */
export const readingOrder: LessonLink[] = [...orientation, ...bandLessons.flatMap((band) => band.items)]

function pageFile(link: string): string {
  const path = link.split(/[?#]/, 1)[0]!.replace(/^\//, '').replace(/\.(?:md|html)$/, '')
  return `${path || 'index'}.md`
}

const sittingNames = (lessons: readonly LessonLink[]) => new Set(lessons.map((item) => pageFile(item.link)))

const beginnerPages = sittingNames(beginnerLessons)
const intermediatePages = sittingNames(intermediateLessons)
const advancedPages = sittingNames(advancedLessons)

/** Disk path of a sitting or review relative to `docs/grammar/`. Public URLs stay flat. */
export function pageRelPath(page: string): string {
  const name = page.replace(/^.*\//, '')
  if (name === 'review.md' || beginnerPages.has(name)) return `beginner/${name}`
  if (name === 'review-intermediate.md' || intermediatePages.has(name)) return `intermediate/${name}`
  if (name === 'review-advanced.md' || advancedPages.has(name)) return `advanced/${name}`
  return name
}

/** Sidebar curriculum pages (orientation, sittings, and each group’s review). */
export function lessonPages(
  lessons: readonly LessonLink[] = readingOrder,
): { page: string; title: string }[] {
  return lessons.map((item) => ({ page: pageFile(item.link), title: item.text }))
}

/** Stage pages in path order, reviews last in each band group. */
export function pathPages(lessons: readonly LessonLink[] = readingOrder): string[] {
  return lessonPages(lessons).map((item) => item.page)
}

/** Claritish track, in sidebar order. */
export const claritishLessons: LessonLink[] = sidebar.claritishLessons

/** Saying it in Ageben recipe track, in sidebar order. */
export const recipePages: LessonLink[] = sidebar.recipePages
