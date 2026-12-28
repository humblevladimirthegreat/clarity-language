/**
 * The runner UI page's write buttons, with no DOM: what a button that posts to `/api/control/*` shows and sends.
 * `cards.ts` draws each through one `postButton`; the cloud and Session helpers return these.
 */

/**
 * A button's write: its text, its title, the question it confirms first (none to post at once), and the control action
 * it posts with its body.
 */
export type PostAction<P extends string = string, B = unknown> = { text: string; title: string; confirm?: string | undefined; path: P; body: B };
