/**
 * The judge's known pairs (docs/meta/procedures/fresh-reader.md): two English sentences each, and whether they mean
 * the same. They are mixed into every run's judging, and the report opens with those the judge got wrong. A fixed list,
 * so that two runs' misses compare. A *same* pair is a page's natural English beside a literal rendering of the same
 * Ageben sentence, written by hand since the pages give none; a *different* pair is the English of two forms that one
 * section teaches side by side, so the two share most of their words.
 */

export type KnownPair = { one: string; other: string; same: boolean; section: string };

const same = (section: string, one: string, other: string): KnownPair => ({ one, other, same: true, section });
const different = (section: string, one: string, other: string): KnownPair => ({ one, other, same: false, section });

export const KNOWN_PAIRS: readonly KnownPair[] = [
  same("already-still-yet.md#stage-of-change", "Azozon hasn't walked yet, and may never.", "Up to now Azozon has not done any walking, and it is open whether that ever happens."),
  same("already-still-yet.md#stage-of-change", "Azozon has stopped walking for good.", "Azozon no longer walks, and this is permanent."),
  same("joins.md#standalone-phrase", "Azozon does nothing.", "There is no action that Azozon does."),
  same("comparatives.md#equatives-oe-shared-scale", "Azozon is as challenging as Alazun.", "Azozon and Alazun are challenging to an equal degree."),
  same("causation.md#only-if", "Azozon walks only if it rains.", "Without rain, Azozon does not walk."),
  same("because-and-iff.md#choosing-a-hinge", "There is rain because of the clouds.", "The clouds are the reason that rain exists."),
  same("for-a-sake.md#motive-tho-time-horizon", "I talk to feel connected in the long term.", "My talking is for the sake of connection, as something lasting."),
  same("bars.md#bars", "Azozon eats more strawberries than planned.", "The number of strawberries Azozon eats is above what the plan was."),
  same("causation.md#if", "There is rain if there are clouds.", "Given clouds, rain exists."),
  same("as-of.md#as-of", "Azozon sees the house as of 22 July.", "Azozon sees the house in its 22 July state."),
  same("tag-pronouns.md#naming-with-a-tag", "A dog (A) sees a cookie (O). A cat sees A. A walks.", "A dog sees a cookie. A cat sees that dog. The dog walks."),
  same("can-and-cant.md#ability", "Azozon can sing.", "Singing is something that Azozon is able to do."),
  different("already-still-yet.md#stage-of-change", "Alazun has already left, for good.", "Alazun has already left, for now."),
  different("already-still-yet.md#stage-of-change", "Alazun hasn't left yet, but will.", "Alazun hasn't left yet, and may never."),
  different("numeric-derivation.md#limit-polarity-stage", "Alazun writes a story in its beginning form.", "Alazun writes a story in its final form."),
  different("speech-moves.md#speech-act-statement-question-command", "Walk!", "Don't walk."),
  different("label-seams.md#reach-vowels", "Azozon said something untrue this once.", "Azozon is a type who says untrue things."),
  different("label-seams.md#reach-stacks", "Azozon is a teacher by circumstance.", "Azozon is not a teacher here."),
  different("because-and-iff.md#choosing-a-hinge", "There is rain because of the clouds.", "There is rain if and only if there are clouds."),
  different("bars.md#bars", "Azozon eats more strawberries than planned.", "Azozon eats as many strawberries as possible."),
  different("role-parts.md#content-of-the-event", "Azozon walks. Ahelan sees the reason for it.", "Azozon walks. Ahelan sees how much it was."),
  different("ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake", "Ahelan ought to sing; it's good for their health.", "Ahelan could try singing, to see whether it helps their health."),
  different("holder.md#naming-a-holder", "I gather Azozon thinks Alazun left.", "I gather some people think Alazun left."),
  different("as-of.md#as-of", "Azozon sees the house as of 22 July.", "Azozon sees the house as it would be on 23 July."),
];
