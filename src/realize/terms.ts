/**
 * Terms and their plain details for the realizer: a `thing`, `speaker`,
 * `listener` or `we` term under a role letter, with its plain adjectives (clause.md#adjectives-ɡ) and their degree
 * words (clause.md#adjective-detail-w); a plain adverb (clause.md#adverbs-h). Each part is a morph-gloss piece; a part
 * with no rule yet throws a {@link Unrealized}. A role term's own words come from its kind's entry in a `terms-*.ts`
 * file (`termRealizers`).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { built, frontParts, part } from "../forms/built.js";
import { isMemberJob, memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE, VOWEL } from "../grammar/jobs.generated.js";
import type { Pos } from "../parse/types.js";
import { fillAskGloss, seamGloss } from "../parse/gloss-inverse.js";
import type { MeaningDetail, MeaningFrame, MeaningTerm } from "./meaning.js";
import { fractionLeaf, hNumberLeaf, isKin, isPlainCount, measureLeaf, numberDetailLeaf, numberValuesLeaf, numberVerbLeaf } from "./numbers.js";
import { quoteVerbWord } from "./terms-quote.js";
import { abilityWordOf, isPlainEnding, leaf, listedLeaf, restrictorLeaf, rootOf, sayWordOf, viewEnding, viewSeries, viewVowelText, wordLeaf, type Ending, type WordEnding, hostedUnit, hookValueLabel } from "./words.js";
import { CLOSED, HOUSE_CAST } from "../closed-roots.js";
import { abilityLabel, builtLeaf } from "./built.js";
import { hostedStyle, joinLeaf, listGloss, type ListStyle } from "./lists.js";
import { joinRelationGloss } from "../interpret/read.js";
import { attempt, PLACEHOLDER, skip, Unrealized } from "./gaps.js";
import { hingeLabel, hingePair, isHingeResume, isTimeHinge, timeHingeGloss } from "./details-hinge.js";
import { frameDegrees, ungraded } from "./frame-degrees.js";
import { isSakeWord, sakeAdjective, sakeWordAlone, sakeWordGloss, stimulusAdjective } from "./frames-sake.js";
import { holderLabel, stanceWordGloss } from "./frames-stance.js";
import { hostedWriters } from "./frames.js";
import { hostlessAbilityGloss, isHostlessAbility } from "./frames-ability.js";
import { tableOf } from "./entries.js";
import { TERM_ENTRIES } from "./tables.generated.js";
import { blankTerm } from "./terms-blank.js";
import { clausePredicate } from "./terms-clause.js";
import { clauseVerb } from "./terms-clause-verb.js";
import { listWriters } from "./terms-list.js";
import { unpickedPieces } from "./unpicked.js";
import { relationWord } from "./details-likeness.js";
import { withoutLifted } from "./terms-range.js";
import { afterNounSpan, degreeSpan, degreeSpanFrame, isDegreeSpanFrame } from "./details-g-span.js";
import { degreeLabel } from "../parse/morph-gloss-tables.js";
import { spanVerb } from "./terms-literal.js";
import { besideHost, hostSide } from "./rows.js";
import { frontText, frontLeaf, leafLabel, refront, type LeafFront } from "../forms/leaf-front.js";
import type { ClaimRole } from "../interpret/claim-roles.js";
import { extraNounHookLabel } from "../parse/morph-gloss-labels.js";

export { blankTerm } from "./terms-blank.js";

/** Lists written with a join that has no items as the standalone join (joins.md#standalone-phrase). */
export const STANDALONE: ListStyle = { standalone: true };

export const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

// ── Places beside a host ──

/** A word the realizer writes only on one side of its host: a `noRule` gap when row `id` names the other side. */
function onlyOnSide(id: string, side: "before" | "after", what: string): void {
  if (hostSide(id) !== side) throw noRule(`${what} ${side === "before" ? "after" : "before"} its host (${id})`);
}

// ── Tone marks ──

/** A tone mark (tone-marks.md#showing-your-tone): a frame the reader copies onto the words it colors, not their own part. */
export function toneOf(frame: MeaningFrame): { mark: string; scope: "word" | "rest" | "span" } | undefined {
  if (frame.key !== "edge:tone") return undefined;
  const { mark, names, scope, ...rest } = frame.values;
  void names;
  if (!mark || (scope !== "word" && scope !== "rest" && scope !== "span") || Object.keys(rest).length || frame.party || frame.content || frame.hosted || frame.inner?.length || frame.details?.length) {
    throw noRule("a tone mark with its own parts");
  }
  return { mark, scope };
}

/** A term's or frame's own frames: all but its tone marks. */
export const ownFrames = (frames: readonly MeaningFrame[] | undefined): MeaningFrame[] => (frames ?? []).filter((frame) => !toneOf(frame));

/** The one tone mark of a scope among `frames`, if any; two of one scope are a gap. */
export function toneMark(frames: readonly MeaningFrame[] | undefined, scope: "word" | "rest" | "span"): string | undefined {
  const marks = (frames ?? []).map(toneOf).filter((tone) => tone?.scope === scope);
  if (marks.length > 1) throw noRule(`two ${scope} tone marks on one word`);
  return marks[0]?.mark;
}

/**
 * A word-scope mark written in front of its word (tone-marks.md#showing-your-tone: `?z-wh`), inside the unit's bracket
 * when the word heads one (`[?d-dog | g-big]`).
 */
export function marked(frames: readonly MeaningFrame[] | undefined, gloss: string): string {
  // A mark on a span word colors the span (tone-marks.md), written before its role letter as a word's is (`?d[azozon]`).
  const mark = toneMark(frames, "word") ?? toneMark(frames, "span");
  if (!mark) return gloss;
  // The side `toneTarget` names (`beforeHost`): the mark is glued to its word's front, so no other side is written.
  onlyOnSide("toneTarget", "before", "a tone mark");
  const at = gloss.search(/[^[]/);
  return `${gloss.slice(0, at)}${mark}${gloss.slice(at)}`;
}

// ── Terms ──

/** A morph-gloss unit: one piece alone, several in brackets (glosses.md#phrase-brackets). */
export const unit = (pieces: string[]): string => (pieces.length === 1 ? pieces[0]! : `[${pieces.join(" | ")}]`);

/** A word's leaf with its own plural `-x`, which glosses as `-x` after the label (plurality.md#associative). */
export const withPlural = (gloss: string, values: Record<string, string> | undefined): string => (values?.["plural"] ? `${gloss}-x` : gloss);

/** A bare citation's leaf, with no role letter (word-endings.md#citation-forms: `azozol`, glossed `swan`). */
export const cited = (gloss: string, values: Record<string, string> | undefined): string => (values?.["citation"] ? leafLabel(gloss) : gloss);

/** The leaf for a root, or a `noSpell` part when the gloss index has no such form. */
export function leafOf(pos: LeafFront, root: string, ending: WordEnding, tables: ClassifyTables): string {
  const out = leaf(pos, root, ending, tables);
  if (!out) throw new Unrealized("noSpell", `no ${frontText(pos)} form of ${root} on -${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}`);
  return out;
}

/**
 * A word on **-r** as `←` and the label of the word it resumes (glosses.md#round-trip), whatever kind of word that is,
 * the pin marked where the resume pins a sense (resume-sense.md#resume-sense); a role word keeps its reach and part
 * before it (roles.md#this-instance-r). Undefined when it resumes nothing.
 */
export function resumeLeaf(view: { resumes?: string | undefined; values?: Record<string, string> | undefined }, pos: LeafFront): string | undefined {
  if (view.resumes === undefined) return undefined;
  const values = view.values ?? {};
  const label = values["built"] === "role" ? leafLabel(builtLeaf(values, pos, view.resumes)) : view.resumes;
  return frontLeaf(pos, `←${label}${pinMark(values)}`);
}

/** A resume pinned to one sense marks its pin after the label (resume-sense.md#resume-sense). */
export const pinMark = (values: Record<string, string>): string => (values["sense"] ? ".pinned" : "");

/** A thing's one root, as a root spelling; a stem of several roots or parts is word-building (phase 2). */
function oneRoot(term: Extract<MeaningTerm, { kind: "thing" }>, tables: ClassifyTables): string {
  const [part, ...rest] = term.stem;
  if (!part || rest.length || part.length !== 1) throw noRule("a stem of several roots");
  const root = rootOf(part[0]!, tables);
  if (!root) throw new Unrealized("missingValue", `no root for ${JSON.stringify(part[0])}`);
  return root;
}

/**
 * A thing's head word under `pos`, without its plural. A name is its own root on **-n**
 * (proper-names.md#proper-name--n), and an instance of it on **-ln** its label marked `.instance`
 * (proper-names.md#name-instance--ln); a thing on **-r**, a verb's resume or a `-r` that reaches no antecedent, is the
 * resume of its root (pronouns.md#resume-r). An unnamed thing takes `ending` when the caller knows it from a frame (its
 * new-member frame), else its own ending (word-endings.md).
 */
export function thingLeaf(term: Extract<MeaningTerm, { kind: "thing" }>, pos: LeafFront, ending: WordEnding | undefined, tables: ClassifyTables): string {
  const own = term.values["ending"];
  // A relative named by its kin number (generations.md#kin-nouns: `zrowubal`, and `zrowuban` *Mom*) is its number's leaf.
  if (isKin(term.values)) return numberValuesLeaf(term.values, pos);
  // A resume glosses as `←` and the label of the word it resumes (`resumeLeaf`), or with none its root's.
  // A house name's is by the name (glosses.md#house-cast: `y-←Azozon`), as an unbound pronoun's is (terms-pronoun.ts).
  if (own === ENDING.resume && !ending) {
    const bound = resumeLeaf(term, pos);
    if (bound) return bound;
    const root = term.stem.length === 1 && term.stem[0]!.length === 1 && !term.values["built"] ? oneRoot(term, tables) : undefined;
    const house = root !== undefined && HOUSE_CAST.some((name) => CLOSED[name] === root);
    const resumed = house ? leafOf(pos, root, ENDING.named, tables) : stemLeaf(term, pos, ENDING.concrete, tables);
    return frontLeaf(pos, `←${leafLabel(resumed)}`);
  }
  if (term.named) {
    if (term.stem.length > 1) {
      // A name of several parts is its hyphenated name (proper-names.md): each part's root capitalized, joined by the
      // mid-word `x`, the name's `n` after the last only (`zanaxalazun`, `z-Ana-x-Alazun`).
      if (term.stem.some((part) => part.length !== 1)) throw noRule("a name part of several roots");
      const roots = term.stem.map((part) => rootOf(part[0]!, tables));
      if (roots.some((root) => !root)) throw noRule("a name part with no root");
      const named = frontLeaf(pos, `${(roots as string[]).map((root) => `${root.charAt(0).toUpperCase()}${root.slice(1)}`).join("-x-")}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}`);
      return own === ENDING.nameInstance ? `${named}.instance` : named;
    }
    if (!term.name || term.stem.length !== 1) throw noRule("a name of several parts");
    // fallback: optional data, a name with no lexicon row glosses as the name itself (glosses.md#word-shape).
    const named = leaf(pos, term.name, ENDING.named, tables) ?? frontLeaf(pos, `${term.name.charAt(0).toUpperCase()}${term.name.slice(1)}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}`);
    return own === ENDING.nameInstance ? `${named}.instance` : named;
  }
  // A standalone join as a term (`blual`, hooked-joins.md#hooked-joins-endings) is the widest bound its series names.
  if (term.values["series"]) return joinLeaf({ series: term.values["series"], ...(own ? { ending: own } : {}) }, pos, true, tables);
  ending ??= isPlainEnding(own) ? own : undefined;
  if (!ending) throw new Unrealized("missingValue", "an unnamed thing with no ending in the view");
  return stemLeaf(term, pos, ending, tables);
}

/**
 * A thing's word on `ending`: its one root, or a built word (built.ts) from how the reader records it was built and
 * its stem's label; a stem of several parts with no record is a mid-word compound.
 */
function stemLeaf(term: Extract<MeaningTerm, { kind: "thing" }>, pos: LeafFront, ending: WordEnding, tables: ClassifyTables): string {
  const built = term.values["built"] ?? (term.stem.length > 1 ? "compound" : undefined);
  if (!built) return leafOf(pos, oneRoot(term, tables), ending, tables);
  if (term.stem.some((part) => part.length !== 1)) throw noRule("a stem of several roots");
  const roots = term.stem.map((part) => rootOf(part[0]!, tables));
  if (!roots.length || roots.some((root) => !root)) throw new Unrealized("missingValue", "a built word's stem with no root");
  // A hook prefix on a listed hook compound (hook-compounds.md#hook-compounds: `guoxowurolul`) labels its stem by the
  // compound's own row (`g-against-x-leave`).
  return builtLeaf({ ...term.values, built }, pos, stemLabel(roots as string[], term.values["stemHook"] ? "hookCompound" : built, pos, ending, tables));
}

/**
 * A built word's stem label on `ending`, without its role letter: a listed hook compound by its own row (`leave`); one
 * root by its form; several as a mid-word compound (compounds.md § Two roots, one word: `zuwedaxubudal`, *peanut
 * butter*), each part's root by its sense, joined at the mid-word `x`, the last part a kind of the first, on the word's
 * one ending.
 */
export function stemLabel(roots: string[], built: string, pos: LeafFront, ending: WordEnding, tables: ClassifyTables): string {
  if (built === "hookCompound") {
    const listed = roots.length === 1 ? listedLeaf(pos, roots[0]!, tables) : undefined;
    if (!listed) throw noRule("an unlisted hook compound");
    return leafLabel(listed);
  }
  // A role word's stem is an event, so its last root takes the root's verb sense when it has one
  // (glosses.md#round-trip: `gwudayebexal`, `g-episode-patient-see-able`, not `-eye`), as the glosser writes it.
  const head = roots.at(-1)!;
  const verb = built === "role" && tables.published.get(head)?.posEnglish[ending === ENDING.abstract ? "abstract" : "concrete"][ROLE.verb];
  const headLabel = (): string => leafLabel(leafOf(verb ? ROLE.verb : pos, head, ending, tables));
  if (roots.length === 1) return headLabel();
  const labels = roots.map((root, i) => leafLabel(leafOf(i === roots.length - 1 && verb ? ROLE.verb : pos, root, ENDING.concrete, tables)));
  const last = headLabel();
  if (!last.startsWith(labels.at(-1)!)) throw noRule("a compound whose last part's ending changes its label");
  return `${labels.join("-x-")}${last.slice(labels.at(-1)!.length)}`;
}

/** A feeling's stimulus word `goyom` (how-you-feel.md#feeling-word), the `/ɡ/` word its `/w/` feeling words carry. */
const STIMULUS = "overlay:stimulus:adjective";

/** A relation overlay's word on the front `pos` (`overlay:of_relation:adjective`, `overlay:likeness:adjective`): a gloss and no root of its own. */
const isRelationWord = (detail: MeaningDetail, pos: LeafFront): boolean =>
  detail.key.startsWith("overlay:") && detail.key.endsWith(`:${pos}`) && !!detail.values["gloss"] && !detail.values["root"];

/**
 * A plain content word's detail (`slot:adj`, `unit:adverb`, `slot:nextDescriber`) as one leaf under `pos`, its degree words
 * before it; `style` (`hostedStyle`) writes the phrase it hosts.
 */
export function plainWord(detail: MeaningDetail, pos: LeafFront, root: string | undefined, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  // A tone mark on the word (tone-marks.md#showing-your-tone: `zual ?godozel`) is written in front of it, as on a noun.
  const tones = (detail.frames ?? []).filter((frame) => toneOf(frame));
  // Its degree words go before a resume as before any word (very-and-slightly.md#grading-a-quality: `welazem gowuror`).
  const { details = [], ...alone } = detail;
  const degreesOnly = details.length > 0 && details.every((d) => d.key !== "slot:asOf" && d.key !== "slot:likeness");
  if (detail.values["ending"] === ENDING.resume && degreesOnly && (detail.frames?.length ?? 0) === tones.length) return unit([...details.map((d) => degreeLeaf(d, detail.key, tables, style)), plainWord(alone, pos, root, tables, style)]);
  // A resume of any word on any letter (`hewer` after `hewem`, say-people-places.md: `gelazer` after `welazem`); its pronoun
  // names the word it resumes.
  const plain = !detail.content && !detail.details?.length && (detail.frames?.length ?? 0) === tones.length && (!detail.hosted || detail.hosted.kind === "pronoun");
  const resume = plain ? resumeLeaf(detail, pos) : undefined;
  if (resume) return marked(tones, resume);
  // A degree word is its job's leaf (very-and-slightly.md#grading-a-quality: `w-extremely`), which the gloss index
  // spells as the inventory does, a tone mark on it written in front of it.
  const degree = detail.values["degree"];
  if (degree !== undefined) {
    if (pos !== ROLE.nextDescriber || detail.content || detail.hosted || detail.details?.length || (detail.frames?.length ?? 0) > tones.length) throw noRule(`a degree word with its own detail`);
    return marked(tones, frontLeaf(ROLE.nextDescriber, degreeLabel(degree)));
  }
  // A role word's own ability (can-and-cant.md#ability: `gwudayebexal`) is its stance vowel, which its built leaf
  // writes; the reader's ability frame on it only restates that vowel.
  if (detail.values["built"] === "role" && detail.values["stanceVowel"] && detail.frames?.some((frame) => frame.key === "xFamily:ability")) {
    const frames = detail.frames.filter((frame) => frame.key !== "xFamily:ability");
    return plainWord({ ...detail, frames: frames.length ? frames : undefined }, pos, root, tables, style);
  }
  if (detail.key === "lexReading:sake:adjective" && pos === ROLE.adjective) return sakeAdjective(detail, tables, style);
  // A relation word (relations.md, of-relations.md, predication.md): its gloss, then its landmark (details-likeness.ts).
  // A hook shared by a list's members (list-structure.md: `zodozel zogozel zal om bahelan`), after its join.
  if (detail.key === "hookJob:genitive" && pos === ROLE.adjective && detail.values["role"]) return termHook(detail, tables, style);
  if (isRelationWord(detail, pos)) return relationWord(detail, pos, { degree: (d) => plainWord(d, ROLE.nextDescriber, d.values["root"], tables, style), landmark: (term) => landmarkOf(term, tables, style) });
  const ending = detail.values["ending"];
  // A word on **-r** that resumes nothing (pronouns.md#resume-r) is `←` and its root's label (glosses.md#round-trip); where
  // the resolver looked for a word to bind, its pronoun writes it.
  const own = !detail.content && !detail.frames?.length && !detail.details?.length && !detail.values["built"];
  const bare = own && !detail.hosted;
  if (ending === ENDING.resume && own && detail.hosted?.kind === "pronoun") return termRealizers()["pronoun"]!(detail.hosted, pos as ClaimRole, undefined, tables, style);
  if (root && ending === ENDING.resume && bare) return frontLeaf(pos, `←${leafLabel(leafOf(pos, root, ENDING.concrete, tables))}`);
  // A name on another letter (proper-names.md: `huronon`, `h-Uronon`) is its own root on **-n**, as a thing's name is.
  // fallback: optional data, a name with no lexicon row glosses as the name itself (glosses.md#word-shape).
  if (root && ending === ENDING.named && bare) return leaf(pos, root, ENDING.named, tables) ?? frontLeaf(pos, `${root.charAt(0).toUpperCase()}${root.slice(1)}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}`);
  if (root && detail.values["built"] === "lateral") return lateralWord(detail, pos, root, tables, style);
  // A role word on -r (roles.md#this-instance-r: `gwuzuvuvur`, *the one fighting*) is `←` and its built label, its stem
  // the event on -l, as a role compound resumed in a role is (terms-pronoun.ts).
  if (root && ending === ENDING.resume && detail.values["built"] === "role" && !detail.content && !detail.hosted && !detail.frames?.length && !detail.details?.length) return frontLeaf(pos, `←${leafLabel(builtLeaf(detail.values, pos, stemLabel(root.split("x"), "role", pos, ENDING.concrete, tables)))}`);
  if (!root || !isPlainEnding(ending) || ending === ENDING.named) throw noRule(`${detail.key} that is not a plain content word`);
  // A hosted party (social-ties.md: `gegunum blazozon`, viewpoint.md: `hoduhol bledalol`) is the `bl-` word after it.
  if (detail.content) throw noRule(`${detail.key} with a hosted word or frame`);
  const restrictors = (detail.frames ?? []).filter((frame) => frame.key === "lexReading:restrictor:nextDescriber");
  // A cite or a loan word on `/w/` (spans.md#pos) sits where a degree word does; the view holds it apart from the word's
  // other `/w/` words, so its place among them is not known.
  const spans = (detail.frames ?? []).filter(isDegreeSpanFrame);
  if (spans.length && (detail.details?.length || detail.frames!.length > spans.length + tones.length)) throw noRule(`${detail.key} with a /w/ cite or loan word and another word before it`);
  const moods = (detail.frames ?? []).filter((frame) => !restrictors.includes(frame) && !tones.includes(frame) && !spans.includes(frame)).flatMap((frame) => unpickedPieces(frame, (own) => moodWord(own, tables, style)));
  if (moods.length && (pos !== ROLE.adjective || detail.details?.length || restrictors.length)) throw noRule(`${detail.key} with a mood word that is not alone before a /ɡ/ word`);
  // An as-of pair on the adjective (as-of.md#as-of: `wenam b_#22,7 gamahum`), right before it, its time in `/b/`; or a
  // likeness pair (relations.md#likeness: `wewem blohahal gelazem`), its model a `bl-` word.
  const asOf = (detail.details ?? []).filter((d) => d.key === "slot:asOf" || d.key === "slot:likeness");
  if (asOf.length > 1 || (asOf.length && (moods.length || restrictors.length))) throw noRule(`a /w/ pair on ${detail.key} with another word before it`);
  const asOfPairs = asOf.map((d) => {
    if (!d.values["gloss"] || d.content || d.frames?.length || d.details?.length) throw noRule(`${d.key} that is not one /w/ pair`);
    const model = isHingeResume(d) ? undefined : d.hosted && roleTerm(d.hosted, ROLE.extraNoun, undefined, tables, style);
    return hingePair(hingeLabel(d, ROLE.nextDescriber), d.key === "slot:likeness" ? model && hostedUnit(model) : model);
  });
  // A `/w/` restrictor's occasions are the adjective's own `/w/` words, which the restrictor writes right before it.
  const occasions = new Set(restrictors.flatMap((frame) => frame.occasions ?? []));
  const degrees = [...spans.map((frame) => degreeSpanFrame(frame, tables)), ...(detail.details ?? []).filter((d) => !asOf.includes(d) && !occasions.has(d)).map((d) => degreeLeaf(d, detail.key, tables, style))];
  // A built word (built.ts) is its front and its stem, which the reader records as `root`, parts joined at `x`.
  const built = detail.values["built"];
  // A hook prefix on a listed hook compound (hook-compounds.md#hook-compounds) labels its stem, the root and its hook,
  // by the compound's own row (`g-against-x-leave`).
  const stemHook = detail.values["stemHook"];
  const stem = stemHook ? stemLabel([`${root}${stemHook}`], "hookCompound", pos, ending, tables) : built && stemLabel(root.split("x"), built, pos, ending, tables);
  const head = marked(tones, built ? builtLeaf(detail.values, pos, stem as string) : leafOf(pos, root, ending, tables));
  // A built word's hosted party (label-seams.md: `gonumuthael blerulal`) is its `bl-` word, right after it.
  const restrictor = restrictors.length ? restrictorOnAdjective(restrictors, pos, tables) : [];
  // The as-of pair on the side `sentence.asOfWPair.W` names (`beforeHost`); a likeness pair right before it.
  const headed = asOf[0]?.key === "slot:asOf" ? besideHost("sentence.asOfWPair.W", [withPlural(head, detail.values)], asOfPairs) : [...asOfPairs, withPlural(head, detail.values)];
  return unit([...moods, ...restrictor, ...degrees, ...headed, ...(detail.hosted ? [landmarkOf(detail.hosted, tables, style)] : [])]);
}

/**
 * A viewpoint lateral (viewpoint.md#a-side-of-a-facing-person): its direction root's label, `th`, then its anchor, or a
 * landmark, `e` and the ending, with the landmark as the `bl-` word right after it (`honuhothel blohel`,
 * `[h-north-th-landmark | bl-door]`). The word's ending is the anchor's (viewpoint.md#endings-and-resume): a name on
 * **-n** (`hewuhothazozon`, `h-west-th-Azozon`), a kind on **-l** or a sense on **-m**, as its noun is
 * (`hewuhothodozel`, `h-west-th-dog`), and a resume on **-r** `←` and its root's label, a house name's by the name
 * (glosses.md#house-cast: `hewuhothazozor`, `h-west-th-←Azozon`), as an unbound resume's is (terms-pronoun.ts).
 */
function lateralWord(detail: MeaningDetail, pos: LeafFront, root: string, tables: ClassifyTables, style: ListStyle): string {
  const { ending, anchor, landmark, reach, built: _, root: __, ...rest } = detail.values;
  if (!(isPlainEnding(ending) || ending === ENDING.resume) || Object.keys(rest).length || detail.content || detail.frames?.length || detail.details?.length) throw noRule(`${detail.key}: a lateral with more than its anchor`);
  const direction = leafLabel(leafOf(pos, root, ENDING.concrete, tables));
  if (landmark === "true") {
    if (reach !== VOWEL.front || anchor !== undefined || !detail.hosted || ending === ENDING.resume) throw noRule(`${detail.key}: a lateral's landmark not on e`);
    return unit([frontLeaf(pos, `${direction}-th-landmark`), landmarkOf(detail.hosted, tables, style)]);
  }
  if (!anchor || reach !== undefined) throw noRule(`${detail.key}: a lateral's anchor with a reach`);
  const house = HOUSE_CAST.some((name) => CLOSED[name] === anchor);
  const label =
    ending === ENDING.named
      ? leafLabel(leafOf(ROLE.subject, anchor, ENDING.named, tables))
      : ending === ENDING.resume
        ? `←${leafLabel(leafOf(ROLE.subject, anchor, house ? ENDING.named : ENDING.concrete, tables))}`
        : leafLabel(leafOf(ROLE.subject, anchor, ending, tables));
  // An anchor's hosted party (viewpoint.md: `gewuhothazozon blohahal`, `[g-west-th-Azozon | bl-house]`) is the `bl-`
  // word right after it.
  const word = frontLeaf(pos, `${direction}-th-${label}`);
  return detail.hosted ? unit([word, landmarkOf(detail.hosted, tables, style)]) : word;
}

/**
 * One degree word of `on` as its `/w/` leaf: a number (special-values.md: `wruwul gonumul`) as the number's leaf on `/w/`,
 * the asked number on -r (digitless-exponents.md#how-many: `wrar`) hosting a blank as a count's blank does; a numeric
 * prefix (numeric-derivation.md) from its stem; a span on `/w/` (spans.md#pos: `w(zazozon vezuyol) gerulol`,
 * `w[azozon] wal guzemel`) as the `/w/` word it stands for (details-g-span.ts); else the plain `/w/` word.
 */
export function degreeLeaf(d: MeaningDetail, on: string, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  if (d.key === "lexReading:number" && (!d.hosted || d.hosted.kind === "blank")) return refront(numberDetailLeaf(d), ROLE.nextDescriber);
  if (d.key === "xFamily:numeric") return plainWord(d, ROLE.nextDescriber, d.values["root"], tables, style);
  const span = degreeSpan(d, tables);
  if (span) return span;
  if (d.key !== "slot:nextDescriber") throw noRule(`${d.key} on ${on}`);
  if (d.details?.length) throw noRule(`a degree word with its own detail`);
  return plainWord(d, ROLE.nextDescriber, d.values["root"], tables, style);
}

/**
 * A restrictor on the next adjective (restrictors.md#on-the-following-adjective-w): `w`, its series and ending,
 * before the adjective, its occasions (the adjective's `/w/` words it points at: `werulal wal guzemel`) right before it,
 * read as listed when there are any; the adjective's other `/w/` words go after it, right before the adjective they
 * grade (`wal welazem guzemel`, *never very sleepy*; very-and-slightly.md#grading-a-quality). Its own degree words
 * (`restrictor.degree`: `wamezem wal guzemel`) go right before it, and take no occasions. An asked one
 * (`yel war guzemel zazozon`, *How sleepy?*) is its fill-ask gloss, `w-when` (restrictorLeaf).
 */
function restrictorOnAdjective(frames: readonly MeaningFrame[], pos: LeafFront, tables: ClassifyTables): string[] {
  const [frame, ...more] = frames;
  const plain = !frame!.party && !frame!.content && !frame!.inner?.length && !frame!.hosted && !ungraded(frame!).details?.length;
  if (more.length || pos !== ROLE.adjective || !plain || !Object.keys(frame!.values).every((key) => key === "series" || key === "ending" || key === "ask")) {
    throw noRule(`a ${frame!.key} frame on an adjective`);
  }
  const occasions = frame!.occasions ?? [];
  if (occasions.length && frame!.details?.length) throw noRule("a graded restrictor on an adjective with occasions");
  const leaf = restrictorLeaf(frame!.values, ROLE.nextDescriber, occasions.length > 0, tables);
  if (!leaf) throw noRule(`a restrictor on an adjective of series ${frame!.values["series"] ?? "?"} on -${frame!.values["ending"] ?? "?"}`);
  return [...frameDegrees(frame!, tables), ...occasions.map((d) => degreeLeaf(d, frame!.key, tables)), leaf];
}

/**
 * A restrictor on a hook (in-clause-hooks.md: `zuvayal wal ul zazozon`, `[w-never | except]`): `w`, its series and
 * ending, right before the hook, read bare (restrictors.md#on-the-following-adjective-w).
 */
export function restrictorOnHook(frame: MeaningFrame, tables: ClassifyTables): string {
  if (!Object.keys(frame.values).every((key) => key === "series" || key === "ending")) throw noRule(`a ${frame.key} frame on a hook`);
  const leaf = restrictorLeaf(frame.values, ROLE.nextDescriber, false, tables);
  if (!leaf) throw noRule(`a restrictor on a hook of series ${frame.values["series"] ?? "?"} on -${frame.values["ending"] ?? "?"}`);
  return leaf;
}

/**
 * A mood word on one adjective (mood-on-one-adjective.md#mood-on-adjective): the stance on `/w/` right before the `/ɡ/` word it
 * covers, glossed by the reader's gloss of its sense (`w-MEMORY`), which holds its ending's meaning.
 */
function moodWord(frame: MeaningFrame, tables: ClassifyTables, style: ListStyle): string {
  // A sake word on `/w/` (sakes.md#personal-possession): about the property the next adjective names.
  if (frame.family === "sake") {
    if (frame.values["pos"] !== ROLE.nextDescriber || !isSakeWord(frame)) throw noRule(`a ${frame.key} frame on an adjective`);
    return sakeWordGloss(frame, tables, style);
  }
  // The hostless ability word on `/w/` (can-and-cant.md#ability-fallback: `wodaxam guzemel`, *can be sleepy*).
  if (frame.family === "ability") {
    if (!isHostlessAbility(frame, ROLE.nextDescriber)) throw noRule(`a ${frame.key} frame on an adjective`);
    return hostlessAbilityGloss(frame, tables);
  }
  const gloss = frame.values["gloss"];
  const plain = !frame.party && !frame.content && !frame.inner?.length && !frame.details?.length && !frame.hosted && !frame.holderHost;
  if (!gloss || !plain || toneOf(frame) || !Object.keys(frame.values).every((key) => key === "gloss" || key === "ending")) {
    throw noRule(`a ${frame.key} frame on an adjective`);
  }
  return frontLeaf(ROLE.nextDescriber, gloss);
}

/**
 * A hosted party as a `bl-` word (hooked-joins.md#hooked-joins, label-seams.md): an extra-noun term whose leaf is hosted (`hostedUnit`); a
 * list's members each on `bl`, its join on `b` (`ListStyle.landmark`).
 */
export function landmarkOf(term: MeaningTerm, tables: ClassifyTables, style: ListStyle = STANDALONE, ending?: Ending): string {
  return hostedUnit(roleTerm(term, ROLE.extraNoun, ending, tables, { ...style, landmark: true }));
}

/** A plain adverb (`unit:adverb`) with its degree words; `style` writes the phrase it hosts. */
export function adverb(detail: MeaningDetail, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  // A number adverb (number-roles.md#number-as-adverb-by-marker: `hragel`, *three times*).
  if (detail.key === "lexReading:number") return hNumberLeaf(detail);
  // A numeric prefix on `/h/` (numeric-derivation.md: `hrumoxuzubam`) is a built word, written from its stem.
  if (detail.key === "xFamily:numeric") return plainWord(detail, ROLE.adverb, detail.values["root"], tables, hostedStyle(style));
  // An asked adverb (verb-and-stance-joins.md#standalone-stance-joins: `yel thar zazozon vowurol`, `th-why`): its
  // role, series and ending, by their fill-ask gloss.
  if (detail.values["ask"] === "fillAsk") {
    const { pos, series, ending } = detail.values;
    const gloss = pos && isMemberJob("parser.JOIN_SERIES", series) && ending ? fillAskGloss(built(frontParts(pos as Pos), viewSeries(series), viewEnding(ending)), tables) : undefined;
    if (gloss) return gloss;
    throw noRule(`an asked adverb ${detail.key}`);
  }
  if (detail.key !== "unit:adverb") throw noRule(`claim detail ${detail.key}`);
  return plainWord(detail, ROLE.adverb, detail.values["root"], tables, hostedStyle(style));
}

/**
 * A term's plain adjectives, each with its degree words, after the head (clause.md#adjectives-ɡ); `style`, the term's own,
 * writes the phrases they host.
 */
export function adjectives(details: readonly MeaningDetail[] | undefined, tables: ClassifyTables, plainNoun = false, style: ListStyle = STANDALONE): string[] {
  const hosted = hostedStyle(style);
  return (details ?? []).flatMap((detail, i, all) => {
    // A stock unit holding its amount (measures-and-percent.md#measure-phrases: `zodozel gozerom g+2`, *a two-meter
    // dog*): the unit, then its number right after it, both among the noun's adjectives.
    const amount = unitAmount(detail);
    if (!amount) return [attempt(detail.key, () => adjective(detail, all[i - 1], plainNoun, tables, hosted), PLACEHOLDER)];
    const bare = { ...detail, details: detail.details!.filter((d) => d !== amount) };
    return [attempt(detail.key, () => adjective(bare, all[i - 1], plainNoun, tables, hosted), PLACEHOLDER), attempt(amount.key, () => adjective(amount, bare, false, tables, hosted), PLACEHOLDER)];
  });
}

/** The grammar row that places a time hinge on a noun, by the hinge's key (dependents.md#time-hinges, as-of.md#as-of). */
const TIME_HINGE_ROWS: Readonly<Record<string, string>> = {
  "overlay:clause_hinge:*:as-of.ledger": "overlay.asOfLedger.adjective",
  "overlay:clause_hinge:*:after": "overlay.after.adjective",
};

/**
 * The amount a `/ɡ/` stock unit word holds as its own detail (measures-and-percent.md#measure-phrases), if it holds one:
 * the reader nests a number as an adjective under an adjective only there; a `/w/` number on it is a degree.
 */
function unitAmount(detail: MeaningDetail): MeaningDetail | undefined {
  if (detail.key !== "slot:adj" || detail.values["ending"] !== ENDING.abstract) return undefined;
  const amounts = (detail.details ?? []).filter((d) => d.key === "lexReading:number" && d.kind === "adjective");
  return amounts.length === 1 ? amounts[0] : undefined;
}

/** One of a term's adjectives, after `prev`, the one before it; `style` (`hostedStyle`) writes the phrase it hosts. */
function adjective(detail: MeaningDetail, prev: MeaningDetail | undefined, plainNoun: boolean, tables: ClassifyTables, style: ListStyle): string {
  // A minus number right after a plain noun, or after a count anywhere, is a fraction (measures-and-percent.md#fractions);
  // a range on it is written after the noun's phrase (terms-range.ts), so the fraction is the number without it.
  const fraction = (prev ? isPlainCount(prev) : plainNoun) ? fractionLeaf(withoutLifted(detail)) : undefined;
  if (fraction) return fraction;
  // A numeric prefix (numeric-derivation.md) is a built word, written from its stem.
  if (detail.values["built"]) return plainWord(detail, ROLE.adjective, detail.values["root"], tables, style);
  // A count or rank sits with the adjectives (numbers.md#counts).
  // A range on a count is written after the noun's phrase (terms-range.ts), so the count leaves it out.
  if (detail.key === "lexReading:number") return numberDetailLeaf(withoutLifted(detail), (term) => landmarkOf(term, tables, style));
  // A time noun's signed count, which dates a channel (dated-channel.md#counting-from-now).
  if (detail.key === "slot:hosted" && detail.kind === "amount") return measureLeaf(detail);
  // A time hinge on a noun (dependents.md#time-hinges, as-of.md#as-of: `dohahal genam bl_#22,7`) sits with its adjectives.
  if (isTimeHinge(detail)) {
    // After its noun, the side `overlay.asOfLedger.adjective` (`genam`) and `overlay.after.adjective` (`galam`) name; the other time hinges' literal.
    const row = TIME_HINGE_ROWS[detail.key];
    if (row) onlyOnSide(row, "after", `a time hinge ${detail.key} on a noun`);
    return timeHingeGloss(detail, [ROLE.adjective], (term) => landmarkOf(term, tables, style));
  }
  if (detail.key === STIMULUS) return stimulusAdjective(detail, tables, style);
  // A `/ɡ/` span after its noun (spans-as-words.md#gl-spans: `zodozel g(gerulol)`, `zodozel g<rouge>`).
  const span = afterNounSpan(detail, tables);
  if (span) return span;
  // A hook on the noun before it (extra-noun-hooks.md: `zodozel om bazozor`, `[z-dog | [used-by | bl-←Azozon]]`).
  // A genitive on the noun to its left (social-ties.md#genitive: `danal om bawan`), the same hook.
  // An extra-noun hook on the noun to its left (extra-noun-hooks.md: `bohahal em buwen`, `[b-house | [near | bl-speaker]]`).
  // Each after its noun, the side its row names (`afterHost`): `hookJob.genitive` for a genitive, `sentence.unit.hookUnit` for the others.
  if (isHookPair(detail)) {
    onlyOnSide(detail.key === "hookJob:genitive" ? "hookJob.genitive" : "sentence.unit.hookUnit", "after", `a hook ${detail.key} on a noun`);
    return termHook(detail, tables, style);
  }
  // Joined adjectives (joins.md: `zodozel gonumul gelazem gal`, `[z-dog | [g-angry | g-big | g-and]]`), the list as a predicate is,
  // after the noun as `sentence.unit.adjectiveCoord` names (`afterHost`).
  if (detail.key === "unit:adjectiveCoord" && detail.hosted?.kind === "list" && !detail.details?.length && !detail.frames?.length && !detail.content) {
    onlyOnSide("sentence.unit.adjectiveCoord", "after", "joined adjectives");
    return predicateTerm(detail.hosted, tables, style);
  }
  // A join relation after its noun (join-relations.md#join-relations: `zugedal gan bluwedal vowurol.`).
  if (detail.key === "lexReading:joinRelation") return joinRelationWord(detail, tables, style);
  if (detail.key !== "slot:adj" &&detail.key !== "lexReading:sake:adjective" && !isRelationWord(detail, ROLE.adjective)) throw noRule(`term detail ${detail.key}`);
  return plainWord(detail, ROLE.adjective, detail.values["root"], tables, style);
}

/** A hook on a term: its label by series and ending (`extraNoun`, details.ts) and its hosted phrase as a `bl-` word, each list member too. */
export function termHook(detail: MeaningDetail, tables: ClassifyTables, style: ListStyle): string {
  const ending = detail.values["ending"];
  const label = hookValueLabel(extraNounHookLabel, detail.values["series"], ending);
  if (!label || !detail.hosted || detail.values["fromTo"] || detail.content || detail.frames?.length || detail.details?.length) throw noRule(`term detail ${detail.key}`);
  return unit([label, landmarkOf(detail.hosted, tables, style)]);
}

/**
 * A rank fence's bar (bars.md#bars): the `/th/` stance word or `/h/` intention adverb that stands where the second name
 * would go, on the ending its `slot:bar` frame records. The frame's gloss names the stance; its word is whichever of the
 * two letters the gloss index has a form of that gloss for. A bar that holds one holder frame with one stance on its seam
 * is that stance word, then the bar's own word. A bar that hosts a `/b/` party or holds any other frame is a gap.
 */
export function barLeaf(term: Extract<MeaningTerm, { kind: "thing" }>, tables: ClassifyTables, style: ListStyle = STANDALONE): string | undefined {
  const [frame, ...rest] = ownFrames(term.frames);
  if (frame?.key !== "slot:bar" || rest.length) return undefined;
  // A holder-seam bar (bars.md#bars: `thabemalazun`, `th-INTUITION-Alazun`) is its channel's word with the holder on its
  // seam, from the frame's gloss and party: the bar thing's own stem names both roots.
  const { built, gloss } = frame.values;
  const pos = frame.values["pos"] as Pos | undefined;
  if (built === "holder" && gloss && frame.party && !frame.hosted && !frame.content && !frame.inner?.length && !frame.details?.length && !term.details.length) {
    return frontLeaf(pos ?? ROLE.stance, `${gloss}-${holderLabel(frame, tables)}`);
  }
  // A WANT or PLAN bar under a holder (stance-bars.md: `zanal theyomalazun thalom zuol garolem.`) is the holder's stance
  // word with the holder on its seam, then the bar's own word, flat, as the parser glosses them.
  const holder = frame.inner?.length === 1 ? frame.inner[0] : undefined;
  if (holder?.family === "holder" && holder.key === "xFamily:holder" && holder.party && holder.inner?.length === 1 && !frame.party && !frame.hosted && !frame.content && !frame.details?.length && !term.details.length) {
    // The bar's term writes no stand-in clause, so a source or grounds on the stance word is the writers' gap.
    return `${stanceWordGloss(holder.inner[0]!, tables, hostedWriters(() => undefined, tables, hostedStyle(style)), holder)} | ${barWord(frame, term, tables)}`;
  }
  if (frame.party || frame.content || frame.inner?.length || frame.details?.length || term.details.length) {
    throw noRule("a bar with a party or its own detail");
  }
  const word = barWord(frame, term, tables);
  // A bar that hosts a party (stance-bars.md: `thobatham blalazun`) has its `bl-` word right after it; a CLUES bar's
  // grounds (`theyom blarl`) is the turn's stand-in word, its clause after the body.
  return frame.hosted ? unit([word, landmarkOf(frame.hosted, tables, hostedStyle(style))]) : word;
}

/**
 * A bar's own word (bars.md#bars, bars.md#sake-bars, stance-bars.md): a sake word from its sake values; a say adverb from
 * its reach, part and answer; an ability word from its stem, stance vowel and ending; otherwise its stem on the letter
 * the reader records, or whichever of `/th/` and `/h/` has a form of its gloss.
 */
function barWord(frame: MeaningFrame, term: Extract<MeaningTerm, { kind: "thing" }>, tables: ClassifyTables): string {
  const { gloss, ending, reach, answer, stanceVowel, built: how } = frame.values;
  const pos = frame.values["pos"] as Pos | undefined;
  const whose = frame.values["part"] as Pos | undefined;
  if (frame.values["root"] && pos && stanceVowel) return sakeWordAlone(frame, tables);
  if (reach && whose && answer) {
    const say = seamGloss(sayWordOf(reach, whose, answer, ending), tables);
    if (!say) throw new Unrealized("noSpell", `a say adverb bar ${viewVowelText(reach)}-${memberText("form.roleLetter", whose)}-${viewVowelText(answer)} on -${ending ?? "?"}`);
    return say;
  }
  if (!isPlainEnding(ending)) {
    // A bar on an ending no plain content word takes (an overlay on **-r**, overlay-kinds: `thagor` when the rows put
    // a plan there) is its form, when the gloss index glosses that form as the bar's gloss. The root and ending are
    // the overlay word's code, as the reader read it.
    const [only] = term.stem;
    const root = term.stem.length === 1 && only?.length === 1 ? rootOf(only[0]!, tables) : undefined;
    const written = root && gloss && ending && !how ? (pos ? [pos] : [ROLE.stance, ROLE.adverb]).map((p) => wordLeaf(built(frontParts(p), part("root", root), viewEnding(ending)), tables)).filter((l) => l !== undefined && leafLabel(l) === gloss) : [];
    if (written.length === 1) return written[0]!;
    throw new Unrealized("missingValue", "a bar with no ending in the view");
  }
  const root = oneRoot(term, tables);
  if (how === "ability") {
    const able = pos && stanceVowel ? seamGloss(abilityWordOf(pos, root, stanceVowel, ending), tables) : undefined;
    if (!able) throw new Unrealized("missingValue", "an ability bar with no letter or stance vowel");
    return able;
  }
  // An ability or say adverb's frame has no host-row gloss; its root alone picks the form.
  const fronts = pos ? [pos] : [ROLE.stance, ROLE.adverb];
  const found = fronts.map((p) => leaf(p, root, ending, tables)).filter((l): l is string => !!l && (!gloss || leafLabel(l).startsWith(gloss)));
  if (found.length !== 1) throw noRule(`a bar that is a built word (${gloss ?? root} on -${ending})`);
  return found[0]!;
}

/** A term in a role (`z`, `d`, `b`): its head, then its adjectives, as one unit; while collecting, a gap files under `term:KIND`. */
export function roleTerm(term: MeaningTerm, pos: ClaimRole, ending: Ending | undefined, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  return attempt(`term:${term.kind}`, () => roleUnit(term, pos, ending, tables, style), PLACEHOLDER);
}

/**
 * A hook with its landmark right after the noun it describes (`adjective`'s hook rule): a genitive (`danal om bawan`), or
 * an extra-noun hook on the noun or list to its left (`bohahal em buwen`).
 */
const isHookPair = (detail: MeaningDetail): boolean => detail.key === "unit:hook" || detail.key === "hookJob:genitive" || (detail.key === "hookJob:extraNoun" && detail.values["onLeft"] === "true");

/**
 * A term and the hook pairs last on it (`isHookPair`), which are written after every other word on its noun or list, a tag
 * too (social-ties.md#genitive: `zodozel zwal om blahelan`; `bodozel bwol al blohahal`): a tag after a pair names the
 * pair's landmark.
 */
function lastPairs(term: MeaningTerm): { bare: MeaningTerm; pairs: MeaningDetail[] } {
  const own = term.kind === "list" ? (term.sharedDetails ?? []) : term.kind === "thing" ? term.details : [];
  const pairs = own.slice(own.findLastIndex((detail) => !isHookPair(detail)) + 1);
  if (!pairs.length || (term.kind !== "list" && term.kind !== "thing")) return { bare: term, pairs };
  const cut = (details: MeaningDetail[]): MeaningDetail[] => details.slice(0, details.length - pairs.length);
  if (term.kind === "list") {
    // The list's last part holds its SHARED words too.
    return { bare: { ...term, sharedDetails: cut(own), parts: term.parts.map((part, i) => (part.shared && i === term.parts.length - 1 ? { ...part, shared: cut(part.shared) } : part)) }, pairs };
  }
  return { bare: { ...term, details: cut(own) }, pairs };
}

/** A role term's unit, its tag after it and before its hook pairs. */
function roleUnit(term: MeaningTerm, pos: ClaimRole, ending: Ending | undefined, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  // A tag that names this term goes right after it, in the same role (tag-pronouns.md#naming-with-a-tag).
  const tag = style.tags?.get(term);
  if (tag) {
    style.tags!.delete(term);
    const { bare, pairs } = lastPairs(term);
    const phrase = roleTerm(bare, pos, ending, tables, style);
    // The tag is the last word of a noun's own unit (`[z-dog | g-big | z-tag.A]`); a list or an island is a unit it goes after.
    const own = term.kind === "thing" && phrase.startsWith("[") && phrase.endsWith("]") ? phrase.slice(1, -1) : phrase;
    return `[${[own, `${frontText(pos)}-${tag}`, ...pairs.map((pair) => attempt(pair.key, () => termHook(pair, tables, hostedStyle(style)), PLACEHOLDER))].join(" | ")}]`;
  }
  const gloss = roleWord(term, pos, ending, tables, style);
  // A list's frames are its join's; a blank writes its own mark.
  return term.kind === "list" || term.kind === "blank" || !("frames" in term) ? gloss : marked(term.frames, gloss);
}

/** A role term's words, its word-scope tone mark aside. */
function roleWord(term: MeaningTerm, pos: ClaimRole, ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  const bar = term.kind === "thing" ? barLeaf(term, tables, style) : undefined;
  if (bar) return bar;
  if (term.kind !== "list" && "frames" in term) for (const frame of ownFrames(term.frames)) skip(frame.key, noRule(`a ${term.kind} term with its own frame`));
  const realize = termRealizers()[term.kind];
  if (!realize) throw noRule(`a ${term.kind} term`);
  return realize(term, pos, ending, tables, style);
}

/** How a term of kind `K` is written under a role letter (`TERM_REALIZERS`, keyed by the term's `kind`). */
export type TermRealizer<K extends MeaningTerm["kind"] = MeaningTerm["kind"]> = (
  term: Extract<MeaningTerm, { kind: K }>,
  pos: ClaimRole,
  ending: Ending | undefined,
  tables: ClassifyTables,
  style: ListStyle,
) => string;

let termTable: Readonly<Partial<Record<string, TermRealizer>>> | undefined;

/**
 * Each role term kind with a realizer of its own file, by that realizer: the `termEntry` constants (`TERM_REALIZERS`),
 * from the generated list. Built on first use, as `detailRealizers` (details.ts) is.
 */
export function termRealizers(): Readonly<Partial<Record<string, TermRealizer>>> {
  return (termTable ??= tableOf(TERM_ENTRIES) as Readonly<Partial<Record<string, TermRealizer>>>);
}

/** The verb: a thing on `/v/`, named or on **-l**, with no frame or detail of its own; while collecting, a gap files under `term:KIND`. */
export function verbTerm(term: MeaningTerm, tables: ClassifyTables, style: ListStyle = STANDALONE): string {
  return attempt(`term:${term.kind}`, () => verbWord(term, tables, style), PLACEHOLDER);
}

/** The verb's words. */
export function verbWord(term: MeaningTerm, tables: ClassifyTables, style: ListStyle): string {
  // A verb list (joins.md#and-lists-a): each verb, then the `/v/` join; one with no items (a reply's lone `vul`,
  // replies.ts) by the claim's style, standalone first, then listed.
  if (term.kind === "list") return listGloss(term, ROLE.verb, undefined, listWriters((m) => verbTerm(m, tables, hostedStyle(style)), tables, style), term.members.length ? { ...style, standalone: true } : style);
  if (term.kind === "blank") return blankTerm(term, ROLE.verb, tables, style);
  if (term.kind === "clause") return clauseVerb(term, tables, style);
  if (term.kind === "quote") return quoteVerbWord(term, tables);
  if (term.kind !== "thing") throw noRule(`a ${term.kind} verb`);
  // A number as the action (special-values.md: `vrawal`), written by its number, not its spelling.
  if (term.values["number"] !== undefined && !term.details.length && !ownFrames(term.frames).length) {
    return marked(term.frames, withPlural(numberVerbLeaf(term.values["number"], term.values["ending"]), term.values));
  }
  const loan = spanVerb(term, tables);
  if (loan) return marked(term.frames, loan);
  // A built verb's hosted party (label-seams.md: `venumuthel blalazun`) is its `bl-` word, right after it.
  const [hosted, ...rest] = term.details;
  const party = hosted?.key === "slot:hosted" && hosted.hosted && term.values["built"] && !rest.length ? hosted.hosted : undefined;
  // An ability vowel built into the verb (can-and-cant.md#ability) glosses after the verb's own label (`v-sing-able`).
  const frames = ownFrames(term.frames);
  const ability = frames.length === 1 && frames[0]!.family === "ability" && frames[0]!.values["pos"] === ROLE.verb ? frames[0] : undefined;
  for (const part of [...(ability ? [] : frames), ...(party ? [] : term.details)]) skip(part.key, noRule("a verb with its own frame or detail"));
  const own = term.values["ending"];
  // A list verb, a join on **-n** under `/v/` (list-verbs.md#list-verbs: `zazozon daledel van.`), is its series' verb.
  const listVerb = own === ENDING.named && term.values["series"] && term.values["gloss"] && !term.named ? frontLeaf(ROLE.verb, term.values["gloss"]) : undefined;
  const head = listVerb ?? thingLeaf(term, ROLE.verb, own === ENDING.abstract ? ENDING.abstract : own === ENDING.resume ? undefined : ENDING.concrete, tables);
  const verb = marked(term.frames, withPlural(ability ? `${head}-${abilityLabel(ability.values["stanceVowel"])}` : head, term.values));
  return party ? unit([verb, landmarkOf(party, tables, style)]) : verb;
}

/**
 * A predicate adjective (predication.md#classification-property): a thing whose one detail is the `/ɡ/` word itself,
 * which holds its ending and degree words. `fractionNext`: the word right before it is a plain noun or count, which
 * makes a minus number predicate a fraction (measures-and-percent.md#fractions).
 */
export function predicateTerm(term: MeaningTerm, tables: ClassifyTables, style: ListStyle = STANDALONE, fractionNext = false): string {
  return attempt(`term:${term.kind}`, () => predicateUnit(term, tables, style, fractionNext), PLACEHOLDER);
}

/** A predicate term's words. */
function predicateUnit(term: MeaningTerm, tables: ClassifyTables, style: ListStyle, fractionNext: boolean): string {
  // A predicate list (joins.md#negation-u: `gamahum gul`): each predicate word, then the `/ɡ/` join; one with no items is
  // the join alone on `/ɡ/` (`zodozel gar.`, *the dog is something*). A reply's lone `vul` on the predicate before is
  // the verb's (fill-ask-jobs.md#short-replies, replies.ts).
  if (term.kind === "list") return listGloss(term, ROLE.adjective, undefined, listWriters((m) => predicateTerm(m, tables, hostedStyle(style)), tables, style), { ...style, standalone: true });
  if (term.kind === "blank") return blankTerm(term, ROLE.adjective, tables, style);
  // A scope island as a predicate list's member (scope-islands.md#scope-islands: `gerulol { gamezem gul } gal`).
  if (term.kind === "clause") return clausePredicate(term, tables, style);
  if (term.kind !== "thing") throw noRule(`a ${term.kind} predicate`);
  for (const frame of ownFrames(term.frames)) skip(frame.key, noRule("a thing predicate"));
  return marked(term.frames, predicateWord(term, tables, hostedStyle(style), fractionNext));
}

/** A detail with no words of its own on it. */
const isBare = (detail: MeaningDetail): boolean => !detail.content && !detail.hosted && !detail.frames?.length && !detail.details?.length && !detail.values["built"];

/**
 * A join relation on `/ɡ/` (join-relations.md#join-relations: `gan bluwedal`, `[g-including | bl-peanut]`): the gloss
 * its overlay row gives its job on `/ɡ/`, and its `bl-` word. With no `/b/` word the extra thing is left unstated
 * (join-relations.md: `zugedal gan`), so the word stands alone (`g-including`).
 */
export function joinRelationWord(detail: MeaningDetail, tables: ClassifyTables, style: ListStyle): string {
  const gloss = detail.values["job"] ? joinRelationGloss(detail.values["job"], ROLE.adjective) : detail.values["gloss"];
  if (!gloss || detail.content || detail.frames?.length || detail.details?.length) throw noRule(`${detail.key} that is not one plain relation word`);
  return detail.hosted ? unit([frontLeaf(ROLE.adjective, gloss), landmarkOf(detail.hosted, tables, style)]) : frontLeaf(ROLE.adjective, gloss);
}

/**
 * The identity overlay `gorel` as a predicate, by its gloss on **-l**, its degree words before it (longer-chains.md:
 * `zagayul welazem gorel blazozon`, `[[w-very | g-IDENTITY] | bl-Azozon]`), and the `bl-` word it hosts right after it.
 */
function identityWord(detail: MeaningDetail, tables: ClassifyTables, style: ListStyle): string {
  const gloss = detail.values["gloss"];
  if (!gloss || detail.values["ending"] !== ENDING.concrete || detail.content || detail.frames?.length) throw noRule(`${detail.key} that is not one plain overlay word`);
  const degrees = (detail.details ?? []).map((d) => {
    if (d.key !== "slot:nextDescriber" || d.details?.length) throw noRule(`${detail.key} that is not one plain overlay word`);
    return plainWord(d, ROLE.nextDescriber, d.values["root"], tables, style);
  });
  // A collective `-x` on it (`gorelx`, collectives.md#adjectives-g) is written back after its gloss, as `relationWord` does.
  const word = unit([...degrees, frontLeaf(ROLE.adjective, `${gloss}${detail.values["plural"] ? "-x" : ""}`)]);
  return detail.hosted ? unit([word, landmarkOf(detail.hosted, tables, style)]) : word;
}

/** Two `/ɡ/` condition hinges on **-m** that share one hosted `bl-` word: one hinge (because-and-iff.md, `gebem gahum`). */
function stacksHinge(first: MeaningDetail, second: MeaningDetail): boolean {
  const hinge = (d: MeaningDetail) => d.key === "overlay:clause_hinge:adjective" && d.values["ending"] === ENDING.abstract && isRelationWord(d, ROLE.adjective) && !!d.hosted;
  return hinge(first) && hinge(second) && JSON.stringify(first.hosted) === JSON.stringify(second.hosted);
}

/** A predicate thing's word, its word-scope tone mark aside; `style` (`hostedStyle`) writes the phrase it hosts. */
function predicateWord(term: Extract<MeaningTerm, { kind: "thing" }>, tables: ClassifyTables, style: ListStyle, fractionNext: boolean): string {
  const [self, ...rest] = term.details;
  // A built word (built.ts: a role word, a numeric prefix, a label seam) is its own detail, its stem as `root`.
  if (self?.values["built"] && !rest.length) return plainWord(self, ROLE.adjective, self.values["root"], tables, style);
  // A number predicate (numbers.md#counts: *there are three cats*): the number word is its own detail; a rank that hosts
  // a party (generations.md: `growamol blazozon`) has its `bl-` word right after it. Right after a plain noun or count,
  // a minus number is a fraction (measures-and-percent.md#fractions: `zodozel grugel`, `[z-dog | g-third-of]`).
  if (self?.key === "lexReading:number" && !rest.length) return (fractionNext ? fractionLeaf(self) : undefined) ?? numberDetailLeaf(self, (party) => landmarkOf(party, tables, style));
  // A sake or feeling word as the predicate (sakes.md#word-shape, how-you-feel.md#feeling-word): the word itself.
  if (self?.key === "lexReading:sake:adjective" && !rest.length && !term.named) return sakeAdjective(self, tables, style);
  if (self?.key === STIMULUS && !rest.length && !term.named) return stimulusAdjective(self, tables, style);
  // A join relation as the predicate (join-relations.md#join-relations: `zugedal gan bluwedal`): its gloss, then its `bl-` word.
  if (self?.key === "lexReading:joinRelation" && !rest.length) return joinRelationWord(self, tables, style);
  // A name's later part on `/ɡ/` (proper-names.md#multipart-names: `zaloln golowon`): the name, its one word its own.
  if (term.named && self?.key === "slot:adj" && !rest.length && self.values["root"] === term.name && self.values["ending"] === ENDING.named && isBare(self)) return thingLeaf(term, ROLE.adjective, undefined, tables);
  if (term.named) throw noRule("a thing predicate");
  // An identity predicate (predication.md#identity: `zalazun gorel blazozon.`): the overlay word, then its `bl-` word.
  if (self?.key === "overlay:identity:adjective" && !rest.length) return identityWord(self, tables, style);
  // A relation or hinge word as the predicate (relations.md#likeness: `zazozon gewem bladozal.`, because-and-iff.md:
  // "with no verb, the pair is what the sentence says about the noun, as a single hinge is"): its gloss, then its `bl-` word.
  if (self && !rest.length && isRelationWord(self, ROLE.adjective)) return plainWord(self, ROLE.adjective, undefined, tables, style);
  // A stacked hinge pair as the predicate (because-and-iff.md: `zerulal gebem gahum blugalal.`, "the pair is what the
  // sentence says about the noun"): the first hinge's word, then the second with the `bl-` word they share.
  if (self && rest.length === 1 && stacksHinge(self, rest[0]!)) return unit([plainWord({ ...self, hosted: undefined }, ROLE.adjective, undefined, tables, style), plainWord(rest[0]!, ROLE.adjective, undefined, tables, style)]);
  if (!self || rest.length || self.key !== "slot:adj") throw noRule("a predicate that is not one plain adjective");
  // A resume of a degree word as the predicate (say-people-places.md: `zuzewel gelazer.`): the degree's resume, by its job.
  if (self.values["degree"] !== undefined) return plainWord(self, ROLE.adjective, undefined, tables, style);
  const root = oneRoot(term, tables);
  if (self.values["root"] !== root) throw noRule("a predicate whose word is not its own root");
  return plainWord(self, ROLE.adjective, root, tables, style);
}
