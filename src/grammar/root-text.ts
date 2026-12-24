// The agent summary sentences on a root's shape (grammar-tables.md#owned-text): what a root's tail and middle vowel
// say, what a tail suffix is, and how a place name is spelled as a root. Each is a template over the rules
// `convert-word` places a root by (the letter tables of src/root-tails.ts, the place-name shape of src/root-shape.ts),
// so a letter that moves there moves here. An example is a lexicon row, with the `kind`, `shape` and `size` it is
// there to show, which root-text.test.ts holds to the row's columns; its words are written whole, as a retie finds them. An order list names a sentence `root NAME`.
//
// Pure, with no Node API.
import { memberOfText } from "../forms/set-jobs.js";
import { PLACE_CLOSE, PLACE_MIN_LETTERS } from "../root-shape.js";
import { JOB_ORDER, KIND_LETTERS, NO_SUFFIX_KINDS, SHAPE_VOWELS, SIZE_VOWELS, tailOf, type Kind, type Shape, type Size } from "../root-tails.js";

/** A letter, or a run of them, as a page prints it: in backticks, tagged with each letter's job. */
const letters = (text: string): string => `\`${text}\`{data-form=${[...text].map((c) => `form.letter.${memberOfText("form.letter", c)}`).join("+")}}`;
const SEAM = "`x`{data-form=form.wordMark.compoundSeam}";

/** What a tail consonant says the thing is. */
const KIND_ENGLISH: Record<Kind, string> = {
  creature: "creatures",
  person: "people",
  mind: "mind and feeling",
  body: "body and what goes on it",
  doing: "doing, playing, moving",
  place: "places and fixtures",
  nature: "nature and raw stuff",
  food: "food and drink",
  tool: "tools",
  sign: "signs and marks",
  counting: "counting, time, money",
  title: "titles",
};

/** What a tail vowel says of the thing: its job, its outline where no job fits, and the job as a tail suffix has it. */
const SHAPE_ENGLISH: Record<Shape, { job: string; outline: string; suffix: string }> = {
  holds: { job: "holds or gathers", outline: "hollow", suffix: "holds or is a group" },
  order: { job: "order", outline: "long", suffix: "follows an order or path" },
  one: { job: "one whole thing", outline: "round or compact", suffix: "one thing marked by the left piece" },
  "takes-away": { job: "takes away or works against", outline: "sharp", suffix: "takes away or works against" },
};

const SIZE_ENGLISH: Record<Size, string> = {
  big: "your size or bigger",
  medium: "between your hand and you",
  small: "no bigger than your hand",
  none: "nothing measurable",
};

/** The published roots the sentences show, each with the columns it is an example of. */
export const ROOT_EXAMPLES = {
  cat: { root: "ogoze", kind: "creature", shape: "one" },
  smile: { root: "azama", kind: "mind", shape: "holds" },
  salute: { root: "ozemo", kind: "mind", shape: "order" },
  relief: { root: "ureme", kind: "mind", shape: "one" },
  party: { root: "ubuva", kind: "doing", shape: "holds" },
  run: { root: "eruvo", kind: "doing", shape: "order" },
  cartwheel: { root: "aguve", kind: "doing", shape: "one" },
  zebra: { root: "eze", kind: "creature", shape: "one" },
} as const satisfies Record<string, { root: string; kind: Kind; shape: Shape }>;

/** The dictionary words with a tail suffix that the sentences show, each as the subject of a sentence, in its everyday sense. */
export const SUFFIX_EXAMPLES = {
  friend: { word: "zahuyayel", kind: "person", shape: "one" },
  resident: { word: "zohahayel", kind: "person", shape: "one" },
  pet: { word: "zohahazel", kind: "creature", shape: "one" },
  bedroom: { word: "zebahehal", kind: "place", shape: "holds" },
  flock: { word: "zebezezal", kind: "creature", shape: "holds" },
  crew: { word: "zahavayal", kind: "person", shape: "holds" },
  corridor: { word: "zorahohol", kind: "place", shape: "order" },
  drill: { word: "zohohuwul", kind: "tool", shape: "takes-away" },
  enemy: { word: "zonumuyul", kind: "person", shape: "takes-away" },
} as const satisfies Record<string, { word: string; kind: Kind; shape: Shape }>;

const vowel = (shape: Shape): string => letters(SHAPE_VOWELS[shape]);
const example = (name: keyof typeof ROOT_EXAMPLES): string => `\`${ROOT_EXAMPLES[name].root}\` ${name}`;
const suffixWord = (name: keyof typeof SUFFIX_EXAMPLES): string => `\`${SUFFIX_EXAMPLES[name].word}\``;
const { cat } = ROOT_EXAMPLES;
const { friend } = SUFFIX_EXAMPLES;
const shapes = Object.keys(SHAPE_ENGLISH) as Shape[];
/** The kinds a tail suffix never has, as *nature `l`, mind `m`*. */
const leftOut = [...NO_SUFFIX_KINDS].map((kind) => `${kind} ${letters(KIND_LETTERS[kind])}`).join(", ");

/** Each sentence by the name an order list gives it. */
export const ROOT_TEXTS: ReadonlyMap<string, string> = new Map(Object.entries({
  tail: `Tail = a root's last two letters, right before the word ending (\`ogozel\` → ${letters(tailOf(cat.kind, cat.shape))}).`,
  kinds: `Tail consonant = kind: ${(Object.keys(KIND_LETTERS) as Kind[]).map((kind) => `${letters(KIND_LETTERS[kind])} ${KIND_ENGLISH[kind]}`).join(", ")}.`,
  stays: `The role letter changes with the role, the tail stays (\`zogozel\` / \`dogozel\`).`,
  jobs: `Tail vowel = job: ${shapes.map((shape) => `${vowel(shape)} ${SHAPE_ENGLISH[shape].job}`).join(", ")}.`,
  jobOrder: `Several jobs fit → ${JOB_ORDER.map(vowel).join(", then ")}.`,
  outline:
    `No job fits → outline (${shapes.map((shape) => `${SHAPE_ENGLISH[shape].outline} ${vowel(shape)}`).join(", ")}); ` +
    `feeling → which way it points (toward others ${vowel("holds")} ${example("smile")}, toward someone's standing or what comes next ${vowel("order")} ${example("salute")}, inward ${vowel("one")} ${example("relief")}); ` +
    `action → how it unfolds (with others ${vowel("holds")} ${example("party")}, along a course ${vowel("order")} ${example("run")}, once on the spot ${vowel("one")} ${example("cartwheel")}).`,
  noTail: `A country or territory name has no tail (\`azabanan\` Japan ends in ${letters("na")} from the English sound, not a titles tail).`,
  sizes: `Middle vowel of a five-letter root ≈ size: ${(Object.keys(SIZE_ENGLISH) as Size[]).map((size) => `${letters(SIZE_VOWELS[size])} ${SIZE_ENGLISH[size]}`).join(", ")}; a hint only; no meaning on a feeling root; a three-letter root has none.`,
  noRule: "No grammar rule depends on the tail, and no root is built from one.",
  grammarWords: `Grammar-word roots: the tail describes the root's everyday thing, never the grammar meaning (\`thezem\`, same root as \`ezel\` *zebra*).`,
  suffix: `Tail suffix = a dictionary word that ends in a bare tail in place of a second root: role letter + five-letter left root + tail (kind consonant + job vowel) + ending, no join letter (${suffixWord("friend")} = a friend: \`ahuya\` *hug* + ${letters(tailOf(friend.kind, friend.shape))}, a person known by hugs).`,
  suffixKinds: `Tail consonant = kind, any but ${leftOut} (those words take a full second root); same left piece, two kinds: ${suffixWord("resident")} = a resident, ${suffixWord("pet")} = a pet.`,
  suffixJobs:
    "Tail vowel = same jobs as on a root, the job of the thing named (the left piece marks it out): " +
    `${vowel("holds")} ${SHAPE_ENGLISH.holds.suffix} (${suffixWord("bedroom")} bedroom, ${suffixWord("flock")} flock, ${suffixWord("crew")} crew), ` +
    `${vowel("order")} ${SHAPE_ENGLISH.order.suffix} (${suffixWord("corridor")} corridor), ` +
    `${vowel("one")} ${SHAPE_ENGLISH.one.suffix} (the ${letters(tailOf("person", "one"))} words), ` +
    `${vowel("takes-away")} ${SHAPE_ENGLISH["takes-away"].suffix} (${suffixWord("drill")} drill, ${suffixWord("enemy")} enemy).`,
  suffixOrRoot: `Thing more specific than its tail → two full roots with a join letter (${suffixWord("bedroom")} = a bedroom vs \`zebahelohahal\` = a dormitory, ends in *house*; \`zoheleboral\` = a doorbell, ends in *bell*).`,
  suffixLookup: `Look these up; never add a tail to a root on the spot; to join two meanings yourself → ${SEAM} (\`zodozexohahal\` = a dog house), the one way to build a compound.`,
  place: "A country or territory name is a root spelled from the English sound; it still starts and ends with a vowel.",
  placeCluster: "It may keep a consonant cluster from the English name (`avranza`{data-form=none} from *France*).",
  placeLength: `With no cluster: at least ${PLACE_MIN_LETTERS} letters, ending in ${letters(PLACE_CLOSE)} + the last vowel (\`azabana\` from *Japan*), so it does not look like a three- or five-letter dictionary root.`,
  placeOther: "A person or place not in the lexicon can take the same spelling (the lexicon writes it for a name you type); to keep the original letters → a span.",
}));
