/**
 * The runner UI page's card rows, with no DOM: the value every card's rows hold, and the rows more than one kind of
 * card shows the same way. `cards.ts` draws them; the slot, cloud and Session helpers build them.
 */

/**
 * A card row's value, on every card: its text, the class it shows in (`running` green, `warn` orange, `bad` red, `parked`
 * pink, `next-up` yellow, `muted` grey), if any, whether it is a link (a cloud session's), and its hover title, if any.
 */
export type CardText = { text: string; tone?: "muted" | "warn" | "bad" | "running" | "parked" | "next-up"; link?: true; title?: string };

/** A card row: its name and its value. */
export type CardRow = [string, CardText];

/**
 * A card's `held` row, in orange: `for <by>: <why>`, the stories it waits for and why, a slot's shared paths or a held
 * cloud launch's slot check, as the stage's title words it.
 */
export function heldRow(by: readonly string[], why: string): CardRow {
  return ["held", { text: `for ${by.join(", ")}: ${why}`, tone: "warn" }];
}

/** A card's stop row, in red, on every card: a slot's stop, a cloud run's, or a claim's from the doctor. */
export function stopRow(reason: string): CardRow {
  return ["stop", { text: reason, tone: "bad" }];
}
