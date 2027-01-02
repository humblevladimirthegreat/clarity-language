// The named facts of a small world (docs/meta/truth-check.md#truth-facts): what a sentence claims beside who does what. A world
// holds each of them or not for each person and claim it is about, and nothing follows from one but itself.

/** What a named fact may be about: `who` it is of, whom it is `to`, the `claim` it is about, and the claim it goes `from`. */
export type FactPart = "who" | "to" | "claim" | "from";

/** Each named fact: its parts, whether it is an act of its person (saying, knowing), and what it says in words. Two rules that name one fact with the same parts claim the same thing. */
export const FACTS = {
  // Places and members (src/grammar/joins/, src/grammar/hooks/)
  at: { of: ["who"], says: "the person is at the place the sentence names" },
  // "Says where the sleeping happens, not who counts" (hooked-joins.md#hooked-joins): of the act, so another act of the same person may be elsewhere.
  there: { of: ["claim"], says: "what the claim says happens at the place the sentence names" },
  together: { of: ["claim"], says: "the claim holds of its people as one unit" },
  then: { of: ["from", "claim"], says: "the claim comes after the one it goes from" },
  asKnown: { of: ["claim"], says: "it is so as far as the speaker knows, exceptions left open" },
  knownTo: { of: ["who", "to"], says: "the person is known to the other" },
  including: { of: ["who"], says: "the person has something with them that the sentence leaves unstated" },
  with: { of: ["claim"], says: "someone or something is in the claim beside its people, left unstated" },
  like: { of: ["who", "to"], says: "the person resembles the other" },
  pairwise: { of: ["who", "to", "claim"], says: "the person does what the claim says to the other strictly, not only in general" },
  restFree: { of: ["claim"], says: "of everyone but the person, whichever one you pick is offered to do what the claim says" },

  // Links between claims (src/grammar/causation/, src/grammar/dependents/hinges.ts, src/grammar/speech/)
  reason: { of: ["from", "claim"], says: "the one claim is why the other holds" },
  against: { of: ["from", "claim"], says: "the one claim is an obstacle to the other" },
  makes: { of: ["who", "claim"], says: "the person makes the claim come about" },
  produces: { of: ["from", "claim"], says: "the one claim is how the other comes about" },
  during: { of: ["from", "claim"], says: "the one claim holds at the time of the other" },
  aim: { of: ["from", "claim"], says: "the speaker's aim for the one is that the other come about" },

  // What backs a claim, and whose it is (src/grammar/knowing/, src/grammar/residue/contrary.ts)
  watched: { of: ["claim"], says: "the speaker perceives it now" },
  remembered: { of: ["claim"], says: "the speaker perceived it and remembers" },
  told: { of: ["claim"], says: "the speaker was told so" },
  clues: { of: ["claim"], says: "the speaker has clues for it" },
  deduced: { of: ["claim"], says: "the speaker knows it by deduction" },
  gut: { of: ["claim"], says: "the speaker has a gut sense of it" },
  earlier: { of: ["claim"], says: "it was so at some time before now" },
  source: { of: ["who", "claim"], says: "the speaker has the claim from the person" },
  holds: { of: ["who", "claim"], says: "in the person's view it is so" },
  perceives: { of: ["who", "claim"], says: "in the person's view it is so, because the person perceives it now" },
  intends: { of: ["who", "claim"], says: "the person plans it" },
  imagines: { of: ["who", "claim"], says: "the person pictures it" },
  unexpected: { of: ["claim"], says: "the speaker did not expect it" },
  againstPlan: { of: ["claim"], says: "it goes against the speaker's plan" },
  againstReport: { of: ["claim"], says: "it goes against what the speaker was told" },
  againstClues: { of: ["claim"], says: "it goes against what the speaker worked out from clues" },

  // How things stand with a claim, and what is meant to come (src/grammar/residue/, src/grammar/intention/)
  pictured: { of: ["claim"], says: "the speaker pictures it" },
  planned: { of: ["claim"], says: "the speaker plans it" },
  wanted: { of: ["claim"], says: "the speaker wants it to be so" },
  hoped: { of: ["claim"], says: "the speaker hopes that it is so" },
  doubted: { of: ["claim"], says: "the speaker doubts that it is so" },
  decided: { of: ["claim"], says: "the speaker has decided on it" },
  expected: { of: ["claim"], says: "someone expects it to come about" },
  lasting: { of: ["claim"], says: "its outcome is still in effect" },
  usual: { of: ["claim"], says: "it was the usual pattern earlier" },
  able: { of: ["who", "claim"], says: "the person is able to" },
  yoursServes: { of: ["who"], says: "the person is the speaker's, and serves the sake the sentence names" },
  othersServes: { of: ["who"], says: "the person is not the speaker's, and serves the speaker's sake the sentence names" },
  cantForNow: { of: ["who", "claim"], says: "the person can't right now, though they usually can" },

  // What is said and asked (src/grammar/hooks/discourse.ts, src/grammar/dependents/stand-in-vowels.ts, src/grammar/fill-ask.ts)
  says: { of: ["who", "claim"], act: true, says: "the person says that it is so" },
  tells: { of: ["who", "to", "claim"], act: true, says: "the person tells the other so" },
  knowsWhether: { of: ["who", "claim"], act: true, says: "the person knows whether it is so" },
  knowsWho: { of: ["who", "claim"], act: true, says: "the person knows who it is that makes the claim so" },
  states: { of: ["who", "claim"], act: true, says: "the person makes the statement that it is so" },
  denies: { of: ["who", "claim"], act: true, says: "the person says that it is false" },
  orders: { of: ["who", "claim"], act: true, says: "the person orders that it be so" },
  seesStatement: { of: ["who", "claim"], act: true, says: "the person sees a statement that it is so" },

  // Parts, amounts and names (src/grammar/pronouns/, src/grammar/roles/, src/grammar/numbers/, src/grammar/compounds.ts)
  inTurn: { of: ["who", "to", "claim"], says: "in what the claim says, the one comes before the other, in time or in a line" },
  involves: { of: ["who", "claim"], says: "the person has a part in what the claim says, whichever part that is" },
  underWay: { of: ["claim"], says: "it is in the middle of happening" },
  toDeed: { of: ["from", "claim"], says: "the claim's act is done to what the doer of the other did, not to that person" },
  toManner: { of: ["from", "claim"], says: "the claim's act is done to the way the other was done" },
  toState: { of: ["from", "claim"], says: "the claim's act is done to the state the other left its person in" },
  toReason: { of: ["from", "claim"], says: "the claim's act is done to the reason for the other" },
  toExtent: { of: ["from", "claim"], says: "the claim's act is done to how much the other was" },
  labelled: { of: ["claim"], says: "the kind of the claim is narrowed by the label the word carries, and the label fits" },
  ranksHighest: { of: ["who"], says: "the person ranks highest on the scale in the group the speaker has in mind, which the sentence does not name" },
  ranksLowest: { of: ["who"], says: "the person ranks lowest on the scale in the group the speaker has in mind, which the sentence does not name" },
  holdsPlace: { of: ["who"], says: "the person holds the place the sentence names on the scale, one below the top, in the group the speaker has in mind, which the sentence does not name" },
  atValue: { of: ["claim"], says: "the kind of the claim has the number of the word in its own structure" },
  barely: { of: ["claim"], says: "it clears the mark by a hair" },
  almost: { of: ["claim"], says: "it falls short of the mark by a hair" },
  partly: { of: ["claim"], says: "it is so in part, whether or not it is so in full" },
  thisOnce: { of: ["claim"], says: "the claim is of this one stretch of doing" },
} as const satisfies Record<string, { of: readonly FactPart[]; act?: true; says: string }>;

export type FactName = keyof typeof FACTS;
