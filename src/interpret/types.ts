/**
 * The reading: what one clause says (docs/meta/interpreter.md#terms). These types are the contract every consumer
 * reads; no consumer adds its own fields.
 */
import type { FrameFamily, PairKind } from "../parse/scope.js";
import type { AnaphorBind, AnswerRecord, Clause, LexWord, NumberStem, Series, SharedRecord, Pos } from "../parse/types.js";

export type { FrameFamily, PairKind };

/** A role a claim holds a term in: the noun roles' jobs in `form.roleLetter` (`ROLE`). */
export type ClaimRole = Extract<Pos, "subject" | "object" | "extraNoun">;

/** `<text>:<utterance>.<body>` plus a clause path: `/m<i>` a clause-join member, `/d` a dependent, `/i<at>` an island, `/q<at>.<i>` a quote's reading. */
export type ReadingId = string;

/** What one clause says: its claim, the frames on it and their order, its links, and what the reader could not place (interpreter.md#terms). */
export type Reading = {
  id: ReadingId;
  /** Into the ParseResult; never a copy. A quote's readings point into the quote's own parse. */
  source: { utterance: number; body: number; clause: Clause };
  /** Frames on the clause, in text order: whole-clause frames (with the turn's edge frames) first as the resolve stage gives them, then the rest as met. */
  frames: Frame[];
  /**
   * Which frame covers which, copied from `ParseResult.resolve.scope`, then each whole-clause frame over each polarity
   * frame on a term of the claim (rule 2, `overTermDenials`): that entry's `under` is on the term, not in `frames`.
   */
  order: FrameOrder[];
  /** Pairs that do not commute and that no rule orders; no reader, consumer, or host picks. */
  unordered: [Frame, Frame][];
  /**
   * Stance words a `/th/` join closes, as one list each, in text order (verb-and-stance-joins.md#stance-joins). Absent
   * when the clause has none.
   */
  stanceLists?: StanceList[];
  /** The bare clause: verb, role-filled arguments, predicate, details. */
  claim: Claim;
  /** Pointers from this reading to others: pronouns, tags, answers, stand-ins (interpreter.md#links). */
  links: Link[];
  /** Constructions the reader could not place. */
  unread: Unread[];
  /**
   * A short reply's person terms (speaker, listener, `zaya`) by the reading each was said in (fill-ask-jobs.md#short-replies):
   * a carried pointer keeps the people of its own turn, so `hal.` after another speaker's `zuwen vowurol.` still means
   * them. Absent when the reply holds none.
   */
  people?: Map<Term, ReadingId>;
  /** The log speaker who said each of those terms (log.ts); a host reads whose *I* or *you* a carried one is. */
  saidBy?: Map<Term, string>;
};

/**
 * A `/th/` join that closes stance words: the joined stance frames as one list, with the join's own frame (if its series
 * row is a frame) over the list, not over the clause (verb-and-stance-joins.md#stance-joins,
 * verb-and-stance-joins.md#stance-join-reach). One stance word closed is a list of one. What denying or ranking the list
 * means is the consumer's, from set-joins.md and rank-joins.md; the reader only copies the tree.
 */
export type StanceList = {
  kind: "stanceList";
  /** The join's classification-table key (`joinSeries:<series>`). */
  key: string;
  construction: string;
  /** verb-and-stance-joins.md#stance-joins. */
  anchor: string;
  /** The join word that closes the list. */
  join: LexWord;
  /** The join word's own values: `series`, as on a list term. */
  values: Record<string, string>;
  /**
   * What the join closes, in text order (`HUnit.closes`): stance frames, the same objects as in the reading's frames,
   * and an earlier stance list in the run, which stands for its whole fence. Pointers, never copies.
   */
  members: (Frame | StanceList)[];
  /** The join's frame where its series row is a frame: polarity (`u`, `ue`), binder (`ua`, `uo`). Absent for a structure series. */
  inner?: Frame[];
  /** `/w/` words right before the join: a detail that covers the whole list. */
  details?: Detail[];
};

export type FrameOrder = { over: Frame; under: Frame; kind: PairKind; anchors: string[] };

export type Claim = {
  verb?: Term | undefined;
  roles: Partial<Record<ClaimRole, Term>>;
  /** Clause-level `/ɡ/`: what the subject is. */
  predicate: Term[];
  details: Detail[];
  /** A clause join: one reading per member, held by a list term (reader rule 1). */
  clauses?: Term;
  /**
   * The subject an instruction to the one told leaves out (`dorl vehohel`, stand-in-vowels.md#stand-in): a pointer to the
   * outer sentence's `/b/`, on the stand-in's word (read-told.ts). The reading as written keeps it here, since no word of
   * the claim says it; the normal pass makes it the subject.
   */
  told?: Term;
};

/** A construction that changes the claim's truth, force or owner: a speech act, a negation, a say word, a stance, a holder, a condition (interpreter.md#terms). */
export type Frame = {
  family: FrameFamily;
  /** The construction id the word carries for this row, or the table key when no id names it. */
  construction: string;
  /** Its classification-table key. */
  key: string;
  /** The owning grammar section. */
  anchor: string;
  /** The words that carry the frame, pointers into the parse. */
  words: LexWord[];
  /** The word's own typed fields, copied (a say word: reach, part, answer, ending, and on `v` with no party its `source`; a question: ask). */
  values: Record<string, string>;
  /** Whose it is: a holder, the one with the say, the addressee. */
  party?: Term;
  /** The clause it embeds: a condition, a quote. */
  content?: Reading[];
  /** The hosted `/b/`: a hinge's condition noun, a channel's source, a feeling word's urge landmark (how-you-feel.md#urge-landmark). */
  hosted?: Term;
  /**
   * Frames held inside this one: the stance or intention a contrary zone holds (contrary-to.md#contrary-to-stance), or
   * a tone mark on the frame's own word (tone-marks.md#showing-your-tone: "A mark may go on any word, including act words").
   */
  inner?: Frame[];
  /** Words that describe the frame's own word: a call's or a reaction's `gl-`, `/w/` and `/ɡ/` words (speech-moves.md#vocative, more-turn-words.md#describe-turn-word). */
  details?: Detail[];
  /**
   * A restrictor's occasions, in text order (restrictors.md#only-when-never-hal): an `/h/` one's are the claim's details
   * for the `/h/` words its list holds; a `/w/` one's, the adjective's details for the plain `/w/` words right before it
   * (restrictors.md#on-the-following-adjective-w). The details stay where they are; the frame points at them.
   */
  occasions?: Detail[];
  /** The resolve stage's member tag, where a pair row tells members apart. */
  member?: string;
  /**
   * That tag where the frame's word alone tells the member (scope-profiles.ts `wordMember`): `prescription`, `feeling`,
   * `openAttitude`. For the readers only: the word's own `values` say it already, so nothing shows or compares it.
   */
  wordMember?: string;
  /** A holder's host stance, NOTIONAL or intention. */
  holderHost?: true;
};

/** A construction that narrows the claim without changing it: place, time, manner, degree (interpreter.md#terms). */
export type Detail = {
  /** `detail:<kind>` without the prefix: adverb, place, time, degree, adjective, relation, likeness, range, hook, aside, island, bound (a hooked join's landmark). */
  kind: string;
  /** The construction id the word carries for this row, or the table key when no id names it. */
  construction: string;
  /** Its classification-table key. */
  key: string;
  /** The owning grammar section. */
  anchor: string;
  /** The words that carry the detail, pointers into the parse. */
  words: LexWord[];
  /**
   * The label a date of the claim with no word of its own stands for: a channel's or PLAN's date, whose word the stance
   * keeps as its hosted term (read-units.ts `channelDate`). `detailNumber` reads it, so the date is `h_#22,7`'s; it is no place
   * of the word.
   */
  label?: LexWord;
  /** The relation word a resume says again (`hewem` for `hewer`, `habam` for `habar`), whose word spells the detail (`plainWords`); it is no place of the word. */
  resumes?: LexWord;
  /** What the word says beyond its root, so a consumer never tests a spelling. */
  values: Record<string, string>;
  /** A nested reading: a scope island's chunk, an aside. */
  content?: Reading[];
  /** The landmark or content of a hosted `/b/`. */
  hosted?: Term;
  /** Details of this detail (`/w/` on an adverb or adjective). */
  details?: Detail[] | undefined;
  /** Frames that reach only this word (adjective reach), nested here by rule 2, and a tone mark on the word. */
  frames?: Frame[] | undefined;
  /** A verb's stem resumed on a `/ɡ/` word every member of a list shares (`zalazun zam gowuror`), as a predicate's own ({@link Recast}). */
  recast?: Recast;
};

/**
 * A recast resume (resume-sense.md#resuming-in-a-different-role): `action`, a noun's stem on `/v/`, the same action
 * again, now involving that noun's referent; `underway`, a verb's stem on `/ɡ/`, in the middle of that same event.
 * `of` is the term read from the word it resumes, and `event` the reading whose claim holds that word (read-recast.ts).
 */
export type Recast = { kind: "action" | "underway"; of: Term; event?: Reading };

/**
 * What a role of a reading names: a thing by its head word, the speaker, listener or `we`, a pronoun, or a blank. A term's
 * `frames` reach only its word: an adjective-reach stance (rule 2), or a tone mark on the word or span
 * (tone-marks.md#showing-your-tone).
 */
export type Term =
  | {
      kind: "thing";
      head: LexWord;
      root: string;
      /** The head word is a name: its ending is `-n` or `-ln`, and its row does not say it names nothing. */
      named: boolean;
      /**
       * The head word's ending, which says how to take the root (`ending`: `l` a new concrete one, `m` the abstract
       * sense, `n` a name, `ln` an instance of a name, `r` a resume; word-endings.md), `plural: "x"` for the set built
       * on the word, an anchor and its associates, or with `group: "indefinite"` some of a kind, on a first mention in
       * `-l` or `-m` (plurality.md#associative), and `citation: "bare"` for a word with no role letter
       * (word-endings.md#citation-forms). On a verb `plural: "x"` is one shared act, and `coAgents: "unnamed"` says
       * that others the clause does not name share it, where its subject names one (collectives.md#verbs-v).
       */
      values?: Record<string, string>;
      details: Detail[];
      frames?: Frame[];
      /** The join word of a kind reference (`zuan`, universals-domains.md#kind-reference), placed with the head. */
      join?: LexWord;
      recast?: Recast;
    }
  | {
      kind: "speaker" | "listener" | "we";
      word: LexWord;
      /** The word's `plural` and `ending`, as on a thing. */
      values?: Record<string, string>;
      details?: Detail[];
      frames?: Frame[];
    }
  | {
      kind: "pronoun";
      word: LexWord;
      /** The topic or the generic pronoun, as the resolve stage tells them apart (topic.md#topic-pronoun, pronouns.md#generic-pronoun). */
      sort?: "generic" | "topic";
      /** The resolve stage's bind: the word the pronoun points back to. */
      bind?: AnaphorBind;
      /** The term already read from the bound word; never bound here (reader rule 6). */
      antecedent?: Term;
      /** Of a tag pair on `-r` or `-n` (`zwaor`, tag-pronouns.md#tag-pairs), the term of each tag it names, in its vowels' order. */
      antecedents?: Term[];
      /**
       * A share, a role pointer or a tag on `-m` (pronouns.md#share, tag-pronouns.md#naming-with-a-tag): the participant's part in the event, a term of its own and
       * never the participant, so a share has no `antecedent`. `of` is the term read from the word the resolver's bind
       * names, the one whose part it is, and `event` the reading whose claim holds that word, absent when the word is
       * outside the readings of this parse (an aside's share of a word outside it). `values.part` says which part, or
       * `parts` the two that a tag pair's people filled (`dwaom` after *A tells O*, tag-pronouns.md#tag-pairs). `who` is
       * there where others filled a part too, whose shares are their own (`dwam` after *A and O walk*): whose it is, as
       * {@link tagShare} (read-terms.ts) counts them.
       */
      share?: { of: Term; event?: Reading; parts?: Pos[]; who?: string };
      /**
       * The event of a role pointer that names a part of it (`values.names` `part`: pronouns.md#whoever-it-was,
       * role-parts.md#content-of-the-event): the reading whose claim holds the bound word, found as a share's is. The
       * pointer keeps its `antecedent`, the event's predicate or the participant whose state it is, but never stands for
       * it (`eventPart`, steps.ts). Of a role compound on `-r` (`zwuzowuror`, roles.md#the-extra-b-party-b), the reading
       * whose verb it resumes: it names that event's participant in `values.part`.
       */
      event?: Reading;
      /**
       * A bound pronoun's ending, which says which one it names (`ending`: `r` the same one, `l` a new one, `m` a share;
       * pronouns.md#a-new-one, #share), and a resume's pinned sense (`sense`: `l` / `m`; resume-sense.md#resume-sense).
       */
      values?: Record<string, string>;
      details?: Detail[];
      frames?: Frame[];
    }
  | {
      kind: "blank";
      word: LexWord;
      /** The blank's join word: its `series` (which question it asks, fill-ask-roles.md#fill-ask-arity), `ending` and `hook`. */
      values?: Record<string, string>;
      details?: Detail[];
      frames?: Frame[];
    }
  | {
      kind: "literal";
      word: LexWord;
      /** The span's or foreign word's payload, as the parse gives it (`writingSpan`, `foreign`). */
      payload: string;
      values?: Record<string, string>;
      /** A mention's cite `[…]`: its Ageben words read as their own text, as a quote's are (spans-as-words.md#mention). */
      content?: Reading[];
      details?: Detail[];
      frames?: Frame[];
    }
  | {
      kind: "number";
      word: LexWord;
      stem: NumberStem;
      /** The number's ending, spoken or written as its mark (`ending`: `l` exact, `m` about, `n` named; number-markers.md#number-endings). */
      values?: Record<string, string>;
      details?: Detail[];
      frames?: Frame[];
    }
  | {
      kind: "list";
      /** The join that closes the list (its last part's join). */
      join?: LexWord;
      members: Term[];
      /** The resolve stage's records for the words every member shares. */
      shared: SharedRecord[];
      /** The closing join word's values, as its part has them; empty when no join closes the list. */
      values: Record<string, string>;
      /**
       * The tree's parts: each part's members and the join that closes it, with that join's `values` (as `values` has
       * the last one's), and the SHARED words right after that join (the same objects as in `sharedDetails`). A part
       * whose join has the unpicked marker before it holds it in `details`, its ending in `values.unpicked` (knowing.md#when-unsure).
       */
      parts: { members: Term[]; join?: LexWord | undefined; values?: Record<string, string>; shared?: Detail[]; details?: Detail[] }[];
      /** List-reach frames (a `u` list join denies only its items, rule 2). */
      frames?: Frame[];
      /** A hooked join's bound: which members count (hooked-joins.md#hooked-joins). Its hook is in `values.hook`, its landmark is `hosted`. */
      bound?: Detail;
      /**
       * The words after a join that every member shares (list-structure.md#a-word-for-the-whole-list): one detail per shared
       * word, read by its class (a frame-class word nests in `frames`, rule 2), with its own hosted words and modifiers.
       * `values.role` is the resolve stage's shared role where `shared` has a record for it; an equative's factor
       * (`npJoinClose.factor`) sits in its scale's `details`.
       */
      sharedDetails?: Detail[];
    }
  /**
   * A content clause. `named` is the series' job of the `-rn` noun that names its kind of speech act (`darn` `and`,
   * `daorn` `inOrder`: stand-in-roles.md#speech-act-verbs), absent after `darl` and after an `-rn` verb. Its `details` are the
   * words on its stand-in word, as on a noun's (dependents.md#dependent-clauses: `darl gamahum`). `content` is the job of
   * the stand-in's vowel when it brings no statement but an instruction, a question or something to avoid
   * (stand-in-vowels.md#stand-in), a speech-act verb's too (`contentKind`, steps.ts).
   */
  | { kind: "clause"; reading: Reading; named?: string; content?: Series; details?: Detail[] }
  /**
   * A cite span: its words are readings with their own act word and frames; words that are no sentence are its
   * `fragment` instead, and its `readings` are empty. Its `details` are the words on the span, as on a noun's.
   */
  | { kind: "quote"; word: LexWord; readings: Reading[]; fragment?: FragmentPart[]; details?: Detail[]; frames?: Frame[] };

/**
 * A word of a cite whose words are no sentence (spans.md#writing: "Ahelan sang the words “Onuren Alazun.”"), in
 * written order: its spelling, the quoted words being exact, or an aside among them (`th(hugowul)`), the quoted
 * speaker's remark, with its role and its own readings (span-nesting.md#nesting).
 */
export type FragmentPart = { spelling: string } | { aside: Pos; readings: Reading[] };

/** What a link points by: a pronoun's antecedent, a linker's earlier sentence, an answer's blank, and the rest (interpreter.md#links). */
export type LinkKind =
  | "anaphor"
  | "linker"
  | "discourse"
  | "hookResume"
  /** A stand-in or a speech-act verb to its clause: the dependent after it, or the next sentence when a period comes right after it. */
  | "standIn"
  | "standInBack"
  | "shared"
  | "verbShared"
  /** *The more …, the more …*: the two scales of a clause join on `oe` or `uo` move together or apart (`reading:covarying`). */
  | "covarying"
  | "pairing"
  | "answer"
  | "polar"
  /**
   * A plain sake word alone, with no claim (thanks-and-sorry.md#saying-thanks, #saying-sorry), to the sentence before
   * it, the act whose sake it says was met or hurt; with no sentence before it, no `to`.
   */
  | "sakeAct"
  | "tag"
  | "topic"
  /** A hinge's condition or a channel's grounds in the next sentence (`blarl`, `barl`). */
  | "grounds"
  /** A channel, holder, NOTIONAL or dated offset carried over a later bare sentence: points to the reading that set it. */
  | "carriedFrame"
  /** A question's NOTIONAL frame to the supposition it asks inside: the latest stated NOTIONAL reading in the log. */
  | "supposition"
  /** Singular *you* (`zawan`) to the call that settles who it is: the speaker's latest call, the `listener` discourse slot. */
  | "listener"
  /**
   * *I* (`zuwen`, `bluwen`), whoever says the words it is in (here-there.md#deixis): inside a cite span to the reading
   * that tells the quote, whose teller the quoted person is; anywhere else, after `darl` too, no `to`: the turn's speaker.
   */
  | "speaker"
  /** Plural *you* (`zawanx`) to one call that names someone it covers, the `addressees` discourse slot; one link per call. */
  | "addressees";

/** A pointer from one reading to another: a pronoun, a tag, an answer filling a blank, a stand-in (interpreter.md#terms). */
export type Link = {
  kind: LinkKind;
  /** Its classification-table key (`anaphor:<kind>`, `shared:<role>`). */
  key: string;
  /** The owning grammar section. */
  anchor: string;
  /** The words that carry the link. */
  words: LexWord[];
  /**
   * linker, discourse, polar, standIn, standInBack: the word's `gloss` (`therefore`, `instead`, `yes`, `that-clause`),
   * plus `series` and `ending` where the word is a vowel series and an ending (a hook, a polar word, a stand-in).
   * verbShared: `part`, the role letter of the noun the joined verbs share, or `h` for a shared `/h/` adverb after the
   * join (verb-and-stance-joins.md#vp-clause-forms).
   * covarying: `direction`, `same` on `oe` (the two scales rise together) or `opposite` on `uo` (the second falls as the
   * first rises), and `scales`, each clause's scale in clause order (`frequency,amount`); the number that names a scale
   * carries it in its own `values.scale` (comparative-arity.md#covarying).
   */
  values?: Record<string, string>;
  /**
   * standIn: the unpicked marker beside the stand-in, its ending then in `values.unpicked` (stand-in-vowels.md#stand-in).
   * verbShared on `h`: the shared adverb, the same object as its claim detail. discourse, hookResume: the degree words
   * and asides right before the hook (in-clause-hooks.md#hook-w).
   */
  details?: Detail[];
  /**
   * The tone marks on the word that carries the link, where that word has no term, detail or frame of its own (a polar
   * word, a linker, an opening hook; tone-marks.md#showing-your-tone). discourse, hookResume: also the restrictors and
   * mood words right before the hook (`wal ar`). Absent when there are none.
   */
  frames?: Frame[];
  /** The reading it points to, where the tree or the resolve stage names one. */
  to?: ReadingId;
  /** anaphor: the resolve stage's bind. */
  bind?: AnaphorBind;
  /** shared: the resolve stage's shared-word record. */
  shared?: SharedRecord;
  /** answer: the resolve stage's record of the blanks the answer fills. */
  answer?: AnswerRecord;
  /**
   * grounds: the frame whose content the next sentence is; carriedFrame: the frame carried; supposition: the supposed
   * reading's NOTIONAL frame; listener: the call (`edge:vocative`) in `to` that settles who *you* is, absent when that
   * reading calls several; addressees: the call in `to` whose party *you all* covers.
   */
  frame?: Frame;
  /**
   * listener, addressees: with no call to point to, the speakers *you* is instead, as the parse names them
   * (`ResolveInfo.speakers`): for singular *you* the other one when two people are talking (speech-moves.md#vocative),
   * for plural *you* everyone else in the conversation so far (collectives.md#addressing-several-people). Absent when
   * there is a call, or no one to name.
   */
  speakers?: string[];
  /**
   * carriedFrame: the reading's own speaker attitudes and feeling words, which sit over the carried frame
   * (evidentiality.md#carry-forward). The carried frame covers the claim, never your own stance. Absent when there are none.
   */
  coveredBy?: Frame[];
  /** pairing: the list terms the *respectively* list pairs with, from the resolve stage's `PairingRecord` (one in every doc example; never picked between). */
  partners?: Term[];
  /** pairing: the list term whose join *respectively* sits right before (list-structure.md#respectively). */
  list?: Term;
  /** tag (`slot:tag`): the term the tag names, the phrase right before it or the whole list after a join (tag-pronouns.md#naming-with-a-tag). */
  tagged?: Term;
  /** linker: what a described topic word (`xodozel gadamul`, `xazozor om blalazun`) is about, with its `details` on that term (topic.md#topic). */
  topic?: Term;
  /**
   * hookResume: the detail whose `hosted` is the landmark it points back to (in-clause-hooks.md#hook-resume): the
   * extra-noun hook that named it, in the reading `to` names, or for a landmark no extra-noun hook named (a hooked
   * join's, a hosted `bl-` word) a detail of the point-back hook itself. Absent when no landmark is in play.
   */
  resumed?: Detail;
};

export type Unread = {
  /** The construction id, or the table key when no id names it. */
  construction: string;
  key?: string;
  word?: LexWord;
  /**
   * `dropped`: no code of the reader met the word, and the word accounting found it missing. `doubled`: two parts of the
   * reader each read the word as theirs (interpreter.md#every-word).
   */
  reason: "noRow" | "unknownWord" | "unplaced" | "quoteParse" | "dropped" | "doubled";
};
