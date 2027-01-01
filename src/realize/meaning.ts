/**
 * The meaning view (docs/meta/realizer.md#meaning-view): a reading with its form taken out. The realizer reads only
 * this view, so a text it writes can differ from the original only where the view lacks a meaning. `project` is the one
 * door from a reading to the view: no `Meaning*` type holds a `LexWord`, a construction id, an anchor, a word position
 * or a pointer into the parse.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { memberText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { AnaphorKind, LexWord, NumberStem, Pos, SharedRole } from "../parse/types.js";
import type { Detail, Frame, FrameFamily, Link, LinkKind, PairKind, Reading, ReadingId, StanceList, Term } from "../interpret/types.js";
import { carriedOf } from "../interpret/reply-record.js";
import { resumedWord } from "../interpret/read-context.js";
import { resumedLabel } from "../parse/morph-gloss.js";
import { hookCompoundCode } from "../forms/hook-compounds.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";

/** The field types the view names, so a realizer file needs no import from the parser's types. */
export type { FrameFamily, NumberStem };

/** One root of a thing's stem: its lexicon row's concrete sense, or its spelling when no row gives one. */
export type MeaningRoot = { sense: string } | { spelling: string };

/** One reading of a sentence without its form: its frames, their order, its stance lists, its claim and its links. */
export type MeaningReading = {
  id: ReadingId;
  /** The reading's frames, in the reading's order. */
  frames: MeaningFrame[];
  /** Which frame covers which, as indices into `frames`. */
  order: { over: number; under: number; kind: PairKind }[];
  /**
   * Which whole-clause frame covers a polarity frame on a term of the claim (rule 2, interpreter.md#pair-table): `over`
   * indexes `frames`; `term` names the term by its place in the claim (`verb`, a role letter `z` / `d` / `b`,
   * `predicate.N` or `clauses`, then `.members.N` for each list member down), and `frame` indexes that term's `frames`.
   */
  termOrder?: { over: number; term: string; frame: number; kind: PairKind }[];
  /** Pairs no rule orders, as indices into `frames`, each pair in text order. */
  unordered: [number, number][];
  stanceLists?: MeaningStanceList[];
  claim: MeaningClaim;
  links: MeaningLink[];
  /** The reader left a construction unplaced: the round trip skips the reading, with the reason `unread`. */
  unread?: true;
  /**
   * A short reply's sentence before (fill-ask-jobs.md#short-replies, questions.md#fill-ask): the view of the
   * reading the reader put this one's words in (`carriedOf`, src/interpret/reply-record.ts). What the reply itself said is
   * `saidOf` this view.
   */
  replyTo?: MeaningReading;
};

/**
 * The frames on the claim's terms that are not among the reading's frames, each by its term's place (`termOrder`): the
 * verb, the roles, the predicate and the clause join, then list members down; a clause member is a reading of its own.
 */
function termFrames(reading: Reading): Map<Frame, { term: string; frame: number }> {
  const out = new Map<Frame, { term: string; frame: number }>();
  const walk = (term: Term | undefined, path: string): void => {
    if (!term || term.kind === "clause") return;
    (term.frames ?? []).forEach((frame, at) => out.set(frame, { term: path, frame: at }));
    if (term.kind === "list") term.members.forEach((member, at) => walk(member, `${path}.members.${at}`));
  };
  const claim = reading.claim;
  walk(claim.verb, "verb");
  for (const role of CLAIM_ROLES) walk(claim.roles[role], role);
  claim.predicate.forEach((term, at) => walk(term, `predicate.${at}`));
  walk(claim.clauses, "clauses");
  for (const frame of reading.frames) out.delete(frame);
  return out;
}

/** The bare clause: its verb, its `z`, `d` and `b` roles by letter, its predicate words, its details and its clause-join members. */
export type MeaningClaim = {
  verb?: MeaningTerm;
  roles: Partial<Record<ClaimRole, MeaningTerm>>;
  predicate: MeaningTerm[];
  details: MeaningDetail[];
  clauses?: MeaningTerm;
};

/** A frame (a stance, act, condition, hook, new member …): its family, its key and the reader's `values`, with what it holds. */
export type MeaningFrame = {
  family: FrameFamily;
  key: string;
  values: Record<string, string>;
  party?: MeaningTerm | undefined;
  content?: MeaningReading[] | undefined;
  hosted?: MeaningTerm | undefined;
  inner?: MeaningFrame[] | undefined;
  details?: MeaningDetail[] | undefined;
  /** The claim details the restrictor covers: the same objects as in the claim's `details`. */
  occasions?: MeaningDetail[] | undefined;
  member?: string | undefined;
  /** The member its word alone tells (`Frame.wordMember`), for the pair table; no comparison reads it. */
  wordMember?: string | undefined;
  /** The label of the word a word on **-r** resumes, as the parser glosses the resume (`resumedLabel`); a gloss only, which no comparison reads. */
  resumes?: string | undefined;
  holderHost?: true | undefined;
};

/**
 * Whether a frame is a first mention by its nouns: a new member a first-mention noun or an and-list of them brings in
 * (joins.md#everything-ua), not a join that stands for its member (`zal godozel`, *no dog*; `zar`, *something*), whose
 * frame carries the join's series. Two such first mentions say the same in either order ("you can move the subject,
 * the direct object and the verb around without changing who did what", clause.md#direct-object-d), so the comparison
 * leaves out an order entry between them (equal-readings.md#the-comparison) and the realizer writes them in the default order.
 */
export const isNounFirstMention = (frame: MeaningFrame): boolean => frame.family === "binder" && frame.key === "slot:newMember" && frame.values["series"] === undefined;

/** A detail on the claim or a term (adjective, adverb, number, hook, relation …): its kind, its key and the reader's `values`. */
export type MeaningDetail = {
  kind: string;
  key: string;
  values: Record<string, string>;
  /** The label of the word a word on **-r** resumes, as the parser glosses the resume (`resumedLabel`); a gloss only, which no comparison reads. */
  resumes?: string | undefined;
  content?: MeaningReading[] | undefined;
  hosted?: MeaningTerm | undefined;
  details?: MeaningDetail[] | undefined;
  frames?: MeaningFrame[] | undefined;
};

/** A list of stances joined by one join word: its key, the join's `values` and its members. */
export type MeaningStanceList = {
  key: string;
  values: Record<string, string>;
  /** Stance frames and earlier lists, the same objects as in the reading's `frames` and `stanceLists`. */
  members: (MeaningFrame | MeaningStanceList)[];
  inner?: MeaningFrame[] | undefined;
  details?: MeaningDetail[] | undefined;
};

type Attached = { details?: MeaningDetail[]; frames?: MeaningFrame[] };

/** What fills a role, the verb or the predicate, by `kind`: a thing, a person, a blank, a pronoun, a literal, a number, a list, a clause or a quote. */
export type MeaningTerm =
  | {
      kind: "thing";
      /** The stem: parts joined by `x`, each a run of roots. */
      stem: MeaningRoot[][];
      named: boolean;
      /** A name is an identity: its root spelling, as written. */
      name?: string | undefined;
      /** The reader's `values`: the head's `ending`, `plural` and `citation`. */
      values: Record<string, string>;
      /** The label of the word a word on **-r** resumes, as the parser glosses the resume (`resumedLabel`); a gloss only, which no comparison reads. */
      resumes?: string | undefined;
      details: MeaningDetail[];
      frames?: MeaningFrame[];
    }
  | ({ kind: "speaker" | "listener" | "we"; values?: Record<string, string> | undefined } & Attached)
  | ({ kind: "blank"; values?: Record<string, string> | undefined } & Attached)
  | ({ kind: "pronoun"; sort?: "generic" | "topic" | undefined; bind?: AnaphorKind | undefined; antecedent?: MeaningTerm | undefined; share?: { of: MeaningTerm } | undefined; values?: Record<string, string> | undefined; resumes?: string | undefined } & Attached)
  /** A mention's cite has `content`: its words' readings, as a quote's `readings` (spans-as-words.md#mention). */
  | ({ kind: "literal"; payload: string; values?: Record<string, string> | undefined; content?: MeaningReading[] | undefined } & Attached)
  | ({ kind: "number"; stem: NumberStem; values?: Record<string, string> | undefined } & Attached)
  | {
      kind: "list";
      members: MeaningTerm[];
      /**
       * The tree's parts, each with its members (the same objects as in `members`), its join's `values` and the SHARED
       * words right after its join (the same objects as in `sharedDetails`); a part whose join has the unpicked marker
       * before it holds the marker in `details` and its ending in `values.unpicked` (knowing.md#when-unsure).
       */
      parts: { members: MeaningTerm[]; values?: Record<string, string> | undefined; shared?: MeaningDetail[] | undefined; details?: MeaningDetail[] | undefined }[];
      shared: { role: SharedRole }[];
      values: Record<string, string>;
      frames?: MeaningFrame[] | undefined;
      bound?: MeaningDetail | undefined;
      sharedDetails?: MeaningDetail[] | undefined;
    }
  /** A content clause; its `details` are the words on its stand-in word (dependents.md#dependent-clauses: `darl gamahum`). */
  | { kind: "clause"; reading: MeaningReading; details?: MeaningDetail[] | undefined }
  /** A cite whose words are no sentence has a `fragment`: each word's spelling, an identity, or an aside's readings. */
  | { kind: "quote"; readings: MeaningReading[]; fragment?: MeaningFragmentPart[]; details?: MeaningDetail[]; frames?: MeaningFrame[] };

/** A word of a cite whose words are no sentence (interpret/types.ts `FragmentPart`): its spelling, or an aside with its letter. */
export type MeaningFragmentPart = { spelling: string } | { aside: Pos; readings: MeaningReading[] };

/** A link from the reading to something outside its claim (an anaphor, an answer, a tag, a discourse hook …): its kind, key and what it names. */
export type MeaningLink = {
  kind: LinkKind;
  key: string;
  values?: Record<string, string> | undefined;
  /** The label of the word a word on **-r** resumes, as the parser glosses the resume (`resumedLabel`); a gloss only, which no comparison reads. */
  resumes?: string | undefined;
  to?: ReadingId | undefined;
  bind?: AnaphorKind | undefined;
  shared?: { role: SharedRole } | undefined;
  /** Which question the answer fills and how many blanks; the blank words are dropped. */
  answer?: { utteranceIndex: number; askIndex: number; form: "citation" | "sameRole"; blanks: number } | undefined;
  frame?: MeaningFrame | undefined;
  coveredBy?: MeaningFrame[] | undefined;
  partners?: MeaningTerm[] | undefined;
  list?: MeaningTerm | undefined;
  tagged?: MeaningTerm | undefined;
  resumed?: MeaningDetail | undefined;
  /** standIn: the `/ɡ/` unpicked marker beside the stand-in, its ending then in `values.unpicked` (stand-in-vowels.md#stand-in). */
  details?: MeaningDetail[] | undefined;
  /** The tone marks on the link's word (tone-marks.md#showing-your-tone). */
  frames?: MeaningFrame[] | undefined;
};

/** Every reading of a text, projected. One `Projector` per call, so an object met twice projects to one object. */
export function project(readings: readonly Reading[], tables: ClassifyTables): MeaningReading[] {
  const projector = new Projector(tables);
  const views = readings.map((reading) => projector.reading(reading));
  readings.forEach((reading, index) => {
    const record = carriedOf(reading);
    const before = record && views.find((view) => view.id === record.from);
    const view = views[index]!;
    if (!record || !before) return;
    view.replyTo = before;
    // The reader puts each link on the full sentence's reading: the reply's are those the sentence before did not say.
    const links = view.links.filter((_, at) => !record.parts.has(reading.links[at]!));
    markSaid(view, { ...projector.reading(record.said.reading), links });
  });
  return views;
}

const SAID = new WeakMap<MeaningReading, MeaningReading>();

/** What a reply said, as a view of its own (`Said`, src/interpret/reply-record.ts): the reply without the sentence before it. */
export function saidOf(view: MeaningReading): MeaningReading | undefined {
  return SAID.get(view);
}

/** Gives a reply's view, or its copy made out of the process that projected it, the view of what it said. */
export function markSaid(view: MeaningReading, said: MeaningReading): void {
  SAID.set(view, said);
}

/** A claim's role, verb and predicate terms. */
export function claimTerms(view: MeaningReading): MeaningTerm[] {
  const claim = view.claim;
  return [...Object.values(claim.roles), ...(claim.verb ? [claim.verb] : []), ...claim.predicate];
}

const opt = <T, U>(value: T | undefined, fn: (value: T) => U): U | undefined => (value === undefined ? undefined : fn(value));

/** Drops the keys whose value is `undefined`, so an absent field stays absent. */
function defined<T extends object>(out: T): T {
  for (const key of Object.keys(out) as (keyof T)[]) if (out[key] === undefined) delete out[key];
  return out;
}

/**
 * Turns interpreter readings and their parts into meaning-view objects (tests project one term or link with it; elsewhere
 * call `project`). A shared object (a frame both in `frames` and a stance list, an occasion both on
 * the claim and its restrictor, a pronoun's antecedent) projects to one shared object, and a cycle closes on itself.
 */
export class Projector {
  private memo = new Map<object, object>();

  constructor(private tables: ClassifyTables) {}

  /** What a part of a reading projected to, if it was projected. */
  projected(source: object): object | undefined {
    return this.memo.get(source);
  }

  private once<S extends object, T extends object>(source: S, fill: (out: T) => T): T {
    const seen = this.memo.get(source);
    if (seen) return seen as T;
    const out = {} as T;
    this.memo.set(source, out);
    return Object.assign(out, defined(fill(out)));
  }

  /** The view's `resumes` for a part said by `word`. */
  private resumes(word: LexWord | undefined): string | undefined {
    const first = word && resumedWord(word);
    return first && resumedLabel(word, first, this.tables);
  }

  reading(reading: Reading): MeaningReading {
    return this.once(reading, () => {
      const index = (frame: Frame): number => {
        const at = reading.frames.indexOf(frame);
        if (at < 0) throw new Error(`${reading.id}: a frame in order or unordered is not among the reading's frames (${frame.key})`);
        return at;
      };
      const textAt = (frame: Frame): number => frame.words[0]?.at ?? Number.MAX_SAFE_INTEGER;
      const onTerms = termFrames(reading);
      return {
        id: reading.id,
        frames: reading.frames.map((frame) => this.frame(frame)),
        order: reading.order.filter((pair) => !onTerms.has(pair.under)).map((pair) => ({ over: index(pair.over), under: index(pair.under), kind: pair.kind })),
        termOrder: reading.order.some((pair) => onTerms.has(pair.under))
          ? reading.order.filter((pair) => onTerms.has(pair.under)).map((pair) => ({ over: index(pair.over), ...onTerms.get(pair.under)!, kind: pair.kind }))
          : undefined,
        unordered: reading.unordered.map(([a, b]): [number, number] => {
          const pair: [number, number] = [index(a), index(b)];
          const later = textAt(a) > textAt(b) || (textAt(a) === textAt(b) && pair[0] > pair[1]);
          return later ? [pair[1], pair[0]] : pair;
        }),
        stanceLists: opt(reading.stanceLists, (lists) => lists.map((list) => this.stanceList(list))),
        claim: defined({
          verb: opt(reading.claim.verb, (term) => this.term(term)),
          // The meaning view keys a role by its code until forms-job-role-letters-close.
          roles: Object.fromEntries(Object.entries(reading.claim.roles).map(([role, term]) => [role, this.term(term)])),
          predicate: reading.claim.predicate.map((term) => this.term(term)),
          details: this.details(reading.claim.details),
          clauses: opt(reading.claim.clauses, (term) => this.term(term)),
        }),
        links: reading.links.map((link) => this.link(link)),
        unread: reading.unread.length ? true : undefined,
      } as MeaningReading;
    });
  }

  frame(frame: Frame): MeaningFrame {
    return this.once(frame, () => ({
      family: frame.family,
      key: frame.key,
      values: { ...frame.values },
      resumes: this.resumes(frame.words[0]),
      party: opt(frame.party, (term) => this.term(term)),
      content: opt(frame.content, (readings) => readings.map((reading) => this.reading(reading))),
      hosted: opt(frame.hosted, (term) => this.term(term)),
      inner: opt(frame.inner, (frames) => this.frames(frames)),
      details: opt(frame.details, (details) => this.details(details)),
      occasions: opt(frame.occasions, (details) => this.details(details)),
      member: frame.member,
      wordMember: frame.wordMember,
      holderHost: frame.holderHost,
    }));
  }

  detail(detail: Detail): MeaningDetail {
    return this.once(detail, () => ({
      kind: detail.kind,
      key: detail.key,
      values: { ...detail.values },
      resumes: this.resumes(detail.words[0]),
      content: opt(detail.content, (readings) => readings.map((reading) => this.reading(reading))),
      hosted: opt(detail.hosted, (term) => this.term(term)),
      details: opt(detail.details, (details) => this.details(details)),
      frames: opt(detail.frames, (frames) => this.frames(frames)),
    }));
  }

  stanceList(list: StanceList): MeaningStanceList {
    return this.once(list, () => ({
      key: list.key,
      values: { ...list.values },
      members: list.members.map((member) => ("members" in member ? this.stanceList(member) : this.frame(member))),
      inner: opt(list.inner, (frames) => this.frames(frames)),
      details: opt(list.details, (details) => this.details(details)),
    }));
  }

  term(term: Term): MeaningTerm {
    return this.once(term, () => {
      const attached = (t: { details?: Detail[]; frames?: Frame[] }): Attached => ({
        ...(t.details !== undefined && { details: this.details(t.details) }),
        ...(t.frames !== undefined && { frames: this.frames(t.frames) }),
      });
      switch (term.kind) {
        case "thing":
          return {
            kind: "thing",
            stem: this.stem(term),
            named: term.named,
            name: term.named ? term.root : undefined,
            values: { ...(term.values ?? {}) },
            resumes: this.resumes(term.head),
            details: this.details(term.details),
            ...(term.frames !== undefined && { frames: this.frames(term.frames) }),
          };
        case "speaker":
        case "listener":
        case "we":
          return { kind: term.kind, values: opt(term.values, (values) => ({ ...values })), ...attached(term) };
        case "blank":
          return { kind: term.kind, values: opt(term.values, (values) => ({ ...values })), ...attached(term) };
        case "pronoun":
          return {
            kind: "pronoun",
            sort: term.sort,
            bind: term.bind?.kind,
            antecedent: opt(term.antecedent, (antecedent) => this.term(antecedent)),
            share: opt(term.share, (share) => ({ of: this.term(share.of) })),
            values: opt(term.values, (values) => ({ ...values })),
            resumes: this.resumes(term.word),
            ...attached(term),
          };
        case "literal":
          return {
            kind: "literal",
            payload: term.payload,
            values: opt(term.values, (values) => ({ ...values })),
            content: opt(term.content, (content) => content.map((reading) => this.reading(reading))),
            ...attached(term),
          };
        case "number":
          return { kind: "number", stem: structuredClone(term.stem), values: opt(term.values, (values) => ({ ...values })), ...attached(term) };
        case "list":
          return {
            kind: "list",
            members: term.members.map((member) => this.term(member)),
            parts: term.parts.map((part) => ({
              members: part.members.map((member) => this.term(member)),
              ...(part.values ? { values: { ...part.values } } : {}),
              ...(part.shared ? { shared: this.details(part.shared) } : {}),
              ...(part.details ? { details: this.details(part.details) } : {}),
            })),
            shared: term.shared.map((record) => ({ role: record.role })),
            values: { ...term.values },
            frames: opt(term.frames, (frames) => this.frames(frames)),
            bound: opt(term.bound, (bound) => this.detail(bound)),
            sharedDetails: opt(term.sharedDetails, (details) => this.details(details)),
          };
        case "clause":
          return { kind: "clause", reading: this.reading(term.reading), ...(term.details !== undefined && { details: this.details(term.details) }) };
        case "quote":
          return {
            kind: "quote",
            readings: term.readings.map((reading) => this.reading(reading)),
            ...(term.fragment !== undefined && { fragment: term.fragment.map((part) => ("spelling" in part ? { spelling: part.spelling } : { aside: part.aside, readings: part.readings.map((reading) => this.reading(reading)) })) }),
            ...(term.details !== undefined && { details: this.details(term.details) }),
            ...(term.frames !== undefined && { frames: this.frames(term.frames) }),
          };
      }
    });
  }

  link(link: Link): MeaningLink {
    return this.once(link, () => ({
      kind: link.kind,
      key: link.key,
      values: opt(link.values, (values) => ({ ...values })),
      resumes: this.resumes(link.words[0]),
      to: link.to,
      bind: link.bind?.kind,
      shared: opt(link.shared, (record) => ({ role: record.role })),
      answer: opt(link.answer, (answer) => ({ utteranceIndex: answer.utteranceIndex, askIndex: answer.askIndex, form: answer.form, blanks: answer.blanks.length })),
      frame: opt(link.frame, (frame) => this.frame(frame)),
      coveredBy: opt(link.coveredBy, (frames) => this.frames(frames)),
      partners: opt(link.partners, (terms) => terms.map((term) => this.term(term))),
      list: opt(link.list, (term) => this.term(term)),
      tagged: opt(link.tagged, (term) => this.term(term)),
      resumed: opt(link.resumed, (detail) => this.detail(detail)),
      details: opt(link.details, (details) => this.details(details)),
      frames: opt(link.frames, (frames) => this.frames(frames)),
    }));
  }

  private frames(frames: Frame[]): MeaningFrame[] {
    return frames.map((frame) => this.frame(frame));
  }

  private details(details: Detail[]): MeaningDetail[] {
    return details.map((detail) => this.detail(detail));
  }

  /**
   * A thing's stem from its head word's roots: the run the reader joined into `root`, split back into roots and named by
   * concrete sense (a listed compound stem as one root). A stem the head's roots do not spell stays one spelling.
   */
  private stem(term: Extract<Term, { kind: "thing" }>): MeaningRoot[][] {
    // A listed hook compound (hook-compounds.md#hook-compounds: `owurolul`, *leave*) is one root, the compound's own row.
    const fused = term.head.hookCompound;
    const listed = fused && term.head.dictionaryCompound ? this.tables.compounds.get(hookCompoundCode(fused))?.concrete : undefined;
    if (listed) return [[{ sense: listed }]];
    const family = term.head.family;
    // A hook prefix on a listed hook compound (hook-compounds.md#hook-prefixes: `guoxowurolul`, *against-x-leave*) has
    // the compound's own row as its stem, as the glosser names it; the view's `stemHook` says it was fused.
    if (family.kind === "x" && family.xFamily === "hookPrefix" && family.stemHook && family.rightRoots?.length === 1) {
      const fusedStem = `${family.rightRoots[0]}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", family.stemHook.leftEnding)}${memberText("parser.HOOK_EXTRA_NOUN", family.stemHook.hook)}`;
      const row = this.tables.compounds.get(fusedStem)?.concrete;
      if (row) return [[{ sense: row }]];
    }
    const parts: string[][] | undefined =
      family.kind === "content" && family.roots.join("") === term.root
        ? [family.roots]
        : family.kind === "x" && family.rightRoots?.join("") === term.root
          ? [family.rightRoots]
          : family.kind === "x" && [...family.leftRoots, ...(family.rightRoots ?? [])].join("x") === term.root
            ? [...family.leftRoots, ...(family.rightRoots ?? [])].map((root) => [root])
            : undefined;
    // A root its head word does not spell (a closed *iff* hinge's normal root, normalize.ts) is still a root: its row's sense.
    if (!parts) return [[this.root(term.root)]];
    return parts.map((roots) => {
      const compound = roots.length > 1 ? this.tables.compounds.get(roots.join(""))?.concrete : undefined;
      return compound ? [{ sense: compound }] : roots.map((root) => this.root(root));
    });
  }

  private root(root: string): MeaningRoot {
    const sense = this.tables.published.get(root)?.concrete || this.tables.compounds.get(root)?.concrete;
    return sense ? { sense } : { spelling: root };
  }
}

/**
 * A verbless claim's one predicate, a plain quality word with *can* as its own detail's one frame, as the verb it
 * compares as: the word with the vowel built in on `/v/`. A role word has no verb form (`gwuzaruyoxam`, `/ɡ/` only).
 */
export function qualityCan(predicate: readonly MeaningTerm[]): MeaningTerm | undefined {
  const [term] = predicate;
  if (predicate.length !== 1 || term?.kind !== "thing" || term.named || term.values["built"] || term.frames?.length || term.details.length !== 1) return undefined;
  const [detail] = term.details;
  const able = detail!.frames?.length === 1 && detail!.frames[0]!.family === "ability" ? detail!.frames[0]! : undefined;
  const plain = (detail!.key === "slot:adj" || detail!.key === "xFamily:ability") && !detail!.hosted && !detail!.details?.length && !detail!.content?.length;
  if (!able || !plain || !able.values["stanceVowel"] || able.hosted || able.inner?.length || able.content?.length) return undefined;
  const values = { ending: term.values["ending"]!, pos: ROLE.verb, stanceVowel: able.values["stanceVowel"] };
  return { ...term, details: [], frames: [{ family: "ability", key: "xFamily:ability", values }] };
}
