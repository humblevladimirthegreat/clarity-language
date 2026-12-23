/**
 * The school's scenarios, played in the sandbox: each quest names the grammar it needs by construction id
 * (its area follows from them), a goal over world state and the log, what its model for the reachability check
 * is about (quest-model.ts builds the rest from the verb records), and walkthrough scripts written as morph gloss (spelled
 * by gloss-inverse, so a respelling needs no retie).
 * A name in a gloss is a `{concrete}` slot (`y-{guard}`), filled from the lexicon by {@link expandGloss}.
 */
import { namedEnglish } from "../closed-roots.js";
import type { GameLexicon } from "./lexicon.js";
import type { QuestModel } from "./quest-model.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { Log } from "../interpret/log.js";
import { forceOf } from "../interpret/run.js";
import { ASKER, NARRATOR } from "./memory.js";
import { SANDBOX } from "./scene.js";
import type { World } from "./types.js";

/** Fill each `{concrete}` slot with the name label of that row's root (`y-{guard}` is the guard called by title). */
export function expandGloss(gloss: string, lex: GameLexicon): string {
  return gloss.replace(/\{([a-z-]+)\}/g, (_, concrete: string) => namedEnglish(lex.root(concrete)));
}

export type Quest = {
  id: string;
  title: string;
  /** Construction ids the quest is about; the furthest one's section is its area. */
  needs: string[];
  /** Checked after each turn, and the quest stays done once met, so a goal may read the log's last turns. */
  goal(world: World, log: Log): boolean;
  /** Shown when the goal is reached. */
  done: string;
  model: QuestModel;
  /** Ways through, one sentence per line as morph gloss, each from a fresh sandbox. */
  walkthroughs: string[][];
};

const heldBy = (world: World, id: string, by: string) => {
  const place = world.entities[id]?.place;
  return place?.rel === "held" && place.by === by;
};

/** Whether a character has answered the player's question whether `id` is so (*Is the book red?*). A claim of the player's own asks nothing. */
const toldWhatItIsLike = (log: Log, id: string): boolean =>
  log.entries.some((entry, i) => {
    const about = entry.referents?.roles;
    if (entry.speaker === ASKER || entry.speaker === NARRATOR || about?.[ROLE.subject] !== id || about.place) return false;
    const asked = log.entries.slice(0, i).findLast((e) => e.speaker === ASKER);
    return !!asked?.readings.some((r) => forceOf(r) === "question" && r.claim.predicate.length > 0);
  });

export const QUESTS: Quest[] = [
  {
    id: "open-door",
    title: "Call the guard and have the door opened",
    needs: ["sentence.turnWord.Vocative", "force.orExactlyOne"],
    goal: (world) => world.entities["door"]?.state.includes("open") ?? false,
    done: "The way to the study is open.",
    model: { start: SANDBOX, about: ["guard", "door"], goal: { "door.open": "yes" } },
    walkthroughs: [
      ["y-{guard}", "y-command | v-open | d-door"],
      ["y-{door} | y-command | v-open"],
    ],
  },
  {
    id: "ask-color",
    title: "Ask whether the book is red",
    // *The book* is a resume (pronouns.md#resume-r), so this quest sits after the calls-and-commands stretch of the path.
    needs: ["sentence.turnWord.Vocative", "force.rankMore", "resolve.content.unbound"],
    goal: (_world, log) => toldWhatItIsLike(log, "book"),
    done: "Now you know the colour of the book.",
    model: {
      start: SANDBOX,
      about: ["guard", "book"],
      own: [{ name: "player asks guard whether the book is red", pre: { called: "guard" }, post: { told: "yes" } }],
      goal: { told: "yes" },
    },
    walkthroughs: [["y-{guard}", "y-question | z-←book | g-red"]],
  },
  {
    id: "deliver-book",
    title: "Ask where the book is, find it with the magnifier, and give it to the teacher",
    needs: ["force.rankMore", "resolve.content.unbound", "hook.add", "hook.replace"],
    goal: (world) => heldBy(world, "book", "teacher"),
    done: "The teacher has the book back.",
    model: { start: SANDBOX, about: ["guard", "teacher", "door", "magnifier", "book"], goal: { book: "teacher" } },
    walkthroughs: [
      [
        "y-{guard}",
        "y-question | z-←book | [at | bl-wh]",
        "z-speaker | d-←magnify | v-carry",
        "y-command | v-open | d-door",
        "z-speaker | v-go | [in | bl-←room]",
        "z-speaker | d-←book | v-find",
        "z-speaker | d-←book | v-carry",
        "z-speaker | d-←book | v-give | b-{hibiscus}",
      ],
    ],
  },
];
